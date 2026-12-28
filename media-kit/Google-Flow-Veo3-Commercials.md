# FoundFast — Google Flow (Veo 3) Commercial Production Shotlist

Upload the staged Nano Banana keyframes in `media-kit/flow-frames/` into **Google Flow** (`https://labs.google/fx/tools/flow`) using **Frames to Video (Veo 3)**, paste the matching prompt below, generate at 16:9, and download the resulting MP4s.

---

## Commercial 1 — Hero Brand Film (`12s` · 2 chained 8s Flow clips)
**Purpose**: Main hero video on `https://foundfast.online/` + YouTube/LinkedIn/Meta paid ad.

### Clip 1A — Optical Speed Prism (Upload Start Frame: `flow-frames/01-geo-prism.jpg`)
**Flow Mode**: `Frames to Video` · **Model**: `Veo 3 Quality` · **Aspect**: `16:9`
```text
Slow, ultra-smooth cinematic dolly-in on the dark smoked-glass prism suspended in a pitch-black obsidian studio. Razor-sharp beams of electric cobalt blue and emerald light pulse through the glass prism, refracting cleanly across the floating holographic web and AI search panels as they gently drift in 3D parallax. Crisp anamorphic lens flare, subtle volumetric light dust, precision Apple Pro commercial lighting, 24fps film cadence. Audio: deep warm cinematic sub-bass swell with crisp subtle optical crystalline chime and sleek high-tech whoosh. No text, no watermarks.
```

### Clip 1B — IndexNow Broadcast Monolith (Upload Start Frame: `flow-frames/02-indexnow-beacon.jpg`)
**Flow Mode**: `Frames to Video` · **Model**: `Veo 3 Quality` · **Aspect**: `16:9`
```text
Slow orbital crane shot gliding smoothly around the matte-black anodized aluminum and gold-chamfered monolith beacon on a dark obsidian grid floor. Luminous emerald sonar indexing pulses radiate continuously outward from the top optical core across the dark floor lines like live instant search pings reaching global servers. Precision hardware keynote commercial lighting, ultra-sharp metallic reflections, 24fps. Audio: clean sonar pulse sweep resolving into a refined emerald chord chime. No text, no watermarks.
```

---

## Commercial 2 — Live-Action Realistic US Business Ad (`8s` Text-to-Video)
**Purpose**: Social media commercial (Instagram Reels / TikTok / YouTube Shorts / LinkedIn) for local service businesses (HVAC, roofing, dental, legal, electrical).

**Flow Mode**: `Text to Video` · **Model**: `Veo 3 Quality` (with native audio & voiceover)
```text
Photorealistic 35mm commercial cinematography, shot on ARRI Alexa Mini LF. Inside a bright modern HVAC service van parked outside a sunny suburban American home, a confident small-business contractor in a clean navy polo glances down at his smartphone showing a green 99 speed gauge and incoming customer call notifications. Smooth over-the-shoulder push-in as his phone rings with a new customer lead. Warm natural morning sunlight, shallow depth of field, authentic documentary commercial look. Clear natural American male voiceover says: "When buyers ask Google or ChatGPT who to call, slow sites get skipped. FoundFast gets your site to ninety-nine on mobile and cited by AI, with zero monthly retainers." Crisp natural ambient sound.
```

---

## Commercial 3 — "Ask ChatGPT & Google AI" Executive Ad (`8s` Text-to-Video)
**Purpose**: B2B / agency / high-ticket local operator commercial demonstrating real-time AI search discovery.

**Flow Mode**: `Text to Video` · **Model**: `Veo 3 Quality`
```text
Sleek commercial close-up in a dark modern architectural office at dusk overlooking city lights. Hands type a question on a matte space-black laptop: crisp dark search interface glows softly, reflecting cobalt blue and emerald highlights across the desk glass. Slow cinematic slider move left-to-right, shallow depth of field, Stripe and Apple commercial aesthetic. Calm, authoritative American female voiceover says: "Send your public domain URL. Get a free twenty-four-hour speed and AI search snapshot with zero logins. FoundFast dot online." Subtle tactile keyboard clicks and refined minimal synth resolve.
```

---

## Logo Reveal Bumper (`5s` · Upload Start Frame: `flow-frames/05-logo-emblem.jpg`)
**Flow Mode**: `Frames to Video` · **Model**: `Veo 3 Fast`
```text
Precision macro hardware reveal of the dark obsidian and metallic gold-and-emerald FoundFast lightning emblem. Soft directional studio light sweeps cleanly across the beveled metallic edges from left to right as the inner emerald bolt illuminates brightly and settles into a steady refined glow on pure pitch-black background. Audio: crisp metallic shimmer and deep refined bass resolve.
```

---

## How to Drop Finished Flow Videos + NotebookLM Audio into `foundfast.online`
Once you download your Flow MP4(s) and/or NotebookLM Audio Overview into `~/Downloads`, run **one command** to optimize, wire into `foundfast.online`, verify locally, and prepare a **single** Netlify deploy:

```bash
cd foundfast
bash scripts/import_google_media.sh \
  --hero-video ~/Downloads/flow-hero.mp4 \
  --ai-video ~/Downloads/flow-beacon.mp4 \
  --nlm-audio ~/Downloads/foundfast-audio-overview.wav
```
