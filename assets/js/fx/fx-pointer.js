/* fx-pointer.js : mouse-only effects (skipped on touch screens, for reduced motion and for ?fx=off).
   1) Cards (skills, certifications, side hustles): a soft accent light follows the pointer across the card.
   2) Buttons (.btn): pulled a few pixels toward the pointer ("magnetic"), settle back on leave.
   3) Hero: a wide light follows the pointer and the aurora glow shifts slightly the other way.
   Event delegation: cards created later by main.js are covered without extra wiring. */
(() => { try {
  'use strict';
  const X = window.PFX; if (!X || !X.full()) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const doc = document;
  const CARD = '.skill-card, .cert-card, .side-card';
  let raf = 0, pending = null;

  doc.addEventListener('pointermove', (e) => {
    pending = e; if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0; const ev = pending; const t = ev.target; if (!t || !t.closest) return;
      const card = t.closest(CARD);
      if (card) {
        if (!card.classList.contains('fx-glow')) card.classList.add('fx-glow');
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (ev.clientX - r.left).toFixed(0) + 'px'); card.style.setProperty('--my', (ev.clientY - r.top).toFixed(0) + 'px');
      }
      const btn = t.closest('.btn');
      if (btn) {
        if (!btn.classList.contains('fx-mag')) btn.classList.add('fx-mag');
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--tx', (X.clamp((ev.clientX - (r.left + r.width / 2)) * 0.16, -6, 6)).toFixed(1) + 'px');
        btn.style.setProperty('--ty', (X.clamp((ev.clientY - (r.top + r.height / 2)) * 0.22, -5, 5)).toFixed(1) + 'px');
      }
    });
  }, { passive: true });
  doc.addEventListener('pointerout', (e) => {
    const btn = e.target.closest && e.target.closest('.btn');
    if (btn && !btn.contains(e.relatedTarget)) { btn.style.setProperty('--tx', '0px'); btn.style.setProperty('--ty', '0px'); }
  }, { passive: true });

  const hero = doc.querySelector('.hero');
  if (hero) {
    hero.classList.add('fx-hero-light');
    const aur = hero.querySelector('.fx-aurora');
    let hr = 0, he = null;
    hero.addEventListener('pointermove', (e) => {
      he = e; if (hr) return;
      hr = requestAnimationFrame(() => {
        hr = 0; const r = hero.getBoundingClientRect(); const px = he.clientX - r.left, py = he.clientY - r.top;
        hero.style.setProperty('--hx', px.toFixed(0) + 'px'); hero.style.setProperty('--hy', py.toFixed(0) + 'px'); hero.style.setProperty('--hl', '1');
        if (aur) Array.from(aur.children).forEach((b, i) => b.style.setProperty('--ax', (((px / r.width) - 0.5) * (i === 1 ? 40 : -50)).toFixed(1) + 'px'));
      });
    }, { passive: true });
    hero.addEventListener('pointerleave', () => hero.style.setProperty('--hl', '0'));
  }
} catch (error) { console.error('[portfolio fx: pointer] switched off:', error.message); } })();
