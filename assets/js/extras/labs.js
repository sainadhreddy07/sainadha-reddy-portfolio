/* Labs details pop-up + deep links + share.
   - Clicking a lab card (its "View details" button stretches over the whole card) opens a pop-up with the full write-up,
     the diagram, the repository links and a share button.
   - #lab-<slug> in the address bar opens that lab's pop-up (the old #lab-<slug> links keep working).
   - Share button (card and pop-up): native share sheet if the browser has one, else copies the link.
   Cards come from main.js. Remove this <script> tag and the cards still show; only the pop-up and sharing stop. */
(() => { try {
  'use strict';
  const L = window.PortfolioLabs;
  const projects = (window.PORTFOLIO_CONTENT && window.PORTFOLIO_CONTENT.projects) || [];
  const cards = Array.from(document.querySelectorAll('#project-list .project'));
  if (!L || !cards.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const el = (tag, cls, text, attrs) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
  const slugs = cards.map((c) => c.dataset.slug);
  const shareUrl = (slug) => `${location.origin}${location.pathname}#lab-${slug}`;
  const indexOfHash = (hash) => { const m = /^#lab-([a-z0-9-]{1,40})$/.exec(hash); if (!m) return -1; const i = slugs.indexOf(m[1]); const n = /^[1-9]\d{0,2}$/.test(m[1]) ? Number(m[1]) - 1 : -1; return i > -1 ? i : (n >= 0 && n < cards.length ? n : -1); };   // #lab-<slug>; a plain number #lab-3 also works

  /* ---------- the pop-up ---------- */
  const dlg = el('dialog', 'frm lab-dlg', undefined, { 'aria-labelledby': 'lab-dlg-title' });
  const head = el('div', 'res-head');
  const titles = el('div', 'lab-dlg-titles');
  const cat = el('p', 'project-category');
  const h3 = el('h3', 'res-title', '', { id: 'lab-dlg-title' });
  titles.append(cat, h3);
  const x = el('button', 'res-x', '×', { type: 'button', 'aria-label': 'Close lab details' });
  head.append(titles, x);
  const scroll = el('div', 'lab-dlg-scroll', undefined, { tabindex: '0', role: 'region', 'aria-label': 'Lab details' });   // focusable so keyboard users can scroll it
  const foot = el('div', 'lab-dlg-foot');
  dlg.append(head, scroll, foot);
  document.body.append(dlg);

  let opener = null, current = -1;

  const fill = (i) => {
    const p = projects[i] || {};
    cat.textContent = p.category || 'SELECTED WORK';
    h3.textContent = p.title || 'Lab';
    scroll.replaceChildren(); foot.replaceChildren();

    const grid = el('div', 'lab-dlg-grid');
    const node = p.visual ? L.visual(p.visual) : null;
    if (node) {
      const vis = el('div', 'project-visual', undefined, { 'aria-hidden': 'true' });
      vis.append(el('p', 'project-visual-label', p.visualLabel || p.category || 'PROJECT'), node);
      grid.append(vis);
    } else grid.classList.add('no-visual');

    const text = el('div', 'lab-dlg-text');
    text.append(el('p', '', p.summary || ''));
    if (Array.isArray(p.points) && p.points.length) {
      const ul = el('ul', 'project-points');
      p.points.forEach((pt) => ul.append(el('li', '', pt)));
      text.append(ul);
    }
    if (Array.isArray(p.tags) && p.tags.length) {
      const tags = el('ul', 'project-tags', undefined, { 'aria-label': 'Technologies used' });
      p.tags.forEach((t) => tags.append(el('li', 'tag', t)));
      text.append(tags);
    }
    grid.append(text);
    scroll.append(grid);

    if (/^https:\/\//i.test(p.link || '')) foot.append(L.link('project-link', p.linkLabel || 'View repository', p.link));
    (p.relatedLinks || []).forEach((r) => { if (/^https:\/\//i.test((r && r.url) || '')) foot.append(L.link('project-link is-secondary', r.label || 'Related repository', r.url)); });
    foot.append(L.shareButton());
    dlg.dataset.slug = slugs[i];
  };

  const open = (i, from, { scrollCard = false } = {}) => {
    if (i < 0 || i >= cards.length) return;
    if (dlg.open) dlg.close();
    opener = from || (cards[i].querySelector('.lab-open')) || null;
    current = i; fill(i);
    if (scrollCard) cards[i].scrollIntoView({ behavior: 'auto', block: 'center' });       // so the page behind the pop-up is the labs section
    dlg.showModal(); scroll.scrollTop = 0; x.focus();
    try { history.replaceState(null, '', `#lab-${slugs[i]}`); } catch (e) { /* ignore */ }
  };
  const close = () => { if (dlg.open) dlg.close(); };

  x.addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('close', () => {
    current = -1;
    if (indexOfHash(location.hash) > -1) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ } }
    if (opener && opener.isConnected && opener.focus) opener.focus({ preventScroll: true });
  });

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.lab-open');
    if (!b) return;
    const card = b.closest('.project'); const i = cards.indexOf(card);
    if (i > -1) { e.preventDefault(); open(i, b); }
  });

  /* ---------- deep links ---------- */
  window.addEventListener('hashchange', () => { const i = indexOfHash(location.hash); if (i > -1) { if (i !== current) open(i, null, { scrollCard: true }); } else close(); });
  const first = indexOfHash(location.hash);
  if (first > -1) requestAnimationFrame(() => open(first, null, { scrollCard: true }));

  /* ---------- share (card + pop-up) ---------- */
  const busy = new WeakSet();
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest && e.target.closest('.share-lab');
    if (!btn || busy.has(btn)) return;
    const holder = btn.closest('[data-slug]'); if (!holder) return;
    const slug = holder.dataset.slug; const i = slugs.indexOf(slug); if (i < 0) return;
    busy.add(btn); const unlock = setTimeout(() => busy.delete(btn), 60000);       // a share sheet that never settles must not kill the button
    let note = btn.parentNode.querySelector('.copy-note'); if (!note) { note = el('span', 'copy-note', '', { role: 'status' }); btn.after(note); }
    let timer = 0;
    const say = (t) => { note.textContent = t; clearTimeout(timer); timer = setTimeout(() => { note.textContent = ''; }, 2600); };
    const copy = async (link) => {
      try { await navigator.clipboard.writeText(link); say('Link copied'); return; } catch (err) { /* denied or unavailable */ }
      let field = btn.parentNode.querySelector('.copy-fallback');
      if (!field) { field = el('input', 'copy-fallback', undefined, { 'aria-label': 'Link to this lab' }); field.readOnly = true; note.before(field); }
      field.value = link; field.focus(); field.select(); say('Press Ctrl+C to copy');
    };
    const link = shareUrl(slug);
    const data = { title: (projects[i] && projects[i].title) || 'Hands-on lab', text: 'Hands-on infrastructure lab by Sainadha Reddy', url: link };
    try {
      if (typeof navigator.share === 'function' && (typeof navigator.canShare !== 'function' || navigator.canShare(data))) await navigator.share(data);
      else await copy(link);
    } catch (err) {
      if (!(err && err.name === 'AbortError')) await copy(link);                  // cancelled sheet = do nothing; any other failure = fall back to copy
    } finally { busy.delete(btn); clearTimeout(unlock); }
  });
} catch (error) { console.error('[portfolio extra: labs] switched off:', error.message); } })();
