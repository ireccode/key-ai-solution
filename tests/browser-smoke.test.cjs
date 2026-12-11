const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

const projectRoot = path.resolve(__dirname, '..');
const siteUrl = pathToFileURL(path.join(projectRoot, 'index.html')).href;
let browser;

before(async () => {
  browser = await chromium.launch({
    executablePath: process.env.SCROLLCRAFT_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--disable-features=PointerLockOptions'],
  });
});

after(async () => {
  if (browser) await browser.close();
});

async function assertState(page, state, headline, ctaLabel, ctaUrl, subjectFile, backgroundFile, mobileFile) {
  await page.waitForFunction((expectedState) => {
    const root = document.querySelector('[data-industry-root]');
    return root && root.dataset.industryState === expectedState;
  }, state);
  assert.equal(await page.locator('[data-industry-headline]').textContent(), headline);
  assert.equal(await page.locator('[data-industry-cta]').textContent(), ctaLabel);
  assert.equal(await page.locator('[data-industry-cta]').getAttribute('href'), ctaUrl);
  assert.equal(await page.locator('[data-industry-image]').getAttribute('src'), subjectFile);
  assert.equal(await page.locator('[data-industry-root]').getAttribute('data-industry-background'), backgroundFile);
  assert.equal(await page.locator('[data-industry-root]').getAttribute('data-industry-mobile'), mobileFile);
  assert.equal(await page.locator(`[data-industry-switcher] [data-industry="${state}"]`).getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('[data-industry-benefit]').count(), 3);
}

test('neutral and industry states expose complete layered heroes with visible copy and approved scene assets', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());

  const states = [
    { name: 'neutral', hash: '', cta: 'https://orchestrator.keyaisolution.com/l/a9VofTRT1yQhQyBqSAJo/home', subject: 'images/logo.webp', background: '', mobile: 'images/logo.webp' },
    { name: 'property', hash: '#property', cta: 'https://app.keyaisolution.com/l/uzw5LNpMphHxIUbzsYgX/leadstack', subject: 'assets/hero/kao-property-management-subject.webp', background: 'assets/hero/kao-property-management-bg-only.webp', mobile: 'assets/hero/kao-property-management-mobile.webp' },
    { name: 'automotive', hash: '#automotive', cta: 'https://app.keyaisolution.com/l/FwAu53UbTSdmtuDujY5V/automotogrow', subject: 'assets/hero/kao-automotive-subject.webp', background: 'assets/hero/kao-automotive-bg.webp', mobile: 'assets/hero/kao-automotive-mobile.webp' },
    { name: 'construction', hash: '#construction', cta: 'https://app.keyaisolution.com/l/zwSo4Dhsh6BkYxodmIO3/construction', subject: 'assets/hero/kao-construction-subject.webp', background: 'assets/hero/kao-construction-bg.webp', mobile: 'assets/hero/kao-construction-mobile.webp' },
  ];

  try {
    for (const state of states) {
      await page.goto(`${siteUrl}${state.hash}`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction((expectedState) => {
        const root = document.querySelector('[data-industry-root]');
        return root && root.dataset.industryState === expectedState;
      }, state.name);

      for (const plane of ['background', 'subject', 'foreground']) {
        const layer = page.locator(`[data-hero-layer="${plane}"]`);
        assert.equal(await layer.count(), 1, `${state.name} hero has one ${plane} plane`);
        assert.equal(await layer.isVisible(), true, `${state.name} ${plane} plane is visible`);
        const box = await layer.boundingBox();
        assert.ok(box && box.width > 0 && box.height > 0, `${state.name} ${plane} plane has visible dimensions`);
      }

      assert.ok(await page.locator('[data-hero-layer="foreground"] svg path').count() > 0, `${state.name} foreground contains an SVG line`);
      assert.equal(await page.locator('[data-industry-headline]').isVisible(), true, `${state.name} headline is visible`);
      await page.waitForSelector('html.sc-ready');
      for (const copy of ['[data-industry-headline]', '[data-industry-supporting-copy]']) {
        const element = page.locator(copy);
        assert.ok(await element.getAttribute('data-sc-cue') !== null, `${state.name} hero copy is included in rendered contrast sampling`);
        assert.ok(Number(await element.evaluate((node) => getComputedStyle(node).opacity)) >= 0.99, `${state.name} hero copy remains fully visible at opening`);
      }
      const cta = page.locator('[data-industry-cta]');
      assert.equal(await cta.isVisible(), true, `${state.name} CTA is visible`);
      assert.equal(await cta.getAttribute('href'), state.cta, `${state.name} CTA keeps its approved destination`);
      assert.equal(await page.locator('[data-industry-image]').getAttribute('src'), state.subject, `${state.name} subject uses its independent layer`);
      assert.equal(await page.locator('[data-industry-root]').getAttribute('data-industry-background'), state.background);
      assert.equal(await page.locator('[data-industry-root]').getAttribute('data-industry-mobile'), state.mobile);
      if (state.background) {
        const backgroundImage = await page.locator('[data-hero-layer="background"]').evaluate((element) => getComputedStyle(element).backgroundImage);
        assert.ok(backgroundImage.includes(state.background), `${state.name} background uses the matching WebP plate`);
        assert.ok(backgroundImage.includes(new URL(state.background, page.url()).href), `${state.name} background resolves from the page URL, not the stylesheet directory`);
      }
      assert.equal(await page.locator('[data-industry-image]').evaluate((image) => image.complete && image.naturalWidth > 0), true, `${state.name} subject image is decoded`);
    }
  } finally {
    await page.close();
  }
});

