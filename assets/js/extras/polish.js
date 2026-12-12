/* Polish: (1) in-page links (name = Home, menu, buttons): quick scroll, clean URL. (2) Subtle tilt on the hero code window (mouse only, off for reduced motion). Remove this <script> tag to drop both. */
(() => {
  'use strict';
  /* ---- 1. In-page links (name = Home, menu, hero buttons): fixed ~0.7 s scroll and a clean address bar.
         The browser's own smooth scroll takes many seconds on a long page, and would add #top / #about to the URL. ---- */
  try {
    const html = document.documentElement;
    const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clean = () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); };
    const scrollTo = (to) => {
      const from = window.scrollY;
      if (reduce() || Math.abs(to - from) < 4) { window.scrollTo(0, to); return; }
      const dur = 700, t0 = performance.now(), prev = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';                       // otherwise every scrollTo below would itself be smoothed
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - k, 3);
        window.scrollTo(0, Math.round(from + (to - from) * ease));
        if (k < 1) requestAnimationFrame(step); else html.style.scrollBehavior = prev;
      };
      requestAnimationFrame(step);
    };
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // let "open in new tab" etc. work
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.classList.contains('skip-link')) return;
      const h = a.getAttribute('href');
      if (h.length < 2 || h.startsWith('#lab-') || h === '#toggle-goatcounter') return;   // lab deep links and other special hashes keep their own handling
      let target = null;
      if (h === '#top') { /* top of page */ } else { try { target = document.querySelector(h); } catch (_) { return; } if (!target) return; }
      e.preventDefault();
      let y = 0;
      if (target) {
        const cs = getComputedStyle(html), pad = parseFloat(cs.scrollPaddingTop) || 0, mar = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        y = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - Math.max(pad, mar)));
      }
      scrollTo(y); clean();
      if (target) { if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }   // keyboard users land where they scrolled
    });
  } catch (e) { console.error('[portfolio extra: in-page links] switched off:', e.message); }

  /* ---- 2. Hero tilt ---- */
  try {
    const vis = document.querySelector('.hero-visual'), win = vis && vis.querySelector('.code-window');
    const ok = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (win && ok) {
      let raf = 0, rx = 0, ry = 0;
      const apply = () => { raf = 0; win.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`; };
      vis.addEventListener('pointermove', (e) => { const r = vis.getBoundingClientRect(); ry = ((e.clientX - r.left) / r.width - .5) * 5; rx = -((e.clientY - r.top) / r.height - .5) * 4; if (!raf) raf = requestAnimationFrame(apply); });
      vis.addEventListener('pointerleave', () => { rx = 0; ry = 0; if (!raf) raf = requestAnimationFrame(apply); });
      win.classList.add('is-tilt');
    }
  } catch (e) { console.error('[portfolio extra: tilt] switched off:', e.message); }
})();
