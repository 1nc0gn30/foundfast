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

test('Schema.org @graph contains WebApplication, LocalBusiness, and FAQPage', () => {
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
  assert.ok(webApp.creator && /Neal Frazier/i.test(JSON.stringify(webApp.creator)), 'Creator Neal Frazier missing');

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
    'name="twitter:site" content="@1nc0gn30"',
    'name="twitter:creator" content="@1nc0gn30"',
    'name="twitter:image" content="https://foundfast.online/og-image.png"'
  ];
  for (const needle of required) {
    assert.ok(indexHtml.includes(needle), `Missing meta tag: ${needle}`);
  }
});

test('Zero missing alt attributes on img tags', () => {
  const imgs = indexHtml.match(/<img\b[^>]*>/gi) || [];
  for (const img of imgs) {
    assert.match(img, /\balt="[^"]+"/i, `Image missing non-empty alt: ${img}`);
  }
});

test('Zero paywalls, blur locks, or DePay links; includes Buy Us a Coffee + Solana tip', () => {
  const combined = `${indexHtml}\n${stylesCss}\n${appJs}`;
  assert.doesNotMatch(combined, /depay/i, 'DePay reference forbidden');
  assert.doesNotMatch(combined, /(?<!backdrop-)filter:\s*blur\(/i, 'Paywall blur lock forbidden');
  assert.doesNotMatch(combined, /Free Citizen Tier|Founding Lifetime/i, 'Sales funnel paywall copy forbidden');
  assert.ok(indexHtml.includes('https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X'), 'Missing Stripe Buy Us a Coffee link');
  assert.ok(indexHtml.includes('GG2eQbVh8ut1BK6j1A2tz7pSySdLpD38BgyEhGcxdXoK'), 'Missing Solana tip address');
});

test('Zero hype words and zero sensitive local paths in repo files', () => {
  const hype = /\b(revolutionary|world-class|cutting-edge|seamless|next-gen)\b/i;
  for (const [label, content] of [
    ['index.html', indexHtml],
    ['app.js', appJs],
    ['styles.css', stylesCss],
    ['README.md', readmeMd]
  ]) {
    assert.doesNotMatch(content, hype, `Hype word found in ${label}`);
    assert.doesNotMatch(content, /\/home\/zoth/i, `Local path leaked in ${label}`);
  }
});

test('Netlify form, robots.txt, sitemap.xml, IndexNow key, and assets exist', () => {
  assert.ok(indexHtml.includes('name="free-snapshot"'), 'Missing Netlify form name');
  assert.ok(indexHtml.includes('data-netlify="true"'), 'Missing data-netlify attribute');
  assert.ok(indexHtml.includes('netlify-honeypot="bot-field"'), 'Missing honeypot attribute');

  for (const bot of ['User-agent: *', 'Googlebot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Applebot', 'Sitemap: https://foundfast.online/sitemap.xml']) {
    assert.ok(robotsTxt.includes(bot), `robots.txt missing ${bot}`);
  }
  assert.ok(sitemapXml.includes('<loc>https://foundfast.online/</loc>'), 'sitemap.xml missing canonical loc');
  assert.ok(sitemapXml.includes('<lastmod>2026-12-27</lastmod>'), 'sitemap.xml missing lastmod');

  assert.ok(netlifyToml.includes('publish = "public"'), 'netlify.toml missing publish dir');
  assert.ok(netlifyToml.includes('X-Frame-Options = "SAMEORIGIN"'), 'netlify.toml missing X-Frame-Options');
  assert.ok(netlifyToml.includes('X-Content-Type-Options = "nosniff"'), 'netlify.toml missing X-Content-Type-Options');
  assert.ok(netlifyToml.includes('Referrer-Policy = "strict-origin-when-cross-origin"'), 'netlify.toml missing Referrer-Policy');
  assert.ok(netlifyToml.includes('to = "/index.html"'), 'netlify.toml missing SPA fallback');

  for (const rel of ['favicon.svg', 'favicon.png', 'og-image.png', '9d4c2b81f3a64e75b801c2d9e4f7a6b3.txt']) {
    const p = path.join(PUBLIC, rel);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 0, `Missing or empty public/${rel}`);
  }
});