test('desktop hero preserves the full scene composition and moves on scroll', async () => {
  const page = await browser.newPage({ viewport: { width: 1623, height: 775 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());

  try {
    await page.goto(`${siteUrl}#construction`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('[data-industry-root]')?.dataset.industryState === 'construction');
    await page.waitForSelector('html.sc-ready');
    const initial = await page.evaluate(() => {
      const visual = document.querySelector('.hero-visual');
      const image = document.querySelector('[data-hero-layer="subject"]');
      const background = document.querySelector('[data-hero-layer="background"]');
      return {
        ratio: visual.getBoundingClientRect().width / visual.getBoundingClientRect().height,
        fit: getComputedStyle(image).objectFit,
        imageReady: image.complete && image.naturalWidth > 0,
        backgroundTransform: getComputedStyle(background).transform,
        subjectTransform: getComputedStyle(image).transform,
      };
    });
    await page.evaluate(() => scrollTo(0, 360));
    await page.waitForTimeout(120);
    const moved = await page.evaluate(() => ({
      backgroundTransform: getComputedStyle(document.querySelector('[data-hero-layer="background"]')).transform,
      subjectTransform: getComputedStyle(document.querySelector('[data-hero-layer="subject"]')).transform,
    }));
    const yTranslation = (transform) => {
      if (transform === 'none') return 0;
      const matrix = transform.match(/^matrix(3d)?\(([^)]+)\)$/);
      assert.ok(matrix, `browser returned a CSS matrix: ${transform}`);
      const values = matrix[2].split(',').map(Number);
      return matrix[1] ? values[13] : values[5];
    };

    assert.ok(initial.ratio >= 1.65 && initial.ratio <= 1.9, `desktop scene remains close to its 16:9 source, got ${initial.ratio}`);
    assert.equal(initial.fit, 'contain', 'transparent subject is not cropped to fill a mismatched panel');
    assert.equal(initial.imageReady, true);
    assert.ok(Math.abs(yTranslation(moved.backgroundTransform) - yTranslation(initial.backgroundTransform)) >= 4,
      'background shows a perceptible scroll-parallax shift');
    assert.ok(Math.abs(yTranslation(moved.subjectTransform) - yTranslation(initial.subjectTransform)) >= 4,
      'subject moves independently from the background');
  } finally {
    await page.close();
  }
});

test('Automotive hero scrubs from light lines through the background to the full scene', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());

  try {
    await page.goto(`${siteUrl}#automotive`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('[data-industry-root]')?.dataset.industryState === 'automotive');
    await page.waitForSelector('html.sc-ready');
    await page.waitForFunction(() => Number(document.querySelector('.hero').style.getPropertyValue('--automotive-lines-opacity')) === 1);
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });

    const layers = page.locator('[data-automotive-scroll-layer]');
    assert.equal(await layers.count(), 2, 'both Automotive transition planes are present');
    assert.equal(await page.locator('[data-automotive-scroll-layer="lines"]').getAttribute('src'), 'assets/hero/kao-automotive-light-lines.jpeg');
    assert.equal(await page.locator('[data-automotive-scroll-layer="composite"]').getAttribute('src'), 'assets/hero/kao-automotive-all.jpeg');
    assert.equal(await page.locator('[data-automotive-scroll-layer]').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth === 1344)), true);

    const hero = page.locator('.hero');
    const opening = await hero.evaluate((element) => ({
      progress: Number(element.dataset.automotiveHeroProgress),
      lines: Number(element.style.getPropertyValue('--automotive-lines-opacity')),
      base: Number(element.style.getPropertyValue('--automotive-base-opacity')),
      composite: Number(element.style.getPropertyValue('--automotive-composite-opacity')),
    }));
    assert.equal(opening.progress, 0);
    assert.equal(opening.lines, 1);
    assert.equal(opening.base, 1);
    assert.equal(opening.composite, 0);

    const targetProgress = 0.72;
    await page.evaluate((progress) => {
      const heroElement = document.querySelector('.hero');
      const top = heroElement.getBoundingClientRect().top + window.scrollY;
      const travel = Math.min(heroElement.offsetHeight, window.innerHeight) * 0.36;
      window.scrollTo(0, top + travel * progress);
    }, targetProgress);
    await page.waitForFunction(() => Math.abs(Number(document.querySelector('.hero').dataset.automotiveHeroProgress) - 0.72) < 0.02);
    const middle = await hero.evaluate((element) => ({
      progress: Number(element.dataset.automotiveHeroProgress),
      lines: Number(element.style.getPropertyValue('--automotive-lines-opacity')),
      base: Number(element.style.getPropertyValue('--automotive-base-opacity')),
      composite: Number(element.style.getPropertyValue('--automotive-composite-opacity')),
      dashOffset: Number.parseFloat(element.querySelector('[data-line-scene="automotive"] [data-orchestrator-path]').style.strokeDashoffset),
      dashLength: Number.parseFloat(element.querySelector('[data-line-scene="automotive"] [data-orchestrator-path]').style.strokeDasharray),
    }));
    assert.ok(middle.lines < 0.01);
    assert.ok(middle.base > 0.2 && middle.base < 0.8, `background plane is partway through its fade: ${middle.base}`);
    assert.ok(middle.composite > 0.2 && middle.composite < 0.8, `full scene is partway through its fade: ${middle.composite}`);
    assert.ok(middle.dashOffset > 0 && middle.dashOffset < middle.dashLength, 'yellow SVG path is partially drawn');

    await page.evaluate(() => {
      const heroElement = document.querySelector('.hero');
      const top = heroElement.getBoundingClientRect().top + window.scrollY;
      const travel = Math.min(heroElement.offsetHeight, window.innerHeight) * 0.36;
      window.scrollTo(0, top + travel);
    });
    await page.waitForFunction(() => Number(document.querySelector('.hero').dataset.automotiveHeroProgress) === 1);
    const resolved = await hero.evaluate((element) => ({
      base: Number(element.style.getPropertyValue('--automotive-base-opacity')),
      composite: Number(element.style.getPropertyValue('--automotive-composite-opacity')),
      dashOffset: Number.parseFloat(element.querySelector('[data-line-scene="automotive"] [data-orchestrator-path]').style.strokeDashoffset),
    }));
    assert.equal(resolved.base, 0);
    assert.equal(resolved.composite, 1);
    assert.equal(resolved.dashOffset, 0);
    const finalHeroBox = await hero.boundingBox();
    assert.ok(finalHeroBox.y + finalHeroBox.height > 0.35 * 900, 'the resolved composite remains comfortably on screen');

    await page.evaluate((progress) => {
      const heroElement = document.querySelector('.hero');
      const top = heroElement.getBoundingClientRect().top + window.scrollY;
      const travel = Math.min(heroElement.offsetHeight, window.innerHeight) * 0.36;
      window.scrollTo(0, top + travel * progress);
    }, targetProgress);
    await page.waitForFunction(() => Math.abs(Number(document.querySelector('.hero').dataset.automotiveHeroProgress) - 0.72) < 0.02);
    assert.ok(await hero.evaluate((element) => Number(element.style.getPropertyValue('--automotive-base-opacity')) > 0.2), 'reverse scroll restores the layered scene');
  } finally {
    await page.close();
  }

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  try {
    await mobile.goto(`${siteUrl}#automotive`, { waitUntil: 'domcontentloaded' });
    await mobile.waitForFunction(() => document.querySelector('[data-industry-root]')?.dataset.industryState === 'automotive');
    assert.equal(await mobile.locator('[data-industry-image]').evaluate((image) => image.currentSrc.endsWith('/assets/hero/kao-automotive-mobile.webp')), true);
    assert.equal(await mobile.locator('[data-automotive-scroll-layer]').evaluateAll((images) => images.every((image) => getComputedStyle(image).display === 'none' && !image.hasAttribute('src'))), true);

    await reduced.goto(`${siteUrl}#automotive`, { waitUntil: 'domcontentloaded' });
    await reduced.waitForFunction(() => document.querySelector('[data-industry-root]')?.dataset.industryState === 'automotive');
    await reduced.waitForSelector('html.sc-ready');
    await reduced.waitForFunction(() => Number(document.querySelector('.hero').dataset.automotiveHeroProgress) === 1);
    const staticState = await reduced.locator('.hero').evaluate((element) => ({
      progress: Number(element.dataset.automotiveHeroProgress),
      base: Number(element.style.getPropertyValue('--automotive-base-opacity')),
      composite: Number(element.style.getPropertyValue('--automotive-composite-opacity')),
      dashOffset: Number.parseFloat(element.querySelector('[data-line-scene="automotive"] [data-orchestrator-path]').style.strokeDashoffset),
    }));
    assert.equal(staticState.progress, 1);
    assert.equal(staticState.base, 0);
    assert.equal(staticState.composite, 1);
    assert.equal(staticState.dashOffset, 0);
  } finally {
    await mobile.close();
    await reduced.close();
  }
});

