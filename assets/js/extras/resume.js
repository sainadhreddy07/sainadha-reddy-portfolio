/* Résumé card in Contact: View | Download | Print | Share, inline in the card. */
(() => { try {
  'use strict';
  const site = (window.PORTFOLIO_CONTENT || {}).site || {};
  const url = typeof site.resumeUrl === 'string' ? site.resumeUrl.trim() : '';
  const file = typeof site.resumeFile === 'string' && /^(?!\/\/)[\w./-]+\.pdf$/i.test(site.resumeFile.trim()) ? site.resumeFile.trim() : '';   // same-site PDF, e.g. assets/resume.pdf
  const okUrl = /^https:\/\//i.test(url);
  const el = (t, c, x, a) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; if (a) for (const k in a) n.setAttribute(k, a[k]); return n; };
  const driveId = (u) => { const m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{10,})/i.exec(u); return m ? m[1] : ''; };
  const absFile = file ? new URL(file, location.href).href : '';
  const viewHref = okUrl ? url : absFile;
  const downloadHref = file ? absFile : (driveId(url) ? `https://drive.google.com/uc?export=download&id=${driveId(url)}` : url);
  const box = document.getElementById('resume-actions'); const note = box && box.parentElement.querySelector('.res-note');
  if (!box || !note || !viewHref) return;
  let t = 0; const say = (m) => { note.textContent = m; clearTimeout(t); t = setTimeout(() => { note.textContent = ''; }, 4000); };
  // ---- four visual options. Choose with site.resumeStyle (1-4) in content.js; ?resume=1..4 in the URL previews one.
  const q = /[?&]resume=([1-5])\b/.exec(location.search);
  const style = q ? +q[1] : ([1, 2, 3, 4, 5].includes(+site.resumeStyle) ? +site.resumeStyle : 5);
  const card = box.closest('.resume-card'); if (card) card.classList.add('res-v' + style);
  const IC = {
    view: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 20h16"/>',
    print: '<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'
  };
  const icon = (k, size = 18) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${IC[k]}</svg>`;
  const mk = (label, key, { iconOnly = false, cls = '', parent = box, text } = {}) => {
    const b = el('button', 'res-btn ' + cls, undefined, { type: 'button' });
    b.innerHTML = icon(key, cls.includes('is-tile') ? 26 : 18) + (iconOnly ? '' : '<span></span>'); if (!iconOnly) b.lastChild.textContent = text || label;
    if (iconOnly) { b.setAttribute('aria-label', label); b.title = label; }
    parent.append(b); return b;
  };
  let bView, bDl, bPr, bSh;
  if (style === 1) {            // 1: filled primary + quiet outlined buttons with icons
    bView = mk('View', 'view', { cls: 'is-primary' }); bDl = mk('Download', 'download'); bPr = mk('Print', 'print'); bSh = mk('Share', 'share');
  } else if (style === 2) {     // 2: top row reads like the other contact cards, chips underneath
    bView = el('button', 'res-main', undefined, { type: 'button' }); bView.innerHTML = '<span>View résumé</span><span aria-hidden="true">↗</span>'; box.append(bView);
    const chips = el('div', 'res-chips'); box.append(chips);
    bDl = mk('Download', 'download', { cls: 'is-chip', parent: chips }); bPr = mk('Print', 'print', { cls: 'is-chip', parent: chips }); bSh = mk('Share', 'share', { cls: 'is-chip', parent: chips });
  } else if (style === 3) {     // 3: View as text button, the rest icon-only
    bView = mk('View', 'view', { cls: 'is-primary' });
    bDl = mk('Download', 'download', { iconOnly: true, cls: 'is-icon' }); bPr = mk('Print', 'print', { iconOnly: true, cls: 'is-icon' }); bSh = mk('Share', 'share', { iconOnly: true, cls: 'is-icon' });
  } else if (style === 5) {     // 5 (default): title left, four square icon tiles with a label under each, on the right
    bView = mk('View', 'view', { cls: 'is-tile' }); bDl = mk('Download', 'download', { cls: 'is-tile' }); bPr = mk('Print', 'print', { cls: 'is-tile' }); bSh = mk('Share', 'share', { cls: 'is-tile' });
  } else {                      // 4: View left, icon toolbar pinned right
    bView = mk('View', 'view', { cls: 'is-primary' });
    const bar = el('div', 'res-bar', undefined, { role: 'group', 'aria-label': 'More résumé actions' }); box.append(bar);
    bDl = mk('Download', 'download', { iconOnly: true, cls: 'is-bar', parent: bar }); bPr = mk('Print', 'print', { iconOnly: true, cls: 'is-bar', parent: bar }); bSh = mk('Share', 'share', { iconOnly: true, cls: 'is-bar', parent: bar });
  }
  bView.addEventListener('click', () => { window.open(viewHref, '_blank', 'noopener,noreferrer'); });
  bDl.addEventListener('click', () => {
    const a = el('a', '', '', { href: downloadHref, rel: 'noopener noreferrer' });
    if (file) a.setAttribute('download', 'Sainadha-Reddy-Resume.pdf'); else a.setAttribute('target', '_blank');
    a.style.display = 'none'; document.body.append(a); a.click(); a.remove(); say('Download started');
  });
  bPr.addEventListener('click', () => {
    if (!file) { window.open(viewHref, '_blank', 'noopener,noreferrer'); say('Opened in a new tab. Press Ctrl+P (or ⌘P) there to print.'); return; }   // a cross-site file cannot be printed from this page
    const f = el('iframe', 'res-print', '', { title: 'Résumé for printing', 'aria-hidden': 'true', tabindex: '-1' }); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
    f.addEventListener('load', () => { try { const w = f.contentWindow; w.focus(); w.print(); } catch (e) { window.open(viewHref, '_blank', 'noopener,noreferrer'); say('Opened in a new tab. Press Ctrl+P to print.'); } setTimeout(() => f.remove(), 60000); }, { once: true });
    f.src = absFile; document.body.append(f);
  });
  bSh.addEventListener('click', async () => {
    const data = { title: 'Résumé — Chinta Rama Sainadha Reddy', text: 'Résumé of Chinta Rama Sainadha Reddy', url: viewHref };
    try {
      if (typeof navigator.share === 'function' && (typeof navigator.canShare !== 'function' || navigator.canShare(data))) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(viewHref); say('Résumé link copied');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      try { await navigator.clipboard.writeText(viewHref); say('Résumé link copied'); } catch (_) { say('Copy this link: ' + viewHref); }
    }
  });
} catch (error) { console.error('[portfolio extra: resume] switched off:', error.message); } })();
