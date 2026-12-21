// Vite builds the site into dist/, and dist/ is what the deploy uploads (.github/workflows/deploy.yml).
//
// - Pages keep their addresses: / (index.html), /privacy/ (privacy/index.html), /cv-timeline.html.
// - The home page in other languages, /ja/ and /tr/ (John's 1A, 21 Dec 2026): made here from index.html, in the
//   languages plugin below; their words are i18n/<language>.js.
// - Their scripts and styles are bundled and minified into dist/assets/ under hashed names.
// - img/, fonts/ and avatar.png are copied as they are, at the same addresses: index.js names its pictures in
//   strings, which Vite doesn't follow.
// - The source still runs as plain files: any static server on the repo root draws the same pages.
// - No two pages link the same stylesheet. Vite would put a shared one in its own file and link it after the page's
//   own CSS, whatever the source order, and the cascade would change. A page that needs the site's styles @imports
//   them in its own stylesheet (privacy/privacy.css).
//
// NURVUS: its new release isn't on npm yet, so index.js imports the browser pieces in vendor/nurvus/ (written by
// nurvus-vendor; vendor/nurvus/VERSION says how), and Vite tree-shakes them as it would the npm package. Once
// NURVUS publishes: `npm install @nurvus/ui`, import Button, Tag, Progress and RadarChart from '@nurvus/ui/respawn',
// import '@nurvus/ui/nurvus.css' and '@nurvus/ui/themes/tokyo-neon.css' in place of the vendor/nurvus/ stylesheets
// (index.html's <link>s, privacy.css's @import), and delete vendor/nurvus/ with its modulepreload tags in index.html.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { LANGUAGES, SITE } from './i18n/languages.js';
import en from './i18n/en.js';
import ja from './i18n/ja.js';
import tr from './i18n/tr.js';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const WORDS = { en, ja, tr };
const AS_IS = ['img', 'fonts', 'avatar.png'];

const filesIn = (path) =>
  statSync(path).isDirectory()
    ? readdirSync(path).filter((name) => name !== '.DS_Store').flatMap((name) => filesIn(join(path, name)))
    : [path];

// The modulepreload tags fetch each vendor/nurvus/ piece at once when the page runs as plain files. Built, those
// pieces are inside the bundle, so the tags (and the note above them) leave the built page.
const dropVendorPreloads = {
  name: 'me:drop-vendor-preloads',
  apply: 'build',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html
        .replace(/^[ \t]*<!-- NURVUS:.*-->\r?\n/m, '')
        .replace(/^[ \t]*<link rel="modulepreload" href="\/vendor\/nurvus\/[^"]+" \/>\r?\n/gm, ''),
  },
};

const copyAsIs = {
  name: 'me:copy-as-is',
  apply: 'build',
  generateBundle() {
    for (const file of AS_IS.flatMap((p) => filesIn(join(ROOT, p)))) {
      this.emitFile({ type: 'asset', fileName: relative(ROOT, file).split(sep).join('/'), source: readFileSync(file) });
    }
  },
};

/* ------------------------------------------------------------------ */
/* Languages                                                          */
/* ------------------------------------------------------------------ */

// Which languages a build makes. English always. Another language only once a speaker has checked its words (John's
// 5A: his dad the Turkish, a Japanese speaker the Japanese; i18n/<language>.js says `review: { status: 'checked' }`),
// so the deploy (`npm run build`) never puts a draft live. `npm run dev` and `npm run build:drafts` (--mode drafts)
// make the drafts too, to look at and check on this Mac.
const languagesFor = (command, mode) =>
  LANGUAGES.filter(({ code }) => code === 'en' || command === 'serve' || mode === 'drafts' || WORDS[code].review?.status === 'checked');