test('industry selection restores direct links and browser history without consuming ordinary anchors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(4000);
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.route(/^https?:\/\//, (route) => route.abort());
  await page.addInitScript(() => {
    Element.prototype.setPointerCapture = function setPointerCaptureNoOp() {};
    Document.prototype.exitPointerLock = function exitPointerLockNoOp() {};
  });

  try {
    await page.goto(`${siteUrl}#construction`, { waitUntil: 'domcontentloaded' });
    await assertState(
      page,
      'construction',
      'Quotes, follow-ups and site admin handled while you build.',
      'See the Construction stack',
      'https://app.keyaisolution.com/l/zwSo4Dhsh6BkYxodmIO3/construction',
      'assets/hero/kao-construction-subject.webp',
      'assets/hero/kao-construction-bg.webp',
      'assets/hero/kao-construction-mobile.webp',
    );

    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('[data-industry-switcher] [data-industry="construction"]').getAttribute('aria-pressed'), 'true');

    await page.evaluate(() => {
      document.querySelector('[data-industry="property"]').click();
      document.querySelector('[data-industry="construction"]').click();
    });
    await page.waitForFunction(() => !document.querySelector('[data-industry-root]').hasAttribute('aria-busy'));
    assert.equal(await page.locator('[data-industry-root]').getAttribute('data-industry-state'), 'construction');
    assert.equal(await page.locator('[data-industry-switcher] [data-industry="property"]').getAttribute('aria-pressed'), 'false');

    await page.locator('[data-industry-switcher] [data-industry="property"]').click();
    assert.equal(new URL(page.url()).hash, '#property');
    await assertState(
      page,
      'property',
      'Never miss an enquiry, inspection or maintenance request.',
      'See LeadStack',
      'https://app.keyaisolution.com/l/uzw5LNpMphHxIUbzsYgX/leadstack',
      'assets/hero/kao-property-management-subject.webp',
      'assets/hero/kao-property-management-bg-only.webp',
      'assets/hero/kao-property-management-mobile.webp',
    );

    await page.locator('[data-industry-switcher] [data-industry="automotive"]').click();
    assert.equal(new URL(page.url()).hash, '#automotive');
    await assertState(
      page,
      'automotive',
      'Turn missed calls into booked jobs.',
      'See AutoMotoGrow',
      'https://app.keyaisolution.com/l/FwAu53UbTSdmtuDujY5V/automotogrow',
      'assets/hero/kao-automotive-subject.webp',
      'assets/hero/kao-automotive-bg.webp',
      'assets/hero/kao-automotive-mobile.webp',
    );

    await page.goBack();
    await page.waitForFunction(() => location.hash === '#property');
    assert.equal(await page.locator('[data-industry-switcher] [data-industry="property"]').getAttribute('aria-pressed'), 'true');
    await page.goForward();
    await page.waitForFunction(() => location.hash === '#automotive');
    assert.equal(await page.locator('[data-industry-switcher] [data-industry="automotive"]').getAttribute('aria-pressed'), 'true');

    await page.goto(`${siteUrl}#about`, { waitUntil: 'domcontentloaded' });
    assert.equal(new URL(page.url()).hash, '#about');
    assert.equal(await page.locator('[data-industry-headline]').textContent(), 'Key AI Solutions for Business Growth');
    assert.equal(await page.locator('[data-industry-switcher] [aria-pressed="true"]').count(), 0);

    await page.goto(`${siteUrl}#not-an-industry`, { waitUntil: 'domcontentloaded' });
    assert.equal(new URL(page.url()).hash, '#not-an-industry');
    assert.equal(await page.locator('[data-industry-headline]').textContent(), 'Key AI Solutions for Business Growth');
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test('a failed alternate scene keeps the last complete hero and its working CTA', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());

  try {
    await page.goto(`${siteUrl}#property`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('[data-industry-root]')?.dataset.industryState === 'property');
    const initial = await page.evaluate(() => ({
      headline: document.querySelector('[data-industry-headline]').textContent,
      cta: document.querySelector('[data-industry-cta]').getAttribute('href'),
      background: document.querySelector('[data-industry-root]').getAttribute('data-industry-background'),
      subject: document.querySelector('[data-industry-image]').getAttribute('src'),
    }));

    await page.evaluate(() => {
      window.__pendingHeroImages = [];
      window.Image = class {
        constructor() {
          this.complete = false;
          this.naturalWidth = 0;
          window.__pendingHeroImages.push(this);
        }
        set src(value) { this._src = value; }
        get src() { return this._src; }
      };
      window.__failNextHeroImage = () => {
        const image = window.__pendingHeroImages.shift();
        image?.onerror?.(new Error('simulated blocked hero asset'));
      };
    });

    await page.locator('[data-industry-switcher] [data-industry="automotive"]').click();
    await page.waitForFunction(() => document.querySelector('[data-industry-root]')?.getAttribute('aria-busy') === 'true');
    const requestedAssets = await page.evaluate(() => window.__pendingHeroImages.map((image) => image.src));
    assert.deepEqual(requestedAssets.sort(), [
      'assets/hero/kao-automotive-bg.webp',
      'assets/hero/kao-automotive-light-lines.jpeg',
      'assets/hero/kao-automotive-all.jpeg',
      'assets/hero/kao-automotive-subject.webp',
    ].sort());
    assert.equal(await page.locator('[data-hero-layer="background"]').count(), 1);
    assert.equal(await page.locator('[data-hero-layer="subject"]').count(), 1);
    assert.equal(await page.locator('[data-industry-root]').getAttribute('data-industry-state'), 'property');
    assert.equal(await page.locator('[data-industry-headline]').textContent(), initial.headline);
    assert.equal(await page.locator('[data-industry-cta]').getAttribute('href'), initial.cta);
    assert.equal(await page.locator('[data-industry-root]').getAttribute('data-industry-background'), initial.background);
    assert.equal(await page.locator('[data-industry-image]').getAttribute('src'), initial.subject);

    await page.evaluate(() => window.__failNextHeroImage());
    await page.waitForFunction(() => document.querySelector('[data-industry-root]')?.getAttribute('data-industry-load-error') === 'automotive');
    assert.equal(await page.locator('[data-industry-root]').getAttribute('data-industry-state'), 'property');
    assert.equal(await page.locator('[data-industry-headline]').textContent(), initial.headline);
    assert.equal(await page.locator('[data-industry-cta]').getAttribute('href'), initial.cta);
    assert.equal(await page.locator('[data-industry-root]').getAttribute('data-industry-background'), initial.background);
    assert.equal(await page.locator('[data-industry-image]').getAttribute('src'), initial.subject);
    assert.equal(await page.locator('[data-industry-switcher] [data-industry="property"]').getAttribute('aria-pressed'), 'true');
  } finally {
    await page.close();
  }
});


