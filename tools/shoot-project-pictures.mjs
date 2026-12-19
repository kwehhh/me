// Project card pictures: a shot of each live site's home page, for the Projects cards (img/projects/*.jpg).
//
// How to (re)take them, or add one:
//   1. Add or change a line in SITES below: [file name, the site's address].
//   2. Have Playwright once:  npm i --no-save playwright && npx playwright install chromium
//      (or point at a checkout that has it: PLAYWRIGHT_FROM=/path/to/that/checkout)
//   3. Run:  node tools/shoot-project-pictures.mjs            (all of them)
//            node tools/shoot-project-pictures.mjs nurvus     (just one, by file name)
//   4. In index.js, give the project  pic: 'img/projects/<file name>.jpg'  and look at it on the page.
//
// Each shot: the page's first screen at 1000 x 625 (the cards' 16:10), twice the pixels for sharp screens, dark
// colour scheme, motion reduced, 1.5 s after the page settles; saved as JPEG (quality 72, about 60–150 KB).
// A project without a site gets a code or ASCII picture in index.js instead (Respawn, warp-gate, treasure-goblin).
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';

const SITES = [
  ['fieldrun', 'https://fieldrun.app/'],
  ['wordme', 'https://wordme.sh/'],
  ['imageslicer', 'https://imageslicer.com/'],
  ['nurvus', 'https://design.nurvus.ai/'],
  ['animated', 'https://animated.nurvus.ai/'],
];

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '..', 'img', 'projects');
let chromium;
for (const from of [path.join(here, '..', 'package.json'), process.env.PLAYWRIGHT_FROM && path.join(process.env.PLAYWRIGHT_FROM, 'package.json')].filter(Boolean)) {
  try { ({ chromium } = createRequire(from)('playwright')); break; } catch { /* try the next */ }
}
if (!chromium) { console.error('Playwright not found. Run: npm i --no-save playwright && npx playwright install chromium'); process.exit(1); }

const only = process.argv.slice(2);
const browser = await chromium.launch();
for (const [name, url] of SITES.filter(([n]) => !only.length || only.includes(n))) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 625 }, deviceScaleFactor: 2, colorScheme: 'dark', reducedMotion: 'reduce' });
  try {
    const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, `${name}.jpg`), type: 'jpeg', quality: 72 });
    console.log(`${name}: ${res.status()} ${url} -> img/projects/${name}.jpg`);
  } catch (e) {
    console.log(`${name}: FAILED ${url}: ${e.message.split('\n')[0]}`);
  }
  await page.close();
}
await browser.close();
