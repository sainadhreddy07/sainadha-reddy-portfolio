/* Visitor events for GoatCounter (cookie-free). Page views come from the count.js tag in index.html;
   this file adds WHAT visitors did: résumé buttons, contact clicks, map, forms, outbound links and sections reached.
   Names only, no personal data. If GoatCounter is missing or blocked (ad blockers), everything silently does nothing.
   Remove this <script> tag to stop event tracking. */
(function () {
  try {
    const send = (name, title) => {
      const gc = window.goatcounter;
      if (!gc || typeof gc.count !== 'function') return;
      gc.count({ path: name, title: title || name, event: true });
    };
    const clean = (u) => { try { const x = new URL(u, location.href); return x.origin + x.pathname; } catch (_) { return ''; } };

    document.addEventListener('click', (e) => {
      const t = e.target && e.target.closest ? e.target.closest('a,button') : null;
      if (!t) return;
      const href = t.getAttribute('href') || '';
      if (t.matches('[data-action="map"]')) return send('open-map', 'Opened the location map');
      if (t.closest('.map-dlg') && t.matches('a')) return send('map-open-in-google-maps', 'Open in Google Maps');
      if (href.startsWith('mailto:')) return send('click-email', 'Clicked the email address');
      if (href.startsWith('tel:')) return send('click-phone', 'Clicked the phone number');
      if (t.matches('.res-btn,.res-main')) {
        const label = (t.getAttribute('aria-label') || t.textContent || '').trim().toLowerCase();
        const key = /download/.test(label) ? 'download' : /share/.test(label) ? 'share' : /view|r[eé]sum[eé]/.test(label) ? 'view' : label.replace(/\W+/g, '-');
        return send('resume-' + key, 'Résumé: ' + key);
      }
      if (t.matches('.cf-open,.contact-btn')) return send('open-visitors-form', 'Opened the Visitors Form');
      if (t.matches('.frm-out') && t.closest('.frm:not(.map-dlg)')) return send('form-open-in-new-tab', 'Visitors Form in a new tab');
      if (t.matches('.lab-open')) { const h = t.closest('[data-slug]'); return send('lab-open-' + ((h && h.dataset.slug) || 'x'), 'Opened lab details: ' + ((h && h.dataset.slug) || '')); }
      if (t.matches('.share-lab,.copy-link')) return send('share-lab-link', 'Shared a lab link');
      if (t.id === 'footer-share' || t.closest('#footer-share')) return send('share-site', 'Shared the site: ' + (t.getAttribute('aria-label') || '').replace(/ \(opens.*/, ''));
      if (t.closest('.rs-dlg') && t.dataset.p) return send('resume-share-' + t.dataset.p, 'Résumé shared via ' + t.dataset.p);
      if (/^https?:/i.test(href) && t.hostname && t.hostname !== location.hostname) {
        const host = t.hostname.replace(/^www\./, '');
        return send('out-' + host, 'Outbound: ' + clean(href));
      }
    }, true);

    /* which sections visitors actually reached (once each per visit) */
    if ('IntersectionObserver' in window) {
      const seen = new Set();
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const id = en.target.id; if (!id || seen.has(id)) return;
          seen.add(id); send('section-' + id, 'Reached section: ' + id); io.unobserve(en.target);
        });
      }, { threshold: 0.35 });
      const start = () => document.querySelectorAll('main section[id]').forEach((s) => io.observe(s));
      if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
    }
  } catch (err) { /* analytics is optional */ }
})();