test('homepage exposes the seven-act score and a semantic pinned Orchestrator peak', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());

  try {
    await page.goto(siteUrl, { waitUntil: 'domcontentloaded' });
    const score = await page.evaluate(() => {
      const acts = [...document.querySelectorAll('[data-sc-act]')];
      const peak = document.querySelector('[data-orchestrator-root]');
      const card = peak?.querySelector('[data-orchestrator-card]');
      return {
        devices: acts.map((act) => act.getAttribute('data-sc-act')),
        quietLeadIn: acts[acts.indexOf(peak) - 1]?.hasAttribute('data-orchestrator-quiet') || false,
        peakSpan: Number(peak?.getAttribute('data-sc-span')),
        peakDevice: peak?.getAttribute('data-sc-act'),
        cardTag: card?.tagName,
        sectionTitle: card?.querySelector('h2')?.textContent.trim(),
        hasPath: Boolean(peak?.querySelector('[data-orchestrator-line] [data-orchestrator-path]')),
      };
    });

    assert.deepEqual(score.devices, ['flow', 'reveal', 'flow', 'pin', 'flow', 'reveal', 'flow']);
    assert.equal(score.quietLeadIn, true);
    assert.equal(score.peakDevice, 'pin');
    assert.equal(score.peakSpan, 3.2);
    assert.equal(score.cardTag, 'ARTICLE');
    assert.equal(score.sectionTitle, 'Key AI Orchestrator (KAO)');
    assert.equal(score.hasPath, true);
  } finally {
    await page.close();
  }
});

