/**
 * Checks dist/ after `npm run build`: every page is there, and every file a built page, stylesheet or script names
 * is there too. The home page in each language the build made (/ja/, /tr/; vite.config.mjs) says which language it
 * is, its own address, and every language's, the same on each.
 *
 * A missing file doesn't fail loudly once deployed: the site answers an unknown address with index.html, so a missing
 * script arrives as HTML, the browser refuses it, and the page draws nothing. Hence this check before every deploy.
 */
const fs = require('node:fs');
const path = require('node:path');

const DIST = path.join(__dirname, 'dist');
const SITE = 'https://johnyagiz.dev';
const PAGES = ['index.html', 'privacy/index.html', 'cv-timeline.html'];

if (!fs.existsSync(DIST)) {
  console.error('Verify failed: no dist/. Run `npm run build` first.');
  process.exit(1);
}

const read = (rel) => fs.readFileSync(path.join(DIST, rel), 'utf8');
const missing = new Map(); // file -> where it is named
const checked = new Set();

// An address as named in `from` (a file in dist/) -> the file in dist/ it means, or null for other sites and anchors.
function fileFor(ref, from) {
  if (!ref || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref)) return null;
  let url = ref.split(/[?#]/)[0];
  if (!url) return null;
  url = url.startsWith('/') ? url.slice(1) : path.posix.join(path.posix.dirname(from), url);
  return url === '' || url.endsWith('/') ? `${url}index.html` : url;
}

function need(ref, from) {
  const file = fileFor(ref, from);
  if (!file) return;
  if (fs.existsSync(path.join(DIST, file))) {
    if (!checked.has(file)) {
      checked.add(file);
      if (file.endsWith('.css')) checkCss(read(file), file);
      if (file.endsWith('.js')) checkJs(read(file), file);
    }
  } else if (!missing.has(file)) {
    missing.set(file, from);
  }
}

function checkCss(css, from) {
  for (const [, , ref] of css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) need(ref, from);
  for (const [, ref] of css.matchAll(/@import\s+['"]([^'"]+)['"]/g)) need(ref, from);
}

function checkJs(js, from) {
  // Bundled imports, plus the pictures index.js names in strings (img/projects/*.jpg, avatar.png). Those are relative
  // to the page, and every page that loads a script sits at the root, so they are read from the root.
  for (const [, ref] of js.matchAll(/(?:\bfrom|\bimport\s*\(?)\s*["'`]((?:\.{1,2})?\/[^"'`]+)["'`]/g)) need(ref, from);
  const named = /["'`](\/?(?:assets|img|fonts)\/[\w./-]+|[\w./-]+\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?))["'`]/g;
  for (const [, ref] of js.matchAll(named)) {
    need(ref.startsWith('/') ? ref : `/${ref}`, from);
  }
}

// The languages the build made: the English home page lists them for search engines (hreflang), or only English.
const alternatesIn = (html) =>
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(([, code, href]) => `${code} ${href}`);
const HOME = fs.existsSync(path.join(DIST, 'index.html')) ? read('index.html') : '';
const ALTERNATES = alternatesIn(HOME);
const LANGUAGES = ALTERNATES.length
  ? ALTERNATES.filter((line) => !line.startsWith('x-default ')).map((line) => {
    const [code, href] = line.split(' ');
    return { code, path: href.startsWith(SITE) ? href.slice(SITE.length) : href };
  })
  : [{ code: 'en', path: '/' }];
const homes = LANGUAGES.map(({ code, path: at }) => ({ code, at, page: `${at.slice(1)}index.html` }));
for (const { page } of homes) if (!PAGES.includes(page)) PAGES.push(page);

const wrong = [];
for (const { code, at, page } of homes) {
  if (!fs.existsSync(path.join(DIST, page))) continue; // listed as missing below
  const html = read(page);
  const lang = (html.match(/<html\b[^>]*\slang="([^"]+)"/) || [])[1];
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  if (lang !== code) wrong.push(`${page} says <html lang="${lang}">, not "${code}"`);
  if (canonical !== `${SITE}${at}`) wrong.push(`${page}'s address (rel=canonical) is ${canonical}, not ${SITE}${at}`);
  if (alternatesIn(html).join(', ') !== ALTERNATES.join(', ')) wrong.push(`${page} lists other languages than the English page does (hreflang)`);
}
if (LANGUAGES.length > 1 && !ALTERNATES.includes(`x-default ${SITE}/`)) wrong.push('index.html has no x-default (hreflang) for English');

for (const page of PAGES) {
  if (!fs.existsSync(path.join(DIST, page))) {
    missing.set(page, 'the list of pages');
    continue;
  }
  checked.add(page);
  const html = read(page);
  const attrs = /<(?:script|link|img|source|video|audio|iframe|use|image)\b[^>]*?\s(?:src|href|poster|xlink:href)\s*=\s*["']([^"']+)["']/gi;
  for (const [, ref] of html.matchAll(attrs)) need(ref, page);
  for (const [, set] of html.matchAll(/\ssrcset\s*=\s*["']([^"']+)["']/gi)) {
    for (const part of set.split(',')) need(part.trim().split(/\s+/)[0], page);
  }
  for (const [, ref] of html.matchAll(/<meta\b[^>]*\scontent\s*=\s*["']((?:\/|\.\.?\/)[^"']+)["']/gi)) need(ref, page);
  for (const [, ref] of html.matchAll(/<a\b[^>]*\shref\s*=\s*["']([^"']+)["']/gi)) need(ref, page);
  for (const [, css] of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) checkCss(css, page);
  for (const [, ref] of html.matchAll(/\sstyle\s*=\s*"[^"]*url\(\s*['"]?([^'")]+)/gi)) need(ref, page);
}

if (wrong.length) {
  console.error(`Verify failed: the home pages' languages don't add up:\n${wrong.map((line) => `  - ${line}`).join('\n')}`);
  process.exit(1);
}

if (missing.size) {
  console.error(
    'Verify failed: files the built site names are missing from dist/:\n' +
      [...missing].map(([file, from]) => `  - ${file} (named in ${from})`).join('\n'),
  );
  process.exit(1);
}

console.log(`Verify OK: ${PAGES.length} pages (the home page in ${LANGUAGES.map(({ code }) => code).join(', ')}), ${checked.size} files they name, all in dist/.`);
