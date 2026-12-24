//
// CV - John Yagiz - Front-End Engineer
//
// A wise man once said we cannot predict the future,
// ...but we can invent it.
//
// Shall we invent the future together?
//
// Email me with #letsgo to grab my attention.
//
// (0RGSDOFCJftli;:.:. .  )
//  T""""""""""""""""""""T
//  |.;....,..........;..|
//  |;;:: .  .    .      |
//  l;;;:. :   .     ..  ;
//  `;;:::.: .    .     .'
//   l;;:. ..  .     .: ;
//   `;;::.. .    .  ; .'
//    l;;:: .  .    /  ;
//     \;;:. .   .,'  /
//      `\;:.. ..'  .'
//        `\;:.. ..'
//          \;:. /
//           l; f
//           `;f'
//            ||
//            ;l.
//           ;: l
//          / ;  \
//        ,/  :   `.
//      ./' . :     `.
//     /' ,'  :       \
//    f  /  . :        i
//   ,' ;  .  :        `.
//   f ;  .   :      .  i
//  .'    :   :       . `.
//  f ,  .    ;       :  i
//  |    :  ,/`.       : |
//  |    ;,/;:. `.     . |
//  |___,/;;:. . .`._____|
// (QB0ZDOLC7itz!;:.:. .  )
//  """"""""""""""""""""""
//
// Single-page About scroll, built with the @nurvus/spawn DOM helper, in any of the site's languages: drawPage(words)
// draws it from one language's words (i18n/en.js, i18n/ja.js, i18n/tr.js). Each home page's <script> passes its own
// (index.html for English; vite.config.mjs makes /ja/ and /tr/ from index.html), so a page holds only its own words
// and draws them at once: no English first, no switching in the browser.
// Vite bundles it for the site (npm run build, vite.config.mjs). As plain files the English page runs too: serve the
// repo root over HTTP.
//

import Spawn from './vendor/spawn.js';
// NURVUS's parts, as browser-ready pieces (vendor/nurvus/, written by nurvus-vendor; its VERSION says how). One address
// for every import: the pieces' own note.
import { Button, Tag, Progress, RadarChart, LanguageSwitcher, Tooltip } from '/vendor/nurvus/nurvus.js';

/* ------------------------------------------------------------------ */
/* Data (the words are in i18n/<language>.js, under the same keys)    */
/* ------------------------------------------------------------------ */

const LINKS = {
  github: 'https://github.com/kwehhh',
  linkedin: 'https://www.linkedin.com/in/real-yagiz/',
  kamil: 'https://github.com/kamaca',
  respawn: 'https://github.com/kwehhh/Respawn',
  backdrop: 'https://codepen.io/Arti-Gagarin/pen/RNojrjK',
};

// Evergreen, non-sensitive highlights (no employer metrics). A percent is written the page's language's way
// (Intl: "100%" in English and Japanese, "%100" in Turkish).
const STATS = [
  { key: 'years', to: 10, suffix: '+' },
  { key: 'systems', to: 4, suffix: '' },
  { key: 'accessibility', to: 100, percent: true },
  { key: 'delight', display: '\u221E' },
];

// Skills radar (0–100). Varied for shape; Creativity is the lone max (RadarChart stars the highest itself).
const RADAR = [
  { key: 'react', value: 90 },
  { key: 'typescript', value: 78 },
  { key: 'css', value: 95 },
  { key: 'accessibility', value: 84 },
  { key: 'designSystems', value: 88 },
  { key: 'dataViz', value: 70 },
  { key: 'performance', value: 80 },
  { key: 'creativity', value: 100 },
];

const SKILL_BARS = [
  { key: 'creativity', value: 100, max: true },
  { key: 'css', value: 98 },
  { key: 'reactTypescript', value: 95 },
  { key: 'designSystems', value: 95 },
  { key: 'accessibility', value: 92 },
];

