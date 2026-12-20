/* fx-core.js : shared plumbing for the motion layer (assets/css/fx.css + assets/js/fx/*.js).
   window.PFX = { on, full(), onFrame(fn), whenVisible(el, cb, opts), clamp }
   - on        false when the address bar has ?fx=off (every effect stays off, the page is the plain v2 page)
   - full()    true when effects may MOVE things: fx is on AND the visitor has not asked for reduced motion
   - onFrame   one shared scroll/resize listener -> fn(scrollY, viewportHeight) at most once per animation frame
   - whenVisible(el, cb)  cb(isVisible) whenever el enters or leaves the viewport (used to pause work that cannot be seen)
   Also writes --sp (0-100, how far down the page you are) on the back-to-top button, which its progress ring reads.
   Optional like every other script: remove the <script> tags in assets/js/fx/ and the site is the v2 site. */
(() => { try {
  'use strict';
  const root = document.documentElement;
  const off = /[?&]fx=off\b/.test(location.search);
  if (off) root.classList.add('fx-off');
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  const subs = new Set();
  let lastSp = -1, ring = null;
  let queued = false;
  const run = () => {
    queued = false;
    const y = window.scrollY, vh = window.innerHeight;
    const max = Math.max(1, root.scrollHeight - vh);
    const sp = Math.round(clamp(y / max, 0, 1) * 200) / 2;                 // 0-100 in half-percent steps
    if (sp !== lastSp) { lastSp = sp; if (!ring) ring = document.getElementById('back-to-top'); if (ring) ring.style.setProperty('--sp', sp); }   // on the button only: a variable on <html> would re-style the whole page every frame
    subs.forEach((fn) => { try { fn(y, vh); } catch (e) { console.error('[portfolio fx] frame callback switched off:', e.message); subs.delete(fn); } });
  };
  const kick = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };

  const whenVisible = (el, cb, opts) => {
    if (!el || !('IntersectionObserver' in window)) { if (cb) cb(true); return; }
    new IntersectionObserver((entries) => { entries.forEach((e) => cb(e.isIntersecting)); kick(); }, opts || { rootMargin: '120px 0px' }).observe(el);   // kick: draw the new state without waiting for the next scroll event
  };

  window.PFX = Object.freeze({
    on: !off,
    full: () => !off && !rm.matches,
    onFrame: (fn) => { subs.add(fn); kick(); },
    whenVisible, clamp,
  });
  if (off) return;
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  rm.addEventListener && rm.addEventListener('change', kick);
  kick();
} catch (error) { console.error('[portfolio fx: core] switched off:', error.message); } })();
