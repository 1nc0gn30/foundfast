(() => {
  'use strict';

  const GEO_REGEX = '^(\\S+\\s+){7,}\\S+$';

  /* ---------- Interactive Vertical Speed & AI Telemetry Switcher ---------- */
  const VERTICAL_DATA = {
    hvac: { lh: '49 → 98', lcp: '5.4s → 0.9s', weight: '-91%', note: '4.8 MB → 420 KB' },
    dental: { lh: '54 → 99', lcp: '4.6s → 0.8s', weight: '-87%', note: '3.6 MB → 468 KB' },
    roofing: { lh: '40 → 98', lcp: '6.1s → 1.0s', weight: '-88%', note: '5.2 MB → 610 KB' },
    saas: { lh: '63 → 100', lcp: '3.4s → 0.7s', weight: '-84%', note: '2.4 MB → 380 KB' }
  };
  const verticalBtns = Array.from(document.querySelectorAll('[data-vertical]'));
  const telLh = document.getElementById('tel-lh');
  const telLcp = document.getElementById('tel-lcp');
  const telWeight = document.getElementById('tel-weight');
  const telNote = document.getElementById('tel-note');
  if (verticalBtns.length && telLh) {
    verticalBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-vertical');
        const data = VERTICAL_DATA[key];
        if (!data) return;
        verticalBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        telLh.textContent = data.lh;
        if (telLcp) telLcp.textContent = data.lcp;
        if (telWeight) telWeight.textContent = data.weight;
        if (telNote) telNote.textContent = data.note;
      });
    });
  }

  /* ---------- Mobile Nav ---------- */
  const menuBtn = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- On-Demand MP4 Showcase Players (Zero Initial Payload) ---------- */
  const PLAY_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  const PAUSE_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';

  function setupVideoPlayer({ videoId, buttonId, externalBtnId, playLabel, pauseLabel }) {
    const video = document.getElementById(videoId);
    const btn = document.getElementById(buttonId);
    const extBtn = externalBtnId ? document.getElementById(externalBtnId) : null;
    if (!video || !btn) return;
    const stage = video.closest('.media-stage');

    function syncState(playing) {
      if (stage) stage.classList.toggle('is-playing', playing);
      btn.setAttribute('aria-pressed', String(playing));
      const iconWrap = btn.querySelector('.play-icon-circle');
      const labelEl = btn.querySelector('.play-label');
      if (iconWrap) iconWrap.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
      if (labelEl) labelEl.textContent = playing ? pauseLabel : playLabel;
      if (extBtn) {
        extBtn.setAttribute('aria-pressed', String(playing));
        const extSpan = extBtn.querySelector('span');
        if (extSpan) extSpan.textContent = playing ? pauseLabel : 'Watch 10s Commercial';
      }
    }

    async function togglePlayback() {
      if (video.paused) {
        try {
          video.muted = false;
          await video.play();
          syncState(true);
        } catch {
          try {
            video.muted = true;
            await video.play();
            syncState(true);
          } catch {
            syncState(false);
          }
        }
      } else {
        video.pause();
        syncState(false);
      }
    }

    btn.addEventListener('click', togglePlayback);
    if (extBtn) {
      extBtn.addEventListener('click', () => {
        if (stage) {
          stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        togglePlayback();
      });
    }
    video.addEventListener('pause', () => syncState(false));
    video.addEventListener('ended', () => syncState(false));
  }

  setupVideoPlayer({
    videoId: 'hero-video',
    buttonId: 'hero-play-btn',
    externalBtnId: 'hero-reel-cta',
    playLabel: 'Play Commercial (Sound On)',
    pauseLabel: 'Pause Commercial'
  });

  setupVideoPlayer({
    videoId: 'ai-video',
    buttonId: 'ai-play-btn',
    playLabel: 'Play Client Spot (10s)',
    pauseLabel: 'Pause Spot'
  });

  /* ---------- Tier Pre-Selection ---------- */
  const tierSelect = document.getElementById('tier');
  const urlInput = document.getElementById('website_url');
  document.querySelectorAll('[data-select-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-select-tier');
      if (tierSelect && value) {
        tierSelect.value = value;
      }
      if (urlInput) {
        setTimeout(() => urlInput.focus({ preventScroll: true }), 250);
      }
    });
  });

  /* ---------- Tool Tabs ---------- */
  const tabBtns = Array.from(document.querySelectorAll('[role="tab"]'));
  const tabPanels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function activateTab(targetId) {
    tabBtns.forEach((btn) => {
      const selected = btn.getAttribute('aria-controls') === targetId;
      btn.setAttribute('aria-selected', String(selected));
      btn.setAttribute('tabindex', selected ? '0' : '-1');
    });
    tabPanels.forEach((panel) => {
      panel.hidden = panel.id !== targetId;
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn.getAttribute('aria-controls')));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const idx = tabBtns.indexOf(btn);
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length;
        tabBtns[nextIdx].focus();
        activateTab(tabBtns[nextIdx].getAttribute('aria-controls'));
      }
    });
  });

  /* ---------- Clipboard Utility ---------- */
  async function copyText(text, buttonEl, labelAfter = 'Copied') {
    const original = buttonEl.textContent;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      buttonEl.textContent = labelAfter;
      window.setTimeout(() => {
        buttonEl.textContent = original;
      }, 1800);
    } catch {
      buttonEl.textContent = 'Select & Copy';
      window.setTimeout(() => {
        buttonEl.textContent = original;
      }, 1800);
    }
  }

  /* ---------- Tab 1: Real Client-Side HTML & AI Search Analyzer ---------- */
  const htmlInput = document.getElementById('html-input');
  const analyzeBtn = document.getElementById('analyze-html-btn');
  const sampleLocalBtn = document.getElementById('load-sample-local');
  const sampleCleanBtn = document.getElementById('load-sample-clean');
  const copyChecklistBtn = document.getElementById('copy-checklist-btn');
  const scoreValueEl = document.getElementById('score-value');
  const scoreArcEl = document.getElementById('score-arc');
  const scoreGradeEl = document.getElementById('score-grade');
  const scoreSummaryEl = document.getElementById('score-summary');
  const checksListEl = document.getElementById('checks-list');

  const SAMPLE_LOCAL_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Home - Suncoast Roof Pros</title>
  <meta name="description" content="We fix roofs.">
