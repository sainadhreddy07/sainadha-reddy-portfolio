/* ==========================================================================
   SAINADHA PORTFOLIO — main.js (v8)
   Plain JavaScript, no dependencies. Content lives in content.js.
   Modules (in run order):
     1  helpers            tiny DOM builder, safe-value checks
     2  theme              light / dark toggle (saved in localStorage)
     3  renderers          content.js  →  DOM  (capabilities, journey, skills,
                           certifications, projects, side hustles, contact)
     4  navigation         mobile menu + active-section highlight
     5  accordions         one delegated click handler
     6  motion             scroll reveal, progress bar, back-to-top, card glow
   Every text value is inserted with textContent, never innerHTML.
   ========================================================================== */
(() => {
  'use strict';

  const content = window.PORTFOLIO_CONTENT || {};
  const site = content.site || {};
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* 1 ── HELPERS ───────────────────────────────────────────────────────── */

  /** el('div', 'class-a class-b', 'text', { attr: 'value' }) → HTMLElement */
  const el = (tag, className, text, attrs) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    if (attrs) Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  };

  /** Dummy values (REPLACE_…, your.mail.id, 9999999999) still render, but the browser console
      warns about each one, so you can see what is left to replace before publishing. */
  const isPlaceholder = (value) => /REPLACE|example\.com|your\.mail\.id|(\d)\1{7,}/i.test(value.replace(/\s/g, ''));
  const clean = (value) => {
    const text = (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '';
    if (text && isPlaceholder(text)) console.warn('[portfolio] Placeholder still in content.js — replace before publishing:', text);
    return text;
  };
  const isHttps = (value) => /^https:\/\//i.test(value);

  /** An external link that announces "opens in a new tab" to screen readers. */
  const externalLink = (className, label, href) => {
    const link = el('a', className, label, { href, target: '_blank', rel: 'noopener noreferrer' });
    link.append(el('span', '', ' ↗', { 'aria-hidden': 'true' }), el('span', 'visually-hidden', ' (opens in a new tab)'));
    return link;
  };

  let uid = 0;
  const nextId = (prefix) => `${prefix}-${++uid}`;

  /* 2 ── THEME ─────────────────────────────────────────────────────────── */
  const THEME_KEY = 'sainadha-portfolio-theme';
  const root = document.documentElement;
  const themeButton = $('#theme-toggle');

  const applyTheme = (theme, persist) => {
    root.setAttribute('data-theme', theme);
    if (themeButton) themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    if (persist) { try { localStorage.setItem(THEME_KEY, theme); } catch (_) { /* storage blocked: ignore */ } }
  };
  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);
  if (themeButton) {
    themeButton.addEventListener('click', () => applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true));
  }

  /* 3 ── RENDERERS ─────────────────────────────────────────────────────── */

  const renderCapabilities = () => {
    const host = $('#capabilities');
    const data = content.capabilities;
    if (!host || !data) return;
    host.append(el('h3', '', data.title), el('p', '', data.intro));
    const list = el('ul', 'cap-list');
    (data.items || []).forEach((item) => list.append(el('li', '', item)));
    host.append(list);
    if (data.note) host.append(el('p', 'note', data.note));
  };

  const renderJourney = () => {
    const host = $('#journey-list');
    const items = content.journey || [];
    if (!host) return;
    items.forEach((item, index) => {
      const entry = el('li', 'timeline-item');
      entry.setAttribute('data-reveal', '');
      if (index === items.length - 1) { entry.classList.add('is-current'); entry.setAttribute('aria-current', 'step'); }
      entry.append(
        el('p', 'timeline-period', item.period || 'Milestone'),
        el('h3', '', item.title || 'Milestone'),
        el('p', '', item.description || '')
      );
      host.append(entry);
    });
  };

  /** Dropdown rows. Every row starts collapsed. An item can be { name, text } or the string "Name — text". */
  const toItem = (item) => {
    if (typeof item !== 'string') return item;
    const [name, ...rest] = item.split(' — ');
    return { name, text: rest.join(' — ') || name };
  };
  const buildAccordion = (items, extraClass) => {
    const accordion = el('div', extraClass ? `accordion ${extraClass}` : 'accordion');
    items.map(toItem).forEach((item) => {
      const triggerId = nextId('acc-trigger');
      const panelId = nextId('acc-panel');
      const row = el('div', 'accordion-item');
      const trigger = el('button', 'accordion-trigger', undefined, {
        type: 'button', id: triggerId, 'aria-expanded': 'false', 'aria-controls': panelId
      });
      trigger.append(el('span', '', item.name), el('span', 'accordion-symbol', undefined, { 'aria-hidden': 'true' }));
      const panel = el('div', 'accordion-panel', undefined, { id: panelId, role: 'region', 'aria-labelledby': triggerId });
      const inner = el('div');
      inner.append(el('p', '', item.text));
      panel.append(inner);
      row.append(trigger, panel);
      accordion.append(row);
    });
    return accordion;
  };

  const renderSkills = () => {
    const host = $('#skills-grid');
    if (!host) return;

    (content.skills || []).forEach((group) => {
      const card = el('article', 'card skill-card');
      card.setAttribute('data-reveal', '');
      card.append(el('h3', '', group.title), el('p', 'blurb', group.blurb), buildAccordion(group.items || []));
      host.append(card);
    });

    // "Currently developing": same dropdowns, full-width card, items in two columns
    const dev = content.developing;
    if (dev) {
      const card = el('article', 'card skill-card skill-card-developing');
      card.setAttribute('data-reveal', '');
      card.append(el('span', 'pill pill-accent', dev.badge), ...(dev.title ? [el('h3', '', dev.title)] : []), el('p', 'blurb', dev.blurb), buildAccordion(dev.items || [], 'accordion-cols'));
      host.append(card);
    }
  };

  const renderCertifications = () => {
    const host = $('#cert-grid');
    if (!host) return;
    (content.certifications || []).forEach((column) => {
      if (!column.items || !column.items.length) return;   // an emptied column is not drawn; the others re-flow
      const card = el('article', 'card cert-card');
      card.setAttribute('data-reveal', '');
      card.append(el('span', 'pill pill-accent', column.state));
      (column.items || []).forEach((item) => {
        const entry = el('div', 'cert-entry');
        entry.append(el('strong', '', item.name), el('span', '', item.meta));
        card.append(entry);
      });
      host.append(card);
    });
  };

  /* Project visuals: one small builder per `visual` key. Add a new key here
     (and in content.js) to create a new diagram. Unknown keys render no diagram. */
  const VISUALS = {
    'multi-cloud': () => {
      const diagram = el('div', 'diagram');
      const row = el('div', 'cloud-row');
      ['Azure', 'AWS', 'GCP'].forEach((name) => row.append(el('span', 'box', name)));
      diagram.append(row, el('div', 'diagram-line'), el('div', 'box box-accent diagram-core', 'Independent cloud stacks'), el('p', 'diagram-foot', 'Provider-specific state and identity'));
      return diagram;
    },
    modules: () => {
      const diagram = el('div', 'diagram');
      const branches = el('div', 'module-branches');
      ['Network', 'Security', 'Compute', 'Load balancer'].forEach((name) => branches.append(el('span', 'box', name)));
      diagram.append(el('div', 'box box-accent', 'Terraform root'), el('div', 'diagram-line'), branches, el('p', 'diagram-foot', 'Reusable components · Azure / AWS / GCP'));
      return diagram;
    },
    runner: () => {
      const diagram = el('div', 'diagram');
      const terminal = el('div', 'terminal');
      terminal.append(el('div', 'terminal-top', 'sainadha@rhel10: ~/actions-runner'));
      [['✓', 'runner.service', 'active'], ['✓', 'terraform', 'installed'], ['✓', 'az · aws · gcloud', 'available'], ['›', 'workflow execution', 'self-hosted']].forEach(([mark, label, value]) => {
        const line = el('div', 'terminal-line');
        line.append(el('span', 'terminal-mark', mark), el('span', 'terminal-label', label), el('span', 'terminal-value', value));
        terminal.append(line);
      });
      diagram.append(terminal);
      return diagram;
    },
    'multi-region': () => {
      const diagram = el('div', 'diagram');
      const pair = el('div', 'region-pair');
      const node = (name, code) => { const box = el('div', 'box region-node'); box.append(el('strong', '', name), el('small', '', code)); return box; };
      pair.append(node('Mumbai', 'ap-south-1'), el('span', 'region-link', 'VPC peering'), node('Singapore', 'ap-southeast-1'));
      diagram.append(pair, el('div', 'box box-accent', 'instance_count_per_region = var.instance_count_per_region'));
      return diagram;
    },
    'gcp-regions': () => {
      const diagram = el('div', 'diagram');
      const pair = el('div', 'region-pair');
      const node = (name, code) => { const box = el('div', 'box region-node'); box.append(el('strong', '', name), el('small', '', code)); return box; };
      pair.append(node('Mumbai', 'asia-south1'), el('span', 'region-link', 'VPC peering'), node('Singapore', 'asia-southeast1'));
      diagram.append(pair, el('div', 'box box-accent', 'GitHub OIDC → Workload Identity Federation'));
      return diagram;
    }
  };

  /* Labs. Every lab is a slide-sized card: diagram on the left; category, title, one short blurb, a few tags and the
     View details button on the right. That button is the only way in to the pop-up (extras/labs.js), which holds the links and Share. The pop-up reuses the same
     helpers through window.PortfolioLabs, so the card and the pop-up can never drift apart. */
  const labSlug = (project, i) => (typeof project.slug === 'string' && /^[a-z0-9-]{1,40}$/.test(project.slug) ? project.slug : String(i + 1));
  const labBlurb = (project) => {                       // short line for the card: blurb from content.js, else the first sentence of the summary
    if (typeof project.blurb === 'string' && project.blurb.trim()) return project.blurb.trim();
    const text = String(project.summary || '').trim();
    const first = (/^.+?[.!?](\s|$)/.exec(text) || [text])[0].trim();
    return first.length > 150 ? first.slice(0, 147).replace(/\s+\S*$/, '') + '…' : first;
  };
  const SHARE_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
  const shareButton = () => {
    const button = el('button', 'project-link is-secondary copy-link share-lab', undefined, { type: 'button', 'aria-label': 'Share this lab', title: 'Share this lab' });
    button.innerHTML = SHARE_ICON;                      // fixed string, no content.js text involved
    return button;
  };
  window.PortfolioLabs = { visual: (key) => (VISUALS[key] ? VISUALS[key]() : null), link: externalLink, slug: labSlug, shareButton };

  const renderProjects = () => {
    const host = $('#project-list');
    if (!host) return;

    (content.projects || []).forEach((project, index) => {
      const slug = labSlug(project, index);
      const card = el('article', 'card project', undefined, { id: `lab-${slug}`, 'data-slug': slug });
      card.dataset.search = [project.category, project.title, project.summary, (project.points || []).join(' '), (project.tags || []).join(' ')].join(' ');   // search (Spotlight) reads this, since the card itself only shows the short blurb

      const build = VISUALS[project.visual];
      let visual = null;                                  // no diagram -> no empty left pane; the text uses the full width
      if (build) {
        visual = el('div', 'project-visual', undefined, { 'aria-hidden': 'true' });
        visual.append(el('p', 'project-visual-label', project.visualLabel || project.category || 'PROJECT'), build());
      } else {
        card.classList.add('no-visual');
      }

      const body = el('div', 'project-body');
      body.append(el('p', 'project-category', project.category || 'SELECTED WORK'), el('h3', '', project.title || 'Project'), el('p', 'project-blurb', labBlurb(project)));

      if (Array.isArray(project.tags) && project.tags.length) {
        const MAX = 4;                                       // first 4 tags show; "+N" expands the rest in place (and "Less" folds them back)
        const extra = project.tags.length - MAX;
        const tags = el('ul', 'project-tags', undefined, { 'aria-label': 'Main technologies' });
        const hiddenTags = [];
        project.tags.forEach((tag, ti) => {
          const li = el('li', 'tag', tag);
          if (ti >= MAX) { li.hidden = true; hiddenTags.push(li); }
          tags.append(li);
        });
        if (extra > 0) {
          const more = el('li', 'tag-toggle-item');
          const toggle = el('button', 'tag tag-more', `+${extra}`, { type: 'button', 'aria-expanded': 'false', 'aria-label': `Show ${extra} more technologies` });
          toggle.addEventListener('click', () => {
            const open = toggle.getAttribute('aria-expanded') !== 'true';
            hiddenTags.forEach((li) => { li.hidden = !open; });
            toggle.setAttribute('aria-expanded', String(open));
            toggle.textContent = open ? 'Less' : `+${extra}`;
            toggle.setAttribute('aria-label', open ? 'Show fewer technologies' : `Show ${extra} more technologies`);
          });
          more.append(toggle);
          tags.append(more);
        }
        body.append(tags);
      }

      const actions = el('div', 'project-actions');
      const open = el('button', 'btn btn-primary lab-open', undefined, { type: 'button', 'aria-haspopup': 'dialog', 'aria-label': `View details: ${project.title || 'this lab'}` });
      open.append('View details ', el('span', '', '→', { 'aria-hidden': 'true' }));
      actions.append(open);
      body.append(actions);

      if (visual) card.append(visual);
      card.append(body);
      host.append(card);
    });

    const note = $('#labs-note');
    if (note) { note.textContent = content.labsNote || ''; note.hidden = !content.labsNote; }
  };

  const renderSideHustles = () => {
    const host = $('#side-grid');
    if (!host) return;
    (content.sideHustles || []).forEach((item) => {
      const card = el('article', 'card side-card');
      card.setAttribute('data-reveal', '');
      const top = el('div', 'side-top');
      top.append(el('h3', '', item.title), el('span', `pill${item.live ? ' is-live' : ''}`, item.status));
      card.append(top, el('p', '', item.description));
      if (isHttps(item.link || '')) card.append(externalLink('project-link', item.linkLabel || 'Visit', item.link));
      host.append(card);
    });
  };

  /* Contact cards. Order: Gmail, Mobile, LinkedIn, GitHub, Location. A card is only built for a
     valid value. The résumé link is NOT a card; it only powers the "View résumé" button in the hero. */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ICONS = {
    mail: ['M4 6h16v12H4z', 'M4 7l8 6 8-6'],
    file: ['M6 3h8l4 4v14H6z', 'M14 3v5h5', 'M9 13h6M9 17h6'],
    phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z'],
    user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 20c0-4 4-6 8-6s8 2 8 6'],
    code: ['M16 18l6-6-6-6', 'M8 6l-6 6 6 6'],
    pin: ['M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z', 'M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z']
  };
  const iconSvg = (name) => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    (ICONS[name] || []).forEach((d) => { const path = document.createElementNS(SVG_NS, 'path'); path.setAttribute('d', d); svg.append(path); });
    return svg;
  };
  const shortUrl = (url) => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

  /* One equal-size cell per channel. */
  const channel = ({ icon, label, value, hint, href, external, action }, row) => {
    const node = el(action ? 'button' : href ? 'a' : 'div', `${row ? 'contact-row' : 'card'} contact-cell${href || action ? '' : ' is-static'}${action ? ' contact-btn' : ''}`);
    if (action) { node.setAttribute('type', 'button'); node.setAttribute('data-action', action); node.setAttribute('aria-haspopup', 'dialog'); }
    if (href) {
      node.setAttribute('href', href);
      if (external) { node.setAttribute('target', '_blank'); node.setAttribute('rel', 'noopener noreferrer'); }
    }
    const iconBox = el('span', 'contact-icon');
    iconBox.append(iconSvg(icon));
    const text = el('span', 'contact-text');
    text.append(el('span', 'contact-label', label), el('span', 'contact-value', value)); if (hint) text.append(el('span', 'contact-hint', hint));
    node.append(iconBox, text);
    if (href || action) node.append(el('span', 'contact-go', external ? '↗' : '→', { 'aria-hidden': 'true' }));
    if (external) node.append(el('span', 'visually-hidden', ' (opens in a new tab)'));
    return node;
  };

  const resumeCard = ({ icon, label }) => {
    const node = el('div', 'card contact-cell resume-card is-static'); node.setAttribute('data-action', 'resume');
    const iconBox = el('span', 'contact-icon'); iconBox.append(iconSvg(icon));
    const text = el('span', 'contact-text'); text.append(el('span', 'contact-label', label), el('div', 'res-actions', undefined, { id: 'resume-actions', role: 'group', 'aria-label': 'Résumé actions' }), el('p', 'res-note', '', { role: 'status', 'aria-live': 'polite' }));
    node.append(iconBox, text); return node;
  };
  const renderContact = () => {
    const layout = $('#contact-layout');
    const resume = clean(site.resumeUrl);
    const phone = clean(site.phone);
    const email = clean(site.email);
    const github = clean(site.githubUrl);
    const linkedin = clean(site.linkedinUrl);
    const location = clean(site.location);

    // Layout: one card with Gmail / Mobile / Location rows, Résumé card beside it. LinkedIn and GitHub live in the footer (footer.js).
    const cards = [];
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) cards.push({ icon: 'mail', label: 'Gmail', value: email, href: `mailto:${email}` });
    if (phone.replace(/\D/g, '').length >= 8) cards.push({ icon: 'phone', label: 'Mobile', value: phone, href: `tel:+${phone.replace(/\D/g, '')}` });
    if (location) {
      const mapUrl = clean(site.locationUrl), mapEmbed = clean(site.locationEmbedUrl);
      const okEmbed = /^https:\/\/www\.google\.com\/maps\/embed\?/.test(mapEmbed);
      const okLink = /^https:\/\/(www\.google\.com\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)/.test(mapUrl);
      cards.push({ icon: 'pin', label: 'Location', value: location, ...(okEmbed ? { action: 'map' } : okLink ? { href: mapUrl, external: true } : {}) });
    }
    if (isHttps(resume) || clean(site.resumeFile)) cards.push({ icon: 'file', label: 'Résumé', resume: true });

    if (layout && cards.length) {   // replaces the no-JS fallback. Left: ONE card holding the channel rows. Right: the Résumé card (equal height, see extras.css).
      const rows = cards.filter((c) => !c.resume).map((c) => channel(c, true));
      const out = [];
      if (rows.length) { const info = el('div', 'card contact-info'); info.append(...rows); out.push(info); }
      cards.filter((c) => c.resume).forEach((c) => out.push(resumeCard(c)));
      layout.replaceChildren(...out);
    }

  };

  /* Labs slide deck. Everything is generated from content.js, so adding a lab there adds a slide,
     a dot and the "Lab X of Y" count automatically. Slides use native scroll-snap (swipe on touch,
     trackpad, buttons, dots, arrow keys). Vertical page scrolling is never intercepted.
     All slides share one height (the tallest), so the section never jumps while sliding. */
  const initLabDeck = () => {
    const deck = $('#lab-deck');
    const viewport = $('#deck-viewport');
    const track = $('#project-list');
    if (!deck || !viewport || !track) return;
    const slides = $$('.project', track);
    if (!slides.length) { deck.hidden = true; return; }

    const total = slides.length;
    const count = $('#labs-count');
    const prev = $('#deck-prev');
    const next = $('#deck-next');
    const dotHost = $('#deck-dots');
    let index = 0;
    let target = null;                      // slide we are animating towards (ignores in-between scroll events)
    let targetTimer = 0;

    slides.forEach((slide, i) => {
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `Lab ${i + 1} of ${total}`);
    });
    const dots = slides.map((_, i) => {
      const dot = el('button', 'deck-dot', undefined, { type: 'button', 'aria-label': `Go to lab ${i + 1}` });
      dot.addEventListener('click', () => goTo(i));
      dotHost.append(dot);
      return dot;
    });
    if (total === 1) { $('.deck-nav', deck).hidden = true; dotHost.hidden = true; }

    const offsetOf = (i) => slides[i].offsetLeft - slides[0].offsetLeft;
    const render = () => {
      count.textContent = total > 1 ? `Lab ${index + 1} of ${total}` : '1 lab';
      prev.setAttribute('aria-disabled', String(index === 0));
      next.setAttribute('aria-disabled', String(index === total - 1));
      dots.forEach((dot, i) => (i === index ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
    };
    const goTo = (i) => {
      index = Math.max(0, Math.min(total - 1, i));
      target = index;
      clearTimeout(targetTimer);
      targetTimer = setTimeout(() => { target = null; }, 900);        // safety: never stay "locked"
      viewport.scrollTo({ left: offsetOf(index), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      render();
    };

    let ticking = false;
    viewport.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        if (viewport.scrollTop) viewport.scrollTop = 0;     // only when needed: writing scrollTop even as 0 cancels a running smooth scroll
        if (target !== null) { if (Math.abs(viewport.scrollLeft - offsetOf(target)) < 2) target = null; return; }
        const step = total > 1 ? offsetOf(1) : viewport.clientWidth;
        const i = Math.max(0, Math.min(total - 1, Math.round(viewport.scrollLeft / step)));
        if (i !== index) { index = i; render(); }
      });
    }, { passive: true });

    prev.addEventListener('click', () => { if (prev.getAttribute('aria-disabled') !== 'true') goTo(index - 1); });
    next.addEventListener('click', () => { if (next.getAttribute('aria-disabled') !== 'true') goTo(index + 1); });
    viewport.addEventListener('keydown', (event) => {
      const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: total - 1 };
      if (!(event.key in keys) || event.target.closest('a, button')) return;
      event.preventDefault();
      goTo(keys[event.key]);
    });
    // Tabbing to a link on another slide brings that slide into view
    viewport.addEventListener('focusin', (event) => {
      const i = slides.indexOf(event.target.closest('.project'));
      if (i > -1 && i !== index) { index = i; render(); if (viewport.scrollTop) viewport.scrollTop = 0; }
    });

    // Keep the height (and position) right when text re-wraps, fonts load or the window is resized
    if ('ResizeObserver' in window) { const observer = new ResizeObserver(() => render()); slides.forEach((slide) => observer.observe(slide)); }
    window.addEventListener('resize', () => { viewport.scrollTo({ left: offsetOf(index), behavior: 'auto' }); render(); });
    render();
  };

  // One broken section must not take the others down: each renderer runs on its own.
  [renderCapabilities, renderJourney, renderSkills, renderCertifications, renderProjects, renderSideHustles, renderContact, initLabDeck].forEach((step) => {
    try { step(); } catch (error) { console.error(`[portfolio] "${step.name}" failed — check that part of content.js:`, error.message); }
  });

  const year = $('#current-year');
  if (year) year.textContent = new Date().getFullYear();

  /* 4 ── NAVIGATION ────────────────────────────────────────────────────── */
  const navToggle = $('#nav-toggle');
  const nav = $('#primary-nav');
  const desktop = window.matchMedia('(min-width: 72rem)');

  const setMenu = (open, returnFocus) => {
    if (!navToggle || !nav) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('is-open', open);
    if (!open && returnFocus) navToggle.focus();
  };

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => setMenu(navToggle.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true); });
    document.addEventListener('click', (event) => {
      if (nav.classList.contains('is-open') && !event.target.closest('.site-header')) setMenu(false);
    });
    desktop.addEventListener('change', () => setMenu(false));

    // On mobile the closed menu is visibility:hidden (removed from tab order). On desktop it is always visible.
  }

  // Highlight the link of the section currently in view.
  if ('IntersectionObserver' in window) {
    const links = new Map($$('.primary-nav a[href^="#"]').map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a, id) => { if (id === entry.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((_, id) => { const section = document.getElementById(id); if (section) spy.observe(section); });
  }

  /* 5 ── ACCORDIONS (event delegation: works for items rendered above) ─── */
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('.accordion-trigger');
    if (!trigger) return;
    const open = trigger.getAttribute('aria-expanded') === 'true';
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    trigger.setAttribute('aria-expanded', String(!open));
    if (panel) panel.classList.toggle('is-open', !open);
  });

  /* 6 ── MOTION ────────────────────────────────────────────────────────── */

  // Scroll reveal. Elements fade/slide in once; JS then removes the data-reveal
  // hook so normal hover transitions are not slowed down by the reveal delay.
  const revealTargets = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const groupIndex = new WeakMap();
    revealTargets.forEach((node) => {
      const parent = node.parentElement;
      const index = groupIndex.get(parent) || 0;
      node.style.setProperty('--d', `${Math.min(index, 5) * 70}ms`);   // gentle stagger within a group
      groupIndex.set(parent, index + 1);
    });
    const reveal = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const node = entry.target;
        node.classList.add('is-visible');
        observer.unobserve(node);
        setTimeout(() => { node.removeAttribute('data-reveal'); node.classList.remove('is-visible'); node.style.removeProperty('--d'); }, 1200);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    revealTargets.forEach((node) => reveal.observe(node));
  } else {
    revealTargets.forEach((node) => node.removeAttribute('data-reveal'));   // show everything immediately
  }

  // Scroll progress bar + back-to-top (one rAF-throttled scroll listener).
  const progress = $('#scroll-progress');
  const backToTop = $('#back-to-top');
  let ticking = false;
  let launching = false;      // true while the rocket is lifting off
  const onScroll = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
    if (progress) progress.style.transform = `scaleX(${ratio})`;
    if (backToTop && !launching) backToTop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  // Launch: the rocket shakes, ignites, lifts off the screen while the page scrolls to the top.
  const land = () => {
    launching = false;
    if (backToTop) {
      backToTop.style.transition = 'none';                       // snap back unseen (it is hidden at the top)
      backToTop.classList.remove('is-launching', 'is-lifting', 'is-visible');
      void backToTop.offsetWidth;
      backToTop.style.transition = '';
    }
    onScroll();
  };
  if (backToTop) backToTop.addEventListener('click', () => {
    if (launching) return;
    if (reduceMotion.matches) { window.scrollTo({ top: 0, behavior: 'auto' }); return; }
    launching = true;
    backToTop.classList.add('is-launching');                                      // shake + flame
    setTimeout(() => {
      backToTop.classList.add('is-lifting');                                      // fly up and out
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 420);
    const waitForTop = () => { if (window.scrollY <= 2) setTimeout(land, 150); else requestAnimationFrame(waitForTop); };
    setTimeout(waitForTop, 900);
    setTimeout(() => { if (launching) land(); }, 4000);                           // safety net
  });

  // Pointer-follow glow on cards: mouse only, skipped for reduced motion.
  if (window.matchMedia('(hover: hover)').matches && !reduceMotion.matches) {
    document.addEventListener('pointermove', (event) => {
      const card = event.target.closest && event.target.closest('.card');
      if (!card) return;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--px', `${event.clientX - bounds.left}px`);
      card.style.setProperty('--py', `${event.clientY - bounds.top}px`);
    }, { passive: true });
  }
})();