test('mobile Orchestrator section collapses its pinned spacer without changing desktop height', async () => {
  const page = await browser.newPage({ viewport: { width: 740, height: 864 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());

  try {
    await page.goto(siteUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('.orchestrator-act')?.style.height === '320vh');
    const measure = () => page.evaluate(() => {
      const section = document.querySelector('.orchestrator-act');
      const sectionRect = section.getBoundingClientRect();
      const cardRect = section.querySelector('.orchestrator-card').getBoundingClientRect();
      return {
        sectionHeight: sectionRect.height,
        viewportHeight: window.innerHeight,
        cardWithinSection: cardRect.bottom <= sectionRect.bottom + 1,
      };
    });

    for (const width of [740, 760]) {
      if (width !== 740) await page.setViewportSize({ width, height: 864 });
      const mobile = await measure();
      assert.ok(mobile.sectionHeight <= mobile.viewportHeight * 1.25, `${width}px mobile section should collapse to content height`);
      assert.equal(mobile.cardWithinSection, true, `${width}px card remains inside the section`);
    }

    await page.setViewportSize({ width: 761, height: 864 });
    const desktop = await measure();
    assert.ok(Math.abs(desktop.sectionHeight / desktop.viewportHeight - 3.2) < 0.05, '761px layout retains its 320vh pinned section');
  } finally {
    await page.close();
  }
});

test('Orchestrator line painting follows --sc-p and reports waiting, drawing, and resolved states', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());

  try {
    await page.goto(siteUrl, { waitUntil: 'domcontentloaded' });
    const samples = await page.evaluate(() => {
      if (typeof window.initOrchestratorLine !== 'function') return null;
      const root = document.createElement('section');
      root.setAttribute('data-orchestrator-root', '');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('data-orchestrator-path', '');
      path.setAttribute('d', 'M 0 0 L 100 0');
      svg.append(path);
      root.append(svg);
      document.body.append(root);
      const controller = window.initOrchestratorLine({ root, windowRef: window });
      if (!controller || typeof controller.refresh !== 'function') return null;

      const sampleAt = (progress) => {
        root.style.setProperty('--sc-p', String(progress));
        controller.refresh();
        return {
          state: root.dataset.scVerifyState,
          dashoffset: Number.parseFloat(path.style.strokeDashoffset),
          dasharray: Number.parseFloat(path.style.strokeDasharray),
        };
      };
      const result = {
        waiting: sampleAt(0),
        drawing: sampleAt(0.5),
        resolved: sampleAt(1),
      };
      controller.destroy?.();
      root.remove();
      return result;
    });

    assert.ok(samples, 'page exports the line initializer and its refreshable controller');
    assert.equal(samples.waiting.state, 'waiting');
    assert.equal(samples.drawing.state, 'drawing-8');
    assert.equal(samples.resolved.state, 'resolved');
    assert.ok(samples.waiting.dasharray > 0);
    assert.ok(samples.waiting.dashoffset > samples.drawing.dashoffset);
    assert.ok(samples.drawing.dashoffset > samples.resolved.dashoffset);
    assert.equal(samples.resolved.dashoffset, 0);
  } finally {
    await page.close();
  }
});

test('reduced motion keeps the Orchestrator line fully drawn without scroll animation', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());

  try {
    await page.goto(siteUrl, { waitUntil: 'domcontentloaded' });
    const sample = await page.evaluate(() => {
      const root = document.createElement('section');
      root.setAttribute('data-orchestrator-root', '');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('data-orchestrator-path', '');
      path.setAttribute('d', 'M 0 0 L 100 0');
      root.append(path);
      document.body.append(root);
      const controller = window.initOrchestratorLine({ root, windowRef: window });
      root.style.setProperty('--sc-p', '0');
      controller.refresh();
      const result = { state: root.dataset.scVerifyState, offset: Number.parseFloat(path.style.strokeDashoffset) };
      controller.destroy?.();
      root.remove();
      return result;
    });
    assert.equal(sample.state, 'resolved');
    assert.equal(sample.offset, 0);
  } finally {
    await page.close();
  }
});


test('phone hero uses its portrait scene and keeps content reachable without horizontal overflow', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());

  try {
    for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
      await page.setViewportSize(viewport);
      await page.goto(`${siteUrl}#automotive`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.querySelector('[data-industry-root]')?.dataset.industryState === 'automotive');
      const mobileState = await page.evaluate(() => {
        const root = document.querySelector('[data-industry-root]');
        const image = document.querySelector('[data-industry-image]');
        return {
          currentSource: image.currentSrc,
          expectedSource: new URL(root.dataset.industryMobile, document.baseURI).href,
          scrollWidth: document.documentElement.scrollWidth,
          viewportWidth: window.innerWidth,
          headlineVisible: Boolean(document.querySelector('[data-industry-headline]')?.getClientRects().length),
          heroCopyBackground: getComputedStyle(document.querySelector('.hero-copy')).backgroundColor,
          controlsVisible: [...document.querySelectorAll('[data-industry-switcher] button')]
            .every((button) => button.getClientRects().length > 0),
          ctaVisible: Boolean(document.querySelector('[data-industry-cta]')?.getClientRects().length),
        };
      });

      assert.equal(mobileState.currentSource, mobileState.expectedSource, `${viewport.width}px uses its portrait WebP`);
      assert.ok(mobileState.scrollWidth <= mobileState.viewportWidth, `${viewport.width}px has no horizontal overflow`);
      assert.equal(mobileState.headlineVisible, true, `${viewport.width}px headline remains visible`);
      assert.ok(Number(mobileState.heroCopyBackground.match(/,\s*([\d.]+)\)$/)?.[1]) >= 0.9,
        `${viewport.width}px has a text-sized scrim for contrast over the scene`);
      assert.equal(mobileState.controlsVisible, true, `${viewport.width}px industry controls remain visible`);
      assert.equal(mobileState.ctaVisible, true, `${viewport.width}px primary CTA remains visible`);
    }
  } finally {
    await page.close();
  }
});