// Tech words: the same in every language.
const TECH = [
  'HTML', 'CSS (Sass/Less)', 'JavaScript (ES6+)', 'TypeScript', 'React', 'Node.js',
  'D3.js', 'Backbone.js', 'jQuery', 'REST', 'GraphQL', 'Webpack', 'Vite', 'Jest',
  'Playwright', 'Storybook', 'ESLint', 'Figma', 'Git', 'CircleCI', 'Lighthouse',
  'WCAG 2.1', 'i18n',
];

// `to: null`: to the present.
const EXPERIENCE = [
  { key: 'nutanix', from: 2014, to: null, co: 'Nutanix' },
  { key: 'acxiom', from: 2010, to: 2014, co: 'Acxiom' },
];

// The project cards ("Proof" cards; John, 17 Dec 2026, picked from three on a localhost test card). Each: a picture
// (a shot of the live site in img/projects/, made by tools/shoot-project-pictures.mjs, or a code or ASCII picture; a
// site with a light look has a second shot, `picLight`, that the card shows in the light theme), a
// line, stack words, up to three numbers anyone can check (the live sites, the public repos, npm; checked 17 Dec 2026),
// and links. A live app whose code isn't public has no `repo`. Its line and numbers are the language's
// (words.projects.items[key]); a badge is a word (words.projects.badges[name]), the npm link, or a year.
const GOBLIN = String.raw`                         .--------.
                        / $  $  $  \
  ___            ___   |  $ LOOT $  |
  \  '-.______.-'  /    \  $  $  $ /
   '-.  (o)  (o) .-'     '-.____.-'
      \    <>    /   ______/
       \  \/\/\ /___/
        '------'
        /|    |\
       d |    | b
        _|    |_          $   $   $`;
