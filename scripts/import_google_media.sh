#!/usr/bin/env bash
set -euo pipefail

# Import the finished FoundFast brand spot (MP4, portrait or landscape) into foundfast.online
# with zero wasted deploys: optimizes for web locally, derives the poster from the video,
# and keeps the single-video site in sync.
#
# Usage:
#   scripts/import_google_media.sh --spot /path/to/brand-spot.mp4 [--frame 4]

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SPOT=""
FRAME_AT="4"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --spot) SPOT="$2"; shift 2 ;;
    --frame) FRAME_AT="$2"; shift 2 ;;
    *) echo "Unknown arg: $1"; exit 1 ;;
  esac
done

if [[ -z "$SPOT" ]]; then
  echo "Usage: scripts/import_google_media.sh --spot /path/to/brand-spot.mp4 [--frame 4]"
  exit 1
fi

OUT="$ROOT/public/assets/foundfast-brand-spot.mp4"
POSTER="$ROOT/public/assets/foundfast-brand-spot-poster.webp"
TMP="$(mktemp -d)"

echo "[1/3] Optimizing brand spot -> public/assets/foundfast-brand-spot.mp4"
# Portrait (w < h) keeps its native 720x1280; landscape is capped at 1280x720.
WIDTH="$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$SPOT")"
HEIGHT="$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$SPOT")"
if (( WIDTH >= HEIGHT )); then
  SCALE_FILTER="scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=#05060a"
else
  SCALE_FILTER="scale=720:1280:force_original_aspect_ratio=decrease"
fi

ffmpeg -y -hide_banner -loglevel error -i "$SPOT" \
  -vf "$SCALE_FILTER" \
  -c:v libx264 -pix_fmt yuv420p -crf 23 -preset slow -movflags +faststart \
  -c:a aac -b:a 128k -ac 2 \
  "$OUT"

echo "[2/3] Deriving poster frame at ${FRAME_AT}s -> public/assets/foundfast-brand-spot-poster.webp"
ffmpeg -y -hide_banner -loglevel error -ss "$FRAME_AT" -i "$OUT" -frames:v 1 "$TMP/poster.png"
python3 -c "
from PIL import Image
im = Image.open('$TMP/poster.png').convert('RGB')
im.save('$POSTER', 'WEBP', quality=84, method=6)
"

echo "[3/3] Verifying single-video wiring (index.html must reference only the brand spot)"
if ! grep -q 'assets/foundfast-brand-spot.mp4' "$ROOT/public/index.html"; then
  echo "index.html does not reference foundfast-brand-spot.mp4" >&2
  exit 1
fi
STRAY="$(grep -o 'assets/[A-Za-z0-9._-]*\.mp4' "$ROOT/public/index.html" | sort -u | grep -v 'foundfast-brand-spot.mp4' || true)"
if [[ -n "$STRAY" ]]; then
  echo "index.html still references retired videos: $STRAY" >&2
  exit 1
fi
rm -rf "$TMP"

echo "Done! Run 'node --test tests/test_guardrails.mjs' and verify locally before doing 1 consolidated Netlify deploy."
