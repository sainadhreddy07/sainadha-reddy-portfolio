/* fx-text.js : text effects.
   1) Section headings: each word rises out of a mask when the heading scrolls into view.
   2) About lede: words brighten one after another as you read down it (never dimmer than half strength, so it stays readable at any moment).
   Text content is never changed (only wrapped in <span>s), so search, copy and screen readers see the same words.
   Skipped entirely for ?fx=off and for visitors who prefer reduced motion. */
(() => { try {
  'use strict';
  const X = window.PFX; if (!X || !X.full()) return;
  const doc = document;

  /* --- 1. heading words --- */
  const wrapWords = (node, state, make) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const frag = doc.createDocumentFragment();
        child.nodeValue.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(doc.createTextNode(part)); return; }
          frag.append(make(part, state.i++));
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) wrapWords(child, state, make);
    });
  };
  const heads = Array.from(doc.querySelectorAll('.section h2'));
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('fx-in'); io.unobserve(e.target); } });
  }, { threshold: 0.35 }) : null;
  heads.forEach((h) => {
    const label = h.textContent;
    wrapWords(h, { i: 0 }, (word, i) => {
      const w = doc.createElement('span'); w.className = 'w';
      const inner = doc.createElement('span'); inner.className = 'wi'; inner.textContent = word; inner.style.setProperty('--i', i);
      w.append(inner); return w;
    });
    h.classList.add('fx-words');
    if (io) { h.classList.add('fx-armed'); io.observe(h); }          // without IntersectionObserver the words simply stay in place
    h.dataset.fxLabel = label;
  });

  /* --- 2. About lede: reading highlight --- */
  const lede = doc.querySelector('.about-lede');
  if (lede) {
    const state = { i: 0 };
    wrapWords(lede, state, (word) => { const s = doc.createElement('span'); s.className = 'rw'; s.textContent = word; return s; });
    lede.classList.add('fx-lede');
    const words = Array.from(lede.querySelectorAll('.rw')), n = words.length;
    let last = -1, visible = true;
    X.whenVisible(lede, (v) => { visible = v; });
    X.onFrame((y, vh) => {
      if (!visible || !n) return;
      const r = lede.getBoundingClientRect();
      const p = X.clamp((vh * 0.88 - r.top) / (vh * 0.33 + r.height), 0, 1);
      const t = Math.round(p * (n + 4) * 10) / 10;
      if (t === last) return; last = t;
      words.forEach((w, i) => w.style.setProperty('--o', (0.5 + 0.5 * X.clamp(t - i, 0, 1)).toFixed(2)));
    });
  }
} catch (error) { console.error('[portfolio fx: text] switched off:', error.message); } })();
