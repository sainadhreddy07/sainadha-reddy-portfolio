/* R5 — exam countdown in DAYS. Shows only for items in the 'Scheduled' certification group that have date: 'YYYY-MM-DD'.
   Nearest exam on the card ("N days left" / "for NAME", or "Cert Exam Day!" on the day). More exams -> "+N" chip that expands a list.
   Collapse / Expand with a text button. Drag it anywhere between the header and the footer (drag the card itself, no handle; arrow keys move it when it has focus). No close button. */
(() => { try {
  'use strict';
  const C = window.PORTFOLIO_CONTENT || {};
  const parse = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})(?:T[\d:]*)?$/.exec(typeof s === 'string' ? s.trim() : ''); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3]); return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? { y: +m[1], m: +m[2], d: +m[3] } : null; };
  const exams = [];
  (Array.isArray(C.certifications) ? C.certifications : []).filter((g) => g && /^scheduled$/i.test(String(g.state))).forEach((g) => (Array.isArray(g.items) ? g.items : []).forEach((i) => { const p = i && parse(i.date); if (p && typeof i.name === 'string' && i.name.trim()) exams.push({ name: i.name.trim(), p }); }));
  if (!exams.length) return;
  const daysLeft = (p) => { const n = new Date(); return Math.round((Date.UTC(p.y, p.m - 1, p.d) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 86400000); };   // calendar days in the visitor's local date; DST-safe
  const upcoming = () => exams.map((e) => ({ name: e.name, n: daysLeft(e.p) })).filter((e) => e.n >= 0).sort((a, b) => a.n - b.n);
  if (!upcoming().length) return;
  const el = (t, c, x, a) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; if (a) for (const k in a) n.setAttribute(k, a[k]); return n; };
  const line1 = (n) => (n === 0 ? 'Cert Exam Day!' : `${n} day${n === 1 ? '' : 's'} left`);
  const w = el('aside', 'cdw', undefined, { 'aria-label': 'Certification exam countdown. Drag to move, or use the arrow keys.', tabindex: '0' });
  const pill = el('button', 'cdw-pill', undefined, { type: 'button', 'aria-label': 'Expand exam countdown', 'aria-expanded': 'false', 'aria-controls': 'cdw-card' });
  const pillTx = el('span', 'cdw-pill-tx'); pill.append(pillTx, el('span', 'cdw-act', '➕'));
  const card = el('div', 'cdw-card', undefined, { id: 'cdw-card' });
  const top = el('div', 'cdw-top'), l1 = el('p', 'cdw-l1'), col = el('button', 'cdw-col', '➖', { type: 'button', 'aria-label': 'Collapse exam countdown', 'aria-expanded': 'true', 'aria-controls': 'cdw-card' });
  top.append(l1, col);
  const l2 = el('p', 'cdw-l2'); const more = el('button', 'cdw-more', undefined, { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'cdw-list' });
  const list = el('ul', 'cdw-list', undefined, { id: 'cdw-list' }); list.hidden = true;
  const sr = el('p', 'visually-hidden', '', { role: 'status' });
  card.append(top, l2, more, list); w.append(pill, card, sr); document.body.append(w);
  let last = '';
  const render = () => {
    const u = upcoming(); if (!u.length) { w.remove(); return; }
    const f = u[0], rest = u.slice(1);
    l1.textContent = line1(f.n); l2.textContent = f.n === 0 ? f.name : `for ${f.name}`;
    pillTx.textContent = f.n === 0 ? 'Exam day' : `${f.n}d`;
    more.hidden = !rest.length; if (rest.length) more.textContent = `+${rest.length} · ${list.hidden ? '➕' : '➖'}`;
    more.setAttribute('aria-label', `${rest.length} more exam${rest.length === 1 ? '' : 's'}, ${list.hidden ? 'show' : 'hide'}`);
    list.replaceChildren(...rest.map((e) => { const li = el('li', 'cdw-row'); li.append(el('span', 'cdw-row-n', e.name), el('span', 'cdw-row-d', e.n === 0 ? 'Exam day!' : `${e.n} day${e.n === 1 ? '' : 's'} left`)); return li; }));
    const msg = `${line1(f.n)} ${l2.textContent}`; if (msg !== last) { last = msg; sr.textContent = msg; }   // announced when the day changes, not every second
  };
  const setCollapsed = (c, save = true) => { w.classList.toggle('is-collapsed', c); card.hidden = c; pill.hidden = !c; pill.setAttribute('aria-expanded', String(!c)); col.setAttribute('aria-expanded', String(!c)); if (save) { try { sessionStorage.setItem('cdw-collapsed', c ? '1' : '0'); } catch (_) {} } place(); };
  col.addEventListener('click', () => { setCollapsed(true); pill.focus(); });
  pill.addEventListener('click', () => { setCollapsed(false); col.focus(); });
  more.addEventListener('click', () => { const open = list.hidden; list.hidden = !open; more.setAttribute('aria-expanded', String(open)); w.classList.toggle('is-open', open); render(); place(); });
  // position: default bottom-left (lifts above the footer); once moved, free between header and footer
  const ftr = document.querySelector('.site-footer'), hdr = document.querySelector('.site-header');
  let pos = null;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  function place() {
    const hb = hdr ? Math.max(0, hdr.getBoundingClientRect().bottom) : 0, ft = ftr ? ftr.getBoundingClientRect().top : innerHeight;
    const r = w.getBoundingClientRect(), minY = hb + 8, maxY = Math.max(minY, Math.min(innerHeight, ft) - r.height - 8), maxX = Math.max(8, innerWidth - r.width - 8);
    if (pos) { pos.x = clamp(pos.x, 8, maxX); pos.y = clamp(pos.y, minY, maxY); w.style.left = pos.x + 'px'; w.style.top = pos.y + 'px'; w.style.bottom = 'auto'; }
    else { w.style.left = '12px'; w.style.top = 'auto'; w.style.bottom = Math.max(8, innerHeight - ft + 8) + 'px'; }
    w.style.setProperty('--cdw-max', Math.max(120, innerHeight - minY - 16) + 'px');
  }
  const save = () => { try { sessionStorage.setItem('cdw-pos', pos ? JSON.stringify([pos.x / innerWidth, pos.y / innerHeight]) : ''); } catch (_) {} };
  ['scroll', 'resize'].forEach((e) => addEventListener(e, place, { passive: true }));
  // drag the card itself (a 5px threshold keeps normal clicks on the buttons working)
  let drag = null, swallow = false;
  w.addEventListener('pointerdown', (e) => { if (e.button || !e.isPrimary) return; const r = w.getBoundingClientRect(); drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false }; });
  w.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) { if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 5) return; drag.moved = true; try { w.setPointerCapture(e.pointerId); } catch (_) {} w.classList.add('is-drag'); }
    pos = { x: drag.ox + e.clientX - drag.sx, y: drag.oy + e.clientY - drag.sy }; place();
  });
  const end = (e) => { if (!drag || (e && e.pointerId !== drag.id)) return; if (e && e.type === 'lostpointercapture' && e.target !== w) return; if (drag.moved) { swallow = true; setTimeout(() => { swallow = false; }, 0); save(); } drag = null; w.classList.remove('is-drag'); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => w.addEventListener(t, end));
  w.addEventListener('click', (e) => { if (swallow) { e.stopPropagation(); e.preventDefault(); } }, true);   // a drag that ends on a button must not click it
  w.addEventListener('keydown', (e) => { if (e.target !== w) return; const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return; e.preventDefault(); const r = w.getBoundingClientRect(), st = e.shiftKey ? 48 : 16; pos = { x: (pos ? pos.x : r.left) + k[0] * st, y: (pos ? pos.y : r.top) + k[1] * st }; place(); save(); });
  let saved = null; try { saved = sessionStorage.getItem('cdw-collapsed'); const sp = JSON.parse(sessionStorage.getItem('cdw-pos') || 'null'); if (Array.isArray(sp) && sp.length === 2 && sp.every(Number.isFinite)) pos = { x: sp[0] * innerWidth, y: sp[1] * innerHeight }; } catch (_) {}
  render(); setCollapsed(saved === '1', false);
  const midnight = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 2) - n; };
  let tm = 0; const arm = () => { clearTimeout(tm); tm = setTimeout(() => { render(); place(); arm(); }, midnight()); }; arm();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { render(); arm(); } });
} catch (error) { console.error('[portfolio extra: countdown] switched off:', error.message); } })();
