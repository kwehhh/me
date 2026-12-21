// Vite builds the site into dist/, and dist/ is what the deploy uploads (.github/workflows/deploy.yml).
//
// - Pages keep their addresses: / (index.html), /privacy/ (privacy/index.html), /cv-timeline.html.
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

const ROOT = fileURLToPath(new URL('.', import.meta.url));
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
  plugins: [dropVendorPreloads, copyAsIs],
});
