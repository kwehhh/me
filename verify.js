/**
 * Static asset sanity check — no build step; just confirm deployable files exist.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;

const REQUIRED = [
  'index.html',
  'index.js',
  'reading.js',
  'privacy/index.html',
  'img/projects/fieldrun.jpg',
  'img/projects/wordme.jpg',
  'img/projects/imageslicer.jpg',
  'img/projects/nurvus.jpg',
  'img/projects/animated.jpg',
  'styles.css',
  'vendor/spawn.js',
  'vendor/nurvus/VERSION',
  'avatar.png',
  'fonts/InterVariable.woff2',
  'node_modules/@nurvus/spawn/index.js',
  'node_modules/particleground/jquery.particleground.min.js',
];

// NURVUS's pieces (vendor/nurvus/, written by nurvus-vendor): every file its VERSION lists must deploy. A missing script
// is not a 404 on the server: nginx answers it with index.html (text/html), and the browser refuses that as a module,
// so the page would draw nothing.
const VERSION = path.join(ROOT, 'vendor/nurvus/VERSION');
if (fs.existsSync(VERSION)) {
  const lines = fs.readFileSync(VERSION, 'utf8').split('\n');
  lines.slice(lines.indexOf('files:') + 1).filter(Boolean).forEach((f) => REQUIRED.push(`vendor/nurvus/${f}`));
}

const missing = REQUIRED.filter((rel) => !fs.existsSync(path.join(ROOT, rel)));

if (missing.length) {
  console.error('Verify failed: missing files required for deploy:\n' + missing.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}

console.log(`Verify OK: ${REQUIRED.length} deploy assets present.`);
