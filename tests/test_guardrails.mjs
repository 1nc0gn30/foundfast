import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const indexHtml = fs.readFileSync(path.join(PUBLIC, 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(PUBLIC, 'assets', 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(PUBLIC, 'assets', 'styles.css'), 'utf8');
const robotsTxt = fs.readFileSync(path.join(PUBLIC, 'robots.txt'), 'utf8');
const sitemapXml = fs.readFileSync(path.join(PUBLIC, 'sitemap.xml'), 'utf8');
const netlifyToml = fs.readFileSync(path.join(ROOT, 'netlify.toml'), 'utf8');
const readmeMd = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
const flyerHtml = fs.readFileSync(path.join(ROOT, 'flyers', 'foundfast-flyer.html'), 'utf8');

test('HTML structure and balanced core tags', () => {
  for (const tag of ['html', 'head', 'body', 'header', 'main', 'footer']) {
    const opens = (indexHtml.match(new RegExp(`<${tag}[\\s>]`, 'gi')) || []).length;
    const closes = (indexHtml.match(new RegExp(`</${tag}>`, 'gi')) || []).length;
    assert.equal(opens, 1, `Expected 1 <${tag}> open tag`);
    assert.equal(closes, 1, `Expected 1 </${tag}> close tag`);
  }
  const scriptOpens = (indexHtml.match(/<script[\s>]/gi) || []).length;
  const scriptCloses = (indexHtml.match(/<\/script>/gi) || []).length;
  assert.equal(scriptOpens, scriptCloses, 'Unbalanced <script> tags');
  const styleOpens = (indexHtml.match(/<style[\s>]/gi) || []).length;
  const styleCloses = (indexHtml.match(/<\/style>/gi) || []).length;
  assert.equal(styleOpens, styleCloses, 'Unbalanced <style> tags');
  assert.match(indexHtml, /<meta\s+name="viewport"\s+content="width=device-width,\s*initial-scale=1\.0"/i);
});

test('Schema.org @graph contains WebApplication, LocalBusiness, and FAQPage branded strictly to FoundFast', () => {
  const match = indexHtml.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  assert.ok(match, 'Missing JSON-LD script block');
  const data = JSON.parse(match[1]);
  assert.equal(data['@context'], 'https://schema.org');
  assert.ok(Array.isArray(data['@graph']), 'Missing @graph array');
  const types = new Set(data['@graph'].map((n) => n['@type']));
  assert.ok(types.has('WebApplication'), 'Missing WebApplication node');
  assert.ok(types.has('LocalBusiness'), 'Missing LocalBusiness node');
  assert.ok(types.has('FAQPage'), 'Missing FAQPage node');

  const webApp = data['@graph'].find((n) => n['@type'] === 'WebApplication');
  assert.ok(webApp.offers && webApp.offers.price === '0', 'WebApplication must declare free $0 offer');
  assert.equal(webApp.creator?.name, 'FoundFast', 'WebApplication creator must be FoundFast');

  const faq = data['@graph'].find((n) => n['@type'] === 'FAQPage');
  assert.ok(Array.isArray(faq.mainEntity) && faq.mainEntity.length >= 4, 'FAQPage must have 4+ Q&As');
});

test('OpenGraph, Twitter Card, and canonical meta tags present', () => {
  const required = [
    'rel="canonical"',
    'property="og:title"',
    'property="og:description"',
    'property="og:url"',
    'property="og:type" content="website"',
    'property="og:image" content="https://foundfast.online/og-image.png"',
    'name="twitter:card" content="summary_large_image"',
    'name="twitter:site" content="@foundfastonline"',
    'name="twitter:creator" content="@foundfastonline"',
    'name="twitter:image" content="https://foundfast.online/og-image.png"'
  ];
  for (const needle of required) {
    assert.ok(indexHtml.includes(needle), `Missing meta tag: ${needle}`);
  }
});

test('Zero missing alt attributes on img tags and videos use preload="none"', () => {
  const imgs = indexHtml.match(/<img\b[^>]*>/gi) || [];
  assert.ok(imgs.length >= 5, 'Expected studio artwork and logo <img> elements');
  for (const img of imgs) {
    assert.match(img, /\balt="[^"]+"/i, `Image missing non-empty alt: ${img}`);
  }
  const videos = indexHtml.match(/<video\b[^>]*>/gi) || [];
  assert.equal(videos.length, 2, 'Expected 2 lightweight showcase <video> elements');
  for (const vid of videos) {
    assert.match(vid, /\bpreload="none"/i, `Video must use preload="none": ${vid}`);
    assert.match(vid, /\bposter="[^"]+"/i, `Video must declare WebP poster: ${vid}`);
  }
});

test('Strictly branded to FoundFast only: zero paywalls, coffee links, SOL tips, or third-party attribution', () => {
  const combined = `${indexHtml}\n${stylesCss}\n${appJs}\n${flyerHtml}`;
  assert.doesNotMatch(combined, /depay/i, 'DePay reference forbidden');
  assert.doesNotMatch(combined, /(?<!backdrop-)filter:\s*blur\(/i, 'Paywall blur lock forbidden');
  assert.doesNotMatch(combined, /Free Citizen Tier|Founding Lifetime/i, 'Sales funnel paywall copy forbidden');
  assert.doesNotMatch(combined, /Buy Us a Coffee|buy\.stripe\.com/i, 'Buy Us a Coffee link forbidden on FoundFast');
  assert.doesNotMatch(combined, /GG2eQbVh|SOL Tip/i, 'Solana tip reference forbidden on FoundFast');
  assert.doesNotMatch(combined, /NullAI/i, 'NullAI reference forbidden on FoundFast');
  assert.doesNotMatch(combined, /Neal Frazier Tech/i, 'Neal Frazier Tech reference forbidden on FoundFast');
  assert.doesNotMatch(combined, /1nc0gn30/i, '1nc0gn30 reference forbidden on FoundFast');
  assert.doesNotMatch(combined, /757tech\.pro|nealfrazier\.tech/i, 'Personal domains forbidden on FoundFast');
  assert.ok(indexHtml.includes('© 2026 FoundFast'), 'Missing FoundFast copyright footer');
});

test('Zero hype words and zero sensitive local paths in repo files', () => {
  const hype = /\b(revolutionary|world-class|cutting-edge|seamless|next-gen)\b/i;
  for (const [label, content] of [
    ['index.html', indexHtml],
    ['app.js', appJs],
    ['styles.css', stylesCss],
    ['README.md', readmeMd],
    ['flyer', flyerHtml]
  ]) {
    assert.doesNotMatch(content, hype, `Hype word found in ${label}`);
    assert.doesNotMatch(content, /\/home\/zoth/i, `Local path leaked in ${label}`);
  }
});

test('Netlify form, robots.txt, sitemap.xml, IndexNow key, and all media assets exist', () => {
  assert.ok(indexHtml.includes('name="free-snapshot"'), 'Missing Netlify form name');
  assert.ok(indexHtml.includes('data-netlify="true"'), 'Missing data-netlify attribute');
  assert.ok(indexHtml.includes('netlify-honeypot="bot-field"'), 'Missing honeypot attribute');

  for (const bot of ['User-agent: *', 'Googlebot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Applebot', 'Sitemap: https://foundfast.online/sitemap.xml']) {
    assert.ok(robotsTxt.includes(bot), `robots.txt missing ${bot}`);
  }
  assert.ok(sitemapXml.includes('<loc>https://foundfast.online/</loc>'), 'sitemap.xml missing canonical loc');
  assert.ok(sitemapXml.includes('<lastmod>2026-12-28</lastmod>'), 'sitemap.xml missing updated lastmod');

  assert.ok(netlifyToml.includes('publish = "public"'), 'netlify.toml missing publish dir');
  assert.ok(netlifyToml.includes('X-Frame-Options = "SAMEORIGIN"'), 'netlify.toml missing X-Frame-Options');
  assert.ok(netlifyToml.includes('X-Content-Type-Options = "nosniff"'), 'netlify.toml missing X-Content-Type-Options');
  assert.ok(netlifyToml.includes('Referrer-Policy = "strict-origin-when-cross-origin"'), 'netlify.toml missing Referrer-Policy');
  assert.ok(netlifyToml.includes('to = "/index.html"'), 'netlify.toml missing SPA fallback');

  for (const rel of [
    'favicon.png',
    'apple-touch-icon.png',
    'og-image.png',
    '9d4c2b81f3a64e75b801c2d9e4f7a6b3.txt',
    'assets/foundfast-logo-128.webp',
    'assets/foundfast-hero.webp',
    'assets/foundfast-hero-mobile.webp',
    'assets/foundfast-geo-ai.webp',
    'assets/foundfast-geo-ai-mobile.webp',
    'assets/foundfast-speed-audit.webp',
    'assets/foundfast-speed-audit-mobile.webp',
    'assets/foundfast-indexnow-sprint.webp',
    'assets/foundfast-indexnow-sprint-mobile.webp',
    'assets/foundfast-showreel.mp4',
    'assets/foundfast-ai-loop.mp4'
  ]) {
    const p = path.join(PUBLIC, rel);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 0, `Missing or empty public/${rel}`);
  }
});
