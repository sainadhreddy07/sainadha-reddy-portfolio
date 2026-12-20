"""Motion-layer checks (assets/css/fx.css + assets/js/fx/*.js). Serves the folder itself.

  pip install playwright && playwright install chromium
  npm install --no-save axe-core            # or set AXE_PATH=/path/to/axe.min.js
  python tests/fx.py

Checks: effects attach and do not raise errors; ?fx=off and prefers-reduced-motion leave the plain page (no motion classes, no running animations);
scroll-driven values move with scroll; text never drops below its contrast floor mid-effect (axe at several scroll positions, dark + light);
no horizontal overflow from 320 to 1920 px; chapter rail never overlaps the content; pointer effects set their variables.
Exit code 1 on any failure. Hosts that need the internet are blocked on purpose so the run is repeatable offline.
"""
import http.server, os, re, socketserver, sys, threading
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
BLOCK = re.compile(r'(google|goatcounter|zgo\.at|gstatic)')
NOSMOOTH = 'html{scroll-behavior:auto!important}'

def page(b, w=1440, h=900, query='', **ctxopts):
    ctx = b.new_context(viewport={'width': w, 'height': h}, **ctxopts)
    ctx.route(BLOCK, lambda r: r.abort())
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and ('Content Security Policy' in m.text or '[portfolio fx' in m.text) else None)
    pg.goto(BASE + query); pg.add_style_tag(content=NOSMOOTH); pg.wait_for_timeout(2600)
    return ctx, pg, errs
def goto_y(pg, sel, off):
    pg.evaluate(f"window.scrollTo(0, document.querySelector('{sel}').getBoundingClientRect().top + scrollY - {off})"); pg.wait_for_timeout(1300)
