/* EXPERIMENT 01 — deep links. #lab-N opens lab N; moving the deck updates the URL; each lab gets a "Copy link" button. */
(() => { try {
  'use strict';
  const slides = Array.from(document.querySelectorAll('#project-list .project'));
  const dots = Array.from(document.querySelectorAll('#deck-dots .deck-dot'));
  const count = document.getElementById('labs-count');
  const labs = document.getElementById('labs');
  if (!slides.length || !count) return;
  const total = slides.length;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const projects = (window.PORTFOLIO_CONTENT && window.PORTFOLIO_CONTENT.projects) || [];
  const slugs = slides.map((_, i) => { const s = projects[i] && projects[i].slug; return typeof s === 'string' && /^[a-z0-9-]{1,40}$/.test(s) ? s : String(i + 1); });
  slides.forEach((slide, i) => { slide.id = `lab-${slugs[i]}`; });                // native anchors work too; a short slug in content.js survives re-ordering

  const parse = (hash) => { const m = /^#lab-([a-z0-9-]{1,40})$/.exec(hash); if (!m) return 0; const i = slugs.indexOf(m[1]); if (i > -1) return i + 1; const n = /^[1-9]\d{0,2}$/.test(m[1]) ? Number(m[1]) : 0; return n >= 1 && n <= total ? n : 0; };
  const shown = () => { const m = /Lab (\d+) of/.exec(count.textContent); return m ? Number(m[1]) : 1; };
  let userMoved = false;       // do not touch the URL until the visitor actually uses the deck
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => labs.addEventListener(ev, () => { userMoved = true; }, { passive: true, capture: true }));
  let fromHash = false;        // the next change came from the URL, so do not write it back

  const open = (n) => {
    if (shown() !== n && dots[n - 1]) { fromHash = true; dots[n - 1].click(); }
    labs.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
  };

  new MutationObserver(() => {
    if (fromHash) { fromHash = false; return; }
    if (!userMoved) return;      // first render / automatic changes must not put #lab-... in the address bar
    history.replaceState(null, '', `#lab-${slugs[shown() - 1]}`);                     // replace, never push: Back button stays sane
  }).observe(count, { childList: true, characterData: true, subtree: true });

  window.addEventListener('hashchange', () => { const n = parse(location.hash); if (n) open(n); });
  const initial = parse(location.hash);
  if (initial) requestAnimationFrame(() => open(initial));

  // Copy link button on every lab
  slides.forEach((slide, i) => {
    const row = slide.querySelector('.project-links') || (() => { const d = document.createElement('div'); d.className = 'project-links'; slide.querySelector('.project-body').append(d); return d; })();
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'project-link is-secondary copy-link share-lab'; btn.setAttribute('aria-label', 'Share this lab'); btn.title = 'Share this lab';
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
    const note = document.createElement('span'); note.className = 'copy-note'; note.setAttribute('role', 'status'); let field = null, timer = 0, busy = false;
    const say = (t) => { note.textContent = t; if (!note.isConnected) btn.after(note); clearTimeout(timer); timer = setTimeout(() => { note.textContent = ''; }, 2600); };
    const copy = async (link) => {
      let ok = false;
      try { await navigator.clipboard.writeText(link); ok = true; } catch (e) { /* denied or unavailable */ }
      if (ok) { say('Link copied'); return; }
      if (!field) { field = document.createElement('input'); field.readOnly = true; field.className = 'copy-fallback'; field.setAttribute('aria-label', 'Link to this lab'); btn.after(field); }   // one field, reused
      field.value = link; field.focus(); field.select(); say('Press Ctrl+C to copy');
    };
    btn.addEventListener('click', async () => {
      if (busy) return; busy = true; const unlock = setTimeout(() => { busy = false; }, 60000);   // a sheet that never settles must not kill the button
      const link = `${location.origin}${location.pathname}#lab-${slugs[i]}`;
      const h3 = slide.querySelector('h3'); const data = { title: (h3 && h3.textContent.trim()) || 'Hands-on lab', text: 'Hands-on infrastructure lab by Sainadha Reddy', url: link };
      try {
        if (typeof navigator.share === 'function' && (typeof navigator.canShare !== 'function' || navigator.canShare(data))) { await navigator.share(data); }
        else await copy(link);
      } catch (e) {
        if (!(e && e.name === 'AbortError')) await copy(link);             // user cancelled the sheet = do nothing; any other failure = fall back to copy
      } finally { busy = false; clearTimeout(unlock); }
    });
    row.append(btn);
  });
} catch (error) { console.error('[portfolio extra: deeplinks] switched off:', error.message); } })();;
