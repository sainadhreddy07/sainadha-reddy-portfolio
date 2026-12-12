/* EXPERIMENT 02 — Spotlight. Search a tool; everything that mentions it lights up; jump links to the labs that prove it. */
(() => { try {
  'use strict';
  const grid = document.getElementById('skills-grid');
  const dots = Array.from(document.querySelectorAll('#deck-dots .deck-dot'));
  const labs = document.getElementById('labs');
  if (!grid) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const el = (tag, cls, text, attrs) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

  /* What can be searched: [selector, group label] */
  const GROUPS = [
    ['#skills-grid .accordion-item', 'skills'],
    ['.cert-entry', 'certifications'],
    ['#project-list .project', 'labs'],
    ['.side-card', 'side projects'],
    ['.timeline-item', 'journey steps'],
  ];
  const index = [];
  GROUPS.forEach(([sel, group]) => document.querySelectorAll(sel).forEach((node) => index.push({ node, group, text: norm(node.textContent), card: node.closest('.skill-card, .cert-card, .side-card') })));
  const slides = Array.from(document.querySelectorAll('#project-list .project'));

  /* UI */
  const bar = el('div', 'spot');
  const label = el('label', 'spot-label', 'Find a tool or skill', { for: 'spot-input' });
  const field = el('div', 'spot-field');
  const input = el('input', 'spot-input', undefined, { id: 'spot-input', type: 'search', placeholder: 'e.g. Terraform, OIDC, Jenkins', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search', maxlength: '60' });
  const clear = el('button', 'spot-clear', 'Clear', { type: 'button', hidden: '' });
  field.append(input, clear);
  const chips = el('div', 'spot-chips', undefined, { role: 'group', 'aria-label': 'Suggested searches' });
  const result = el('div', 'spot-result', undefined, { role: 'status', 'aria-live': 'polite' });
  const jumps = el('div', 'spot-jumps');
  bar.append(label, field, chips, result, jumps);
  grid.before(bar);

  const tags = {};
  ((window.PORTFOLIO_CONTENT && window.PORTFOLIO_CONTENT.projects) || []).forEach((p) => (p.tags || []).forEach((t) => { tags[t] = (tags[t] || 0) + 1; }));
  Object.entries(tags).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8).forEach(([t]) => {
    const b = el('button', 'spot-chip', t, { type: 'button' }); b.addEventListener('click', () => { input.value = t; run(); input.focus(); }); chips.append(b);
  });

  let timer = 0, announce = 0;
  const reset = () => { index.forEach((i) => { i.node.classList.remove('spot-hit', 'spot-dim'); if (i.card) i.card.classList.remove('spot-dim-card'); }); dots.forEach((d) => d.classList.remove('spot-dot')); jumps.replaceChildren(); result.textContent = ''; };
  const run = () => {
    const q = norm(input.value);
    clear.hidden = !input.value;
    if (!q) { reset(); return; }
    const tokens = q.split(' ');
    const counts = {}; const hitSlides = [];
    const cardsWithHit = new Set();
    index.forEach((i) => {
      const hit = tokens.every((t) => i.text.includes(t));
      i.node.classList.toggle('spot-hit', hit); i.node.classList.toggle('spot-dim', !hit);
      if (hit) { counts[i.group] = (counts[i.group] || 0) + 1; if (i.card) cardsWithHit.add(i.card); }
    });
    index.forEach((i) => { if (i.card && !cardsWithHit.has(i.card)) i.card.classList.add('spot-dim-card'); else if (i.card) i.card.classList.remove('spot-dim-card'); });
    slides.forEach((s, n) => { const h = s.classList.contains('spot-hit'); if (dots[n]) dots[n].classList.toggle('spot-dot', h); if (h) hitSlides.push(n); });
    jumps.replaceChildren();
    hitSlides.forEach((n) => { const b = el('button', 'spot-jump', `Lab ${n + 1}`, { type: 'button', 'aria-label': `Show lab ${n + 1}` }); b.addEventListener('click', () => { dots[n].click(); labs.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' }); }); jumps.append(b); });
    const ONE = { skills: 'skill', certifications: 'certification', labs: 'lab', 'side projects': 'side project', 'journey steps': 'journey step' };
    const parts = Object.entries(counts).map(([g, n]) => `${n} ${n === 1 ? ONE[g] : g}`);
    const text = parts.length ? `“${input.value.trim().slice(0, 40)}” appears in ${parts.join(', ')}.` : `Nothing matches “${input.value.trim().slice(0, 40)}”.`;
    result.dataset.pending = text; clearTimeout(announce); announce = setTimeout(() => { result.textContent = result.dataset.pending; }, 350);
  };
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 70); });
  clear.addEventListener('click', () => { input.value = ''; run(); input.focus(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; run(); } });
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    e.preventDefault(); input.focus(); input.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'auto' : 'smooth' });
  });
} catch (error) { console.error('[portfolio extra: spotlight] switched off:', error.message); } })();;
