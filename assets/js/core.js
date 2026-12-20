/* Shared helpers for every script in this site (loaded first, classic script, no build step).
   window.PF = { $, $$, el, wireDialog }
   - el('div', 'a b', 'text', { attr: 'v' })   build an element (textContent only, never innerHTML)
   - wireDialog(dialog, opts)                   the three things every pop-up needs: × button, backdrop click, focus back to the opener.
   Feature scripts under assets/js/extras/ stay optional: delete a <script> tag and only that feature disappears.
   This file is the one hard dependency: if it is missing, main.js and the extras do not run. */
(function () {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /** el('div', 'class-a class-b', 'text', { attr: 'value' }) -> HTMLElement */
  const el = (tag, className, text, attrs) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    if (attrs) Object.keys(attrs).forEach((key) => node.setAttribute(key, attrs[key]));
    return node;
  };

  /** Shared pop-up behaviour. Returns close().
      opts.closeBtn     the × button
      opts.getOpener    () => element that opened the pop-up (focus returns to it when it closes)
      opts.onClose      runs first when the dialog closes (clear timers, reset content ...)
      opts.lockClass    class added to <html> by the caller while open; removed here on close
      opts.preventScroll  true = restore focus without scrolling the page */
  const wireDialog = (dlg, opts) => {
    const o = opts || {};
    const close = () => { if (dlg.open) dlg.close(); };
    if (o.closeBtn) o.closeBtn.addEventListener('click', close);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });          // click on the backdrop
    dlg.addEventListener('close', () => {
      if (o.onClose) o.onClose();
      if (o.lockClass) document.documentElement.classList.remove(o.lockClass);
      const opener = o.getOpener && o.getOpener();
      if (opener && opener.isConnected !== false && opener.focus) opener.focus(o.preventScroll ? { preventScroll: true } : undefined);
    });
    return close;
  };

  window.PF = Object.freeze({ $, $$, el, wireDialog });
})();