// A card's picture follows the theme: the light shot in the light theme when the project has one, the other shot
// otherwise. One <img> whose address changes, so a visitor downloads only the pictures of the theme they are on.
const themedPicture = (p, props) => {
  const root = document.documentElement;
  const src = () => (root.getAttribute('data-theme') === 'apollo-white' && p.picLight) || p.pic;
  const img = Spawn({ tag: 'img', src: src(), ...props });
  if (p.picLight) new MutationObserver(() => { if (img.getAttribute('src') !== src()) img.setAttribute('src', src()); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  return img;
};
const PROJECTS = [
  {
    key: 'fieldrun', name: 'FieldRun', url: 'https://fieldrun.app/', site: 'fieldrun.app', pic: '/img/projects/fieldrun.jpg', picLight: '/img/projects/fieldrun-light.jpg',
    badges: ['live', 'privateCode'],
    // John, 17 Dec 2026: "field run is also built together with kamil".
    withKamil: true,
    stack: ['TypeScript'],
  },
  {
    // John, 19 Dec 2026: "Add WordMe.sh as well to the list". Words from wordme.sh's own front page; its code is private.
    key: 'wordme', name: 'WordMe.sh', url: 'https://wordme.sh/', site: 'wordme.sh', pic: '/img/projects/wordme.jpg', picLight: '/img/projects/wordme-light.jpg',
    badges: ['live', 'privateCode'],
    stack: ['React', 'TypeScript', 'NURVUS'],
  },
  {
    key: 'imageslicer', name: 'Image Slicer', url: 'https://imageslicer.com', site: 'imageslicer.com', pic: '/img/projects/imageslicer.jpg',
    badges: ['live', 'freePlusPro'],
    withKamil: true,
    stack: ['Laravel', 'Vue', 'TypeScript'],
  },
  {
    key: 'nurvus', name: 'NURVUS Design System', url: 'https://design.nurvus.ai/', site: 'design.nurvus.ai', pic: '/img/projects/nurvus.jpg', picLight: '/img/projects/nurvus-light.jpg',
    repo: 'https://github.com/kwehhh/nurvus-design-system', npm: 'https://www.npmjs.com/package/@nurvus/ui',
    badges: ['live', 'npm'],
    stack: ['TypeScript', 'React', 'SCSS'],
  },
  {
    key: 'animated', name: 'CSS Animation Factory', url: 'https://animated.nurvus.ai/', site: 'animated.nurvus.ai', pic: '/img/projects/animated.jpg', picLight: '/img/projects/animated-light.jpg',
    repo: 'https://github.com/kwehhh/css-animation-factory',
    badges: ['live'],
    stack: ['React', 'JavaScript', 'CSS'],
  },
  {
    key: 'respawn', name: 'Respawn', url: 'https://github.com/kwehhh/Respawn',
    code: "import Spawn, { Mount }\n  from '@nurvus/respawn';\n\nconst el = Spawn(\n  'Your Respawn is ready.'\n);\nMount(document.body, el);",
    badges: ['runsThisSite'],
    stack: ['JavaScript'],
  },
  {
    key: 'warpgate', name: 'warp-gate', url: 'https://github.com/kwehhh/warp-gate',
    code: '# launch a brand new full-stack app\n$ npm install\n$ npm run launch',
    badges: [2022],
    stack: ['React', 'Express', 'TypeScript', 'Webpack', 'Sass'],
  },
  {
    key: 'goblin', name: 'treasure-goblin', url: 'https://github.com/kwehhh/treasure-goblin',
    ascii: GOBLIN,
    badges: [2022],
    stack: ['TypeScript'],
  },
];

/* ------------------------------------------------------------------ */
/* Inline SVG icons                                                   */
/* ------------------------------------------------------------------ */

const ICON = {
  github: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.5v-1.9c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.7.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17 4.6 18 4.9 18 4.9c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5Z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>',
};

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

// Wrap a raw SVG string in a span so it survives Spawn's child handling.
const icon = (svg, cls = 'ico') => {
  const s = Spawn({ tag: 'span', className: cls });
  s.innerHTML = svg;
  return s;
};

// A link that opens in a new tab: a project's name, the credit line's "Kamil", the footer's "Respawn".
const out = (href, text, cls, label) => Spawn({ tag: 'a', className: cls, href, target: '_blank', rel: 'noopener', ...(label ? { 'aria-label': label } : {}), children: text });

// A line of words as the strings files write it (i18n/en.js explains): plain words, bold, a hashtag, or a link.
const line = (parts) => (Array.isArray(parts) ? parts : [parts]).map((part) => {
  if (typeof part === 'string') return part;
  if (part.strong) return Spawn({ tag: 'strong', children: part.strong });
  if (part.b) return Spawn({ tag: 'b', children: part.b });
  if (part.hashtag) return Spawn({ tag: 'span', className: 'hashtag', children: part.hashtag });
  if (part.link) return out(LINKS[part.link], part.text, 'inline-link');
  throw new Error(`a part of a line it can't draw: ${JSON.stringify(part)}`);
});

const eyebrow = (text) => Spawn({ tag: 'p', className: 'section-eyebrow', children: text });
const title = (text) => Spawn({ tag: 'h2', className: 'section-title reveal', children: text });

// GitHub + LinkedIn (top of the page and "Get in touch"): NURVUS Buttons, large and round, as John approved them on the
// localhost test (r4, 20 Dec 2026). The brand marks are the site's own SVGs: NURVUS has no brand icons.
const linkButtons = () => [
  Button({ href: LINKS.github, target: '_blank', rel: 'noopener', size: 'large', shape: 'round', type: 'primary', children: [icon(ICON.github, 'brand-ico'), 'GitHub'] }),
  Button({ href: LINKS.linkedin, target: '_blank', rel: 'noopener', size: 'large', shape: 'round', type: 'secondary', children: [icon(ICON.linkedin, 'brand-ico'), 'LinkedIn'] }),
];

// A career card's words: NURVUS Tag, large, like the skills row (John's 7A, 21 Dec 2026: one look for every tech word).
const tagCloud = (tags) =>
  Spawn({
    className: 'tag-cloud',
    children: tags.map((t) => Tag({ size: 'large', children: t })),
  });

// The languages the site is built in, as the page's <head> lists them for search engines (vite.config.mjs writes a
// <link rel="alternate" hreflang> for each, its name in its own words in `title`): the switcher offers the same ones.
// The links are this site's own addresses (/ja/), so a copy on this Mac stays on this Mac.
const builtLanguages = () =>
  [...document.querySelectorAll('link[rel="alternate"][hreflang]:not([hreflang="x-default"])')]
    .map((link) => ({ code: link.hreflang, name: link.title, href: new URL(link.href).pathname }));

/* ------------------------------------------------------------------ */
/* Sections, each in the language of `words`                          */
/* ------------------------------------------------------------------ */

// The language switcher (NURVUS LanguageSwitcher), at the top right (John's 3A): English · 日本語 · Türkçe, this
// page's marked. Only when the site is built in more than one language.
const buildSwitcher = (words) => {
  const languages = builtLanguages();
  return languages.length > 1
    ? LanguageSwitcher({ languages, current: words.lang, label: words.languageLabel, className: 'lang-switch' })
    : null;
};

// The site's two buttons (John, 23 Dec 2026), icons alone with their names for screen readers:
// - the theme: a sun in light, a moon in dark; a press switches it for the visit (index.html's siteTheme);
// - the particles (sparkles): the moving background, off in light and on in dark until pressed; quiet (ghost) when off.
//   A press sets <html data-plexus="on|off">, which particles-plexus.js follows and the page's links carry.
// Nothing is stored: a new visit starts on the device's theme. At the top left of the page (John's A) and in the bar.
const buildControls = (words, className, align) => {
  const root = document.documentElement;
  const box = Spawn({ className: `site-controls ${className}` });
  const draw = () => {
    const light = root.getAttribute('data-theme') === 'apollo-white';
    const asked = root.getAttribute('data-plexus');
    const off = asked ? asked === 'off' : light;
    const held = ['theme-toggle', 'plexus-toggle'].find((name) => document.activeElement?.classList.contains(name) && box.contains(document.activeElement));
    // An icon alone gets its name twice over: aria-label for screen readers, a NURVUS Tooltip for everyone else.
    const tipped = (key, label, props) => Tooltip({ id: `${className}-${key}-tip`, content: label, align, children: Button({ size: 'small', shape: 'round', 'aria-label': label, ...props }) });
    box.replaceChildren(
      tipped('theme', light ? words.theme.light : words.theme.dark, { type: 'secondary', icon: light ? 'sun' : 'moon', className: 'theme-toggle', onClick: () => window.siteTheme.toggle() }),
      tipped('plexus', off ? words.particles.off : words.particles.on, { type: off ? 'ghost' : 'secondary', icon: 'sparkles', className: 'plexus-toggle', onClick: () => root.setAttribute('data-plexus', off ? 'on' : 'off') }),
    );
    if (held) box.querySelector(`.${held}`)?.focus();
  };
  draw();
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-plexus'] });
  return box;
};

// The bar that follows the page down (TRY-OUT, John, 23 Dec 2026: "a fixed header with my name and avatar"): the photo
// and the name (a link back to the top), GitHub and LinkedIn as their marks alone (the same two links as the hero's
// buttons, quick to reach), and the two buttons. It slides in once the hero's GitHub and LinkedIn buttons have scrolled
// off the top, so neither they nor the name are on screen twice, and can't be reached (inert) while it is away.
const buildBar = (words) => {
  const bar = Spawn({
    className: 'top-bar',
    children: Spawn({
      className: 'top-bar-inner',
      children: [
        Spawn({ tag: 'a', className: 'top-bar-me', href: '#top', children: [Spawn({ tag: 'img', src: '/avatar.png', alt: '', width: 32, height: 32 }), Spawn({ tag: 'span', children: words.name })] }),
        Spawn({
          className: 'top-bar-end',
          children: [
            Spawn({
              className: 'top-bar-links',
              children: [['GitHub', LINKS.github, ICON.github, 'primary'], ['LinkedIn', LINKS.linkedin, ICON.linkedin, 'secondary']].map(([name, href, mark, type]) =>
                Tooltip({ id: `top-bar-${name.toLowerCase()}-tip`, content: name, children: Button({ href, target: '_blank', rel: 'noopener', size: 'small', shape: 'round', type, className: 'top-bar-link', 'aria-label': name, children: icon(mark, 'brand-ico') }) })),
            }),
            buildControls(words, 'site-controls-bar', 'end'),
          ],
        }),
      ],
    }),
  });
  bar.inert = true;
  requestAnimationFrame(() => {
    const name = document.querySelector('.hero-actions');
    if (!name || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([entry]) => {
      const shown = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
      bar.classList.toggle('is-shown', shown);
      bar.inert = !shown;
    }).observe(name);
  });
  return bar;
};

// NURVUS RadarChart (r4) in the site's card: 8 axes, 4 rings, the highest point starred, the numbers in a list for
// screen readers and in a table under it ("Show as a table"), every word the page's language.
const buildRadar = (words) =>
  Spawn({
    className: 'card radar-card reveal',
    children: RadarChart({
      ...words.skills.chart,
      data: RADAR.map((r) => ({ label: words.skills.axes[r.key], value: r.value })),
      size: 500,
      locale: words.lang,
    }),
  });

const buildHero = (words) =>
  Spawn({
    tag: 'header',
    className: 'hero',
    id: 'top',
    children: [
      Spawn({ tag: 'img', className: 'hero-avatar reveal', src: '/avatar.png', alt: words.name }),
      Spawn({ tag: 'h1', className: 'hero-name reveal d1', children: words.name }),
      Spawn({ tag: 'p', className: 'hero-role reveal d1', children: words.hero.role }),
      Spawn({ tag: 'p', className: 'hero-pitch reveal d2', children: words.hero.pitch }),
      Spawn({ tag: 'p', className: 'hero-meta reveal d2', children: words.hero.meta }),
      Spawn({ className: 'hero-actions reveal d3', children: linkButtons() }),
      Spawn({ tag: 'p', className: 'scroll-cue', children: words.hero.scrollCue }),
    ],
  });

const buildAbout = (words) =>
  Spawn({
    tag: 'section', className: 'section', id: 'about',
    children: [
      eyebrow(words.about.eyebrow),
      title(words.about.title),
      Spawn({
        className: 'about-grid',
        children: [
          Spawn({
            className: 'card about-text reveal',
            children: [
              Spawn({ tag: 'p', className: 'about-greeting', children: [Spawn({ tag: 'span', className: 'about-wave', children: words.about.greeting }), '\uD83D\uDC4B'] }),
              ...words.about.paragraphs.map((p) => Spawn({ tag: 'p', children: line(p) })),
            ],
          }),
          Spawn({
            className: 'card about-aside reveal d1',
            children: words.about.facts.map((fact) =>
              Spawn({
                className: 'fact',
                children: [
                  Spawn({ className: 'dot' }),
                  Spawn({ tag: 'span', className: 'label', children: line(fact) }),
                ],
              }),
            ),
          }),
        ],
      }),
    ],
  });

// A tile's number: counted up from 0 when it comes on screen (.count), its sign beside it in the accent (.suffix),
// the percent sign where the page's language puts it.
const statNumber = (s, lang) => {
  if (s.display) return [Spawn({ tag: 'span', children: s.display })];
  const count = () => Spawn({ tag: 'span', class: 'count', 'data-to': String(s.to), children: '0' });
  if (!s.percent) return [count(), Spawn({ tag: 'span', className: 'suffix', children: s.suffix })];
  return new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 0 }).formatToParts(s.to / 100)
    .map((part) => (part.type === 'integer' ? count() : Spawn({ tag: 'span', className: 'suffix', children: part.value })));
};

