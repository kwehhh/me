// What every page of the built site must do in a real browser before it is uploaded (npm run check).
// Each page is opened with motion on and with reduced motion, in every browser and size of
// playwright.config.mjs, and fails on: a console or page error, a request that fails or answers 4xx/5xx,
// a request that would leave this machine, sideways scroll, or a key part that is missing or never shows.
// No pixel comparisons: fonts draw differently on Linux than on a Mac. Positions change with every design
// round, so the only layout rule here is that each part fits the window's width.
import { test, expect } from '@playwright/test';

const SITE = 'https://johnyagiz.dev';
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

// The parts each page must draw. Sections are found by their ids (the same ids reading.js counts).
const PAGES = {
  '/': {
    fits: 'header, section, footer, h1, h2, .card, .pcard, .skill-bars, .radar-chart-svg',
    async draws(page) {
      await expect(page.locator('#top h1')).toHaveText('John Yagiz');
      await expectPicturesLoaded(page, '.hero-avatar');
      for (const id of ['about', 'skills', 'career', 'projects', 'contact']) {
        await expect(page.locator(`#${id} h2`).first(), `section #${id} has no heading`).toBeVisible();
      }
      await revealAll(page);

      for (const count of await page.locator('.count[data-to]').all()) {
        await expect(count).toHaveText(Number(await count.getAttribute('data-to')).toLocaleString('en-US'));
      }

      const bars = page.locator('.skill-bars [role=progressbar]');
      await expect(bars.first()).toBeVisible();
      for (const bar of await bars.all()) {
        const label = await bar.getAttribute('aria-label');
        const percent = Number(await bar.getAttribute('aria-valuenow'));
        await expect.poll(() => bar.evaluate((el) => {
          const track = el.querySelector('.progress-track').getBoundingClientRect();
          return Math.round((el.querySelector('.bar').getBoundingClientRect().width / track.width) * 100);
        }), { message: `skill bar "${label}" should fill to ${percent}%` }).toBe(percent);
      }

      await expect(page.locator('.radar-chart-svg')).toBeVisible();
      await expect(page.locator('.radar-chart-shape')).toHaveAttribute('points', /\d/);
      const axes = await page.locator('.radar-chart-axis').count();
      await page.getByText('Show as a table').click();
      await expect(page.locator('.radar-chart-table table')).toBeVisible();
      await expect(page.locator('.radar-chart-table tbody tr'), 'the radar table has a row per axis').toHaveCount(axes);

      const cards = page.locator('#projects .pcard');
      await expect(cards.first()).toBeVisible();
      for (const name of await cards.locator('.pcard-name').all()) await expect(name).not.toBeEmpty();
      await expect(cards.locator('img').first()).toBeAttached();
      await expectPicturesLoaded(page, '#projects .pcard img');

      await expect(page.locator('#contact a[href="/privacy/"]')).toBeVisible();
    },
  },
  '/privacy/': {
    fits: 'main, h1, h2, .card',
    async draws(page) {
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.locator('main h1')).not.toBeEmpty();
      await expect(page.locator('a.back[href="/"]')).toBeVisible();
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

    for (const [path, { fits, draws }] of Object.entries(PAGES)) {
      test(`${path} loads clean and draws its parts`, async ({ page, baseURL }) => {
        const problems = await watch(page, baseURL);
        try {
          await page.goto(path);
          await draws(page);
          await expectFontLoaded(page);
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