test('original homepage content, metadata, and integration destinations remain available', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());
  try {
    await page.goto(siteUrl, { waitUntil: 'domcontentloaded' });
    const result = await page.evaluate(() => ({
      services: [...document.querySelectorAll('.feature-title')].map((el) => el.textContent.trim()),
      founder: document.querySelector('.about-subtitle')?.textContent.trim(),
      testimonials: [...document.querySelectorAll('.testimonial-author-name')].map((el) => el.textContent.trim()),
      faqCount: document.querySelectorAll('.faq-item').length,
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      ogTitle: document.querySelector('meta[property="og:title"]')?.content,
      gtm: document.documentElement.innerHTML.includes('GTM-5CSKLS7N'),
      calLinks: [...document.querySelectorAll('[data-cal-link]')].map((el) => el.dataset.calLink).sort(),
      automations: [...document.querySelectorAll('a[href="https://automation.keyaisolution.com/"]')].length,
      keyAiWidget: document.querySelector('script[src="https://app.keyaisolution.com/widget.js"][data-sa="a9VofTRT1yQhQyBqSAJo"][async]') !== null,
    }));
    assert.equal(result.services.length, 7);
    assert.equal(result.founder, 'Irek Niedbala - Founder');
    assert.deepEqual(result.testimonials, ['Cong Zhou', 'Jefferson Wang', 'Michal Policht']);
    assert.equal(result.faqCount, 4);
    assert.equal(result.canonical, 'https://www.keyaisolution.com/');
    assert.equal(result.ogTitle, 'Key AI Solution - AI Solutions for Business Growth');
    assert.equal(result.gtm, true);
    assert.deepEqual([...new Set(result.calLinks)], ['irek-keyaisolution/ai-strategy-consultation', 'irek-keyaisolution/free-demo']);
    assert.ok(result.automations > 0);
    assert.equal(result.keyAiWidget, true);
  } finally { await page.close(); }
});

test('split-stage divider navigation exposes the original section and booking destinations', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());
  try {
    await page.goto(siteUrl, { waitUntil: 'domcontentloaded' });
    const nav = page.locator('[data-divider-nav]');
    assert.equal(await nav.count(), 1);
    for (const href of ['#home', '#features', '#about', '#testimonials', '#contact-form']) {
      assert.equal(await nav.locator(`a[href="${href}"]`).count(), 1, `${href} link is preserved`);
      assert.equal(await page.locator(href).count(), 1, `${href} target exists`);
    }
    assert.ok(await nav.locator('a[href="https://automation.keyaisolution.com/"]').count());
    assert.ok(await nav.locator('[data-cal-link="irek-keyaisolution/free-demo"]').count());
    const consultation = nav.locator('[data-cal-link="irek-keyaisolution/ai-strategy-consultation"]');
    assert.equal(await consultation.count(), 1);
    assert.equal(await consultation.isVisible(), true);
  } finally { await page.close(); }
});

test('no-script form cannot submit and exposes the existing email fallback', async () => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(`${siteUrl}#contact-form`, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('.btn-submit').isDisabled(), true);
    assert.ok(await page.locator('noscript a[href="mailto:info@keyaisolution.com"]').count());
    assert.equal(await page.locator('.progress-text').getAttribute('aria-live'), 'polite');
  } finally { await page.close(); }
});

test('homepage loads the Key AI Orchestrator subaccount chat widget', async () => {
  const page = await browser.newPage();
  await page.route(/^https?:\/\//, (route) => route.abort());
  try {
    await page.goto(siteUrl, { waitUntil: 'domcontentloaded' });
    const widget = page.locator('script[src="https://app.keyaisolution.com/widget.js"]');
    assert.equal(await widget.count(), 1);
    assert.equal(await widget.getAttribute('data-sa'), 'a9VofTRT1yQhQyBqSAJo');
    assert.equal(await widget.evaluate((script) => script.async), true);
    assert.equal(await page.locator('script[src^="https://beta.leadconnectorhq.com/"]').count(), 0);
  } finally { await page.close(); }
});

test('six-step contact flow accepts synthetic navigation without posting form data', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(4000);
  let workerRequests = 0;
  await page.route('https://keyaisolution-email-worker.keyaisolution.com/**', (route) => { workerRequests += 1; return route.abort(); });
  await page.route(/^https?:\/\/(?!keyaisolution-email-worker)/, (route) => route.abort());
  try {
    await page.goto(`${siteUrl}#contact-form`, { waitUntil: 'domcontentloaded' });
    await page.locator('.checkbox-item').first().click();
    for (let step = 2; step <= 6; step += 1) {
      await page.locator('.form-step.active .btn-next').click();
      assert.equal(await page.locator('.progress-text').textContent(), `Step ${step} of 6`);
    }
    await page.locator('input[name="name"]').fill('Synthetic Preview User');
    await page.locator('input[name="email"]').fill('preview@example.invalid');
    await page.locator('.form-step.active .btn-back').click();
    assert.equal(await page.locator('.progress-text').textContent(), 'Step 5 of 6');
    await page.locator('.form-step.active .btn-next').click();
    assert.equal(await page.locator('.progress-text').textContent(), 'Step 6 of 6');
    assert.equal(workerRequests, 0);
  } finally { await page.close(); }
});

