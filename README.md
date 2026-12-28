# FoundFast

**Website Speed, Google Search Console GEO Audits & IndexNow Visibility** — Hampton Roads (757) & Remote US.

Live site: [https://foundfast.online](https://foundfast.online) (Netlify mirror: `https://foundfast-pro.netlify.app`)

## What It Does

FoundFast helps local businesses and service brands load in the 90–100 Mobile Google Lighthouse range and appear accurately in Google Search, Google AI Overviews, Bing, ChatGPT Search, and Perplexity — with transparent flat pricing and zero monthly retainers:

1. **Step 01 — Free Public Website Speed & AI Search Snapshot PDF (`$0` · 24h Delivery)**: Live Mobile Lighthouse audit, Core Web Vitals, `LocalBusiness` & `FAQPage` Schema check, `robots.txt` AI crawler audit, XML sitemap check, and prioritized fix list. Requires only a public domain URL (zero passwords, zero DNS).
2. **Step 02 — Full Search Console & AI Prompt Deep Audit (`$149`, 100% credited toward Step 03 within 30 days)**: Read-only Search Console access (zero passwords shared), long-tail AI prompt mining using `^(\S+\s+){7,}\S+$`, unindexed/canonical/sitemap teardown, competitor keyword gap map, 30-day roadmap, and 20-minute walkthrough.
3. **Step 03 — Speed, GEO & IndexNow Implementation Sprint (`$495` flat / `$346` after credit)**: Live 90–100 Mobile Lighthouse engineering, direct-answer GEO copy and Schema installation, IndexNow instant notification to Bing/ChatGPT Search/Perplexity, 2–3 high-intent landing pages, verified Before/After proof, and 100% code ownership.

## Built-In Free Browser Utility (100% Client-Side)

The site ships two working, zero-paywall client-side utilities in `public/assets/app.js`:

- **Instant HTML & AI Search Readiness Analyzer**: Parses pasted HTML locally via `DOMParser` and scores `<title>` (50–60 chars), `<meta description>` (140–158 chars), single `<h1>`, image `alt` coverage, `<link rel="canonical">`, viewport meta, OpenGraph tags, `LocalBusiness` JSON-LD, and `FAQPage` JSON-LD (0–100 FoundFast Score + concrete checklist).
- **Copy-Paste Schema & GEO Regex Generator**: Builds valid `LocalBusiness` + `FAQPage` `@graph` JSON-LD from business details and buyer Q&As, plus 1-click copy for the Google Search Console GEO prompt regex (`^(\S+\s+){7,}\S+$`).

## How It Works

- **Zero-bloat static architecture**: Pure semantic HTML (`public/index.html`), custom CSS (`public/assets/styles.css`), and deferred vanilla JavaScript (`public/assets/app.js`) with non-blocking Google Fonts and light/dark theme persistence.
- **Netlify Forms lead capture**: Form `free-snapshot` posts directly to Netlify Forms with honeypot spam protection and instant client-side confirmation.
- **IndexNow verification**: Verified key file at `public/9d4c2b81f3a64e75b801c2d9e4f7a6b3.txt`.
- **Print-ready flyer**: Brand-matched 1-page `8.5" × 11"` flyer with scannable QR code in `flyers/foundfast-flyer.html`, rendered to PDF and PNG.

## Local Development & Verification

```bash
# Serve locally
npx serve public -l 4321

# Run automated guardrail & integrity tests
node --test tests/test_guardrails.mjs

# Deploy production build to Netlify
netlify deploy --prod --dir=public
```

## Attribution

Engineered by **Neal Frazier Tech** ([@1nc0gn30](https://github.com/1nc0gn30)) • [NullAI Platform](https://nullai.tech)
