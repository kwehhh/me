// What every page of the built site must do in a real browser before it is uploaded (npm run check).
// Each page is opened with motion on and with reduced motion, in every browser and size of
// playwright.config.mjs, and fails on: a console or page error, a request that fails or answers 4xx/5xx,
// a request that would leave this machine, sideways scroll, or a key part that is missing or never shows.
// No pixel comparisons: fonts draw differently on Linux than on a Mac. Positions change with every design
// round, so the only layout rule here is that each part fits the window's width.
// The home page is checked in every language the build made (/ja/, /tr/: `npm run build:drafts` makes the drafts):
// the same parts, in its own words, with its language, addresses, switcher and fonts.
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import en from '../i18n/en.js';
import ja from '../i18n/ja.js';
import tr from '../i18n/tr.js';

const SITE = 'https://johnyagiz.dev';
// The repo's .js files are CommonJS to the test runner (package.json has no "type": "module"), so each arrives wrapped.
const WORDS = Object.fromEntries([en, ja, tr].map((m) => m.default ?? m).map((words) => [words.lang, words]));

// The languages the build made, in the switcher's order: the built English page lists them for search engines.
const BUILT = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const LISTED = [...BUILT.matchAll(/<link rel="alternate" hreflang="([a-z-]+)" href="https:\/\/johnyagiz\.dev([^"]*)" title="([^"]+)"/g)]
  .map(([, code, path, name]) => ({ code, path, name }));
const LANGUAGES = LISTED.length ? LISTED : [{ code: 'en', path: '/', name: 'English' }];
const LATIN_EXT = /\/inter-latin-ext-wght-normal(-[\w-]+)?\.woff2$/; // Inter's Latin Extended piece (ğ ş İ)
const percent = (code, n) => new Intl.NumberFormat(code, { style: 'percent', maximumFractionDigits: 0 }).format(n / 100);
const IN = /(^|\s)in(\s|$)/; // the class a part gets when it fades in

// Collects everything that goes wrong on the page. Requests to another host are stopped before they go out.
async function watch(page, baseURL) {
  const problems = [];
  const here = new URL(baseURL).host;
  await page.context().route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.host !== here) {
      problems.push(`request would leave this machine: ${url.href}`);
      return route.abort();
    }
    // The reading counter's summary (reading.js). It only sends on johnyagiz.dev; answered here just in case.
    if (url.pathname === '/r') return route.fulfill({ status: 204 });
    return route.continue();
  });
  page.on('console', (msg) => { if (msg.type() === 'error') problems.push(`console error: ${msg.text()}`); });
  page.on('pageerror', (err) => problems.push(`page error: ${err.message}`));
  page.on('response', (res) => { if (res.status() >= 400) problems.push(`${res.status()} for ${res.url()}`); });
  page.on('requestfailed', (req) => {
    if (new URL(req.url()).host === here) problems.push(`request failed: ${req.url()} (${req.failure()?.errorText})`);
  });
  return problems;
}

// Jumps, not glides: the site scrolls smoothly when motion is on.
const scrollTo = (locator) => locator.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));

// Brings every fading part on screen, the way a reader scrolling down would, then waits until they all show.
async function revealAll(page) {
  const parts = page.locator('.reveal');
  for (const part of await parts.all()) {
    if (IN.test(await part.getAttribute('class'))) continue;
    await scrollTo(part);
    await expect(part, 'a part never faded in').toHaveClass(IN);
  }
  await expect.poll(() => parts.evaluateAll((els) => els
    .filter((el) => getComputedStyle(el).opacity !== '1')
    .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`)), { message: 'parts stayed see-through' }).toEqual([]);
}

async function expectPicturesLoaded(page, selector) {
  for (const img of await page.locator(selector).all()) {
    await scrollTo(img);
    const src = await img.getAttribute('src');
    await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0), { message: `picture did not load: ${src}` }).toBe(true);
  }
}

async function expectFits(page, selector) {
  const { width, scrollWidth } = await page.evaluate(() => ({
    width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(scrollWidth, `the page is wider than the window (${width}): it scrolls sideways`).toBeLessThanOrEqual(width);
  const outside = await page.locator(selector).evaluateAll((els, w) => els
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && (r.left < -1 || r.right > w + 1))
    .map(({ el, r }) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} runs from ${Math.round(r.left)} to ${Math.round(r.right)}`), width);
  expect(outside, `parts stick out of the window (0 to ${width})`).toEqual([]);
}