test('contact form sends the Key AI Orchestrator goal text to the email worker', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(4000);
  let submitted;
  await page.route('https://keyaisolution-email-worker.keyaisolution.com/**', async (route) => {
    submitted = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }) });
  });
  await page.route(/^https?:\/\/(?!keyaisolution-email-worker)/, (route) => route.abort());
  try {
    await page.goto(`${siteUrl}#contact-form`, { waitUntil: 'domcontentloaded' });
    await page.locator('.checkbox-item').first().click();
    await page.locator('.form-step.active .btn-next').click();
    await page.locator('textarea[name="pain_points"]').fill('Reduce follow-up delays');
    await page.locator('.form-step.active .btn-next').click();
    await page.locator('.form-step.active .radio-item').first().click();
    await page.locator('.form-step.active .btn-next').click();
    await page.locator('.form-step.active .radio-item').first().click();
    await page.locator('.form-step.active .btn-next').click();
    await page.locator('.form-step.active .radio-item').first().click();
    await page.locator('.form-step.active .btn-next').click();
    await page.locator('input[name="name"]').fill('Synthetic Preview User');
    await page.locator('input[name="email"]').fill('preview@example.invalid');
    await page.locator('select[name="contact_method"]').selectOption('Email');
    await page.locator('.btn-submit').click();
    await page.waitForSelector('.success-message');
    assert.equal(submitted.ai_goal0, 'Key AI Orchestrator (KAO) for your industry');
    assert.deepEqual(submitted.goals, ['Key AI Orchestrator (KAO) for your industry']);
  } finally { await page.close(); }
});

