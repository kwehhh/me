// johnyagiz.dev in English: every word the home page shows or says (index.js draws it, index.html's <head> holds the
// title and description), in one place. i18n/ja.js and i18n/tr.js hold the same keys in Japanese and Turkish. The
// build (vite.config.mjs) checks that each has every key this file has, so a line added here and not there stops the
// build: nothing goes out half-translated.
//
// How the words are written:
// - A line with words in bold or linked is a list of parts: plain words, { strong: '…' } or { b: '…' } (bold),
//   { hashtag: '…' }, and { link: '<name>', text: '…' } (a link; its address is index.js's LINKS[<name>]).
// - A function writes words around something it is given: (n) => `${n} out of 100`.
// - Project names, company names, tech words (React, TypeScript…), GitHub and LinkedIn stay English in every language,
//   so most of them are not here (index.js has them). The few that are (the skills chart's React and TypeScript, some
//   career tags) sit in lists of words that are otherwise translated.
// - English is the source: its review status is 'source'. The other files say whether their words were checked.
export default {
  lang: 'en',
  review: { status: 'source' },

  head: {
    title: 'John Yagiz · Senior Front-End Engineer',
    description: 'John Yagiz — Senior Front-End Engineer specializing in design systems and data visualization.',
  },
  /** What screen readers call the language switcher. */
  languageLabel: 'Language',
  /** The button that turns the moving background off and on (light theme only). */
  particles: { on: 'Particles: On', off: 'Particles: Off' },
  /** The sun/moon button: the theme showing now. Pressing it switches to the other for the visit. */
  theme: { light: 'Theme: Light', dark: 'Theme: Dark' },
  /** The name at the top, the photo's description and the © line. */
  name: 'John Yagiz',

  hero: {
    role: 'Senior Front-End Engineer · Design Systems',
    pitch: 'I build accessible-first, pixel-perfect interfaces where thoughtful design meets clean, scalable code — driven by a passion for delightful, memorable user experiences.',
    meta: 'Seattle, WA · 10+ years crafting UI',
    scrollCue: 'scroll to explore',
  },

  about: {
    eyebrow: 'About',
    title: 'A little about me',
    /** Followed by a waving hand. */
    greeting: 'Hi, I’m John ',
    paragraphs: [
      'A Seattle-based front-end engineer who’s spent the last decade making design systems that other engineers genuinely enjoy using.',
      ['I live at the intersection of ', { strong: 'design and engineering' }, ': buttery animations, pixel-perfect UI, and accessibility that works for everyone.'],
      ['Over the years I’ve built secret 404 pages, hidden mini-games, and other subtle yet exciting touches into enterprise software. Bringing ', { strong: 'delight' }, ' to users is my passion — I’m always chasing the ultimate user experience. Let’s build something delightful together.'],
    ],
    facts: [
      ['Employment ', { b: 'Front-End Engineer @ Nutanix' }],
      [{ b: '10+ years' }, ' on the design-system & UI-platform frontier'],
      [{ b: 'WCAG 2.1' }, ' accessibility advocate'],
      ['D3 ', { b: 'data-viz' }, ' & custom virtualization nerd'],
      ['Easter-egg enthusiast 🥚'],
    ],
  },

  /** The four number tiles' words (index.js has the numbers). */
  stats: {
    years: 'Years crafting UI',
    systems: 'Design systems shipped',
    accessibility: 'Accessibility-first',
    delight: 'Moments of delight',
  },

  skills: {
    eyebrow: 'Capabilities',
    title: 'Skills & strengths',
    /** The skills chart (NURVUS RadarChart): its name, its words for screen readers, and its table's. */
    chart: {
      label: 'Skills',
      valueLabel: (n) => `${n} out of 100`,
      table: 'Show as a table',
      keyName: 'Name',
      valueName: 'Value',
      highestLabel: ', the highest',
    },
    /** The chart's eight axes, clockwise from the top. */
    axes: {
      react: 'React',
      typescript: 'TypeScript',
      css: 'CSS & Motion',
      accessibility: 'Accessibility',
      designSystems: 'Design Systems',
      dataViz: 'Data Viz',
      performance: 'Performance',
      creativity: 'Creativity',
    },
    /** The five bars beside it (NURVUS Progress). */
    bars: {
      creativity: 'Creativity & easter eggs',
      css: 'CSS & animation',
      reactTypescript: 'React / TypeScript',
      designSystems: 'Design systems',
      accessibility: 'Accessibility (WCAG 2.1)',
    },
  },

  career: {
    eyebrow: 'Career',
    title: 'Where I’ve worked',
    /** "2014 — Present". */
    present: 'Present',
    jobs: {
      nutanix: {
        where: 'Seattle, WA',
        role: 'Front-End Engineer',
        desc: 'Building enterprise design systems, accessible UI components, and data visualizations at scale.',
        tags: ['React', 'TypeScript', 'Design Systems', 'Accessibility', 'Data Viz'],
      },
      acxiom: {
        where: 'Foster City, CA',
        role: 'Email Content Developer',
        desc: 'Crafted responsive, personalized email and landing-page experiences for major brands.',
        tags: ['HTML/CSS', 'Responsive Email', 'Personalization'],
      },
    },
  },

  projects: {
    eyebrow: 'Projects',
    title: 'Things I’ve been building',
    badges: {
      live: 'Live',
      privateCode: 'Private code',
      freePlusPro: 'Free + Pro',
      runsThisSite: 'Runs this site',
    },
    /** FieldRun's and Image Slicer's line under their words. */
    builtWithKamil: ['Built together with ', { link: 'kamil', text: 'Kamil' }, '.'],
    /** The blue button, and what screen readers hear for it. */
    launch: '↗ Launch',
    launchLabel: (site) => `Launch ${site}`,
    githubLabel: (name) => `${name} on GitHub`,
    npmLabel: (name) => `${name} on npm`,
    /** A project picture's description (a shot of the live site). */
    pictureAlt: (name) => `${name}: its home page`,
    /** What screen readers call each card's list of tech words. */
    builtWith: 'Built with',
    /** Each card's line and its numbers: [number, what it counts]. */
    items: {
      fieldrun: {
        line: 'Site photos, done right: the crew gets the exact shot list on their phone, and the job isn’t done until every photo is in.',
        proof: [['14 days', 'free trial'], ['1 price', 'for the whole crew'], ['14 months', 'photos kept']],
      },
      wordme: {
        line: 'Your words have a place: notes, lists and pictures in one spot. It works without a connection and syncs between your devices on its own.',
        proof: [['100 MB', 'free, no card'], ['Offline', 'syncs when back'], ['Invite only', 'for now']],
      },
      imageslicer: {
        line: 'Upload an image, slice it into a clean grid, and export every piece — chop chop.',
        proof: [['v3.1', 'live now'], ['3', 'plans'], ['2', 'builders']],
      },
      nurvus: {
        line: 'A React component library with plain-DOM twins, nine themes, and its own docs site.',
        proof: [['54', 'components'], ['9', 'themes'], ['85', 'releases on npm']],
      },
      animated: {
        line: 'A playground for CSS animations: build one in layers on a keyframe timeline, then copy out its HTML and CSS.',
        proof: [['4', 'ready-made animations'], ['HTML + CSS', 'to copy out']],
      },
      respawn: {
        line: 'A fast, lightweight DOM runtime built around explicit creation and re-creation. This site is built with it.',
        proof: [['1', 'dependency']],
      },
      warpgate: {
        line: 'Rapidly deploy modern web apps. Just insert token here.',
        proof: [['9', 'tools packed in']],
      },
      goblin: {
        line: 'Plenty of utilities to last days or even weeks!',
        proof: [['11', 'utilities'], ['Respawn', 'uses them']],
        /** The ASCII picture's description, for screen readers. */
        pictureLabel: 'ASCII art: a goblin making off with a sack of loot',
      },
    },
  },

  contact: {
    eyebrow: 'Get in touch',
    title: 'Let’s build something together',
    line: ['Recruiting or collaborating? Use ', { hashtag: '#itsforreal' }, ' in the subject line to grab my attention — I’d love to hear what you’re working on.'],
    crafted: ['Crafted with ', { link: 'respawn', text: 'Respawn' }, ' on a ', { link: 'backdrop', text: 'particle backdrop' }, '.'],
    /** The link to the privacy page (it is in English only: John's 4B). */
    privacy: 'Privacy',
  },

  /** The privacy page is in English only (John's 4B): each other language adds one line at its top saying so. */
  privacyNote: null,
};