async function expectFontLoaded(page) {
  const inter = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.family.replace(/["']/g, '') === 'Inter').map((f) => f.status);
  });
  expect(inter, 'the Inter font did not load').toContain('loaded');
}

async function expectInternalLinksAnswer(page, baseURL) {
  const origin = new URL(baseURL).origin;
  const hrefs = await page.locator('a[href]').evaluateAll((as) => as.map((a) => a.href));
  const internal = [...new Set(hrefs.map((h) => h.split('#')[0]).filter((h) => new URL(h).origin === origin))];
  for (const href of internal) {
    const res = await page.request.get(href);
    expect(res.status(), `link ${href}`).toBe(200);
  }
}

// The home page in one language: its <html lang>, its address and every language's (hreflang), and the switcher
// (NURVUS LanguageSwitcher, top right) with every language, this one marked; none on a site built in English alone.
async function expectLanguages(page, { code, path }) {
  const words = WORDS[code];
  await expect(page.locator('html')).toHaveAttribute('lang', code);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}${path}`);
  const alternates = await page.locator('link[rel="alternate"][hreflang]').evaluateAll((links) => links.map((l) => `${l.hreflang} ${l.getAttribute('href')}`));
  const switcher = page.locator('nav.language-switcher');
  if (LANGUAGES.length === 1) {
    expect(alternates, 'a site in English alone lists no other languages').toEqual([]);
    await expect(switcher, 'a site in English alone has no language switcher').toHaveCount(0);
    return;
  }
  expect(alternates, 'every language, and English for anyone else (x-default)').toEqual([...LANGUAGES.map((l) => `${l.code} ${SITE}${l.path}`), `x-default ${SITE}/`]);
  await expect(switcher).toBeVisible();
  await expect(switcher).toHaveAttribute('aria-label', words.languageLabel);
  const links = await switcher.locator('a').evaluateAll((as) => as.map((a) => ({ name: a.textContent, href: a.getAttribute('href'), hreflang: a.hreflang, lang: a.lang, current: a.getAttribute('aria-current') })));
  expect(links, 'the switcher offers every language by its own name, this one marked').toEqual(
    LANGUAGES.map((l) => ({ name: l.name, href: l.path, hreflang: l.code, lang: l.code, current: l.code === code ? 'page' : null })));
  // At the top right: its right edge on the page's (24 in from it on a desk, 16 on a phone), above the photo.
  const { box, page: frame, avatar } = await page.evaluate(() => {
    const rect = (el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, right: r.right, bottom: r.bottom + scrollY }; };
    const p = document.querySelector('.page');
    const pad = parseFloat(getComputedStyle(p).paddingRight);
    return { box: rect(document.querySelector('nav.language-switcher')), page: { right: p.getBoundingClientRect().right - pad }, avatar: rect(document.querySelector('.hero-avatar')) };
  });
  expect(Math.abs(box.right - frame.right), "the switcher ends where the page's text does").toBeLessThanOrEqual(1);
  expect(box.top, 'the switcher sits at the top').toBeLessThanOrEqual(24);
  expect(box.bottom, 'the switcher is above the photo').toBeLessThan(avatar.top);
}

// The fonts a home page downloads: Inter's Latin Extended piece only for a language whose letters need it (Turkish's
// ğ ş İ), and there the letters are drawn in it, not in a fallback font.
async function expectFonts(page, { code }, fonts, browserName) {
  const ext = fonts.filter((url) => LATIN_EXT.test(new URL(url).pathname));
  if (code !== 'tr') {
    expect(ext, `the ${code} home page downloads no Latin Extended font`).toEqual([]);
    return;
  }
  expect(ext.length, 'the Turkish page downloads Inter\'s Latin Extended piece').toBeGreaterThan(0);
  const face = await page.evaluate(async () => {
    await document.fonts.ready;
    const f = [...document.fonts].find((x) => x.family.replace(/["']/g, '') === 'Inter Latin Extended');
    // Drawn in the piece, ğ ş İ are narrower than in a monospace fallback; without it they would fall back.
    const width = (family) => { const s = document.createElement('span'); s.style.cssText = `position:absolute;white-space:nowrap;font:700 48px ${family}`; s.textContent = 'ğşİĞŞ'; document.body.append(s); const w = s.getBoundingClientRect().width; s.remove(); return w; };
    return { status: f?.status, family: getComputedStyle(document.querySelector('#top h1')).fontFamily, inter: width('"Inter Latin Extended", monospace'), fallback: width('monospace') };
  });
  expect(face.status, 'the Latin Extended face loaded').toBe('loaded');
  expect(face.family, "the Turkish page's text lists it after Inter").toMatch(/^Inter, "?Inter Latin Extended"?,/);
  expect(face.inter, 'ğ ş İ Ğ Ş are drawn in it').not.toBe(face.fallback);
  if (browserName === 'chromium') {
    // Chromium names the fonts that drew a part: every letter of the name and the pitch in Inter (a web font).
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument');
    for (const selector of ['#top h1', '.hero-pitch']) { // Yağız; İyi, buluşturan, erişilebilirliği
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
      const { fonts: used } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
      expect(used.map((f) => `${f.familyName}${f.isCustomFont ? '' : ' (not the web font)'}`), `${selector} is drawn in Inter alone`).toEqual(['Inter']);
    }
  }
}

// The home page in one language: every part, in its words.
const home = (language) => {
  const { code } = language;
  const words = WORDS[code];
  return {
    language,
    fits: 'header, section, footer, h1, h2, .card, .pcard, .skill-bars, .radar-chart-svg, nav.language-switcher',
    async draws(page) {
      await expectLanguages(page, language);
      await expect(page.locator('#top h1')).toHaveText(words.name);
      await expect(page.locator('.hero-avatar')).toHaveAttribute('alt', words.name);
      await expectPicturesLoaded(page, '.hero-avatar');
      for (const id of ['about', 'skills', 'career', 'projects', 'contact']) {
        await expect(page.locator(`#${id} h2`).first(), `section #${id} has no heading`).toBeVisible();
      }
      await revealAll(page);

      for (const count of await page.locator('.count[data-to]').all()) {
        await expect(count).toHaveText(Number(await count.getAttribute('data-to')).toLocaleString(code));
      }
      // The percent tile, written the language's way ("100%", Turkish "%100").
      await expect(page.locator('.stat-num').filter({ has: page.locator('.count[data-to="100"]') })).toHaveText(percent(code, 100));

      const bars = page.locator('.skill-bars [role=progressbar]');
      await expect(bars.first()).toBeVisible();
      for (const bar of await bars.all()) {
        const label = await bar.getAttribute('aria-label');
        const now = Number(await bar.getAttribute('aria-valuenow'));
        await expect.poll(() => bar.evaluate((el) => {
          const track = el.querySelector('.progress-track').getBoundingClientRect();
          return Math.round((el.querySelector('.bar').getBoundingClientRect().width / track.width) * 100);
        }), { message: `skill bar "${label}" should fill to ${now}%` }).toBe(now);
        await expect(bar.locator('.progress-value'), `skill bar "${label}" writes its number the page's way`).toHaveText(percent(code, now));
      }

      await expect(page.locator('.radar-chart-svg')).toBeVisible();
      await expect(page.locator('.radar-chart-shape')).toHaveAttribute('points', /\d/);
      const axes = await page.locator('.radar-chart-axis').count();
      await page.getByText(words.skills.chart.table).click();
      await expect(page.locator('.radar-chart-table table')).toBeVisible();
      await expect(page.locator('.radar-chart-table tbody tr'), 'the radar table has a row per axis').toHaveCount(axes);

      const cards = page.locator('#projects .pcard');
      await expect(cards.first()).toBeVisible();
      for (const name of await cards.locator('.pcard-name').all()) await expect(name).not.toBeEmpty();
      await expect(cards.locator('img').first()).toBeAttached();
      await expectPicturesLoaded(page, '#projects .pcard img');

      // The privacy page is in English (John's 4B): another language's link says so, and hreflang.
      const privacy = page.locator('#contact a[href="/privacy/"]');
      await expect(privacy).toBeVisible();
      await expect(privacy).toHaveText(words.contact.privacy);
      if (code !== 'en') await expect(privacy).toHaveAttribute('hreflang', 'en');
    },
  };
};

