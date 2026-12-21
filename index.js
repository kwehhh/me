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
// Single-page About scroll, built with the @nurvus/spawn DOM helper.
// No build step — serve over HTTP so the ES module imports resolve.
//

import Spawn from './vendor/spawn.js';
// NURVUS's parts, as browser-ready pieces (vendor/nurvus/, written by nurvus-vendor; its VERSION says how). One address
// for every import: the pieces' own note.
import { Button, Tag, Progress } from '/vendor/nurvus/nurvus.js';

/* ------------------------------------------------------------------ */
/* Data                                                               */
/* ------------------------------------------------------------------ */

const LINKS = {
  github: 'https://github.com/kwehhh',
  linkedin: 'https://www.linkedin.com/in/real-yagiz/',
};

// Evergreen, non-sensitive highlights (no employer metrics).
const STATS = [
  { to: 10, suffix: '+', label: 'Years crafting UI' },
  { to: 4, suffix: '', label: 'Design systems shipped' },
  { to: 100, suffix: '%', label: 'Accessibility-first' },
  { display: '\u221E', label: 'Moments of delight' },
];

// Skills radar (0–100). Varied for shape; Creativity is the lone max.
const RADAR = [
  { label: 'React', value: 90 },
  { label: 'TypeScript', value: 78 },
  { label: 'CSS & Motion', value: 95 },
  { label: 'Accessibility', value: 84 },
  { label: 'Design Systems', value: 88 },
  { label: 'Data Viz', value: 70 },
  { label: 'Performance', value: 80 },
  { label: 'Creativity', value: 100, max: true },
];

const SKILL_BARS = [
  { label: 'Creativity & easter eggs', value: 100, max: true },
  { label: 'CSS & animation', value: 98 },
  { label: 'React / TypeScript', value: 95 },
  { label: 'Design systems', value: 95 },
  { label: 'Accessibility (WCAG 2.1)', value: 92 },
];

const TECH = [
  'HTML', 'CSS (Sass/Less)', 'JavaScript (ES6+)', 'TypeScript', 'React', 'Node.js',
  'D3.js', 'Backbone.js', 'jQuery', 'REST', 'GraphQL', 'Webpack', 'Vite', 'Jest',
  'Playwright', 'Storybook', 'ESLint', 'Figma', 'Git', 'CircleCI', 'Lighthouse',
  'WCAG 2.1', 'i18n',
];

const EXPERIENCE = [
  {
    when: '2014 — Present', where: 'Seattle, WA',
    role: 'Front-End Engineer', co: 'Nutanix',
    desc: 'Building enterprise design systems, accessible UI components, and data visualizations at scale.',
    tags: ['React', 'TypeScript', 'Design Systems', 'Accessibility', 'Data Viz'],
  },
  {
    when: '2010 — 2014', where: 'Foster City, CA',
    role: 'Email Content Developer', co: 'Acxiom',
    desc: 'Crafted responsive, personalized email and landing-page experiences for major brands.',
    tags: ['HTML/CSS', 'Responsive Email', 'Personalization'],
  },
];

