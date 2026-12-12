/* Polish: Subtle tilt on the hero code window (mouse only, off for reduced motion). Remove this <script> tag to drop it. */
(() => {
  'use strict';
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