const buildStats = (words) =>
  Spawn({
    tag: 'section', className: 'section',
    children: [
      Spawn({
        className: 'stats',
        children: STATS.map((s, i) =>
          Spawn({
            className: `card stat reveal d${i % 3}`,
            children: [
              Spawn({ tag: 'div', className: 'stat-num', children: statNumber(s, words.lang) }),
              Spawn({ tag: 'div', className: 'stat-label', children: words.stats[s.key] }),
            ],
          }),
        ),
      }),
    ],
  });

const buildSkills = (words) =>
  Spawn({
    tag: 'section', className: 'section', id: 'skills',
    children: [
      eyebrow(words.skills.eyebrow),
      title(words.skills.title),
      Spawn({
        className: 'skills-grid',
        children: [
          buildRadar(words),
          // The bars: NURVUS Progress (r4): the gradient fill, the top skill picked out, and the slide in the first time
          // they are on screen (with less motion asked for, they are simply at their numbers). The percent is written
          // the page's language's way (`locale`: "%100" in Turkish).
          Spawn({
            className: 'card skill-bars reveal d1',
            children: SKILL_BARS.map((b) => Progress({ percent: b.value, size: 'large', label: words.skills.bars[b.key], showValue: true, fill: 'gradient', highlight: Boolean(b.max), slideIn: true, locale: words.lang })),
          }),
        ],
      }),
      // The tech words: NURVUS Tag, large (r4; John's 3C).
      Spawn({ className: 'reveal', children: [Spawn({ className: 'skill-tags', children: TECH.map((t) => Tag({ size: 'large', children: t })) })] }),
    ],
  });

