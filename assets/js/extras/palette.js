/* EXPERIMENT 03 — command palette. Ctrl/Cmd+K or the header button. Fuzzy search over sections, labs, skills, certificates and actions. */
(() => { try {
  'use strict';
  if (typeof HTMLDialogElement === 'undefined') return;             // very old browsers: feature simply absent
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text, attrs) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const C = window.PORTFOLIO_CONTENT || {}; const site = C.site || {};
  const PREFIX = /^\s*(skills?|tags?)\s*:\s?/i;
  const SCOPE = { skill: 'Skills', skills: 'Skills', tag: 'Tags', tags: 'Tags' };
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  /* ---- entries (rebuilt each time the palette opens, so it never goes stale) ---- */
  const scrollToEl = (node, focus) => {
    node.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
    if (focus && node.focus) setTimeout(() => node.focus({ preventScroll: true }), reduce.matches ? 0 : 450);
  };
  const entries = () => {
    const list = [];
    document.querySelectorAll('#skills-grid .skill-card').forEach((card) => { const g = $('h3', card); document.querySelectorAll; card.querySelectorAll('.accordion-trigger').forEach((t) => list.push({ group: 'Skills', label: t.textContent.trim(), hint: g ? g.textContent : '', run: () => scrollToEl(t, true) })); });
    const tagMap = new Map();
    (C.projects || []).forEach((p, i) => { if (!p || !Array.isArray(p.tags)) return; p.tags.forEach((t) => { if (typeof t !== 'string' || !t.trim()) return; const k = t.trim().toLowerCase(); const o = tagMap.get(k) || { label: t.trim(), labs: [] }; o.labs.push(i); tagMap.set(k, o); }); });
    const goLab = (i) => { const d = document.querySelectorAll('#deck-dots .deck-dot')[i]; if (d) d.click(); $('#labs').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' }); };
    tagMap.forEach((o) => list.push({ group: 'Tags', label: o.label, labs: o.labs.map((i) => ({ i, title: (C.projects[i] && typeof C.projects[i].title === 'string') ? C.projects[i].title : '' })), run: null }));
    list.forEach((e) => { e.key = norm(e.label + ' ' + (e.hint || '') + ' ' + (e.extra || '')); e.name = norm(e.label); });
    return list;
  };

  /* ---- fuzzy score: substring beats subsequence; earlier and tighter is better; -1 = no match ---- */
  const score = (e, q) => {
    if (!q) return 0;
    const at = e.name.indexOf(q); if (at > -1) return 2000 - at;            // label contains it
    const hint = e.key.indexOf(q); if (hint > -1) return 1000 - hint;       // hint (e.g. group name) contains it
    if (q.length < 2) return -1;
    let pos = -1, gaps = 0, first = -1;                                      // subsequence inside the LABEL only, tight: 'tf' -> Terraform
    for (const ch of q) { const nx = e.name.indexOf(ch, pos + 1); if (nx < 0) return -1; if (first < 0) first = nx; gaps += nx - pos - 1; pos = nx; }
    return gaps <= q.length * 3 ? 500 - gaps - first : -1;
  };

  /* ---- UI ---- */
  const dlg = el('dialog', 'pal', undefined, { 'aria-label': 'Search skills and tags', id: 'palette' });
  const input = el('input', 'pal-input', undefined, { type: 'text', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'pal-list', 'aria-autocomplete': 'list', placeholder: 'Search skills or tags…', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Search skills and tags', maxlength: '60' });
  const listEl = el('ul', 'pal-list', undefined, { role: 'listbox', id: 'pal-list', 'aria-label': 'Results' });
  const status = el('p', 'pal-status', undefined, { role: 'status' });
  const hint = el('p', 'pal-hint', '↑ ↓ to move · Enter to run · Esc to close');
  const title = el('p', 'pal-title', 'Search skills / tags');
  const tagScope = el('span', 'pal-scope', ''); tagScope.hidden = true;
  const guide = el('div', 'pal-guide'); guide.append(el('p', 'pal-guide-lead', 'Use'));
  const gl = el('ul', 'pal-guide-list');
  [['skills:', 'to search skills'], ['tags:', 'to search tags']].forEach(([k, t]) => { const li = el('li'); const b = el('button', 'pal-pref', k, { type: 'button', 'aria-label': `Insert ${k} prefix, ${t}` }); b.addEventListener('click', () => { input.value = k + ' '; selTag = null; active = 0; render(); input.focus(); }); li.append(b, ' ' + t); gl.append(li); });
  guide.append(gl);
  const selHead = el('div', 'pal-sel'); selHead.hidden = true;
  const back = el('button', 'pal-back', '← All tags', { type: 'button' }); const selTitle = el('p', 'pal-sel-title'); selHead.append(back, selTitle);
  dlg.append(title, input, guide, selHead, listEl, status, hint); document.body.append(dlg);
  const btn = el('button', 'search-pill pal-btn', undefined, { type: 'button', 'aria-label': 'Search skills and tags', 'aria-keyshortcuts': 'Control+K Meta+K /', 'aria-haspopup': 'dialog' });
  btn.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span class="search-pill-text">Search</span><kbd class="search-pill-kbd" aria-hidden="true">Ctrl K</kbd>';
  const hi = $('.header-inner'), nav = $('#primary-nav'), actions = $('.header-actions');
  if (hi && nav && actions) { const right = el('div', 'header-right'); right.append(nav, actions); hi.append(btn, right); btn.classList.add('is-mounted'); } else if (actions) actions.prepend(btn);

  let all = [], shown = [], active = 0, scrollY0 = 0, selTag = null;
  const goLab = (i) => { const d = document.querySelectorAll('#deck-dots .deck-dot')[i]; if (d) d.click(); $('#labs').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' }); };
  const render = () => {
    const m = PREFIX.exec(input.value); const scope = m ? SCOPE[m[1].toLowerCase()] : null;
    const q = norm((m ? input.value.slice(m[0].length) : input.value).trim());
    listEl.replaceChildren(); selHead.hidden = !selTag; guide.hidden = !!selTag;
    if (selTag) {                                           // a tag was chosen: list its labs
      selTitle.textContent = `Selected tag - ${selTag.label}`;
      shown = selTag.labs.map((l) => ({ label: `Lab ${l.i + 1} - ${l.title}`, run: () => goLab(l.i) }));
      if (active >= shown.length) active = Math.max(0, shown.length - 1);
      shown.forEach((e, i) => { const li = el('li', 'pal-opt', undefined, { role: 'option', id: `pal-o-${i}`, 'aria-selected': String(i === active) }); li.append(el('span', 'pal-label', e.label)); li.addEventListener('click', () => run(i)); li.addEventListener('pointermove', () => { if (active !== i) { active = i; mark(); } }); listEl.append(li); });
      input.setAttribute('aria-activedescendant', shown.length ? `pal-o-${active}` : ''); status.textContent = `${shown.length} lab${shown.length === 1 ? '' : 's'} for ${selTag.label}`;
      if (!shown.length) listEl.append(el('li', 'pal-empty', 'No labs use this tag.', { role: 'presentation' }));
      return;
    }
    const show = scope || q;                                // nothing typed and no prefix: only the guide
    const pool = scope ? all.filter((e) => e.group === scope) : all;
    shown = show ? pool.map((e) => ({ e, s: score(e, q) })).filter((x) => x.s >= 0).sort((a, b) => b.s - a.s || 0).slice(0, scope ? 80 : 40).map((x) => x.e) : [];
    if (active >= shown.length) active = Math.max(0, shown.length - 1);
    shown.forEach((e, i) => {
      const li = el('li', 'pal-opt', undefined, { role: 'option', id: `pal-o-${i}`, 'aria-selected': String(i === active) });
      li.append(el('span', 'pal-label', e.label)); if (e.hint) li.append(el('span', 'pal-sub', e.hint)); if (!scope) li.append(el('span', 'pal-tag', e.group));
      li.addEventListener('click', () => run(i)); li.addEventListener('pointermove', () => { if (active !== i) { active = i; mark(); } });
      listEl.append(li);
    });
    input.setAttribute('aria-activedescendant', shown.length ? `pal-o-${active}` : '');
    status.textContent = show ? (shown.length ? `${shown.length} result${shown.length === 1 ? '' : 's'}` : 'No results') : '';
    if (show && !shown.length) listEl.append(el('li', 'pal-empty', scope ? `Nothing found in ${scope.toLowerCase()}.` : 'No results. Try a tool name such as Terraform or Azure.', { role: 'presentation' }));
  };
  const mark = () => { listEl.querySelectorAll('[role=option]').forEach((n, i) => { n.setAttribute('aria-selected', String(i === active)); if (i === active) n.scrollIntoView({ block: 'nearest' }); }); input.setAttribute('aria-activedescendant', shown.length ? `pal-o-${active}` : ''); };
  const run = (i) => { const e = shown[i]; if (!e) return; if (e.group === 'Tags' && e.labs) { selTag = e; active = 0; render(); input.focus(); return; } close(); setTimeout(() => { try { e.run(); } catch (err) { console.error('[palette]', err); } }, 30); };
  const open = () => {
    if (dlg.open) return;
    scrollY0 = window.scrollY; all = entries(); input.value = ''; selTag = null; active = 0; render();
    document.documentElement.classList.add('pal-open'); dlg.showModal(); input.focus(); btn.setAttribute('aria-expanded', 'true');
  };
  const close = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener('close', () => { document.documentElement.classList.remove('pal-open'); btn.setAttribute('aria-expanded', 'false'); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });             // backdrop click
  btn.addEventListener('click', open);
  input.addEventListener('input', () => { selTag = null; active = 0; render(); });
  back.addEventListener('click', () => { selTag = null; active = 0; render(); input.focus(); });
  dlg.addEventListener('cancel', (e) => { if (selTag) { e.preventDefault(); selTag = null; active = 0; render(); input.focus(); } });   // Esc steps back from a tag before closing
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;                                                          // IME: Enter confirms the composition, not the command
    if (e.key === 'ArrowDown') { e.preventDefault(); if (shown.length) { active = (active + 1) % shown.length; mark(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) { active = (active - 1 + shown.length) % shown.length; mark(); } }
    else if (e.key === 'Home' && !input.value) { e.preventDefault(); active = 0; mark(); }
    else if (e.key === 'End' && !input.value) { e.preventDefault(); active = Math.max(0, shown.length - 1); mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(active); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !dlg.open && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') && !(document.activeElement || {}).isContentEditable) { e.preventDefault(); open(); return; } if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); dlg.open ? close() : open(); } });
} catch (error) { console.error('[portfolio extra: palette] switched off:', error.message); } })();;
