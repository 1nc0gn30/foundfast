#!/usr/bin/env bash
set -euo pipefail

# Import finished Google Flow (Veo 3) MP4 commercials and/or Google NotebookLM Audio Overview
# directly into foundfast.online with zero wasted deploys (optimizes locally first).

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
HERO_VID=""
AI_VID=""
NLM_AUDIO=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --hero-video) HERO_VID="$2"; shift 2 ;;
    --ai-video) AI_VID="$2"; shift 2 ;;
    --nlm-audio) NLM_AUDIO="$2"; shift 2 ;;
    *) echo "Unknown arg: $1"; exit 1 ;;
  esac
done

if [[ -n "$HERO_VID" ]]; then
  echo "[1/3] Optimizing Google Flow Hero Commercial -> public/assets/foundfast-showreel.mp4"
  ffmpeg -y -hide_banner -loglevel error -i "$HERO_VID" \
    -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=#05060a" \
    -c:v libx264 -pix_fmt yuv420p -crf 22 -preset fast -c:a aac -b:a 128k -movflags +faststart \
    "$ROOT/public/assets/foundfast-showreel.mp4"
  ffmpeg -y -hide_banner -loglevel error -ss 00:00:01.5 -i "$ROOT/public/assets/foundfast-showreel.mp4" -vframes 1 /tmp/ff_hero_frame.png
  python3 -c '
from PIL import Image
im = Image.open("/tmp/ff_hero_frame.png").convert("RGB")
im.resize((1200, 675), Image.Resampling.LANCZOS).save("'"$ROOT"'/public/assets/foundfast-hero.webp", "WEBP", quality=84, method=6)
im.resize((640, 360), Image.Resampling.LANCZOS).save("'"$ROOT"'/public/assets/foundfast-hero-mobile.webp", "WEBP", quality=80, method=6)
'
  rm -f /tmp/ff_hero_frame.png
fi

if [[ -n "$AI_VID" ]]; then
  echo "[2/3] Optimizing Google Flow AI Commercial -> public/assets/foundfast-ai-loop.mp4"
  ffmpeg -y -hide_banner -loglevel error -i "$AI_VID" \
    -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=#05060a" \
    -c:v libx264 -pix_fmt yuv420p -crf 22 -preset fast -c:a aac -b:a 128k -movflags +faststart \
    "$ROOT/public/assets/foundfast-ai-loop.mp4"
  ffmpeg -y -hide_banner -loglevel error -ss 00:00:01.5 -i "$ROOT/public/assets/foundfast-ai-loop.mp4" -vframes 1 /tmp/ff_ai_frame.png
  python3 -c '
from PIL import Image
im = Image.open("/tmp/ff_ai_frame.png").convert("RGB")
im.resize((1200, 675), Image.Resampling.LANCZOS).save("'"$ROOT"'/public/assets/foundfast-indexnow-sprint.webp", "WEBP", quality=84, method=6)
im.resize((640, 360), Image.Resampling.LANCZOS).save("'"$ROOT"'/public/assets/foundfast-indexnow-sprint-mobile.webp", "WEBP", quality=80, method=6)
'
  rm -f /tmp/ff_ai_frame.png
fi

if [[ -n "$NLM_AUDIO" ]]; then
  echo "[3/3] Encoding NotebookLM Audio Overview -> public/assets/foundfast-audio-briefing.mp3"
  ffmpeg -y -hide_banner -loglevel error -i "$NLM_AUDIO" \
    -c:a libmp3lame -b:a 128k -ac 2 \
    "$ROOT/public/assets/foundfast-audio-briefing.mp3"
fi

echo "Done! Run 'node --test tests/test_guardrails.mjs' and verify locally before doing 1 consolidated Netlify deploy."