const buildExperience = (words) =>
  Spawn({
    tag: 'section', className: 'section', id: 'career',
    children: [
      eyebrow(words.career.eyebrow),
      title(words.career.title),
      Spawn({
        className: 'timeline',
        children: EXPERIENCE.map((x, i) => {
          const job = words.career.jobs[x.key];
          return Spawn({
            className: `card xp reveal${i % 2 ? ' d1' : ''}`,
            children: [
              Spawn({ className: 'xp-when', children: [`${x.from} \u2014 ${x.to ?? words.career.present}`, Spawn({ tag: 'span', className: 'where', children: job.where })] }),
              Spawn({
                children: [
                  Spawn({ tag: 'h3', className: 'xp-role', children: job.role }),
                  Spawn({ tag: 'span', className: 'xp-co', children: x.co }),
                  Spawn({ tag: 'p', className: 'xp-desc', children: job.desc }),
                  tagCloud(job.tags),
                ],
              }),
            ],
          });
        }),
      }),
    ],
  });

const buildProjects = (words) =>
  Spawn({
    tag: 'section', className: 'section', id: 'projects',
    children: [
      eyebrow(words.projects.eyebrow),
      title(words.projects.title),
      Spawn({
        className: 'projects',
        children: PROJECTS.map((p, i) => {
          const own = words.projects.items[p.key];
          // "↗ Launch" and GitHub: NURVUS Buttons, small and round (r4); GitHub is the quiet one.
          const button = (href, text, type, label, className) => Button({ href, target: '_blank', rel: 'noopener', size: 'small', shape: 'round', type, 'aria-label': label, className, children: text });
          const picture = p.pic
            ? Spawn({ className: 'pcard-pic', children: themedPicture(p, { alt: words.projects.pictureAlt(p.name), loading: 'lazy', width: 1000, height: 625 }) })
            : p.ascii
              ? Spawn({ className: 'pcard-pic pcard-ascii', role: 'img', 'aria-label': own.pictureLabel, children: Spawn({ tag: 'pre', 'aria-hidden': 'true', children: p.ascii }) })
              : Spawn({ className: 'pcard-pic pcard-code', 'aria-hidden': 'true', children: Spawn({ tag: 'pre', children: p.code }) });
          // The badges: NURVUS Tags (r4), "Live" in the success colour. The "npm" badge is the npm link (John, 19 Dec
          // 2026, picked "B · Two at most": no npm button, so no card's buttons wrap to a second row). A year is a year.
          const badge = (b) => (b === 'npm'
            ? out(p.npm, Tag({ children: 'npm \u2197' }), 'tag-link', words.projects.npmLabel(p.name))
            : Tag({ tone: b === 'live' ? 'success' : 'neutral', children: typeof b === 'number' ? String(b) : words.projects.badges[b] }));
          return Spawn({
            tag: 'article', className: `card pcard reveal d${i % 3}`,
            children: [
              picture,
              Spawn({
                className: 'pcard-body',
                children: [
                  Spawn({ className: 'pcard-head', children: [
                    Spawn({ tag: 'h3', className: 'pcard-name', children: out(p.url, p.name, '') }),
                    Spawn({ className: 'pcard-badges', children: p.badges.map(badge) }),
                  ] }),
                  Spawn({ tag: 'p', className: 'pcard-line', children: own.line }),
                  p.withKamil && Spawn({ tag: 'p', className: 'pcard-credit', children: line(words.projects.builtWithKamil) }),
                  // The stack words: NURVUS Tag, code (r4), still a list "Built with" for screen readers.
                  Spawn({ tag: 'ul', className: 'pcard-stack', 'aria-label': words.projects.builtWith, children: p.stack.map((s) => Spawn({ tag: 'li', children: Tag({ variant: 'code', children: s }) })) }),
                  own.proof && Spawn({ tag: 'dl', className: 'pcard-proof', children: own.proof.map(([n, l]) => Spawn({ children: [Spawn({ tag: 'dt', children: n }), Spawn({ tag: 'dd', children: l })] })) }),
                  Spawn({
                    className: 'pcard-links',
                    // John, 19 Dec 2026: the blue button just says "↗ Launch" (the domain on the button is parked), and
                    // GitHub is the same quiet button at the right edge on every card, whether or not there is a site.
                    children: [
                      p.site && button(p.url, words.projects.launch, 'primary', words.projects.launchLabel(p.site)),
                      (p.repo || !p.site) && button(p.repo || p.url, 'GitHub', 'secondary', words.projects.githubLabel(p.name), 'pcard-github'),
                    ].filter(Boolean),
                  }),
                ].filter(Boolean),
              }),
            ],
          });
        }),
      }),
    ],
  });

