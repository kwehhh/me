// The languages johnyagiz.dev is written in, in the order the switcher shows them on every page (John's answers on
// his i18n questionnaire, 21 Dec 2026: 1A 2A 3A 4B 5A 6A 7A 8B).
// - Each has its own address (1A): / , /ja/ , /tr/. A first visit stays on the address it opened (2A): nothing reads
//   the browser's language, and nothing is stored on the visitor's device.
// - Each is named in its own words (English, 日本語, Türkçe), never by a flag.
// - Its words are i18n/<code>.js. vite.config.mjs builds a home page for each from index.html and index.js, and
//   leaves out a language whose words are still a draft (its file's `review.status`), unless asked for drafts.
// - `fonts`: font files the language's page fetches at once (preloaded), because its words need them from the first
//   line: Turkish's ğ ş İ are in Inter's Latin Extended piece (styles.css), which English never downloads.

/** The live site's address: the canonical and hreflang links are absolute, as search engines want them. */
export const SITE = 'https://johnyagiz.dev';

export const LANGUAGES = [
  { code: 'en', name: 'English', path: '/' },
  { code: 'ja', name: '日本語', path: '/ja/' },
  { code: 'tr', name: 'Türkçe', path: '/tr/', fonts: ['/fonts/inter-latin-ext-wght-normal.woff2'] },
];