// The parts each page must draw. Sections are found by their ids (the same ids reading.js counts).
const PAGES = {
  ...Object.fromEntries(LANGUAGES.map((language) => [language.path, home(language)])),
  '/privacy/': {
    fits: 'main, h1, h2, .card, .privacy-note',
    async draws(page) {
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.locator('main h1')).not.toBeEmpty();
      await expect(page.locator('a.back[href="/"]')).toBeVisible();
      // On a site in other languages too: "This page is in English only", in each, at the top.
      const others = LANGUAGES.filter(({ code }) => code !== 'en');
      await expect(page.locator('.privacy-note p')).toHaveCount(others.length);
      for (const { code } of others) await expect(page.locator(`.privacy-note p[lang="${code}"]`)).toHaveText(WORDS[code].privacyNote);
      await revealAll(page);
    },
  },
  '/cv-timeline.html': {
    fits: 'body > *, h1, img',
    async draws(page) {
      await expect(page.locator('h1')).toHaveText('John Yagiz');
      await expectPicturesLoaded(page, 'img[alt="John Yagiz"]');
    },
  },
};

for (const motion of ['no-preference', 'reduce']) {
  test.describe(motion === 'reduce' ? 'reduced motion' : 'motion on', () => {
    test.use({ contextOptions: { reducedMotion: motion } });

    for (const [path, { language, fits, draws }] of Object.entries(PAGES)) {
      test(`${path} loads clean and draws its parts`, async ({ page, baseURL, browserName }) => {
        const problems = await watch(page, baseURL);
        const fonts = [];
        page.on('request', (req) => { if (/\.woff2$/.test(new URL(req.url()).pathname)) fonts.push(req.url()); });
        try {
          await page.goto(path);
          await draws(page);
          await expectFontLoaded(page);
          if (language) await expectFonts(page, language, fonts, browserName);
          await expectFits(page, fits);
          await expectInternalLinksAnswer(page, baseURL);
        } finally {
          expect.soft(problems, 'problems while the page loaded').toEqual([]); // listed first, even when a step failed
        }
      });
    }
  });
}

