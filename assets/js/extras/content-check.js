(() => { try {
  if (!/(^|[?&])check(=|&|$)/.test(location.search)) return;           // visitors never run this
  const C = window.PORTFOLIO_CONTENT || {}, out = [], add = (lvl, path, msg) => out.push({ lvl, path, msg });
  const str = (v) => typeof v === 'string';
  const PH = /REPLACE|example\.com|your\.mail\.id|(\d)\1{7,}/i;
  const checkStr = (path, v, { max = 400, req = false, url = false } = {}) => {
    if (v == null || v === '') { if (req) add('err', path, 'missing'); return; }
    if (!str(v)) { add('err', path, `expected text, found ${Array.isArray(v) ? 'a list' : typeof v}`); return; }
    if (PH.test(v.replace(/\s/g, ''))) add('warn', path, 'placeholder still present: ' + v.slice(0, 50));
    if (v.length > max) add('warn', path, `${v.length} chars (suggested max ${max})`);
    if (/<[a-z!/][^>]*>/i.test(v)) add('warn', path, 'contains HTML tags; they will show as plain text');
    if (url && !/^https:\/\//i.test(v) && !/^(mailto|tel):/i.test(v)) add('err', path, 'link must start with https://');
    if (/\s{2,}|^\s|\s$/.test(v)) add('warn', path, 'extra spaces at start, end or middle');
  };
  const list = (path, v, req = true) => { if (v == null) { if (req) add('err', path, 'missing'); return []; } if (!Array.isArray(v)) { add('err', path, 'expected a list [ ... ]'); return []; } if (!v.length && req) add('warn', path, 'empty list; section will be hidden or blank'); return v; };
  const obj = (path, v) => { if (v === null || typeof v !== 'object' || Array.isArray(v)) { add('err', path, 'expected an item { ... }, found ' + (v === null ? 'null' : Array.isArray(v) ? 'a list' : typeof v)); return false; } return true; };
  const site = C.site || {}; ['resumeUrl', 'phone', 'email', 'githubUrl', 'linkedinUrl', 'location'].forEach(k => checkStr('site.' + k, site[k], { url: /Url$/.test(k), req: k !== 'resumeUrl' }));
  list('journey', C.journey).forEach((x, i) => { if (obj(`journey[${i}]`, x)) { checkStr(`journey[${i}].title`, x.title, { req: true, max: 80 }); checkStr(`journey[${i}].period`, x.period, { max: 40 }); checkStr(`journey[${i}].description`, x.description, { max: 500 }); } });
  list('skills', C.skills).forEach((g, i) => { if (!obj(`skills[${i}]`, g)) return; checkStr(`skills[${i}].title`, g.title, { req: true, max: 60 }); list(`skills[${i}].items`, g.items).forEach((it, j) => { if (obj(`skills[${i}].items[${j}]`, it)) { checkStr(`skills[${i}].items[${j}].name`, it.name, { req: true, max: 60 }); checkStr(`skills[${i}].items[${j}].text`, it.text, { max: 500 }); } }); });
  const slugs = new Map();
  list('projects', C.projects).forEach((p, i) => { if (!obj(`projects[${i}]`, p)) return; const P = `projects[${i}]`;
    checkStr(P + '.title', p.title, { req: true, max: 90 }); checkStr(P + '.summary', p.summary, { req: true, max: 600 }); checkStr(P + '.link', p.link, { url: true });
    if (p.link && !p.linkLabel) add('warn', P + '.linkLabel', 'link has no label');
    list(P + '.points', p.points, false).forEach((t, j) => checkStr(`${P}.points[${j}]`, t, { max: 260 }));
    const tags = list(P + '.tags', p.tags, false); if (tags.length > 10) add('warn', P + '.tags', tags.length + ' tags (suggested max 10)'); tags.forEach((t, j) => checkStr(`${P}.tags[${j}]`, t, { max: 30 }));
    if (p.slug) { if (slugs.has(p.slug)) add('err', P + '.slug', `duplicate of projects[${slugs.get(p.slug)}]`); slugs.set(p.slug, i); } });
  list('capabilities.items', (C.capabilities || {}).items, false).forEach((t, i) => checkStr(`capabilities.items[${i}]`, t, { max: 200 }));
  list('certifications', C.certifications, false).forEach((g, i) => { if (!obj(`certifications[${i}]`, g)) return; checkStr(`certifications[${i}].state`, g.state, { max: 40 }); list(`certifications[${i}].items`, g.items, false).forEach((it, j) => { if (obj(`certifications[${i}].items[${j}]`, it)) { checkStr(`certifications[${i}].items[${j}].name`, it.name, { req: true, max: 80 }); checkStr(`certifications[${i}].items[${j}].meta`, it.meta, { max: 120 }); } }); });
  if (C.developing) { checkStr('developing.badge', C.developing.badge, { max: 40 }); list('developing.items', C.developing.items, false).forEach((it, j) => { if (obj(`developing.items[${j}]`, it)) checkStr(`developing.items[${j}].name`, it.name, { req: true, max: 60 }); }); }
  list('sideHustles', C.sideHustles).forEach((s, i) => { if (obj(`sideHustles[${i}]`, s)) { checkStr(`sideHustles[${i}].title`, s.title, { req: true, max: 80 }); checkStr(`sideHustles[${i}].status`, s.status, { max: 40 }); checkStr(`sideHustles[${i}].description`, s.description, { req: true, max: 900 }); } });
  const nErr = out.filter(o => o.lvl === 'err').length, nWarn = out.filter(o => o.lvl === 'warn').length;
  const box = document.createElement('section'); box.className = 'lint'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Content check');
  const h2 = document.createElement('h2'), t = document.createElement('span'); t.textContent = `Content check: ${nErr} error${nErr === 1 ? '' : 's'}, ${nWarn} warning${nWarn === 1 ? '' : 's'}`;
  const x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Close content check'); x.addEventListener('click', () => box.remove()); h2.append(t, x);
  const ul = document.createElement('ul');
  if (!out.length) { const li = document.createElement('li'); li.className = 'ok'; li.textContent = 'No problems found by these checks.'; ul.append(li); }
  out.slice(0, 60).forEach(o => { const li = document.createElement('li'); li.className = o.lvl; const p = document.createElement('span'); p.className = 'path'; p.textContent = o.path + ': '; li.append(p, document.createTextNode(o.msg)); ul.append(li); });
  if (out.length > 60) { const li = document.createElement('li'); li.className = 'warn'; li.textContent = `…and ${out.length - 60} more`; ul.append(li); }
  box.append(h2, ul); document.body.append(box);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.isConnected) box.remove(); });
  console.info('[portfolio] content check', { errors: nErr, warnings: nWarn });
} catch (error) { console.error('[portfolio extra: content-check] switched off:', error.message); } })();;
