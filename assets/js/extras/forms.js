/* Contact / visitors form. Data: site.contactFormUrl (+ optional site.feedbackFormUrl). Hidden when missing/invalid.
   Native mode (own fields, posts to your Google Form): OFF unless site.contactFormNative === true; needs a long https://docs.google.com/forms/d/e/<ID>/viewform link AND site.contactFormFields = { name, email, org, reason, message } holding the 'entry.NNN' ids.
   Without those it falls back to the embedded Google Form in the pop-up. */
(() => { try {
  'use strict';
  const site = (window.PORTFOLIO_CONTENT || {}).site || {};
  const okForm = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && ((x.hostname === 'docs.google.com' && x.pathname.startsWith('/forms/')) || x.hostname === 'forms.gle'); } catch (_) { return false; } };
  { const m = /[?&]popup=(lift|invert|off)\b/.exec(location.search); if (m) document.documentElement.setAttribute('data-popup', m[1]); }   // preview switch for the pop-up look (see R36 in extras.css)
  const layout = document.getElementById('contact-layout'); if (!layout) return;
  const el = (t, c, x, a) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; if (a) for (const q in a) n.setAttribute(q, a[q]); return n; };
  const svg = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '22'); s.setAttribute('height', '22'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); return s; };
  const ICON = 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12zM9 11h6M9 14h3';   // chat bubble
  const embed = (u) => { const x = new URL(u); if (x.hostname === 'docs.google.com') x.searchParams.set('embedded', 'true'); return x.href; };
  const clean = (v) => (typeof v === 'string' ? v.trim() : '');

  const defs = [['contact', 'Send a message', 'Visitors form', 'Opens a short form · Fill it · I read every one'], ['feedback', 'Give feedback', 'Site feedback', 'Tell me what to improve']]
    .map(([k, label, value, hint]) => ({ k, label, value, hint, url: clean(site[k + 'FormUrl']) })).filter((d) => okForm(d.url));
  if (!defs.length) return;

  /* native mode config (contact only) */
  const F = site.contactFormFields && typeof site.contactFormFields === 'object' ? site.contactFormFields : {};
  const longUrl = defs.find((d) => d.k === 'contact') && /^https:\/\/docs\.google\.com\/forms\/d\/e\/[^/]+\/viewform/.test(defs.find((d) => d.k === 'contact').url);
  const native = !!(site.contactFormNative === true && longUrl && ['name', 'email', 'reason', 'message'].every((k) => /^entry\.\d+$/.test(clean(F[k]))) && (!F.org || /^entry\.\d+$/.test(clean(F.org))));
  const REASONS = Array.isArray(site.contactFormReasons) && site.contactFormReasons.length ? site.contactFormReasons.map(clean).filter(Boolean) : ['Job Opportunity', 'For Freelance Service', 'Collaboration', 'Questions', 'Something else'];

  const dlg = el('dialog', 'frm', undefined, { 'aria-labelledby': 'frm-title' });
  const head = el('div', 'res-head'), h3 = el('h3', 'res-title', '', { id: 'frm-title' }), x = el('button', 'res-x', '×', { type: 'button', 'aria-label': 'Close form' });
  head.append(h3, x); const body = el('div', 'frm-body'), hint = el('p', 'res-note', '', { role: 'status', 'aria-live': 'polite' });
  const out = el('a', 'btn btn-quiet frm-out', 'Open in a new tab ↗', { href: defs[0].url, target: '_blank', rel: 'noopener noreferrer' });
  dlg.append(head, body, hint, out); document.body.append(dlg);
  let timer = 0, opener = null;
  const close = () => dlg.close(); x.addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('close', () => { clearTimeout(timer); body.replaceChildren(); hint.textContent = ''; dlg.classList.remove('is-native'); document.documentElement.classList.remove('res-open'); if (opener) opener.focus(); });

  function nativeForm(d) {
    const f = el('form', 'cf', undefined, { novalidate: '', autocomplete: 'on' });
    const row = (id, label, ctl, opt) => { const w = el('div', 'cf-row'); const l = el('label', 'cf-label', label + (opt ? ' (optional)' : ''), { for: id }); ctl.id = id; w.append(l, ctl); const err = el('p', 'cf-err', '', { id: id + '-err', role: 'alert' }); ctl.setAttribute('aria-describedby', id + '-err'); w.append(err); return w; };
    const name = el('input', 'cf-in', undefined, { type: 'text', name: 'name', autocomplete: 'name', maxlength: '120', required: '' });
    const email = el('input', 'cf-in', undefined, { type: 'email', name: 'email', autocomplete: 'email', maxlength: '160', required: '' });
    const org = el('input', 'cf-in', undefined, { type: 'text', name: 'org', autocomplete: 'organization', maxlength: '160' });
    const reason = el('select', 'cf-in', undefined, { name: 'reason', required: '' }); reason.append(el('option', '', 'Choose one…', { value: '' })); REASONS.forEach((r) => reason.append(el('option', '', r, { value: r })));
    const msg = el('textarea', 'cf-in cf-ta', undefined, { name: 'message', rows: '5', maxlength: '2000', required: '' });
    const trap = el('div', 'cf-trap', undefined, { 'aria-hidden': 'true' }); const tin = el('input', '', undefined, { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' }); trap.append(tin);
    const go = el('button', 'btn btn-primary cf-go', 'Send message', { type: 'submit' });
    const priv = el('p', 'cf-priv', 'Your details are used only to reply to you.');
    f.append(row('cf-name', 'Your name', name), row('cf-email', 'Your email', email), row('cf-org', 'Organisation', org, true), row('cf-reason', 'Reason for reaching out', reason), row('cf-msg', 'Your message', msg), trap, go, priv);
    const setErr = (c, m) => { const e = document.getElementById(c.id + '-err'); if (e) e.textContent = m || ''; c.setAttribute('aria-invalid', m ? 'true' : 'false'); return !m; };
    const validate = () => {
      let first = null; const chk = (c, m) => { if (!setErr(c, m) && !first) first = c; };
      chk(name, name.value.trim() ? '' : 'Please enter your name.');
      chk(email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()) ? '' : 'Please enter a valid email address.');
      chk(reason, reason.value ? '' : 'Please choose a reason.');
      chk(msg, msg.value.trim().length >= 10 ? '' : 'Please write a short message (at least 10 characters).');
      setErr(org, ''); if (first) first.focus(); return !first;
    };
    const post = () => {
      const u = d.url.replace(/\/viewform.*$/, '/formResponse'), p = new URLSearchParams();
      p.set(clean(F.name), name.value.trim()); p.set(clean(F.email), email.value.trim()); if (F.org && org.value.trim()) p.set(clean(F.org), org.value.trim());
      p.set(clean(F.reason), reason.value); p.set(clean(F.message), msg.value.trim());
      return fetch(u, { method: 'POST', mode: 'no-cors', body: p, referrerPolicy: 'no-referrer' });
    };
    [name, email, org, reason, msg].forEach((c) => c.addEventListener('input', () => { if (c.getAttribute('aria-invalid') === 'true') setErr(c, ''); }));
    f.addEventListener('submit', (e) => {
      e.preventDefault(); hint.textContent = '';
      if (!validate()) return;
      if (tin.value) { done(); return; }   // spam trap filled: pretend success
      let last = 0; try { last = +sessionStorage.getItem('cf-last') || 0; } catch (_) {}
      if (Date.now() - last < 30000) { hint.textContent = 'You just sent a message. Please wait a moment before sending another.'; return; }
      go.disabled = true; go.textContent = 'Sending…';
      post().then(() => { try { sessionStorage.setItem('cf-last', String(Date.now())); } catch (_) {} done(); })
        .catch(() => { go.disabled = false; go.textContent = 'Send message'; hint.textContent = 'Could not send. Check your connection, or use “Open in a new tab” below.'; });
    });
    function done() {
      const ok = el('div', 'cf-ok'); ok.append(el('h4', '', 'Thanks, your message is in.'), el('p', '', 'I usually reply within 2 working days.'));
      const again = el('button', 'btn btn-quiet', 'Close', { type: 'button' }); again.addEventListener('click', close); ok.append(again);
      body.replaceChildren(ok); hint.textContent = ''; again.focus();
    }
    return f;
  }

  const openFor = (d, opener0) => {
    opener = opener0; h3.textContent = d.value; out.href = d.url; hint.textContent = '';
    if (d.k === 'contact' && native) { dlg.classList.add('is-native'); body.replaceChildren(nativeForm(d)); }
    else {
      hint.textContent = 'Loading the form…';
      const fr = el('iframe', 'frm-frame', '', { title: d.value, src: embed(d.url), loading: 'lazy', referrerpolicy: 'no-referrer', sandbox: 'allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox' });
      fr.addEventListener('load', () => { clearTimeout(timer); hint.textContent = ''; });
      timer = setTimeout(() => { hint.textContent = 'Taking long? Use “Open in a new tab” below.'; }, 8000);
      body.replaceChildren(fr);
    }
    dlg.showModal(); document.documentElement.classList.add('res-open'); const first = body.querySelector('input,select,textarea,iframe'); (first || x).focus();
  };
  defs.forEach((d) => {
    if (d.k === 'contact') {
      /* "Write to me" block: its own sub-section under the contact cards */
      const blk = el('div', 'cf-block'), hd = el('h3', 'cf-h', 'Write to me', { id: 'cf-h' }), card = el('div', 'card cf-card');
      const btn = el('button', 'btn btn-primary cf-open', 'Visitors Form ↗', { type: 'button', 'aria-haspopup': 'dialog' });
      card.append(el('p', 'cf-d', 'Send a message, share feedback, or reach out about work.'), btn, el('p', 'cf-s', 'Just 2 minutes · Write in · I read every one'));
      blk.setAttribute('role', 'group'); blk.setAttribute('aria-labelledby', 'cf-h'); blk.append(hd, card); layout.after(blk);
      btn.addEventListener('click', () => openFor(d, btn));
      return;
    }
    const b = el('button', 'card contact-cell contact-btn', undefined, { type: 'button', 'aria-haspopup': 'dialog' });
    const ic = el('span', 'contact-icon'); ic.append(svg(ICON)); ic.setAttribute('aria-hidden', 'true');
    const tx = el('span', 'contact-text'); tx.append(el('span', 'contact-label', d.label), el('span', 'contact-value', d.value), el('span', 'contact-hint', d.hint));
    b.append(ic, tx, el('span', 'contact-go', '→', { 'aria-hidden': 'true' }));
    b.addEventListener('click', () => openFor(d, b));
    layout.append(b);
  });
} catch (error) { console.error('[portfolio extra: forms] switched off:', error.message); } })();
