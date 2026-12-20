/* fx-scroll.js : scroll choreography.
   1) Hero: copy drifts and softens, the code window lifts away as you leave it; aurora glow moves slower than the page (parallax).
   2) Journey timeline: the connecting line fills with accent as you scroll, passed dots light up.
   3) Professional Life list: the item nearest the middle of the screen is full strength, the others sit slightly back (never below 78%).
   4) Chapter rail: dots on the right edge (wide screens with a mouse) show the current section and jump to it.
   5) Tools ribbon under the hero, filled from the skills in content.js.
   Everything that moves is skipped for reduced motion; the rail, aurora and ribbon still appear (static). ?fx=off skips all of it. */
(() => { try {
  'use strict';
  const X = window.PFX; if (!X || !X.on) return;
  const doc = document, { el } = window.PF || {};
  if (!el) return;
  const full = X.full();

  /* --- 1. hero --- */
  const hero = doc.querySelector('.hero');
  let aurora = null;
  if (hero) {
    aurora = el('div', 'fx-aurora', null, { 'aria-hidden': 'true' });
    aurora.append(el('i'), el('i'), el('i'));
    hero.prepend(aurora);
    if (full) {
      hero.classList.add('fx-scrub');
      let heroOn = true, lastHp = -1;
      const copy = hero.querySelector('.hero-copy'), win = hero.querySelector('.hero-visual .code-window');
      X.whenVisible(hero, (v) => { heroOn = v; hero.classList.toggle('fx-paused', !v); });
      const blobs = Array.from(aurora.children), speed = [-0.10, -0.05, -0.16];
      X.onFrame((y) => {
        if (!heroOn) return;
        const hp = X.clamp(y / (hero.offsetHeight * 0.8), 0, 1);
        if (Math.abs(hp - lastHp) > 0.004) {          // written straight onto the two elements: an inherited CSS variable would re-style the whole hero
          lastHp = hp;
          if (copy) copy.style.translate = '0 ' + (hp * 2.25).toFixed(3) + 'rem';          // drift only: no opacity fade, so buttons and text are always fully solid
          if (win) win.style.translate = '0 ' + (hp * -1.5).toFixed(3) + 'rem';
        }
        blobs.forEach((b, i) => b.style.setProperty('--ay', (y * speed[i]).toFixed(1) + 'px'));
      });
    }
  }

  /* --- 2. timeline --- */
  const tl = doc.getElementById('journey-list');
  if (tl && full) {
    tl.classList.add('fx-tl');
    /* Type icon in each dot. content.js may give an entry  type: 'cert' | 'work' | 'intern' | 'lab' | 'now'  (optional); without it the kind is read from the entry's own words. */
    const ICON = {
      cert: '<circle cx="12" cy="9" r="5"/><path d="M9 13.5 8 21l4-2 4 2-1-7.5"/>',
      work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
      lab:  '<path d="M9 3h6M10 3v6l-5.5 10a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3M7.5 15h9"/>',
      intern: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2.5 19.5h19"/>',
      now:  '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>'
    };
    const J = (window.PORTFOLIO_CONTENT && window.PORTFOLIO_CONTENT.journey) || [];
    const kind = (j, last) => {
      if (j && ICON[j.type]) return j.type;
      if (last) return 'now';
      const t = ((j && j.title) || '') + ' ' + ((j && j.period) || '');
      if (/certif|AZ-900|CCNA|CCNP|AWS Certified|Terraform Associate/i.test(t)) return 'cert';
      if (/intern/i.test(t)) return 'intern';
      if (/lab|automation|runner|environment/i.test(t)) return 'lab';
      return 'work';
    };
    Array.from(tl.querySelectorAll('.timeline-item')).forEach((it, i, all) => {
      const span = el('span', 'fx-ico'); span.setAttribute('aria-hidden', 'true');
      span.innerHTML = '<svg viewBox="0 0 24 24" focusable="false">' + ICON[kind(J[i], i === all.length - 1)] + '</svg>';   // fixed strings from the table above, no user text
      it.append(span);
    });
    let on = false;
    X.whenVisible(tl, (v) => { on = v; }, { rootMargin: '200px 0px' });
    X.onFrame((y, vh) => {
      if (!on) return;
      const items = Array.from(tl.querySelectorAll('.timeline-item'));
      const reads = items.map((it) => it.getBoundingClientRect());
      let active = -1;
      reads.forEach((r, i) => { if (r.top < vh * 0.55) active = i; });
      items.forEach((it, i) => {
        const k = X.clamp((vh * 0.55 - reads[i].top) / Math.max(1, reads[i].height), 0, 1);
        const v = k.toFixed(2);
        if (it.dataset.k !== v) { it.dataset.k = v; it.style.setProperty('--k', v); }
        it.classList.toggle('fx-passed', k > 0.02);
        it.classList.toggle('fx-active', i === active);
      });
    });
  }

  /* --- 3. capabilities reading focus --- */
  const caps = doc.querySelector('#capabilities .cap-list');
  if (caps && full) {
    caps.classList.add('fx-cap-list');
    let on = false;
    X.whenVisible(caps, (v) => { on = v; }, { rootMargin: '100px 0px' });
    X.onFrame((y, vh) => {
      if (!on) return;
      Array.from(caps.children).forEach((li) => {
        const r = li.getBoundingClientRect();
        const d = Math.abs((r.top + r.height / 2) - vh * 0.5) / (vh * 0.5);
        const o = (1 - X.clamp(d - 0.15, 0, 1) * 0.22).toFixed(2);          // 1.00 at the middle, 0.78 at the far edges
        if (li.dataset.o !== o) { li.dataset.o = o; li.style.setProperty('--o', o); }
      });
    });
  }

  /* --- 4. chapter rail --- */
  const links = Array.from(doc.querySelectorAll('#primary-nav a[href^="#"]'));
  if (links.length) {
    const nav = el('nav', 'fx-rail', null, { 'aria-label': 'Page sections' });
    const list = el('ol');
    links.forEach((a) => {
      const li = el('li'); const dot = el('a', '', null, { href: a.getAttribute('href'), 'data-label': a.textContent.trim(), tabindex: '-1', 'aria-hidden': 'true' });
      li.append(dot); list.append(li);
    });
    nav.append(list); doc.body.append(nav);
    const dots = Array.from(list.querySelectorAll('a'));
    const targets = links.map((a) => doc.querySelector(a.getAttribute('href')));
    let lastActive = -2, lastOn = null;
    X.onFrame((y, vh) => {
      const on = y > vh * 0.5;
      if (on !== lastOn) { lastOn = on; nav.classList.toggle('is-on', on); }
      let active = -1;
      targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top <= vh * 0.4) active = i; });
      if (active !== lastActive) { lastActive = active; dots.forEach((d, i) => d.classList.toggle('is-active', i === active)); }
    });
  }

  /* --- 5. tools ribbon (real names from content.js). The empty <section class="fx-marquee"> is in index.html with its height reserved,
         so filling it causes no layout shift. --- */
  const c = window.PORTFOLIO_CONTENT || {};
  const names = [];
  (c.skills || []).concat(c.developing ? [c.developing] : []).forEach((g) => (g.items || []).forEach((i) => { if (i && i.name && names.indexOf(i.name) < 0) names.push(i.name); }));
  const sec = doc.querySelector('.fx-marquee'), track = sec && sec.querySelector('.fx-track');
  if (sec && track) {
    if (names.length < 6) { sec.hidden = true; }
    else {
      const mk = (dup) => { const ul = el('ul', dup ? 'fx-dup' : ''); if (dup) ul.setAttribute('aria-hidden', 'true'); names.forEach((n) => ul.append(el('li', '', n))); return ul; };
      track.append(mk(false), mk(true));
      const view = el('div', 'fx-view'); sec.insertBefore(view, track); view.append(track);        // scroll window around the moving track
      const still = window.matchMedia('(prefers-reduced-motion: reduce)');
      const btn = el('button', 'fx-pause'); btn.type = 'button';
      btn.innerHTML = '<svg class="i-pause" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><rect x="2" y="1.5" width="2.8" height="9" rx=".8"/><rect x="7.2" y="1.5" width="2.8" height="9" rx=".8"/></svg>'
                    + '<svg class="i-play" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 1.6v8.8a.5.5 0 0 0 .76.43l7.1-4.4a.5.5 0 0 0 0-.86l-7.1-4.4A.5.5 0 0 0 3 1.6z"/></svg>';   // fixed markup, no user text
      const say = () => btn.setAttribute('aria-label', sec.classList.contains('fx-manual') ? 'Resume the scrolling tools ribbon' : 'Pause the scrolling tools ribbon, then slide it by hand');
      say(); sec.append(btn);
      const half = () => track.children[1].offsetLeft - track.children[0].offsetLeft;               // width of one full list = the loop length
      const SECONDS = 48;
      const setManual = (on) => {
        if (on) {
          const x = -new DOMMatrixReadOnly(getComputedStyle(track).transform).m41;                 // where the belt is right now: continue from there
          sec.classList.add('fx-manual'); view.scrollLeft = Math.max(0, x);
          view.tabIndex = 0; view.setAttribute('role', 'group'); view.setAttribute('aria-label', 'Tools ribbon, use the arrow keys or swipe to slide');
        } else {
          const p = ((view.scrollLeft % half()) + half()) % half() / half();
          view.removeAttribute('tabindex'); view.removeAttribute('role'); view.removeAttribute('aria-label');
          sec.classList.remove('fx-manual'); view.scrollLeft = 0; track.style.animationDelay = (-p * SECONDS).toFixed(2) + 's';   // carry on from where you stopped
        }
        say();
      };
      btn.addEventListener('click', () => setManual(!sec.classList.contains('fx-manual')));
      still.addEventListener && still.addEventListener('change', () => { if (still.matches && sec.classList.contains('fx-manual')) setManual(false); });
      /* mouse drag (touch and trackpad already slide natively) */
      let down = null, travel = 0;
      const big = window.matchMedia('(min-width: 80rem) and (hover: hover) and (pointer: fine)');   // large screens with a mouse: a click on the strip also pauses / plays
      view.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') travel = 0; });
      view.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && e.buttons) travel += Math.abs(e.movementX) + Math.abs(e.movementY); });
      view.addEventListener('click', () => { if (big.matches && !still.matches && travel < 6) setManual(!sec.classList.contains('fx-manual')); travel = 0; });   // a drag is not a click
      view.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0 || !sec.classList.contains('fx-manual')) return; down = { x: e.clientX, s: view.scrollLeft }; view.classList.add('fx-drag'); view.setPointerCapture(e.pointerId); });
      view.addEventListener('pointermove', (e) => { if (down) view.scrollLeft = down.s - (e.clientX - down.x); });
      const end = () => { down = null; view.classList.remove('fx-drag'); };
      view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
      sec.classList.add('fx-ready');
      X.whenVisible(sec, (v) => sec.classList.toggle('fx-paused', !v));
    }
  }
} catch (error) { console.error('[portfolio fx: scroll] switched off:', error.message); } })();