def axe(pg, label):
    pg.evaluate(open(AXE, encoding='utf-8').read())
    v = pg.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>v.id+':'+v.nodes.length+' '+v.nodes.slice(0,2).map(n=>n.target.join('>')).join(',')))")
    check(not v, f'axe {label} {v}')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME) if CHROME else p.chromium.launch()

    # 1. effects attach
    ctx, pg, errs = page(b)
    st = pg.evaluate("""()=>({pfx:!!window.PFX, words:document.querySelectorAll('.fx-words').length, lede:document.querySelectorAll('.fx-lede .rw').length,
      tl:!!document.querySelector('.fx-tl'), cap:!!document.querySelector('.fx-cap-list'), rail:document.querySelectorAll('.fx-rail a').length,
      marq:document.querySelectorAll('.fx-marquee ul:not(.fx-dup) li').length, aurora:!!document.querySelector('.fx-aurora'), scrub:document.querySelector('.hero').classList.contains('fx-scrub')})""")
    check(st['pfx'] and st['words'] >= 7 and st['lede'] > 5 and st['tl'] and st['cap'] and st['rail'] == 8 and st['marq'] >= 6 and st['aurora'] and st['scrub'], f'effects attach {st}')
    check(not errs, f'no script errors / CSP violations {errs[:2]}')
    # hero sequence: animations running then finished, code typed out
    check(pg.evaluate("getComputedStyle(document.querySelector('.hero h1')).opacity") == '1', 'hero headline ends fully visible')
    check(pg.evaluate("[...document.querySelectorAll('.hero .code-body .ln')].every(l=>getComputedStyle(l).clipPath.indexOf('100%')<0)"), 'hero code lines all typed out')

    # 2. scroll-driven values move
    pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(500)
    hp0 = float(pg.evaluate("parseFloat(getComputedStyle(document.querySelector('.hero-copy')).translate.split(' ')[1]||0)") or 0)
    pg.evaluate("window.scrollTo(0,400)"); pg.wait_for_timeout(500)
    hp1 = float(pg.evaluate("parseFloat(getComputedStyle(document.querySelector('.hero-copy')).translate.split(' ')[1]||0)") or 0)
    check(hp1 > hp0 + 1, f'hero scrub follows scroll (copy drift px {hp0} -> {hp1})')
    sp = float(pg.evaluate("getComputedStyle(document.getElementById('back-to-top')).getPropertyValue('--sp')") or 0)
    check(sp > 0, f'back-to-top progress var set (--sp {sp})')
    goto_y(pg, '#journey-list', 380)
    k = pg.evaluate("[...document.querySelectorAll('#journey-list .timeline-item')].map(i=>parseFloat(i.dataset.k||0))")
    check(k[0] > 0.2 and k[-1] == 0, f'timeline fill follows scroll {k}')
    goto_y(pg, '.about-lede', 480)
    o = pg.evaluate("[...document.querySelectorAll('.fx-lede .rw')].map(w=>parseFloat(w.style.getPropertyValue('--o')||1))")
    check(min(o) >= 0.5 and max(o) <= 1, f'lede word strength stays within 0.5-1.0 (min {min(o)})')
    goto_y(pg, '#capabilities', 200)
    o = pg.evaluate("[...document.querySelectorAll('.fx-cap-list li')].map(w=>parseFloat(w.style.getPropertyValue('--o')||1))")
    check(min(o) >= 0.78, f'capability items stay >= 0.78 (min {min(o)})')
    # heading words end in place
    goto_y(pg, '#skillset-title', 300)
    check(pg.evaluate("document.querySelector('#skillset-title').classList.contains('fx-in') && [...document.querySelectorAll('#skillset-title .wi')].every(w=>getComputedStyle(w).transform==='none')"), 'heading words rise into place')
    check(pg.evaluate("document.querySelector('#about-title').textContent.replace(/\\s+/g,' ').trim()") == 'My experience, in my own words.', 'heading text unchanged by word split')

    # 3. pointer effects
    pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(300)
    box = pg.evaluate("(()=>{const r=document.querySelector('.hero-actions .btn-primary').getBoundingClientRect();return [r.x+r.width*0.85,r.y+r.height*0.5]})()")
    pg.mouse.move(box[0], box[1]); pg.wait_for_timeout(400)
    tx = pg.evaluate("document.querySelector('.hero-actions .btn-primary').style.getPropertyValue('--tx')")
    check(tx not in ('', '0px'), f'magnetic button reacts to pointer (--tx {tx})')
    goto_y(pg, '#skills-grid', 120)
    c = pg.evaluate("(()=>{const r=document.querySelector('.skill-card').getBoundingClientRect();return [r.x+r.width/2,r.y+60]})()")
    pg.mouse.move(c[0], c[1]); pg.wait_for_timeout(400)
    check(pg.evaluate("document.querySelector('.skill-card').classList.contains('fx-glow') && document.querySelector('.skill-card').style.getPropertyValue('--mx')!==''"), 'card glow follows pointer')
    # 4. accessibility while effects are mid-way, both themes
    for theme in ('dark', 'light'):
        pg.evaluate(f"localStorage.setItem('sainadha-portfolio-theme','{theme}');document.documentElement.setAttribute('data-theme','{theme}')")
        for sel, off in (('.hero', 0), ('.about-lede', 500), ('#capabilities', 200), ('#journey-list', 380)):
            goto_y(pg, sel, off); axe(pg, f'{theme} @{sel}')
    ctx.close()

    # 5. rail never overlaps content
    for w in (1320, 1366, 1440, 1920):
        ctx, pg, _ = page(b, w, 900); goto_y(pg, '#journey', 100)
        r = pg.evaluate("""(()=>{const rl=document.querySelector('.fx-rail ol').getBoundingClientRect();const cs=[...document.querySelectorAll('main .container')].map(c=>{const s=getComputedStyle(c);return c.getBoundingClientRect().right-parseFloat(s.paddingRight)});return {left:rl.left,shown:getComputedStyle(document.querySelector('.fx-rail')).display,contentRight:Math.max(...cs)}})()""")
        check(r['shown'] == 'block' and r['left'] > r['contentRight'] + 4, f'rail clear of content at {w}px {r}')
        ctx.close()
    ctx, pg, _ = page(b, 1280, 900)
    check(pg.evaluate("getComputedStyle(document.querySelector('.fx-rail')).display") == 'none', 'rail hidden below 1320px')
    ctx.close()

    # 6. overflow from 320 to 1920
    for w in (320, 390, 768, 1024, 1280, 1920):
        ctx, pg, _ = page(b, w, 900)
        for y in (0, 900, 2600, 5200): pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(200)
        check(pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"), f'no horizontal overflow at {w}px')
        ctx.close()

    # 7. ?fx=off and reduced motion
    ctx, pg, errs = page(b, query='?fx=off')
    st = pg.evaluate("""()=>({cls:[...document.documentElement.classList].includes('fx-off'), fx:document.querySelectorAll('.fx-words,.fx-lede,.fx-tl,.fx-rail,.fx-aurora,.fx-cap-list,.fx-glow').length,
      anim:getComputedStyle(document.querySelector('.hero h1')).animationName})""")
    st['mq']=pg.evaluate("getComputedStyle(document.querySelector('.fx-marquee')).display")
    check(st['cls'] and st['fx'] == 0 and st['mq'] == 'none' and st['anim'] == 'none' and not errs, f'?fx=off leaves the plain page {st} {errs[:1]}')
    ctx.close()
    ctx, pg, errs = page(b, reduced_motion='reduce')
    st = pg.evaluate("""()=>({armed:document.querySelectorAll('.fx-armed').length, scrub:document.querySelector('.hero').classList.contains('fx-scrub'), tl:!!document.querySelector('.fx-tl'),
      heroAnim:getComputedStyle(document.querySelector('.hero h1')).animationName, marq:getComputedStyle(document.querySelector('.fx-marquee .fx-track')).animationName,
      dup:getComputedStyle(document.querySelector('.fx-marquee .fx-dup')).display, aur:!!document.querySelector('.fx-aurora')})""")
    check(st['armed'] == 0 and not st['scrub'] and not st['tl'] and st['heroAnim'] == 'none' and st['marq'] == 'none' and st['dup'] == 'none', f'reduced motion: static page, ribbon wraps {st}')
    check(not errs, f'reduced motion: no errors {errs[:1]}')
    ctx.close()

    # 7b. ribbon pause: stops, slides by hand while paused, resumes where it stopped; hidden for reduced motion
    ctx, pg, errs = page(b)
    pg.evaluate("document.querySelector('.fx-marquee').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1200)
    pg.click('.fx-pause'); pg.wait_for_timeout(200)
    bb = pg.query_selector('.fx-view').bounding_box(); s0 = pg.evaluate("document.querySelector('.fx-view').scrollLeft")
    pg.mouse.move(bb['x'] + 700, bb['y'] + 20); pg.mouse.down(); pg.mouse.move(bb['x'] + 400, bb['y'] + 20, steps=6); pg.mouse.up(); pg.wait_for_timeout(200)
    s1 = pg.evaluate("document.querySelector('.fx-view').scrollLeft")
    paused = pg.evaluate("getComputedStyle(document.querySelector('.fx-track')).animationName") == 'none'
    check(paused and s1 > s0 + 200, f'ribbon paused: belt stopped, mouse drag slides it ({round(s0)} -> {round(s1)})')
    pg.focus('.fx-view'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(400)
    check(pg.evaluate("document.querySelector('.fx-view').scrollLeft") > s1, 'ribbon paused: arrow key slides it')
    pg.click('.fx-pause'); pg.wait_for_timeout(300)
    check(pg.evaluate("getComputedStyle(document.querySelector('.fx-track')).animationName") == 'fx-marquee' and not errs, 'ribbon resumes the animation, no errors')
    ctx.close()
    ctx, pg, errs = page(b)    # large mouse screen: a click on the strip pauses and plays; a drag does not toggle
    pg.evaluate("document.querySelector('.fx-marquee').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1000)
    bb = pg.query_selector('.fx-view').bounding_box(); cx, cy = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
    pg.mouse.click(cx, cy); pg.wait_for_timeout(200)
    on1 = pg.evaluate("document.querySelector('.fx-marquee').classList.contains('fx-manual')")
    pg.mouse.move(cx + 300, cy); pg.mouse.down(); pg.mouse.move(cx, cy, steps=6); pg.mouse.up(); pg.wait_for_timeout(200)
    on2 = pg.evaluate("document.querySelector('.fx-marquee').classList.contains('fx-manual')")
    pg.mouse.click(cx, cy); pg.wait_for_timeout(300)
    on3 = pg.evaluate("document.querySelector('.fx-marquee').classList.contains('fx-manual')")
    check(on1 and on2 and not on3 and not errs, f'ribbon: click pauses, drag keeps it paused, click plays ({on1},{on2},{on3})')
    ctx.close()
    ctx, pg, _ = page(b, 1100, 800)
    pg.evaluate("document.querySelector('.fx-marquee').scrollIntoView({block:'center'})"); pg.wait_for_timeout(800)
    bb = pg.query_selector('.fx-view').bounding_box(); pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); pg.wait_for_timeout(200)
    check(not pg.evaluate("document.querySelector('.fx-marquee').classList.contains('fx-manual')"), 'ribbon: below 80rem a click on the strip does nothing (button only)')
    ctx.close()
    ctx, pg, _ = page(b, reduced_motion='reduce')
    check(pg.evaluate("getComputedStyle(document.querySelector('.fx-pause')).display") == 'none', 'reduced motion: no pause button (nothing moves)')
    ctx.close()

    # 7c. split hero: opposite-theme copy, hidden from assistive tech, never tabbable, no duplicate ids, flips with the theme, absent with ?fx=off
    ctx, pg, errs = page(b)
    st = pg.evaluate("""() => { const w = document.querySelector('.fx-flip'); if (!w) return null;
      const ids = [...document.querySelectorAll('[id]')].map(n => n.id); const dup = ids.length - new Set(ids).size;
      const tabbable = [...w.querySelectorAll('a,button,input,select,textarea,[tabindex]')].filter(n => n.getAttribute('tabindex') !== '-1').length;
      const t0 = w.getAttribute('data-theme'); const page0 = document.documentElement.getAttribute('data-theme');
      document.documentElement.setAttribute('data-theme', page0 === 'dark' ? 'light' : 'dark');
      return new Promise(r => setTimeout(() => r({ hidden: w.getAttribute('aria-hidden'), dup, tabbable, t0, page0, t1: w.getAttribute('data-theme'), page1: document.documentElement.getAttribute('data-theme'),
        circle: getComputedStyle(w).clipPath.slice(0, 7), overflowX: document.documentElement.scrollWidth - innerWidth }), 80)); }""")
    check(st and st['hidden'] == 'true' and st['dup'] == 0 and st['tabbable'] == 0, f'split hero: copy hidden from assistive tech, no duplicate ids, nothing tabbable {st}')
    check(st and st['t0'] != st['page0'] and st['t1'] != st['page1'] and st['t0'] != st['t1'], 'split hero: copy always has the opposite theme and follows the toggle')
    check(st and st['circle'] == 'circle(' and st['overflowX'] <= 0, 'split hero: clipped to a circle, no horizontal overflow')
    pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.keyboard.press('Tab')
    check(pg.evaluate("!document.activeElement || !document.activeElement.closest('.fx-flip')"), 'split hero: Tab never lands in the copy')
    check(not errs, f'split hero: no errors {errs[:1]}')
    ctx.close()
    ctx, pg, _ = page(b, query='?fx=off')
    check(pg.evaluate("document.querySelectorAll('.fx-flip').length") == 0, 'fx=off: no split hero copy')
    ctx.close()

    # 8. without JavaScript nothing is hidden by the motion layer
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, java_script_enabled=False); ctx.route(BLOCK, lambda r: r.abort())
    pg = ctx.new_page(); pg.goto(BASE); pg.wait_for_timeout(800)
    check(pg.evaluate("[...document.querySelectorAll('.section h2')].every(h=>!h.classList.contains('fx-armed') && getComputedStyle(h).visibility!=='hidden')"), 'no JavaScript: headings untouched and visible')
    ctx.close(); b.close()

print('\nRESULT:', 'ALL PASSED' if not fails else f'{len(fails)} FAILED')
sys.exit(1 if fails else 0)
