// Project card pictures: shots of each live site's home page, for the Projects cards (img/projects/*.jpg). Two per
// site: <name>.jpg for the dark theme and <name>-light.jpg for the light one. A site with one look only (Image Slicer)
// has no light picture, and its card shows the same picture in both themes.
//
// How to (re)take them, or add one:
//   1. Add or change a line in SITES below: [file name, the site's address, what makes it light (optional)].
//   2. Have Playwright once:  npm i --no-save playwright && npx playwright install chromium
//      (or point at a checkout that has it: PLAYWRIGHT_FROM=/path/to/that/checkout)
//   3. Run:  node tools/shoot-project-pictures.mjs                (all of them, dark and light)
//            node tools/shoot-project-pictures.mjs nurvus         (just one, by file name)
//            node tools/shoot-project-pictures.mjs light          (only the light ones; or: dark)
//            node tools/shoot-project-pictures.mjs light wordme   (both)
//   4. In index.js, give the project  pic: '/img/projects/<file name>.jpg'  and
//      picLight: '/img/projects/<file name>-light.jpg',  and look at it on the page in both themes.
//
// Each shot: the page's first screen at 1000 x 625 (the cards' 16:10), twice the pixels for sharp screens, the
// device set to dark or light, motion reduced, 1.5 s after the page settles; saved as JPEG (quality 72, about 60–150 KB).
// Most of the sites follow the device. One that keeps its own choice instead names it in SITES: { store: [key, value] }
// is saved in the page's local storage before it loads; { light: false } means the site has no light look.
// A project without a site gets a code or ASCII picture in index.js instead (Respawn, warp-gate, treasure-goblin).
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';

const SITES = [
  ['fieldrun', 'https://fieldrun.app/'],
  ['wordme', 'https://wordme.sh/'],
  ['imageslicer', 'https://imageslicer.com/', { light: false }],
  ['nurvus', 'https://design.nurvus.ai/'],
  ['animated', 'https://animated.nurvus.ai/', { store: ['nurvus.theme', 'apollo-white'] }],
];

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '..', 'img', 'projects');
let chromium;
for (const from of [path.join(here, '..', 'package.json'), process.env.PLAYWRIGHT_FROM && path.join(process.env.PLAYWRIGHT_FROM, 'package.json')].filter(Boolean)) {
  try { ({ chromium } = createRequire(from)('playwright')); break; } catch { /* try the next */ }
}
if (!chromium) { console.error('Playwright not found. Run: npm i --no-save playwright && npx playwright install chromium'); process.exit(1); }

const asked = process.argv.slice(2);
const schemes = ['dark', 'light'].filter((s) => !asked.some((a) => a === 'dark' || a === 'light') || asked.includes(s));
const only = asked.filter((a) => a !== 'dark' && a !== 'light');
const browser = await chromium.launch();
for (const [name, url, light = {}] of SITES.filter(([n]) => !only.length || only.includes(n))) {
  for (const scheme of schemes) {
    if (scheme === 'light' && light.light === false) { console.log(`${name}: one look only, no light picture`); continue; }
    const file = scheme === 'light' ? `${name}-light.jpg` : `${name}.jpg`;
    const page = await browser.newPage({ viewport: { width: 1000, height: 625 }, deviceScaleFactor: 2, colorScheme: scheme, reducedMotion: 'reduce' });
    if (scheme === 'light' && light.store) await page.addInitScript(([key, value]) => { try { localStorage.setItem(key, value); } catch { /* no storage */ } }, light.store);
    try {
      const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(1500);
      await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 72 });
      console.log(`${name}: ${res.status()} ${url} -> img/projects/${file}`);
    } catch (e) {
      console.log(`${name}: FAILED ${url}: ${e.message.split('\n')[0]}`);
    }
    await page.close();
  }
}
await browser.close();
