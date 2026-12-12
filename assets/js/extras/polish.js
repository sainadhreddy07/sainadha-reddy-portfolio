/* Polish: (1) header name = Home: quick scroll to the top, clean URL. (2) Subtle tilt on the hero code window (mouse only, off for reduced motion). Remove this <script> tag to drop both. */
(() => {
  'use strict';
  /* ---- 1. Brand = Home: fixed ~0.7 s scroll to the top (the browser's own smooth scroll takes many seconds on a long page) and no #top in the address bar ---- */
  try {
    const brand = document.querySelector('a.brand[href="#top"]');
    if (brand) brand.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // let "open in new tab" etc. work
      e.preventDefault();
      const clean = () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); };
      const html = document.documentElement, from = window.scrollY;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || from < 4) { window.scrollTo(0, 0); clean(); return; }
      const dur = 700, t0 = performance.now(), prev = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';                       // otherwise every scrollTo below would itself be smoothed
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - k, 3);
        window.scrollTo(0, Math.round(from * (1 - ease)));
        if (k < 1) requestAnimationFrame(step); else { html.style.scrollBehavior = prev; clean(); }
      };
      requestAnimationFrame(step);
    });
  } catch (e) { console.error('[portfolio extra: home link] switched off:', e.message); }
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