// Every language has every word English has, so no page falls back to English or draws an empty line. A line of
// words (a list of plain words, bold, a hashtag or a link) may be split differently in another language, but keeps
// its links and hashtags; any other list has as many items as English's.
function sameKeys(en, other, at = 'words') {
  const kind = (v) => (Array.isArray(v) ? 'list' : v === null ? 'nothing' : typeof v);
  const isLine = (v) => Array.isArray(v) && v.every((part) => typeof part === 'string' || (part && typeof part === 'object' && !Array.isArray(part)));
  const marks = (line) => line.filter((part) => typeof part === 'object').map((part) => part.link ?? part.hashtag ?? '').filter(Boolean).sort().join(' ');
  if (at.endsWith('.review') || at.endsWith('.privacyNote') || at.endsWith('.lang')) return [];
  if (kind(other) === 'undefined') return [`${at} is missing`];
  if (isLine(en) && (isLine(other) || typeof other === 'string')) {
    return marks(en) === marks(isLine(other) ? other : []) ? [] : [`${at} lost or gained a link or hashtag`];
  }
  if (kind(en) !== kind(other)) return [`${at} is a ${kind(other)}, English's a ${kind(en)}`];
  if (kind(en) === 'string') return other.trim() ? [] : [`${at} is empty`];
  if (kind(en) === 'list') {
    return en.length !== other.length ? [`${at} has ${other.length} items, English ${en.length}`] : en.flatMap((item, i) => sameKeys(item, other[i], `${at}[${i}]`));
  }
  if (kind(en) === 'object') {
    const extra = Object.keys(other).filter((key) => !(key in en)).map((key) => `${at}.${key} is not in English`);
    return [...extra, ...Object.keys(en).flatMap((key) => sameKeys(en[key], other[key], `${at}.${key}`))];
  }
  return [];
}

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The home page in each language. index.html is the one page: /ja/ and /tr/ are it, with in each
// - <html lang>, the <title> and the description in that language, and the link to that language's words (the
//   page's <script> imports /i18n/en.js; /ja/'s imports /i18n/ja.js), so each page is drawn in its language from the
//   start, with no English first;
// - its address (rel=canonical), and every language's (hreflang, with English for anyone else: x-default), which is
//   also what the language switcher (index.js) offers;
// - the fonts its words need at once (i18n/languages.js: Turkish's ğ ş İ are in Inter's Latin Extended piece).
// The privacy page stays in English (John's 4B) and says so at its top in each other language.
function languages() {
  let made = [];
  const homeFile = join(ROOT, 'index.html');
  const pageFile = (code) => join(ROOT, code, 'index.html');
  const others = () => made.filter(({ code }) => code !== 'en');
  const languageOf = (path) => made.find(({ code }) => code !== 'en' && path.startsWith(`/${code}/`)) ?? made[0];

  const head = (html, language) => {
    const words = WORDS[language.code];
    const tags = [`<link rel="canonical" href="${SITE}${language.path}" />`];
    if (made.length > 1) {
      for (const other of made) tags.push(`<link rel="alternate" hreflang="${other.code}" href="${SITE}${other.path}" title="${escapeHtml(other.name)}" />`);
      tags.push(`<link rel="alternate" hreflang="x-default" href="${SITE}/" />`);
    }
    const fonts = (language.fonts ?? []).map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin />`);
    return html
      .replace('<html lang="en"', `<html lang="${language.code}"`)
      .replace(/(<meta name="description" content=")[^"]*(" \/>)/, `$1${escapeHtml(words.head.description)}$2`)
      .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(words.head.title)}</title>\n    ${tags.join('\n    ')}`)
      .replace(/(<link rel="preload" href="\/fonts\/InterVariable\.woff2"[^>]*\/>)/, [`$1`, ...fonts].join('\n    '))
      .replace("import words from '/i18n/en.js';", `import words from '/i18n/${language.code}.js';`);
  };

  // At the privacy page's top, under its link home: "This page is in English only", in each other language.
  const privacyNote = (html) => {
    if (!others().length) return html;
    // Turkish first, then Japanese, as John saw it on the questionnaire (4B).
    const lines = ['tr', 'ja'].filter((code) => made.some((l) => l.code === code))
      .map((code) => `<p lang="${code}">${escapeHtml(WORDS[code].privacyNote)}</p>`);
    return html.replace(/(<a class="inline-link back"[^\n]*\n)/, `$1      <div class="privacy-note" role="note">${lines.join('')}</div>\n`);
  };

  return {
    name: 'me:languages',
    enforce: 'pre',
    config(config, { command, mode }) {
      made = languagesFor(command, mode);
      const problems = LANGUAGES.filter(({ code }) => code !== 'en').flatMap(({ code }) => [
        ...sameKeys(WORDS.en, WORDS[code], `i18n/${code}.js`),
        ...(WORDS[code].lang === code ? [] : [`i18n/${code}.js says it is ${WORDS[code].lang}`]),
        ...(WORDS[code].privacyNote?.trim() ? [] : [`i18n/${code}.js has no privacyNote`]),
      ]);
      if (problems.length) throw new Error(`The languages' words don't match English's:\n  ${problems.join('\n  ')}`);
      if (!others().length) return {};
      return {
        build: {
          rolldownOptions: {
            input: Object.fromEntries(others().map(({ code }) => [code, pageFile(code)])),
            // What the home pages share (the page's code, NURVUS, the styles) goes in one file, named index-<hash>.js
            // and .css as the English page's own are, so every home page loads the same two names and only its words
            // differ (ja-<hash>.js). Left to itself, the shared file is named after whichever module comes first.
            output: { codeSplitting: { groups: [{ name: 'index', test: (id) => /^(?:index\.js|particles-plexus\.js|reading\.js|styles\.css|vendor\/)/.test(relative(ROOT, id).split(sep).join('/')) }] } },
          },
        },
      };
    },
    // /ja/index.html and /tr/index.html are not files: each is index.html, its words changed below.
    resolveId(id) {
      return others().some(({ code }) => id === pageFile(code)) ? id : null;
    },
    load(id) {
      return others().some(({ code }) => id === pageFile(code)) ? readFileSync(homeFile, 'utf8') : null;
    },
    // `npm run dev`: /ja/ and /tr/, made the same way.
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const language = others().find(({ path }) => req.url.split('?')[0] === path || req.url.split('?')[0] === `${path}index.html`);
        if (!language) return next();
        try {
          const html = await server.transformIndexHtml(`${language.path}index.html`, readFileSync(homeFile, 'utf8'), req.originalUrl);
          res.setHeader('Content-Type', 'text/html');
          res.end(html);
        } catch (error) {
          next(error);
        }
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, { path }) {
        if (path === '/index.html' || made.some(({ code }) => code !== 'en' && path === `/${code}/index.html`)) return head(html, languageOf(path));
        if (path === '/privacy/index.html') return privacyNote(html);
        return html;
      },
    },
  };
}

export default defineConfig({
  // Several pages, no client-side routes: a missing file is a 404 in `npm run dev` and `npm run preview`.
  appType: 'mpa',
  build: {
    // Browsers get the code as written, only minified: nothing rewritten for a browser list. CSS goes through
    // esbuild, which only shortens it; Vite's default (Lightning CSS) rewrites it for its browser list, e.g.
    // `(max-width: 560px)` becomes `(width<=560px)`, which Safari before 16.4 skips, so phones there lose the layout.
    target: 'esnext',
    cssTarget: 'esnext',
    cssMinify: 'esbuild',
    modulePreload: { polyfill: false },
    rolldownOptions: {
      input: {
        index: join(ROOT, 'index.html'),
        privacy: join(ROOT, 'privacy/index.html'),
        'cv-timeline': join(ROOT, 'cv-timeline.html'),
      },
    },
  },
  plugins: [languages(), dropVendorPreloads, copyAsIs],
});
