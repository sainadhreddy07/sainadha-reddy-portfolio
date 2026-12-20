"""Smoke + accessibility checks. Serves the folder itself, so no server needs to be running.

  pip install playwright && playwright install chromium
  npm install --no-save axe-core            # or set AXE_PATH=/path/to/axe.min.js
  python tests/smoke.py

Checks: page loads without script errors or CSP violations; sections are filled; 8 nav links; no third-party font requests;
inline-script hash in the CSP matches; every pop-up opens and closes by x / Esc / backdrop and gives focus back; axe (WCAG 2 A+AA) on the
page and on each pop-up, dark and light, desktop and phone width. Exit code 1 on any failure.
Notes: hosts that need the internet (Google, GoatCounter) are blocked on purpose so the test is repeatable offline.
"""
import base64, hashlib, http.server, os, re, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
AXE = os.environ.get('AXE_PATH') or os.path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js')
CHROME = os.environ.get('CHROME_PATH')
fails = []
def check(ok, msg):
    print(('PASS ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), Quiet); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{port}/index.html'

html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
m = re.search(r'<script>(\n.*?)</script>', html, re.S)       # same pattern as tools/csp-hash.py (a comment also mentions "<script>")
digest = base64.b64encode(hashlib.sha256(m.group(1).encode('utf-8')).digest()).decode()
check(f"'sha256-{digest}'" in html, 'CSP hash matches the inline theme script')

POPUPS = {
    'labs':  ("document.querySelectorAll('.lab-open')[0]", 'dialog.lab-dlg'),
    'map':   ("document.querySelector('[data-action=map]')", 'dialog.map-dlg'),
    'form':  ("document.querySelector('.cf-open')", 'dialog.frm:not(.map-dlg):not(.lab-dlg):not(.rs-dlg)'),
    'share': ("[...document.querySelectorAll('#resume-actions button')].find(e=>/share/i.test(e.textContent))", 'dialog.rs-dlg'),
}
BLOCK = re.compile(r'(google|goatcounter|zgo\.at|gstatic)')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME) if CHROME else p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1280, 'height': 900})
    ctx.route(BLOCK, lambda r: r.abort())
    pg = ctx.new_page(); errors, reqs = [], []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'Content Security Policy' in m.text else None)
    pg.on('request', lambda r: reqs.append(r.url))
    pg.goto(BASE); pg.add_style_tag(content='html{scroll-behavior:auto!important}'); pg.wait_for_timeout(800)
    check(not errors, f'no script errors or CSP violations {errors[:2] if errors else ""}')
    check(pg.evaluate("document.querySelectorAll('#primary-nav a').length") == 8, '8 navigation links')
    for sel, n in (('#project-list > *', 1), ('#skills-grid > *', 1), ('#cert-grid > *', 1), ('#side-grid > *', 1), ('#journey-list > *', 1)):
        check(pg.evaluate(f"document.querySelectorAll('{sel}').length") >= n, f'section filled: {sel}')
    check(not [u for u in reqs if 'fonts.g' in u], 'no third-party font requests')
    check(pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"), 'no horizontal overflow at 1280')

    for name, (trig, sel) in POPUPS.items():
        for how in ('x', 'esc', 'backdrop'):
            pg.evaluate(f"(()=>{{const t={trig};window.__t=t;t.scrollIntoView({{block:'center'}});t.focus();t.click();}})()"); pg.wait_for_timeout(500)
            opened = pg.evaluate(f"!!document.querySelector('{sel}[open]')")
            if how == 'x': pg.evaluate(f"document.querySelector('{sel}[open] .res-x').click()")
            elif how == 'esc': pg.keyboard.press('Escape')
            else: pg.mouse.click(3, 3)
            pg.wait_for_timeout(400)
            ok = opened and pg.evaluate(f"!document.querySelector('{sel}[open]')") and pg.evaluate('document.activeElement===window.__t')
            check(ok, f'pop-up {name}: opens, closes by {how}, focus returns')
    pg.close()

    if os.path.exists(AXE):
        axe_src = open(AXE, encoding='utf-8').read()
        for theme in ('dark', 'light'):
            for w in (1280, 390):
                pg = ctx.new_page(); pg.set_viewport_size({'width': w, 'height': 900})
                pg.goto(BASE); pg.add_style_tag(content='html{scroll-behavior:auto!important}')
                pg.evaluate("t=>document.documentElement.setAttribute('data-theme',t)", theme); pg.wait_for_timeout(600)
                pg.evaluate(axe_src)
                run = "ctx=>axe.run(ctx,{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>v.id+' x'+v.nodes.length))"
                v = pg.evaluate(run, 'main'); check(not v, f'axe page {theme} {w}px {v}')
                for name, (trig, sel) in POPUPS.items():
                    pg.evaluate(f"(()=>{{const t={trig};t.scrollIntoView({{block:'center'}});t.click();}})()"); pg.wait_for_timeout(500)
                    v = pg.evaluate(run, f'{sel}[open]'); check(not v, f'axe pop-up {name} {theme} {w}px {v}')
                    pg.keyboard.press('Escape'); pg.wait_for_timeout(250)
                pg.close()
    else:
        print('SKIP axe (not found):', AXE)
    b.close()
print('\nRESULT:', 'ALL PASSED' if not fails else f'{len(fails)} FAILED')
sys.exit(1 if fails else 0)
