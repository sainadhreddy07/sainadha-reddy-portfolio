// Writes a plain-HTML copy of the JS-rendered content into index.html, inside <noscript> blocks.
//   node tools/prerender.mjs          update index.html
//   node tools/prerender.mjs --check  exit 1 if index.html is out of date (used by CI)
// Why: without JavaScript (some crawlers, link previews, reader tools) the sections are empty. Visitors WITH JavaScript never see
// these blocks (browsers ignore <noscript> then) and main.js is unchanged. Needs Node 16+; no packages. Run it after editing content.js.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const win = {};
vm.runInNewContext(readFileSync(new URL('assets/js/content.js', root), 'utf8'), { window: win });
const c = win.PORTFOLIO_CONTENT || {};

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const https = (u) => (/^https:\/\//i.test(u || '') ? esc(u) : null);
const li = (arr) => (arr || []).map((x) => `<li>${esc(x)}</li>`).join('');
const dl = (items) => `<ul>${(items || []).map((i) => `<li><strong>${esc(i.name)}</strong>: ${esc(i.text)}</li>`).join('')}</ul>`;

const blocks = {
  capabilities: () => c.capabilities && `<h3>${esc(c.capabilities.title)}</h3><p>${esc(c.capabilities.intro)}</p><ul>${li(c.capabilities.items)}</ul>${c.capabilities.note ? `<p>${esc(c.capabilities.note)}</p>` : ''}`,
  'journey-list': () => c.journey && `<ol>${c.journey.map((j) => `<li><strong>${esc(j.period)}</strong> ${esc(j.title)}. ${esc(j.description)}</li>`).join('')}</ol>`,
  'skills-grid': () => c.skills && c.skills.map((g) => `<h3>${esc(g.title)}</h3><p>${esc(g.blurb)}</p>${dl(g.items)}`).join('')
    + (c.developing ? `<h3>${esc(c.developing.badge)}</h3><p>${esc(c.developing.blurb)}</p>${dl(c.developing.items)}` : ''),
  'cert-grid': () => c.certifications && c.certifications.filter((x) => x.items && x.items.length).map((col) => `<h3>${esc(col.state)}</h3><ul>${(col.items || []).map((i) => `<li>${esc(i.name)} (${esc(i.meta)})</li>`).join('')}</ul>`).join(''),
  'project-list': () => c.projects && c.projects.map((p) => {
    const rel = (p.relatedLinks || []).map((r) => (https(r.url) ? ` <a href="${https(r.url)}">${esc(r.label || 'Related repository')}</a>` : '')).join('');
    return `<article><h3>${esc(p.title)}</h3><p>${esc(p.category)}</p><p>${esc(p.summary)}</p><ul>${li(p.points)}</ul><p>${esc((p.tags || []).join(', '))}</p>${https(p.link) ? `<p><a href="${https(p.link)}">${esc(p.linkLabel || 'View repository')}</a>${rel}</p>` : ''}</article>`;
  }).join(''),
  'side-grid': () => c.sideHustles && c.sideHustles.map((s) => `<article><h3>${esc(s.title)} (${esc(s.status)})</h3><p>${esc(s.description)}</p>${https(s.link) ? `<p><a href="${https(s.link)}">${esc(s.linkLabel || 'Open')}</a></p>` : ''}</article>`).join(''),
};

const file = new URL('index.html', root);
const before = readFileSync(file, 'utf8');
let html = before;
for (const [id, make] of Object.entries(blocks)) {
  const body = make();
  const open = `<!--prerender:${id}-->`, close = `<!--/prerender:${id}-->`;
  const block = body ? `${open}<noscript>${body}</noscript>${close}` : '';
  const marked = new RegExp(`${open}[\\s\\S]*?${close}`);
  if (marked.test(html)) html = html.replace(marked, () => block);
  else {
    const host = new RegExp(`(<(div|ol|article)\\b[^>]*\\bid="${id}"[^>]*></\\2>)`);
    if (!host.test(html)) { console.error(`prerender: host #${id} not found in index.html`); process.exit(2); }
    html = html.replace(host, (m) => m + block);
  }
}
if (process.argv.includes('--check')) {
  if (html !== before) { console.error('index.html is out of date. Run: node tools/prerender.mjs'); process.exit(1); }
  console.log('prerender: up to date'); process.exit(0);
}
if (html !== before) { writeFileSync(file, html); console.log('prerender: index.html updated'); } else console.log('prerender: nothing to change');
