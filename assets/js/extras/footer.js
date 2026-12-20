/* Footer: profile icons (LinkedIn, GitHub) on the left; "Share my portfolio via" LinkedIn / WhatsApp / X / Copy link on the right. */
(() => { try {
  'use strict';
  const site = (window.PORTFOLIO_CONTENT || {}).site || {};
  const nav = document.getElementById('footer-links'); if (!nav) return;
  const ok = (u) => typeof u === 'string' && /^https:\/\//i.test(u.trim());
  const el = (t, c, x, a) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; if (a) for (const k in a) n.setAttribute(k, a[k]); return n; };
  const svg = (inner) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const BRAND = {"linkedin": "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z", "github": "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12", "x": "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z", "whatsapp": "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"};   // official glyphs from the simple-icons set (CC0), v13.21.0
  const bsvg = (k) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false"><path d="${BRAND[k]}"/></svg>`;
  const LINK = '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>';
  // Profiles (left): LinkedIn link is static HTML (works without JS); GitHub added from content.js
  const li = document.getElementById('footer-linkedin');
  if (li) { if (ok(site.linkedinUrl)) li.href = site.linkedinUrl.trim(); else li.remove(); }
  if (ok(site.githubUrl)) { const a = el('a', 'footer-btn', undefined, { href: site.githubUrl.trim(), target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'GitHub profile (opens in a new tab)', title: 'GitHub' }); a.innerHTML = bsvg('github'); nav.append(a); }
  // Share (right): "Share my portfolio via" + LinkedIn, WhatsApp, X, Copy link
  const share = document.getElementById('footer-share'); if (!share) return;
  const pageUrl = () => location.href.split('#')[0];
  const enc = encodeURIComponent, title = 'Portfolio of Chinta Rama Sainadha Reddy';
  const targets = [
    ['linkedin', 'Share on LinkedIn', () => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(pageUrl())}`],
    ['whatsapp', 'Share on WhatsApp', () => `https://wa.me/?text=${enc(title + ' ' + pageUrl())}`],
    ['x', 'Share on X', () => `https://twitter.com/intent/tweet?url=${enc(pageUrl())}&text=${enc(title)}`]
  ];
  share.append(el('span', 'footer-share-label', 'Share my portfolio via', { id: 'footer-share-label' }));
  const row = el('span', 'footer-share-row', undefined, { role: 'group', 'aria-labelledby': 'footer-share-label' }); share.append(row);
  targets.forEach(([k, label, href]) => { const a = el('a', 'footer-btn', undefined, { href: href(), target: '_blank', rel: 'noopener noreferrer', 'aria-label': label + ' (opens in a new tab)', title: label }); a.innerHTML = bsvg(k); a.addEventListener('click', () => { a.href = href(); }); row.append(a); });
  const note = el('span', 'footer-note', '', { role: 'status', 'aria-live': 'polite' }); let t = 0;
  const say = (m) => { note.textContent = m; clearTimeout(t); t = setTimeout(() => { note.textContent = ''; }, 3000); };
  const cb = el('button', 'footer-btn', undefined, { type: 'button', 'aria-label': 'Copy link to this page', title: 'Copy link' });
  cb.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINK}</svg>`; row.append(cb);
  cb.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(pageUrl()); say('Link copied'); }
    catch (_) { let f = document.querySelector('.footer-field'); if (!f) { f = el('input', 'footer-field', undefined, { readonly: '', 'aria-label': 'Link to this page' }); share.append(f); } f.value = pageUrl(); f.focus(); f.select(); say('Press Ctrl+C to copy'); }
  });
  share.append(note);
} catch (error) { console.error('[portfolio extra: footer] switched off:', error.message); } })();
