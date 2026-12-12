/* Location pop-up. The Location row (data-action="map", built in main.js) opens a dialog with a Google Maps embed.
   The iframe is created ONLY on click, so the page makes no Google request until a visitor asks for the map.
   Uses site.locationEmbedUrl (Google "Embed a map" src) and site.locationUrl ("Open in Google Maps"). Remove this <script> tag to drop it. */
(function () {
  try {
    const site = (window.PORTFOLIO_CONTENT || {}).site || {};
    const clean = (v) => (typeof v === 'string' ? v.trim() : '');
    const embed = clean(site.locationEmbedUrl), link = clean(site.locationUrl);
    if (!/^https:\/\/www\.google\.com\/maps\/embed\?/.test(embed)) return;
    const el = (t, c, x, a) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; if (a) for (const q in a) n.setAttribute(q, a[q]); return n; };
    const place = clean(site.location) || 'Location';

    const dlg = el('dialog', 'frm map-dlg', undefined, { 'aria-labelledby': 'map-title' });
    const head = el('div', 'res-head'), h3 = el('h3', 'res-title', place, { id: 'map-title' });
    const x = el('button', 'res-x', '×', { type: 'button', 'aria-label': 'Close map' });
    head.append(h3, x);
    const body = el('div', 'frm-body'), hint = el('p', 'res-note', '', { role: 'status', 'aria-live': 'polite' });
    const foot = el('div', 'map-foot');
    foot.append(el('span', 'map-city', 'City level only — no street address.'));
    if (/^https:\/\//.test(link)) foot.append(el('a', 'btn btn-quiet frm-out', 'Open in Google Maps ↗', { href: link, target: '_blank', rel: 'noopener noreferrer' }));
    dlg.append(head, body, hint, foot); document.body.append(dlg);

    let timer = 0, opener = null;
    const close = () => dlg.close();
    x.addEventListener('click', close);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener('close', () => {
      clearTimeout(timer); body.replaceChildren(); hint.textContent = '';
      document.documentElement.classList.remove('res-open');
      if (opener && opener.focus) opener.focus();
    });

    const open = (btn) => {
      opener = btn; hint.textContent = 'Loading the map…';
      const fr = el('iframe', 'frm-frame', '', {
        title: 'Map of ' + place, src: embed, referrerpolicy: 'strict-origin-when-cross-origin', allowfullscreen: '',
        sandbox: 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox'
      });
      fr.addEventListener('load', () => { clearTimeout(timer); hint.textContent = ''; });
      timer = setTimeout(() => { hint.textContent = /^https:\/\//.test(link) ? 'Map taking long? Use “Open in Google Maps” below.' : 'Map taking long to load.'; }, 8000);
      body.replaceChildren(fr);
      dlg.showModal(); document.documentElement.classList.add('res-open'); x.focus();
    };
    document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-action="map"]'); if (b) { e.preventDefault(); open(b); } });
  } catch (err) { /* map pop-up is optional */ }
})();