test('calculator keeps its current values and formula with keyboard-operable ranges', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());
  try {
    await page.goto(`${siteUrl}#calculator`, { waitUntil: 'domcontentloaded' });
    const sliders = page.locator('.calculator-slider[type="range"]');
    assert.equal(await sliders.count(), 12);
    assert.equal(await page.locator('.calculator-item-title').first().textContent(), 'KAO for your industry');
    assert.equal(await sliders.first().getAttribute('aria-label'), 'KAO for your industry');
    assert.equal(await page.locator('#total-hours-saved').textContent(), '94 hours');
    assert.equal(await page.locator('#monthly-value').textContent(), '$4,700');
    assert.equal(await page.locator('#yearly-value').textContent(), '$56,400');
    assert.equal(await page.locator('#roi-value').textContent(), '564%');
    await page.evaluate(() => {
      document.querySelectorAll('.calculator-slider').forEach((input) => {
        input.value = input.max;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
    assert.equal(await page.locator('#total-hours-saved').textContent(), '464 hours');
    assert.equal(await page.locator('#monthly-value').textContent(), '$232,000');
    assert.equal(await page.locator('#yearly-value').textContent(), '$2,784,000');
    assert.equal(await page.locator('#roi-value').textContent(), '27840%');
    await sliders.first().focus();
    await page.keyboard.press('Home');
    assert.equal(await sliders.first().inputValue(), '0');
  } finally { await page.close(); }
});

test('mobile divider navigation opens, follows a section link, and closes with Escape', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(4000);
  await page.route(/^https?:\/\//, (route) => route.abort());
  try {
    await page.goto(siteUrl, { waitUntil: 'domcontentloaded' });
    const button = page.locator('#mobileMenuToggle');
    const nav = page.locator('[data-divider-nav]');
    await button.click();
    assert.equal(await button.getAttribute('aria-expanded'), 'true');
    assert.equal(await nav.isVisible(), true);
    await nav.locator('a[href="#features"]').click();
    assert.equal(await button.getAttribute('aria-expanded'), 'false');
    await button.click();
    await page.keyboard.press('Escape');
    assert.equal(await button.getAttribute('aria-expanded'), 'false');
  } finally { await page.close(); }
});


test('Property Management and Construction scrub from composite through background to traced light lines', async () => {
  const sequences = [
    {
      state: 'property',
      assets: {
        all: 'assets/hero/kao-property-management-all.jpeg',
        background: 'assets/hero/kao-property-management-bg-only.jpeg',
        lines: 'assets/hero/kao-property-management-light-line.jpeg',
        mobile: 'assets/hero/kao-property-management-mobile.webp',
      },
    },
    {
      state: 'construction',
      assets: {
        all: 'assets/hero/kao-construction-all.jpeg',
        background: 'assets/hero/kao-construction-bg.jpeg',
        lines: 'assets/hero/kao-construction-light-line.jpeg',
        mobile: 'assets/hero/kao-construction-mobile.webp',
      },
    },
  ];

  for (const sequence of sequences) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.setDefaultTimeout(4000);
    await page.route(/^https?:\/\//, (route) => route.abort());
    try {
      await page.goto(`${siteUrl}#${sequence.state}`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction((expected) => document.querySelector('[data-industry-root]')?.dataset.industryState === expected, sequence.state);
      await page.waitForSelector('html.sc-ready');
      const layers = page.locator(`[data-industry-sequence-layer^="${sequence.state}:"]`);
      assert.equal(await layers.count(), 3, `${sequence.state} has composite, background, and line layers`);
      for (const [key, asset] of Object.entries(sequence.assets).filter(([key]) => key !== 'mobile')) {
        const layer = page.locator(`[data-industry-sequence-layer="${sequence.state}:${key}"]`);
        assert.equal(await layer.getAttribute('src'), asset, `${sequence.state} ${key} uses the supplied source`);
      }
      assert.equal(await layers.evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth === 1344)), true);
      await page.waitForFunction((state) => document.querySelector('.hero')?.style.getPropertyValue(`--${state}-all-opacity`) === '1.0000', sequence.state);

      const hero = page.locator('.hero');
      const readState = () => hero.evaluate((element, state) => ({
        progress: Number(element.dataset.industrySequenceProgress),
        all: Number(element.style.getPropertyValue(`--${state}-all-opacity`)),
        background: Number(element.style.getPropertyValue(`--${state}-background-opacity`)),
        lines: Number(element.style.getPropertyValue(`--${state}-light-lines-opacity`)),
        svg: Number(element.style.getPropertyValue(`--${state}-svg-opacity`)),
        dashOffset: Number.parseFloat(element.querySelector(`[data-line-scene="${state}"] [data-orchestrator-path]`).style.strokeDashoffset),
        dashLength: Number.parseFloat(element.querySelector(`[data-line-scene="${state}"] [data-orchestrator-path]`).style.strokeDasharray),
      }), sequence.state);
      const setProgress = async (progress) => {
        await page.evaluate((target) => {
          const element = document.querySelector('.hero');
          const top = element.getBoundingClientRect().top + window.scrollY;
          const travel = Math.min(element.offsetHeight, window.innerHeight) * 0.36;
          window.scrollTo(0, top + travel * target);
        }, progress);
        await page.waitForFunction((target) => Math.abs(Number(document.querySelector('.hero').dataset.industrySequenceProgress) - target) < 0.02, progress);
      };

      const opening = await readState();
      assert.equal(opening.progress, 0);
      assert.equal(opening.all, 1, `${sequence.state} opens on the full composite: ${JSON.stringify(opening)}`);
      assert.equal(opening.background, 0);
      assert.equal(opening.lines, 0);
      assert.equal(opening.dashOffset, opening.dashLength);

      await setProgress(0.5);
      const middle = await readState();
      assert.equal(middle.all, 0);
      assert.equal(middle.background, 1, `${sequence.state} reaches the background-only plate`);
      assert.equal(middle.lines, 0);

      await setProgress(0.8);
      const drawing = await readState();
      assert.ok(drawing.lines > 0 && drawing.lines < 1, `${sequence.state} line layer fades in with scroll`);
      assert.ok(drawing.svg > 0 && drawing.svg < 1, `${sequence.state} SVG trace is in progress`);
      assert.ok(drawing.dashOffset > 0 && drawing.dashOffset < drawing.dashLength);

      await setProgress(1);
      const resolved = await readState();
      assert.equal(resolved.all, 0);
      assert.equal(resolved.background, 1);
      assert.equal(resolved.lines, 1);
      assert.equal(resolved.svg, 1);
      assert.equal(resolved.dashOffset, 0);

      await setProgress(0.7);
      const reversed = await readState();
      assert.ok(reversed.lines < resolved.lines, `${sequence.state} reverses with upward scroll`);
      assert.ok(reversed.dashOffset > 0, `${sequence.state} SVG trace reverses with upward scroll`);
    } finally {
      await page.close();
    }
  }
});

test('Property Management and Construction keep their portrait scenes on mobile and resolve traced art for reduced motion', async () => {
  for (const sequence of [
    { state: 'property', mobile: 'assets/hero/kao-property-management-mobile.webp' },
    { state: 'construction', mobile: 'assets/hero/kao-construction-mobile.webp' },
  ]) {
    for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
      const page = await browser.newPage({ viewport });
      page.setDefaultTimeout(4000);
      await page.route(/^https?:\/\//, (route) => route.abort());
      try {
        await page.goto(`${siteUrl}#${sequence.state}`, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction((expected) => document.querySelector('[data-industry-root]')?.dataset.industryState === expected, sequence.state);
        assert.equal(await page.locator('[data-industry-image]').evaluate((image, mobile) => image.currentSrc.endsWith(`/${mobile}`), sequence.mobile), true);
        const mobileLayers = await page.locator(`[data-industry-sequence-layer^="${sequence.state}:"]`).evaluateAll((images, state) => ({
          count: images.length,
          safe: images.every((image) => image.dataset.industrySequenceLayer.startsWith(`${state}:`) && getComputedStyle(image).display === 'none' && !image.hasAttribute('src')),
        }), sequence.state);
        assert.equal(mobileLayers.count, 3);
        assert.equal(mobileLayers.safe, true);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false);
      } finally { await page.close(); }
    }

    const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    reduced.setDefaultTimeout(4000);
    await reduced.route(/^https?:\/\//, (route) => route.abort());
    try {
      await reduced.goto(`${siteUrl}#${sequence.state}`, { waitUntil: 'domcontentloaded' });
      await reduced.waitForFunction((expected) => document.querySelector('[data-industry-root]')?.dataset.industryState === expected, sequence.state);
      await reduced.waitForSelector('html.sc-ready');
      await reduced.waitForFunction(() => Number(document.querySelector('.hero').dataset.industrySequenceProgress) === 1);
      const final = await reduced.locator('.hero').evaluate((element, state) => ({
        lines: Number(element.style.getPropertyValue(`--${state}-light-lines-opacity`)),
        svg: Number(element.style.getPropertyValue(`--${state}-svg-opacity`)),
        dashOffset: Number.parseFloat(element.querySelector(`[data-line-scene="${state}"] [data-orchestrator-path]`).style.strokeDashoffset),
      }), sequence.state);
      assert.equal(final.lines, 1);
      assert.equal(final.svg, 1);
      assert.equal(final.dashOffset, 0);
    } finally { await reduced.close(); }
  }
});