// The reading counter only runs on johnyagiz.dev, so this test opens the home page under that name, but every
// request is answered here from dist/ and nothing goes out (and the proxy in playwright.config.mjs would stop
// anything that tried). The reader then hides the tab, as a phone does when they switch apps. Leaving the page
// sends the summary the same way, but Chromium doesn't let a test see a leaving page's last request.
test.describe('reading counter', () => {
  test('a visit sends one summary when the tab is hidden', async ({ page, baseURL }) => {
    const sent = [];
    const problems = [];
    await page.context().route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== SITE) {
        problems.push(`request would leave this machine: ${url.href}`);
        return route.abort();
      }
      if (url.pathname === '/r') {
        sent.push(Object.fromEntries(url.searchParams));
        return route.fulfill({ status: 204 });
      }
      const res = await fetch(new URL(url.pathname + url.search, baseURL));
      return route.fulfill({ status: res.status, contentType: res.headers.get('content-type') ?? undefined, body: Buffer.from(await res.arrayBuffer()) });
    });
    page.on('pageerror', (err) => problems.push(`page error: ${err.message}`));

    try {
      await page.goto(`${SITE}/`);
      await expect(page.locator('#top h1')).toBeVisible();
      await scrollTo(page.locator('#about')); // reading: a scroll, then over two seconds on the page
      await expect.poll(() => page.evaluate(() => performance.now()), { intervals: [250] }).toBeGreaterThan(2500);
      await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        document.dispatchEvent(new Event('visibilitychange'));
      });

      await expect.poll(() => sent.length, { message: 'no reading summary was sent' }).toBe(1);
      expect(sent[0]).toMatchObject({ k: '1', n: '1' });
      expect(Number(sent[0].t), 'seconds on the page').toBeGreaterThan(0);
      expect(sent[0].s.split(',').map((part) => part.split(':')[0]), 'the sections it counts')
        .toEqual(['top', 'about', 'skills', 'career', 'projects', 'contact']);
    } finally {
      expect.soft(problems, 'problems while the page loaded').toEqual([]);
    }
  });
});