const buildFooter = (words) =>
  Spawn({
    tag: 'footer', className: 'footer reveal', id: 'contact',
    children: [
      eyebrow(words.contact.eyebrow),
      Spawn({ tag: 'h2', children: words.contact.title }),
      Spawn({ tag: 'p', children: line(words.contact.line) }),
      Spawn({ className: 'footer-actions', children: linkButtons() }),
      Spawn({
        tag: 'p', className: 'footer-note',
        children: [
          `\u00A9 ${new Date().getFullYear()} ${words.name}`,
          Spawn({ tag: 'span', className: 'footer-craft', children: line(words.contact.crafted) }),
          Spawn({
            tag: 'span', className: 'footer-privacy',
            // One word, the page says the rest (John, 17 Dec 2026: "what about just Privacy? ... that would be way more
            // clean"). The privacy page is in English only (John's 4B): another language's link says so, and hreflang.
            children: Spawn({ tag: 'a', className: 'inline-link', href: '/privacy/', ...(words.lang === 'en' ? {} : { hreflang: 'en' }), children: words.contact.privacy }),
          }),
        ],
      }),
    ],
  });

/* ------------------------------------------------------------------ */
/* Mount                                                              */
/* ------------------------------------------------------------------ */

/** Draws the home page in the language of `words` (i18n/<language>.js) into document.body, and starts its motion. */
export default function drawPage(words) {
  Spawn({
    parentEl: document.body,
    className: 'page',
    children: [
      buildSwitcher(words),
      buildControls(words, 'site-controls-top', 'start'),
      buildBar(words),
      buildHero(words),
      buildAbout(words),
      buildStats(words),
      buildSkills(words),
      buildExperience(words),
      buildProjects(words),
      buildFooter(words),
    ].filter(Boolean),
  });

  // Animations: scroll reveal + count-up (numbers written the page's language's way).

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animateCount = (el) => {
    const target = parseInt(el.getAttribute('data-to'), 10) || 0;
    if (reduceMotion) { el.textContent = target.toLocaleString(words.lang); return; }
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased).toLocaleString(words.lang);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        entry.target.querySelectorAll('.count').forEach((c) => {
          if (!c.dataset.done) { c.dataset.done = '1'; animateCount(c); }
        });
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.18, rootMargin: '0px 0px -8% 0px' },
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
}