// The project cards ("Proof" cards; John, 17 Dec 2026, picked from three on a localhost test card). Each: a picture
// (a shot of the live site in img/projects/, made by tools/shoot-project-pictures.mjs, or a code or ASCII picture), a
// line, stack words, up to three numbers anyone can check (the live sites, the public repos, npm; checked 17 Dec 2026),
// and links. A live app whose code isn't public has no `repo`.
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
const PROJECTS = [
  {
    name: 'FieldRun', url: 'https://fieldrun.app/', site: 'fieldrun.app', pic: 'img/projects/fieldrun.jpg',
    badges: [['Live', 'live'], ['Private code']],
    line: 'Site photos, done right: the crew gets the exact shot list on their phone, and the job isn\u2019t done until every photo is in.',
    // John, 17 Dec 2026: "field run is also built together with kamil".
    credit: { before: 'Built together with ', name: 'Kamil', href: 'https://github.com/kamaca', after: '.' },
    stack: ['TypeScript'],
    proof: [['14 days', 'free trial'], ['1 price', 'for the whole crew'], ['14 months', 'photos kept']],
  },
  {
    // John, 19 Dec 2026: "Add WordMe.sh as well to the list". Words from wordme.sh's own front page; its code is private.
    name: 'WordMe.sh', url: 'https://wordme.sh/', site: 'wordme.sh', pic: 'img/projects/wordme.jpg',
    badges: [['Live', 'live'], ['Private code']],
    line: 'Your words have a place: notes, lists and pictures in one spot. It works without a connection and syncs between your devices on its own.',
    stack: ['React', 'TypeScript', 'NURVUS'],
    proof: [['100 MB', 'free, no card'], ['Offline', 'syncs when back'], ['Invite only', 'for now']],
  },
  {
    name: 'Image Slicer', url: 'https://imageslicer.com', site: 'imageslicer.com', pic: 'img/projects/imageslicer.jpg',
    badges: [['Live', 'live'], ['Free + Pro']],
    line: 'Upload an image, slice it into a clean grid, and export every piece \u2014 chop chop.',
    credit: { before: 'Built together with ', name: 'Kamil', href: 'https://github.com/kamaca', after: '.' },
    stack: ['Laravel', 'Vue', 'TypeScript'],
    proof: [['v3.1', 'live now'], ['3', 'plans'], ['2', 'builders']],
  },
  {
    name: 'NURVUS Design System', url: 'https://design.nurvus.ai/', site: 'design.nurvus.ai', pic: 'img/projects/nurvus.jpg',
    repo: 'https://github.com/kwehhh/nurvus-design-system', npm: 'https://www.npmjs.com/package/@nurvus/ui',
    badges: [['Live', 'live'], ['npm']],
    line: 'A React component library with plain-DOM twins, nine themes, and its own docs site.',
    stack: ['TypeScript', 'React', 'SCSS'],
    proof: [['54', 'components'], ['9', 'themes'], ['85', 'releases on npm']],
  },
  {
    name: 'CSS Animation Factory', url: 'https://animated.nurvus.ai/', site: 'animated.nurvus.ai', pic: 'img/projects/animated.jpg',
    repo: 'https://github.com/kwehhh/css-animation-factory',
    badges: [['Live', 'live']],
    line: 'A playground for CSS animations: build one in layers on a keyframe timeline, then copy out its HTML and CSS.',
    stack: ['React', 'JavaScript', 'CSS'],
    proof: [['4', 'ready-made animations'], ['HTML + CSS', 'to copy out']],
  },
  {
    name: 'Respawn', url: 'https://github.com/kwehhh/Respawn',
    code: "import Spawn, { Mount }\n  from '@nurvus/respawn';\n\nconst el = Spawn(\n  'Your Respawn is ready.'\n);\nMount(document.body, el);",
    badges: [['Runs this site']],
    line: 'A fast, lightweight DOM runtime built around explicit creation and re-creation. This site is built with it.',
    stack: ['JavaScript'],
    proof: [['1', 'dependency']],
  },
  {
    name: 'warp-gate', url: 'https://github.com/kwehhh/warp-gate',
    code: '# launch a brand new full-stack app\n$ npm install\n$ npm run launch',
    badges: [['2022']],
    line: 'Rapidly deploy modern web apps. Just insert token here.',
    stack: ['React', 'Express', 'TypeScript', 'Webpack', 'Sass'],
    proof: [['9', 'tools packed in']],
  },
  {
    name: 'treasure-goblin', url: 'https://github.com/kwehhh/treasure-goblin',
    ascii: GOBLIN, asciiLabel: 'ASCII art: a goblin making off with a sack of loot',
    badges: [['2022']],
    line: 'Plenty of utilities to last days or even weeks!',
    stack: ['TypeScript'],
    proof: [['11', 'utilities'], ['Respawn', 'uses them']],
  },
];

/* ------------------------------------------------------------------ */
/* Inline SVG icons                                                   */
/* ------------------------------------------------------------------ */

