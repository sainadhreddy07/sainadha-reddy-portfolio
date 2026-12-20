/* Résumé card in Contact: View | Download | Share. Share opens a small dialog with LinkedIn, Gmail, X, Reddit, WhatsApp and Copy link (plain share links, no scripts from other sites). */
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
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'
  };
  const icon = (k, size = 18) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${IC[k]}</svg>`;
  const mk = (label, key, { iconOnly = false, cls = '', parent = box, text } = {}) => {
    const b = el('button', 'res-btn ' + cls, undefined, { type: 'button' });
    b.innerHTML = icon(key, cls.includes('is-tile') ? 26 : 18) + (iconOnly ? '' : '<span></span>'); if (!iconOnly) b.lastChild.textContent = text || label;
    if (iconOnly) { b.setAttribute('aria-label', label); b.title = label; }
    parent.append(b); return b;
  };
  let bView, bDl, bSh;
  if (style === 1) {            // 1: filled primary + quiet outlined buttons with icons
    bView = mk('View', 'view', { cls: 'is-primary' }); bDl = mk('Download', 'download'); bSh = mk('Share', 'share');
  } else if (style === 2) {     // 2: top row reads like the other contact cards, chips underneath
    bView = el('button', 'res-main', undefined, { type: 'button' }); bView.innerHTML = '<span>View résumé</span><span aria-hidden="true">↗</span>'; box.append(bView);
    const chips = el('div', 'res-chips'); box.append(chips);
    bDl = mk('Download', 'download', { cls: 'is-chip', parent: chips }); bSh = mk('Share', 'share', { cls: 'is-chip', parent: chips });
  } else if (style === 3) {     // 3: View as text button, the rest icon-only
    bView = mk('View', 'view', { cls: 'is-primary' });
    bDl = mk('Download', 'download', { iconOnly: true, cls: 'is-icon' }); bSh = mk('Share', 'share', { iconOnly: true, cls: 'is-icon' });
  } else if (style === 5) {     // 5 (default): title left, four square icon tiles with a label under each, on the right
    bView = mk('View', 'view', { cls: 'is-tile' }); bDl = mk('Download', 'download', { cls: 'is-tile' }); bSh = mk('Share', 'share', { cls: 'is-tile' });
  } else {                      // 4: View left, icon toolbar pinned right
    bView = mk('View', 'view', { cls: 'is-primary' });
    const bar = el('div', 'res-bar', undefined, { role: 'group', 'aria-label': 'More résumé actions' }); box.append(bar);
    bDl = mk('Download', 'download', { iconOnly: true, cls: 'is-bar', parent: bar }); bSh = mk('Share', 'share', { iconOnly: true, cls: 'is-bar', parent: bar });
  }
  bView.addEventListener('click', () => { window.open(viewHref, '_blank', 'noopener,noreferrer'); });
  bDl.addEventListener('click', () => {
    const a = el('a', '', '', { href: downloadHref, rel: 'noopener noreferrer' });
    if (file) a.setAttribute('download', 'Sainadha-Reddy-Resume.pdf'); else a.setAttribute('target', '_blank');
    a.style.display = 'none'; document.body.append(a); a.click(); a.remove(); say('Download started');
  });
  /* ---- Share dialog: one plain link per platform, nothing stored, no scripts loaded from those sites ---- */
  const BRAND = {"linkedin": "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z", "whatsapp": "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z", "x": "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"};
  const bicon = (k) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="${BRAND[k]}"/></svg>`;
  const line = (inner) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
  const ICONS = {
    linkedin: bicon('linkedin'), x: bicon('x'), whatsapp: bicon('whatsapp'),
    gmail: line('<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>'),
    reddit: line('<circle cx="12" cy="12" r="9"/><text x="12" y="15.4" text-anchor="middle" font-size="9.5" font-weight="700" font-family="ui-monospace,monospace" fill="currentColor" stroke="none">r/</text>'),
    copy: line('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>')
  };
  const enc = encodeURIComponent;
  const title = 'Résumé of Chinta Rama Sainadha Reddy';
  const TARGETS = [
    ['linkedin', 'LinkedIn', () => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(viewHref)}`],
    ['gmail', 'Gmail', () => `https://mail.google.com/mail/?view=cm&fs=1&su=${enc(title)}&body=${enc(title + ':\n' + viewHref)}`],
    ['reddit', 'Reddit', () => `https://www.reddit.com/submit?url=${enc(viewHref)}&title=${enc(title)}`],
    ['whatsapp', 'WhatsApp', () => `https://wa.me/?text=${enc(title + ' ' + viewHref)}`]
  ];
  let dlg = null, opener = null;
  const buildDialog = () => {
    dlg = el('dialog', 'frm is-native rs-dlg', undefined, { 'aria-labelledby': 'rs-title' });
    const head = el('div', 'res-head');
    const h = el('h3', 'res-title', 'Share my résumé', { id: 'rs-title' });
    const x = el('button', 'res-x', '×', { type: 'button', 'aria-label': 'Close share options' });
    head.append(h, x);
    const grid = el('div', 'rs-grid', undefined, { role: 'group', 'aria-label': 'Share the résumé link via' });
    TARGETS.forEach(([k, name, href]) => {
      const a = el('a', 'rs-tile', undefined, { href: href(), target: '_blank', rel: 'noopener noreferrer', 'data-p': k, 'aria-label': `Share on ${name} (opens in a new tab)` });
      a.innerHTML = ICONS[k] + '<span></span>'; a.lastChild.textContent = name; grid.append(a);
    });
    const copy = el('button', 'rs-tile', undefined, { type: 'button', 'data-p': 'copy', 'aria-label': 'Copy the résumé link' });
    copy.innerHTML = ICONS.copy + '<span>Copy link</span>'; grid.append(copy);
    const field = el('input', 'rs-field', undefined, { type: 'text', readonly: '', value: viewHref, 'aria-label': 'Résumé link' });
    const msg = el('p', 'rs-msg', '', { role: 'status', 'aria-live': 'polite' });
    dlg.append(head, grid, field, msg); document.body.append(dlg);
    let mt = 0; const tell = (m) => { msg.textContent = m; clearTimeout(mt); mt = setTimeout(() => { msg.textContent = ''; }, 3000); };
    field.addEventListener('focus', () => field.select());
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(viewHref); tell('Résumé link copied'); }
      catch (_) { field.focus(); field.select(); tell('Press Ctrl+C (or ⌘C) to copy'); }
    });
    x.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { msg.textContent = ''; if (opener && opener.isConnected) opener.focus({ preventScroll: true }); });
    dlg.querySelector('.res-x').dataset.first = '1';
  };
  bSh.setAttribute('aria-haspopup', 'dialog');
  bSh.addEventListener('click', () => {
    if (typeof HTMLDialogElement !== 'function') { navigator.clipboard && navigator.clipboard.writeText(viewHref).then(() => say('Résumé link copied'), () => say('Copy this link: ' + viewHref)); return; }
    if (!dlg) buildDialog();
    opener = bSh; dlg.showModal(); dlg.querySelector('.res-x').focus();
  });
} catch (error) { console.error('[portfolio extra: resume] switched off:', error.message); } })();