</head>
<body>
  <header>
    <img src="/logo.png">
    <h1>Welcome</h1>
    <h1>Roofing &amp; Storm Repair</h1>
  </header>
  <main>
    <img src="/crew.jpg" alt="">
    <p>Call us for roof repair and storm inspections.</p>
  </main>
</body>
</html>`;

  const SAMPLE_CLEAN_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Roof Repair & Storm Inspection Experts | Suncoast Roof</title>
  <meta name="description" content="Licensed roof repair and storm replacement with same-week inspections, flat written estimates, and 10-year workmanship coverage.">
  <link rel="canonical" href="https://suncoastroof.example/">
  <meta property="og:title" content="Roof Repair & Storm Inspection Experts | Suncoast Roof">
  <meta property="og:description" content="Licensed roof repair and storm replacement with same-week inspections and written estimates.">
  <meta property="og:image" content="https://suncoastroof.example/og.png">
  <meta property="og:url" content="https://suncoastroof.example/">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "name": "Suncoast Storm Roofing",
        "telephone": "+1-813-555-0142",
        "areaServed": "Tampa, FL"
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "How fast can you inspect a roof leak after a storm?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Most leak inspections are scheduled within 24 to 48 hours with photo documentation."
            }
          }
        ]
      }
    ]
  }
  </script>
</head>
<body>
  <main>
    <h1>Roof Repair &amp; Storm Inspection Specialists</h1>
    <img src="/crew.jpg" alt="Suncoast Storm Roofing crew inspecting architectural shingles">
  </main>
</body>
</html>`;

  let lastChecklistText = '';

  function collectJsonLdTypes(node, typesSet, faqCountRef) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((item) => collectJsonLdTypes(item, typesSet, faqCountRef));
      return;
    }
    if (node['@type']) {
      const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
      types.forEach((t) => {
        if (typeof t === 'string') {
          typesSet.add(t);
          if (t === 'FAQPage' && Array.isArray(node.mainEntity)) {
            faqCountRef.count += node.mainEntity.length;
          }
        }
      });
    }
    if (Array.isArray(node['@graph'])) {
      collectJsonLdTypes(node['@graph'], typesSet, faqCountRef);
    }
  }

  function analyzeHtml(rawHtml) {
    const trimmed = (rawHtml || '').trim();
    if (!trimmed) {
      return {
        score: 0,
        grade: 'Paste HTML to Score',
        summary: 'Paste raw page source or load a sample template to run all 9 checks locally.',
        checks: []
      };
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, 'text/html');
    const checks = [];
    let score = 0;

    // 1. Title tag (50-60 optimal) - 12 pts
    const titleEl = doc.querySelector('title');
    const titleText = titleEl ? titleEl.textContent.trim() : '';
    const titleLen = titleText.length;
    if (titleLen >= 50 && titleLen <= 60) {
      score += 12;
      checks.push({ status: 'pass', title: `Title tag (${titleLen} chars)`, detail: `Optimal 50–60 char range: "${titleText}"` });
    } else if (titleLen > 0) {
      score += 6;
      checks.push({
        status: 'warn',
        title: `Title tag (${titleLen} chars — target 50–60)`,
        detail: titleLen < 50 ? 'Too short: add primary service + location.' : 'Too long: Google may truncate after ~60 characters.'
      });
    } else {
      checks.push({ status: 'fail', title: 'Missing <title> tag', detail: 'Add a 50–60 character <title> describing your service and location.' });
    }

    // 2. Meta description (140-158 optimal) - 12 pts
    const descEl = doc.querySelector('meta[name="description" i]');
    const descText = descEl ? (descEl.getAttribute('content') || '').trim() : '';
    const descLen = descText.length;
    if (descLen >= 140 && descLen <= 158) {
      score += 12;
      checks.push({ status: 'pass', title: `Meta description (${descLen} chars)`, detail: 'Hits the 140–158 character SERP sweet spot.' });
    } else if (descLen > 0) {
      score += 5;
      checks.push({
        status: 'warn',
        title: `Meta description (${descLen} chars — target 140–158)`,
        detail: descLen < 140 ? 'Expand with concrete services, turnaround, and service area.' : 'Trim below 158 characters so search snippets do not cut off.'
      });
    } else {
      checks.push({ status: 'fail', title: 'Missing meta description', detail: 'Add <meta name="description" content="..."> between 140 and 158 characters.' });
    }

    // 3. Single H1 - 10 pts
    const h1s = Array.from(doc.querySelectorAll('h1'));
    if (h1s.length === 1 && h1s[0].textContent.trim().length > 0) {
      score += 10;
      checks.push({ status: 'pass', title: 'Single <h1> heading', detail: `Clear primary heading: "${h1s[0].textContent.trim().slice(0, 64)}"` });
    } else if (h1s.length > 1) {
      score += 4;
      checks.push({ status: 'warn', title: `${h1s.length} <h1> tags detected`, detail: 'Keep exactly one <h1> per page; demote secondary headings to <h2>.' });
    } else {
      checks.push({ status: 'fail', title: 'Missing <h1> heading', detail: 'Add one clear <h1> matching what buyers search.' });
    }

    // 4. Image alt coverage - 10 pts
    const imgs = Array.from(doc.querySelectorAll('img'));
    const missingAlt = imgs.filter((img) => {
      const alt = img.getAttribute('alt');
      return alt === null || alt.trim() === '';
    });
    if (imgs.length === 0) {
      score += 10;
      checks.push({ status: 'pass', title: 'Image alt attributes (0 images)', detail: 'No unlabelled <img> elements found.' });
    } else if (missingAlt.length === 0) {
      score += 10;
      checks.push({ status: 'pass', title: `Image alt coverage (${imgs.length}/${imgs.length})`, detail: 'Every <img> has descriptive non-empty alt text.' });
    } else {
      const ratio = Math.round(((imgs.length - missingAlt.length) / imgs.length) * 10);
      score += ratio;
      checks.push({
        status: 'fail',
        title: `${missingAlt.length} of ${imgs.length} images missing alt text`,
        detail: 'Add concise, descriptive alt attributes to every <img> for accessibility and image search.'
      });
    }

    // 5. Canonical link - 10 pts
    const canonical = doc.querySelector('link[rel="canonical" i]');
    const canonicalHref = canonical ? (canonical.getAttribute('href') || '').trim() : '';
    if (canonicalHref && /^https?:\/\//i.test(canonicalHref)) {
      score += 10;
      checks.push({ status: 'pass', title: 'Absolute canonical URL', detail: canonicalHref });
    } else if (canonicalHref) {
      score += 5;
      checks.push({ status: 'warn', title: 'Relative canonical URL', detail: 'Use a full https:// canonical URL to prevent duplicate-indexing splits.' });
    } else {
      checks.push({ status: 'fail', title: 'Missing <link rel="canonical">', detail: 'Add an absolute canonical link in <head>.' });
    }

    // 6. Viewport meta - 10 pts
    const viewport = doc.querySelector('meta[name="viewport" i]');
    const vpContent = viewport ? (viewport.getAttribute('content') || '') : '';
    if (vpContent.includes('width=device-width')) {
      score += 10;
      checks.push({ status: 'pass', title: 'Mobile viewport configured', detail: vpContent });
    } else {
      checks.push({ status: 'fail', title: 'Missing mobile viewport meta', detail: 'Add <meta name="viewport" content="width=device-width, initial-scale=1.0">.' });
    }

    // 7. OpenGraph social tags - 10 pts
    const ogReq = ['og:title', 'og:description', 'og:image', 'og:url'];
    const ogPresent = ogReq.filter((prop) => {
      const el = doc.querySelector(`meta[property="${prop}" i]`);
      return el && (el.getAttribute('content') || '').trim().length > 0;
    });
    if (ogPresent.length === ogReq.length) {
      score += 10;
      checks.push({ status: 'pass', title: 'OpenGraph tags complete (4/4)', detail: 'og:title, og:description, og:image, and og:url present.' });
    } else if (ogPresent.length > 0) {
      score += 5;
      const missing = ogReq.filter((p) => !ogPresent.includes(p)).join(', ');
      checks.push({ status: 'warn', title: `OpenGraph partial (${ogPresent.length}/4)`, detail: `Missing: ${missing}` });
    } else {
      checks.push({ status: 'fail', title: 'Missing OpenGraph tags', detail: 'Add og:title, og:description, og:image (1200×630), and og:url.' });
    }

    // 8 & 9. JSON-LD LocalBusiness & FAQPage - 13 pts each (26 pts total)
    const ldScripts = Array.from(doc.querySelectorAll('script[type="application/ld+json" i]'));
    const typesFound = new Set();
    const faqCountRef = { count: 0 };
    let invalidJsonCount = 0;

    ldScripts.forEach((script) => {
      try {
        const parsed = JSON.parse(script.textContent || '');
        collectJsonLdTypes(parsed, typesFound, faqCountRef);
      } catch {
        invalidJsonCount += 1;
      }
    });

    const localTypes = ['LocalBusiness', 'ProfessionalService', 'HomeAndConstructionBusiness', 'RoofingContractor', 'Plumber', 'HVACBusiness', 'AutoRepair', 'Dentist', 'LegalService', 'MedicalBusiness', 'Restaurant'];
    const hasLocal = localTypes.some((t) => typesFound.has(t));
    if (hasLocal) {
      score += 13;
      checks.push({ status: 'pass', title: 'LocalBusiness JSON-LD detected', detail: `Parsed valid structured data (${Array.from(typesFound).join(', ')}).` });
    } else {
      checks.push({
        status: 'fail',
        title: 'Missing LocalBusiness JSON-LD',
        detail: invalidJsonCount > 0 ? 'Found invalid JSON-LD syntax. Fix JSON formatting and include LocalBusiness.' : '56% of audited sites miss this — generate one in Tab 2.'
      });
    }

    if (typesFound.has('FAQPage')) {
      score += 13;
      checks.push({
        status: 'pass',
        title: `FAQPage JSON-LD detected (${faqCountRef.count || 1} Q&As)`,
        detail: 'Ready for Google AI Overviews and answer-engine extraction.'
      });
    } else {
      checks.push({
        status: 'fail',
        title: 'Missing FAQPage JSON-LD',
        detail: '84% of audited sites skip FAQPage Schema. Use Tab 2 to generate copy-paste JSON-LD.'
      });
    }

    let grade = 'Needs Speed & GEO Fixes';
    if (score >= 90) grade = 'AI-Search Ready';
    else if (score >= 70) grade = 'Solid Base — Quick Wins Open';
    else if (score >= 45) grade = 'Visible Gaps Hurting Rankings';

    const failing = checks.filter((c) => c.status !== 'pass').length;
    const summary = failing === 0
      ? 'All 9 core HTML, accessibility, and AI-search Schema checks passed.'
      : `${failing} concrete item${failing === 1 ? '' : 's'} to fix before pushing via IndexNow.`;

    return { score, grade, summary, checks };
  }

  function renderAnalysis(result) {
    if (!scoreValueEl || !checksListEl) return;
    scoreValueEl.textContent = String(result.score);
    scoreGradeEl.textContent = result.grade;
    scoreSummaryEl.textContent = result.summary;

    const circumference = 2 * Math.PI * 36;
    const offset = circumference * (1 - result.score / 100);
    if (scoreArcEl) {
      scoreArcEl.style.strokeDasharray = String(circumference);
      scoreArcEl.style.strokeDashoffset = String(offset);
      const strokeColor = result.score >= 85 ? 'var(--emerald)' : result.score >= 55 ? 'var(--amber)' : 'var(--danger)';
      scoreArcEl.style.stroke = strokeColor;
      scoreValueEl.style.color = strokeColor;
    }

    checksListEl.innerHTML = '';
    const checklistLines = [`FoundFast Pre-Check Score: ${result.score}/100 (${result.grade})`];

    result.checks.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'check-item';
      const badgeClass = item.status === 'pass' ? 'check-pass' : item.status === 'warn' ? 'check-warn' : 'check-fail';
      const badgeLabel = item.status === 'pass' ? 'PASS' : item.status === 'warn' ? 'WARN' : 'FIX';
      li.innerHTML = `
        <span class="check-badge ${badgeClass}">${badgeLabel}</span>
        <div>
          <span class="check-title"></span>
          <span class="check-detail"></span>
        </div>`;
      li.querySelector('.check-title').textContent = item.title;
      li.querySelector('.check-detail').textContent = item.detail;
      checksListEl.appendChild(li);
      checklistLines.push(`[${badgeLabel}] ${item.title} — ${item.detail}`);
    });

    lastChecklistText = checklistLines.join('\n');
  }

  if (analyzeBtn && htmlInput) {
    analyzeBtn.addEventListener('click', () => renderAnalysis(analyzeHtml(htmlInput.value)));
    if (sampleLocalBtn) {
      sampleLocalBtn.addEventListener('click', () => {
        htmlInput.value = SAMPLE_LOCAL_HTML;
        renderAnalysis(analyzeHtml(htmlInput.value));
      });
    }
    if (sampleCleanBtn) {
      sampleCleanBtn.addEventListener('click', () => {
        htmlInput.value = SAMPLE_CLEAN_HTML;
        renderAnalysis(analyzeHtml(htmlInput.value));
      });
    }
    if (copyChecklistBtn) {
      copyChecklistBtn.addEventListener('click', () => {
        if (!lastChecklistText) {
          renderAnalysis(analyzeHtml(htmlInput.value));
        }
        copyText(lastChecklistText, copyChecklistBtn, 'Checklist Copied');
      });
    }
    let analyzerBooted = false;
    function bootAnalyzer() {
      if (analyzerBooted) return;
      analyzerBooted = true;
      htmlInput.value = SAMPLE_LOCAL_HTML;
      renderAnalysis(analyzeHtml(SAMPLE_LOCAL_HTML));
    }
    const toolSection = document.getElementById('live-check');
    if (toolSection && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          bootAnalyzer();
          io.disconnect();
        }
      }, { rootMargin: '400px' });
      io.observe(toolSection);
    } else {
      bootAnalyzer();
    }
  }

  /* ---------- Tab 2: Copy-Paste Schema & GEO Regex Generator ---------- */
  const genName = document.getElementById('gen-name');
  const genCity = document.getElementById('gen-city');
  const genPhone = document.getElementById('gen-phone');
  const genUrl = document.getElementById('gen-url');
  const qaList = document.getElementById('qa-list');
  const addQaBtn = document.getElementById('add-qa-btn');
  const schemaPreview = document.getElementById('schema-preview');
  const copySchemaBtn = document.getElementById('copy-schema-btn');
  const copyRegexBtn = document.getElementById('copy-regex-btn');

  let qaEntries = [
    {
      q: 'How fast can you respond to a service call?',
      a: 'We confirm appointments within 2 business hours and offer same-week service with transparent arrival windows.'
    },
    {
      q: 'Do you provide written flat-rate pricing before starting work?',
      a: 'Yes. Every project starts with a written scope and flat price with zero hidden fees or monthly contracts.'
    }
  ];

  function buildSchemaScript() {
    const bizName = (genName?.value || 'Apex Air & Heating').trim();
    const city = (genCity?.value || 'Austin, TX').trim();
    const phone = (genPhone?.value || '(512) 555-0194').trim();
    const url = (genUrl?.value || 'https://yourbusiness.com').trim();

    const validQas = qaEntries
      .filter((item) => item.q.trim() && item.a.trim())
      .map((item) => ({
        '@type': 'Question',
        name: item.q.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a.trim()
        }
      }));

    const payload = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LocalBusiness',
          name: bizName,
          url,
          telephone: phone,
          areaServed: city
        },
        {
          '@type': 'FAQPage',
          mainEntity: validQas
        }
      ]
    };

    const output = `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`;
    if (schemaPreview) {
      schemaPreview.textContent = output;
    }
    return output;
  }

  function renderQaInputs() {
    if (!qaList) return;
    qaList.innerHTML = '';
    qaEntries.forEach((entry, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'qa-card';

      const head = document.createElement('div');
      head.className = 'qa-card-head';
      head.innerHTML = `<span>BUYER Q&A #${idx + 1}</span>`;
      if (qaEntries.length > 1) {
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'qa-remove';
        rm.textContent = 'Remove';
        rm.addEventListener('click', () => {
          qaEntries.splice(idx, 1);
          renderQaInputs();
          buildSchemaScript();
        });
        head.appendChild(rm);
      }

      const qLabel = document.createElement('label');
      qLabel.className = 'field-label';
      qLabel.setAttribute('for', `qa-q-${idx}`);
      qLabel.textContent = 'Question';

      const qInput = document.createElement('input');
      qInput.type = 'text';
      qInput.id = `qa-q-${idx}`;
      qInput.className = 'input';
      qInput.value = entry.q;
      qInput.style.marginBottom = '10px';
      qInput.addEventListener('input', () => {
        qaEntries[idx].q = qInput.value;
        buildSchemaScript();
      });

      const aLabel = document.createElement('label');
      aLabel.className = 'field-label';
      aLabel.setAttribute('for', `qa-a-${idx}`);
      aLabel.textContent = 'Direct Answer';

      const aInput = document.createElement('textarea');
      aInput.id = `qa-a-${idx}`;
      aInput.className = 'textarea';
      aInput.rows = 2;
      aInput.value = entry.a;
      aInput.addEventListener('input', () => {
        qaEntries[idx].a = aInput.value;
        buildSchemaScript();
      });

      wrap.append(head, qLabel, qInput, aLabel, aInput);
      qaList.appendChild(wrap);
    });
  }

  if (qaList) {
    let qaBooted = false;
    function bootQa() {
      if (qaBooted) return;
      qaBooted = true;
      renderQaInputs();
      buildSchemaScript();
    }
    const genTabBtn = document.getElementById('tab-generator');
    if (genTabBtn) {
      genTabBtn.addEventListener('click', bootQa, { once: true });
    }
    const toolSectionQa = document.getElementById('live-check');
    if (toolSectionQa && 'IntersectionObserver' in window) {
      const ioQa = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          bootQa();
          ioQa.disconnect();
        }
      }, { rootMargin: '400px' });
      ioQa.observe(toolSectionQa);
    } else {
      bootQa();
    }
    [genName, genCity, genPhone, genUrl].forEach((el) => {
      if (el) el.addEventListener('input', buildSchemaScript);
    });
    if (addQaBtn) {
      addQaBtn.addEventListener('click', () => {
        if (qaEntries.length >= 6) return;
        qaEntries.push({ q: '', a: '' });
        renderQaInputs();
        buildSchemaScript();
      });
    }
    if (copySchemaBtn) {
      copySchemaBtn.addEventListener('click', () => copyText(buildSchemaScript(), copySchemaBtn, 'JSON-LD Copied'));
    }
  }

  if (copyRegexBtn) {
    copyRegexBtn.addEventListener('click', () => copyText(GEO_REGEX, copyRegexBtn, 'Regex Copied'));
  }

  /* ---------- Netlify Form Submission ---------- */
  const auditForm = document.getElementById('audit-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('audit-submit-btn');

  if (auditForm && formStatus) {
    auditForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      formStatus.className = 'form-status';
      formStatus.textContent = '';

      const formData = new FormData(auditForm);
      const rawUrl = String(formData.get('website_url') || '').trim();
      if (rawUrl && !/^https?:\/\//i.test(rawUrl)) {
        formData.set('website_url', `https://${rawUrl}`);
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending Request…';
      }

      try {
        const body = new URLSearchParams();
        for (const [key, val] of formData.entries()) {
          body.append(key, String(val));
        }

        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString()
        });

        if (res.ok) {
          formStatus.className = 'form-status is-success';
          formStatus.textContent = 'Received. Your Speed & AI Search Snapshot PDF is queued — expect delivery to your inbox within 24 hours. Need faster turnaround? Call or text (948) 204-7987.';
          auditForm.reset();
        } else {
          throw new Error(`HTTP ${res.status}`);
        }
      } catch {
        formStatus.className = 'form-status is-error';
        formStatus.textContent = 'Could not submit right now. Text your domain URL directly to (948) 204-7987 and we will run your free snapshot today.';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Request Free Domain Snapshot';
        }
      }
    });
  }
})();
