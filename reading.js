// Reading counter: which parts of this page get read, counted on this site's own server.
//
// One short summary per visit goes to /r when the tab is hidden or closed: where the visit came
// from (a ?from= / utm_source tag, else the referring site's name), phone / tablet / desktop,
// seconds on the page, seconds each section was on screen, how far down they got, and which
// links they clicked. No cookies, no storage, no names, no typing or mouse tracking, and nothing
// goes to another company. Browsers that ask not to be tracked (Global Privacy Control or
// Do Not Track) send nothing, and it only runs on johnyagiz.dev.

const HOST = 'johnyagiz.dev';
const SECTIONS = ['top', 'about', 'skills', 'career', 'projects', 'contact'];
const IDLE_AFTER_MS = 5 * 60 * 1000; // stop counting after 5 minutes with no scroll, key, touch or pointer
const MAX_CLICKS = 12;

const optedOut = () =>
  navigator.globalPrivacyControl === true ||
  navigator.doNotTrack === '1' || navigator.doNotTrack === 'yes' || window.doNotTrack === '1';

const cleanTag = (s) => (s || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 32);

const device = () => {
  const short = Math.min(screen.width, screen.height);
  const coarse = matchMedia('(pointer: coarse)').matches;
  if (coarse && short < 600) return 'phone';
  if (coarse) return 'tablet';
  return 'desktop';
};

// Where a click went, short: "linkedin.com", "github.com/kwehhh", "imageslicer.com", "#about".
const linkLabel = (a) => {
  const href = a.getAttribute('href') || '';
  if (href.startsWith('#')) return href.slice(0, 24);
  try {
    const u = new URL(a.href);
    if (u.hostname === location.hostname) return u.pathname.slice(0, 32);
    const host = u.hostname.replace(/^www\./, '');
    const first = u.pathname.split('/').filter(Boolean)[0];
    return (first && /(^|\.)(github\.com|codepen\.io)$/.test(host) ? `${host}/${first}` : host).slice(0, 48);
  } catch {
    return '';
  }
};

function start() {
  const visit = Math.random().toString(36).slice(2, 10);
  const params = new URLSearchParams(location.search);
  const from = cleanTag(params.get('from') || params.get('utm_source'));
  let ref = '';
  try {
    const r = document.referrer ? new URL(document.referrer) : null;
    if (r && r.hostname !== location.hostname) ref = r.hostname.replace(/^www\./, '').slice(0, 64);
  } catch { /* no usable referrer */ }

  const seconds = Object.fromEntries(SECTIONS.map((id) => [id, 0]));
  const clicks = [];
  let total = 0;
  let deepest = 0;
  let lastInput = Date.now();
  let sends = 0;
  let lastSent = '';

  ['scroll', 'keydown', 'pointerdown', 'pointermove', 'touchstart', 'wheel'].forEach((type) =>
    addEventListener(type, () => { lastInput = Date.now(); }, { passive: true, capture: true }));

  // Once a second, while the tab is in front and someone is around: add a second to the page and
  // to every section that is on screen. "On screen" = at least half of the section is visible, or
  // it fills at least half of the window (tall sections on a phone never get to 50% visible).
  setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - lastInput > IDLE_AFTER_MS) return;
    total += 1;
    const vh = innerHeight;
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const visible = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      if (r.height > 0 && (visible >= r.height / 2 || visible >= vh / 2)) seconds[id] += 1;
    });
    const doc = document.documentElement;
    deepest = Math.max(deepest, Math.min(100, Math.round(((scrollY + vh) / doc.scrollHeight) * 100)));
  }, 1000);

  const onClick = (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    const label = a && linkLabel(a);
    if (label && clicks.length < MAX_CLICKS) clicks.push(label);
  };
  addEventListener('click', onClick, { capture: true });
  addEventListener('auxclick', (e) => { if (e.button === 1) onClick(e); }, { capture: true });

  const send = () => {
    if (total === 0 && clicks.length === 0) return;
    const q = new URLSearchParams({ k: '1', v: visit, n: String(++sends), d: device(), t: String(total), m: String(deepest) });
    if (from) q.set('f', from);
    if (ref) q.set('r', ref);
    q.set('s', SECTIONS.map((id) => `${id}:${seconds[id]}`).join(','));
    if (clicks.length) q.set('c', clicks.join(','));
    const body = `${q.get('t')}|${q.get('s')}|${q.get('c')}|${q.get('m')}`;
    if (body === lastSent) { sends -= 1; return; } // nothing new since the last summary
    lastSent = body;
    const url = `/r?${q}`;
    if (!(navigator.sendBeacon && navigator.sendBeacon(url))) {
      fetch(url, { method: 'POST', keepalive: true }).catch(() => {});
    }
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') send(); });
  addEventListener('pagehide', send);
}

if (location.hostname === HOST && !optedOut()) start();
