/* fx-hero.js : the split hero. One curve across the hero; on one side the page theme, on the other side the opposite theme.
   How: a copy of the hero is laid on top, set to the opposite theme and clipped to a big circle in the top-right corner, so every letter
   is drawn with its own half's colours (the look of the theme-switch sweep, held still). The copy is hidden from screen readers, cannot be tabbed to,
   and mirrors every style/class change of the real hero (scroll drift, tilt, magnetic buttons, reveal) so the two halves always match.
   Optional like every other script: remove its <script> tag and the hero is the plain hero. ?fx=off removes it too. */
(function () { try {
  const X = window.PFX; if (!X || !X.on) return;
  const doc = document, root = doc.documentElement;
  const hero = doc.querySelector('.hero'), grid = hero && hero.querySelector('.hero-grid');
  if (!grid) return;

  const wrap = doc.createElement('div'); wrap.className = 'fx-flip'; wrap.setAttribute('aria-hidden', 'true');
  const copy = grid.cloneNode(true);
  copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  copy.querySelectorAll('a, button, input, select, textarea, [tabindex]').forEach((n) => n.setAttribute('tabindex', '-1'));   // never reachable with Tab
  wrap.append(copy); hero.append(wrap);

  /* the copy takes the opposite theme of the page */
  const flip = () => wrap.setAttribute('data-theme', root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
  new MutationObserver(flip).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); flip();

  /* mirror style + class changes from the real hero onto the copy (same tree shape, so a parallel walk pairs every node) */
  const pair = new Map();
  (function walk(a, b) { pair.set(a, b); for (let i = 0; i < a.children.length; i++) walk(a.children[i], b.children[i]); })(grid, copy);
  new MutationObserver((list) => {
    for (const m of list) {
      const b = pair.get(m.target); if (!b) continue;
      if (m.attributeName === 'style') b.setAttribute('style', m.target.getAttribute('style') || '');
      else b.className = m.target.className;
    }
  }).observe(grid, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });

  /* put running CSS animations (typed code, caret, sheen) on the same frame as the real ones */
  const oa = grid.getAnimations({ subtree: true }), ca = copy.getAnimations({ subtree: true });
  oa.forEach((a, i) => { if (ca[i] && a.currentTime != null) { try { ca[i].currentTime = a.currentTime; } catch (e) { /* keep going */ } } });

  /* the curve: a circle from the top-right corner, sized from the hero box (the proportions measured on the reference screenshot) */
  const size = () => {
    const w = hero.clientWidth, h = hero.clientHeight, cs = getComputedStyle(hero);
    wrap.style.setProperty('--fx-r', Math.round(Math.max(w * 0.62, h * 0.42)) + 'px');
    wrap.style.paddingTop = cs.paddingTop; wrap.style.paddingBottom = cs.paddingBottom;
  };
  size();
  if (window.ResizeObserver) new ResizeObserver(size).observe(hero); else window.addEventListener('resize', size);
  doc.documentElement.classList.add('fx-split');
} catch (error) { console.error('[portfolio fx: hero] switched off:', error.message); } })();