const ICON = {
  github: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.5v-1.9c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.7.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17 4.6 18 4.9 18 4.9c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5Z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>',
  folder: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>',
  ext: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  globe: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/></svg>',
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

const eyebrow = (text) => Spawn({ tag: 'p', className: 'section-eyebrow', children: text });
const title = (text) => Spawn({ tag: 'h2', className: 'section-title reveal', children: text });

// GitHub + LinkedIn (top of the page and "Get in touch"): NURVUS Buttons, large and round, as John approved them on the
// localhost test (r4, 20 Dec 2026). The brand marks are the site's own SVGs: NURVUS has no brand icons.
const linkButtons = () => [
  Button({ href: LINKS.github, target: '_blank', rel: 'noopener', size: 'large', shape: 'round', type: 'primary', children: [icon(ICON.github, 'brand-ico'), 'GitHub'] }),
  Button({ href: LINKS.linkedin, target: '_blank', rel: 'noopener', size: 'large', shape: 'round', type: 'secondary', children: [icon(ICON.linkedin, 'brand-ico'), 'LinkedIn'] }),
];

// A career card's words: the site's own (r4 kept the career cards as they are). Not .tag: that is NURVUS Tag's class.
const tagCloud = (tags) =>
  Spawn({
    className: 'tag-cloud',
    children: tags.map((t) => Spawn({ tag: 'span', className: 'xp-tag', children: t })),
  });

/* ------------------------------------------------------------------ */
/* Radar chart (hand-rolled SVG)                                      */
/* ------------------------------------------------------------------ */

const buildRadar = (skills) => {
  // Wide viewBox leaves margin so edge labels never get clipped.
  const W = 440;
  const H = 360;
  const cx = W / 2;
  const cy = H / 2;
  const R = 112;
  const n = skills.length;
  const rings = [0.25, 0.5, 0.75, 1];

  const point = (value, i, radius = R) => {
    const angle = (-90 + (360 / n) * i) * (Math.PI / 180);
    const r = radius * (value / 100);
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Skills radar chart">`;

  // grid rings
  rings.forEach((ring) => {
    const pts = skills.map((_, i) => point(100 * ring, i).map((v) => v.toFixed(1)).join(',')).join(' ');
    svg += `<polygon class="radar-grid-ring" points="${pts}" />`;
  });

  // axes + labels
  skills.forEach((s, i) => {
    const [ex, ey] = point(100, i);
    svg += `<line class="radar-axis-line" x1="${cx}" y1="${cy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" />`;
    const [lx, ly] = point(118, i);
    const dx = lx - cx;
    const anchor = Math.abs(dx) < 2 ? 'middle' : dx > 0 ? 'start' : 'end';
    const dy = ly < cy - 2 ? -6 : ly > cy + 2 ? 14 : 4;
    svg += `<text class="radar-label${s.max ? ' max' : ''}" x="${lx.toFixed(1)}" y="${(ly + dy).toFixed(1)}" text-anchor="${anchor}">${s.label}${s.max ? ' \u2605' : ''}</text>`;
  });

  // data polygon
  const dataPts = skills.map((s, i) => point(s.value, i).map((v) => v.toFixed(1)).join(',')).join(' ');
  svg += `<polygon class="radar-shape" points="${dataPts}" />`;

  // vertex dots
  skills.forEach((s, i) => {
    const [px, py] = point(s.value, i);
    svg += `<circle class="radar-dot${s.max ? ' max' : ''}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${s.max ? 5 : 3.5}" />`;
  });

  svg += `</svg>`;

  const wrap = Spawn({ className: 'card radar-card reveal' });
  wrap.innerHTML = svg;
  return wrap;
};

/* ------------------------------------------------------------------ */
/* Sections                                                           */
/* ------------------------------------------------------------------ */

const buildHero = () =>
  Spawn({
    tag: 'header',
    className: 'hero',
    id: 'top',
    children: [
      Spawn({ tag: 'img', className: 'hero-avatar reveal', src: 'avatar.png', alt: 'John Yagiz' }),
      Spawn({ tag: 'h1', className: 'hero-name reveal d1', children: 'John Yagiz' }),
      Spawn({ tag: 'p', className: 'hero-role reveal d1', children: 'Senior Front-End Engineer · Design Systems' }),
      Spawn({
        tag: 'p', className: 'hero-pitch reveal d2',
        children: 'I build accessible-first, pixel-perfect interfaces where thoughtful design meets clean, scalable code \u2014 driven by a passion for delightful, memorable user experiences.',
      }),
      Spawn({ tag: 'p', className: 'hero-meta reveal d2', children: 'Seattle, WA · 10+ years crafting UI' }),
      Spawn({ className: 'hero-actions reveal d3', children: linkButtons() }),
      Spawn({ tag: 'p', className: 'scroll-cue', children: 'scroll to explore' }),
    ],
  });

const buildAbout = () =>
  Spawn({
    tag: 'section', className: 'section', id: 'about',
    children: [
      eyebrow('About'),
      title('A little about me'),
      Spawn({
        className: 'about-grid',
        children: [
          Spawn({
            className: 'card about-text reveal',
            children: [
              Spawn({ tag: 'p', className: 'about-greeting', children: [Spawn({ tag: 'span', className: 'about-wave', children: 'Hi, I\u2019m John ' }), '\uD83D\uDC4B'] }),
              Spawn({ tag: 'p', children: 'A Seattle-based front-end engineer who\u2019s spent the last decade making design systems that other engineers genuinely enjoy using.' }),
              Spawn({ tag: 'p', children: [ 'I live at the intersection of ', Spawn({ tag: 'strong', children: 'design and engineering' }), ': buttery animations, pixel-perfect UI, and accessibility that works for everyone.' ] }),
              Spawn({ tag: 'p', children: [ 'Over the years I\u2019ve built secret 404 pages, hidden mini-games, and other subtle yet exciting touches into enterprise software. Bringing ', Spawn({ tag: 'strong', children: 'delight' }), ' to users is my passion \u2014 I\u2019m always chasing the ultimate user experience. Let\u2019s build something delightful together.' ] }),
            ],
          }),
          Spawn({
            className: 'card about-aside reveal d1',
            children: [
              { dot: true, html: ['Employment ', ['b', 'Front-End Engineer @ Nutanix']] },
              { html: [['b', '10+ years'], ' on the design-system & UI-platform frontier'] },
              { html: [['b', 'WCAG 2.1'], ' accessibility advocate'] },
              { html: ['D3 ', ['b', 'data-viz'], ' & custom virtualization nerd'] },
              { html: ['Easter-egg enthusiast \uD83E\uDD5A'] },
            ].map((f) =>
              Spawn({
                className: 'fact',
                children: [
                  Spawn({ className: 'dot' }),
                  Spawn({ tag: 'span', className: 'label', children: f.html.map((part) => Array.isArray(part) ? Spawn({ tag: part[0], children: part[1] }) : part) }),
                ],
              }),
            ),
          }),
        ],
      }),
    ],
  });

const buildStats = () =>
  Spawn({
    tag: 'section', className: 'section',
    children: [
      Spawn({
        className: 'stats',
        children: STATS.map((s, i) =>
          Spawn({
            className: `card stat reveal d${i % 3}`,
            children: [
              Spawn({
                tag: 'div', className: 'stat-num',
                children: s.display
                  ? [Spawn({ tag: 'span', children: s.display })]
                  : [
                      Spawn({ tag: 'span', class: 'count', 'data-to': String(s.to), children: '0' }),
                      Spawn({ tag: 'span', className: 'suffix', children: s.suffix }),
                    ],
              }),
              Spawn({ tag: 'div', className: 'stat-label', children: s.label }),
            ],
          }),
        ),
      }),
    ],
  });

const buildSkills = () =>
  Spawn({
    tag: 'section', className: 'section', id: 'skills',
    children: [
      eyebrow('Capabilities'),
      title('Skills & strengths'),
      Spawn({
        className: 'skills-grid',
        children: [
          buildRadar(RADAR),
          // The bars: NURVUS Progress (r4): the gradient fill, the top skill picked out, and the slide in the first time
          // they are on screen (with less motion asked for, they are simply at their numbers).
          Spawn({
            className: 'card skill-bars reveal d1',
            children: SKILL_BARS.map((b) => Progress({ percent: b.value, size: 'large', label: b.label, showValue: true, fill: 'gradient', highlight: Boolean(b.max), slideIn: true })),
          }),
        ],
      }),
      // The tech words: NURVUS Tag, large (r4; John's 3C).
      Spawn({ className: 'reveal', children: [Spawn({ className: 'skill-tags', children: TECH.map((t) => Tag({ size: 'large', children: t })) })] }),
    ],
  });

const buildExperience = () =>
  Spawn({
    tag: 'section', className: 'section', id: 'career',
    children: [
      eyebrow('Career'),
      title('Where I\u2019ve worked'),
      Spawn({
        className: 'timeline',
        children: EXPERIENCE.map((x, i) =>
          Spawn({
            className: `card xp reveal${i % 2 ? ' d1' : ''}`,
            children: [
              Spawn({ className: 'xp-when', children: [x.when, Spawn({ tag: 'span', className: 'where', children: x.where })] }),
              Spawn({
                children: [
                  Spawn({ tag: 'h3', className: 'xp-role', children: x.role }),
                  Spawn({ tag: 'span', className: 'xp-co', children: x.co }),
                  Spawn({ tag: 'p', className: 'xp-desc', children: x.desc }),
                  tagCloud(x.tags),
                ],
              }),
            ],
          }),
        ),
      }),
    ],
  });

const buildProjects = () =>
  Spawn({
    tag: 'section', className: 'section', id: 'projects',
    children: [
      eyebrow('Projects'),
      title('Things I\u2019ve been building'),
      Spawn({
        className: 'projects',
        children: PROJECTS.map((p, i) => {
          const out = (href, text, cls, label) => Spawn({ tag: 'a', className: cls, href, target: '_blank', rel: 'noopener', ...(label ? { 'aria-label': label } : {}), children: text });
          // "↗ Launch" and GitHub: NURVUS Buttons, small and round (r4); GitHub is the quiet one.
          const button = (href, text, type, label, className) => Button({ href, target: '_blank', rel: 'noopener', size: 'small', shape: 'round', type, 'aria-label': label, className, children: text });
          const picture = p.pic
            ? Spawn({ className: 'pcard-pic', children: Spawn({ tag: 'img', src: p.pic, alt: `${p.name}: its home page`, loading: 'lazy', width: 1000, height: 625 }) })
            : p.ascii
              ? Spawn({ className: 'pcard-pic pcard-ascii', role: 'img', 'aria-label': p.asciiLabel, children: Spawn({ tag: 'pre', 'aria-hidden': 'true', children: p.ascii }) })
              : Spawn({ className: 'pcard-pic pcard-code', 'aria-hidden': 'true', children: Spawn({ tag: 'pre', children: p.code }) });
          return Spawn({
            tag: 'article', className: `card pcard reveal d${i % 3}`,
            children: [
              picture,
              Spawn({
                className: 'pcard-body',
                children: [
                  Spawn({ className: 'pcard-head', children: [
                    Spawn({ tag: 'h3', className: 'pcard-name', children: out(p.url, p.name, '') }),
                    // The badges: NURVUS Tags (r4), "Live" in the success colour. The "npm" badge is the npm link (John,
                    // 19 Dec 2026, picked "B · Two at most": no npm button, so no card's buttons wrap to a second row).
                    Spawn({ className: 'pcard-badges', children: p.badges.map(([t, k]) => (t === 'npm' && p.npm
                      ? out(p.npm, Tag({ children: 'npm \u2197' }), 'tag-link', `${p.name} on npm`)
                      : Tag({ tone: k === 'live' ? 'success' : 'neutral', children: t }))) }),
                  ] }),
                  Spawn({ tag: 'p', className: 'pcard-line', children: p.line }),
                  p.credit && Spawn({ tag: 'p', className: 'pcard-credit', children: [p.credit.before, out(p.credit.href, p.credit.name, 'inline-link'), p.credit.after] }),
                  // The stack words: NURVUS Tag, code (r4), still a list "Built with" for screen readers.
                  Spawn({ tag: 'ul', className: 'pcard-stack', 'aria-label': 'Built with', children: p.stack.map((s) => Spawn({ tag: 'li', children: Tag({ variant: 'code', children: s }) })) }),
                  p.proof && Spawn({ tag: 'dl', className: 'pcard-proof', children: p.proof.map(([n, l]) => Spawn({ children: [Spawn({ tag: 'dt', children: n }), Spawn({ tag: 'dd', children: l })] })) }),
                  Spawn({
                    className: 'pcard-links',
                    // John, 19 Dec 2026: the blue button just says "↗ Launch" (the domain on the button is parked), and
                    // GitHub is the same quiet button at the right edge on every card, whether or not there is a site.
                    children: [
                      p.site && button(p.url, '\u2197 Launch', 'primary', `Launch ${p.site}`),
                      (p.repo || !p.site) && button(p.repo || p.url, 'GitHub', 'secondary', `${p.name} on GitHub`, 'pcard-github'),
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

const buildFooter = () =>
  Spawn({
    tag: 'footer', className: 'footer reveal', id: 'contact',
    children: [
      eyebrow('Get in touch'),
      Spawn({ tag: 'h2', children: 'Let\u2019s build something delightful' }),
      Spawn({ tag: 'p', children: ['Recruiting or collaborating? Use ', Spawn({ tag: 'span', className: 'hashtag', children: '#itsforreal' }), ' in the subject line to grab my attention \u2014 I\u2019d love to hear what you\u2019re working on.'] }),
      Spawn({ className: 'footer-actions', children: linkButtons() }),
      Spawn({ tag: 'br' }),
      Spawn({
        tag: 'p', className: 'footer-note',
        children: [
          '\u00A9 ' + new Date().getFullYear() + ' John Yagiz',
          Spawn({
            tag: 'span', className: 'footer-craft',
            children: [
              'Crafted with ',
              Spawn({ tag: 'a', className: 'inline-link', href: 'https://github.com/kwehhh/Respawn', target: '_blank', rel: 'noopener', children: 'Respawn' }),
              ' on a ',
              Spawn({ tag: 'a', className: 'inline-link', href: 'https://codepen.io/Arti-Gagarin/pen/RNojrjK', target: '_blank', rel: 'noopener', children: 'particle backdrop' }),
              '.',
            ],
          }),
          Spawn({
            tag: 'span', className: 'footer-privacy',
            // One word, the page says the rest (John, 17 Dec 2026: "what about just Privacy? ... that would be way more clean").
            children: Spawn({ tag: 'a', className: 'inline-link', href: '/privacy/', children: 'Privacy' }),
          }),
        ],
      }),
    ],
  });

/* ------------------------------------------------------------------ */
/* Mount                                                              */
/* ------------------------------------------------------------------ */

const particlesEl = Spawn({ parentEl: document.body, className: 'particles' });

Spawn({
  parentEl: document.body,
  className: 'page',
  children: [
    buildHero(),
    buildAbout(),
    buildStats(),
    buildSkills(),
    buildExperience(),
    buildProjects(),
    buildFooter(),
  ],
});

/* ------------------------------------------------------------------ */
/* Particle background                                                */
/* ------------------------------------------------------------------ */

if (typeof window.particleground === 'function') {
  window.particleground(particlesEl, {
    dotColor: '#5cbdaa',
    lineColor: '#43a390',
    density: 12000,
    parallaxMultiplier: 7,
  });
}

/* ------------------------------------------------------------------ */
/* Animations: scroll reveal + count-up                               */
/* ------------------------------------------------------------------ */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const animateCount = (el) => {
  const target = parseInt(el.getAttribute('data-to'), 10) || 0;
  if (reduceMotion) { el.textContent = target.toLocaleString(); return; }
  const duration = 1400;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(target * eased).toLocaleString();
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
