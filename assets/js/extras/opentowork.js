/* R2-F4 — "Open to work" badge. Data: site.openToWork = 'Open to work · DevOps & Cloud roles' (string) or false/missing = hidden. */
(() => { try {
  const v = ((window.PORTFOLIO_CONTENT || {}).site || {}).openToWork;
  const text = typeof v === 'string' ? v.trim().slice(0, 80) : '';
  const copy = document.querySelector('.hero-copy');
  if (!text || !copy || copy.querySelector('.otw')) return;
  const p = document.createElement('p'); p.className = 'otw';
  const d = document.createElement('span'); d.className = 'otw-dot'; d.setAttribute('aria-hidden', 'true');
  p.append(d, document.createTextNode(text)); copy.prepend(p);
} catch (error) { console.error('[portfolio extra: opentowork] switched off:', error.message); } })();
