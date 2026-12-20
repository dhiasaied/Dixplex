export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const hm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const dur = m => { const a = Math.abs(Math.round(m)); return (m < 0 ? '−' : '') + (a >= 60 ? (a / 60 | 0) + ' h ' + String(a % 60).padStart(2, '0') : a + ' min'); };

// Delegated events: on('click', '.row', (element, event) => …)
export const on = (type, sel, fn) => document.addEventListener(type, e => { const t = e.target.closest?.(sel); if (t) fn(t, e); });

// Polite announcements for screen readers.
let live;
export const say = t => {
  if (!live) { live = document.createElement('div'); live.className = 'sr'; live.setAttribute('role', 'status'); document.body.append(live); }
  live.textContent = ''; setTimeout(() => live.textContent = t, 30);
};

// Pages made of [data-view] sections, switched by the address hash.
export function views(show = {}) {
  const all = $$('[data-view]'), names = all.map(v => v.dataset.view);
  const go = first => {
    const n = names.includes(location.hash.slice(1)) ? location.hash.slice(1) : names[0];
    all.forEach(v => v.hidden = v.dataset.view !== n);
    $$('a[href^="#"]').forEach(a => a.getAttribute('href') === '#' + n ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.body.dataset.at = n;
    if (!first) { scrollTo(0, 0); const h = $('h1,h2', all[names.indexOf(n)]); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    show[n]?.();
  };
  addEventListener('hashchange', () => names.includes(location.hash.slice(1)) && go());
  go(true);
}

// One choice inside a group of buttons.
export const press = (btn, sel) => { $$(sel).forEach(b => b.setAttribute('aria-pressed', b === btn)); };

export function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
