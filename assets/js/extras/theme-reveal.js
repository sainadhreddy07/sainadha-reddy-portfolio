(() => { try {
  const btn = document.getElementById('theme-toggle'); if (!btn || typeof document.startViewTransition !== 'function') return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)'); let busy = false, replay = false;
  document.addEventListener('click', (e) => {
    if (replay || !btn.contains(e.target) || rm.matches) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (busy) return;                                   // ignore clicks while a transition is running (no double-flip)
    busy = true;
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    let vt; try { vt = document.startViewTransition(() => { replay = true; btn.click(); replay = false; }); } catch (_) { replay = true; btn.click(); replay = false; busy = false; return; }
    vt.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 520, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    vt.finished.finally(() => { busy = false; });
  }, true);
} catch (error) { console.error('[portfolio extra: theme-reveal] switched off:', error.message); } })();;
