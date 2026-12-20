"""Visual regression helper (no extra dependencies beyond playwright + Pillow).

  python tests/visual.py shoot http://localhost:8000/ out_dir     # take screenshots
  python tests/visual.py diff  dir_a dir_b                         # compare two folders pixel by pixel

Animations/transitions are frozen and scroll reveals are forced visible, so two runs of the same code give identical pictures.
Fonts: if the machine cannot reach Google Fonts, both runs fall back to system fonts equally (fine for comparing CSS/JS refactors).
"""
import sys, os, io
from playwright.sync_api import sync_playwright

FREEZE = ("*{animation:none!important;transition:none!important;scroll-behavior:auto!important;caret-color:transparent!important}"
          "[data-reveal],.reveal{opacity:1!important;transform:none!important}")
POPUPS = {
    'search': "document.querySelector('.search-pill').click()",
    'lab':    "document.querySelector('.lab-open').click()",
    'map':    "document.querySelector('[data-action=map]').click()",
    'share':  "[...document.querySelectorAll('#resume-actions button')].find(e=>/share/i.test(e.textContent)).click()",
    'form':   "document.querySelector('.cf-open').click()",
}

def shoot(base, out):
    os.makedirs(out, exist_ok=True)
    chrome = os.environ.get('CHROME_PATH')
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
        for theme in ('dark', 'light'):
            for w in (1280, 768, 390):
                pg = b.new_page(viewport={'width': w, 'height': 900})
                if os.environ.get('BLOCK_FONTS'): pg.route('**/*.woff2', lambda r: r.abort())   # compare layout code without font differences
                errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.goto(base); pg.add_style_tag(content=FREEZE)
                pg.evaluate("t=>{document.documentElement.setAttribute('data-theme',t)}", theme)
                pg.wait_for_timeout(600)
                h = pg.evaluate("document.documentElement.scrollHeight")
                for y in range(0, h, 700):              # walk the page so lazy things build
                    pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(40)
                pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(300)
                pg.screenshot(path=f'{out}/page-{theme}-{w}.png', full_page=True)
                if w in (1280, 390):
                    for name, js in POPUPS.items():
                        pg.evaluate("window.scrollTo(0,0)")
                        pg.evaluate("document.querySelector('#contact').scrollIntoView()"); pg.wait_for_timeout(200)
                        try:
                            pg.evaluate(js); pg.wait_for_timeout(700)
                            pg.screenshot(path=f'{out}/pop-{name}-{theme}-{w}.png')
                            pg.keyboard.press('Escape'); pg.wait_for_timeout(250)
                        except Exception as e:
                            print('popup failed', name, theme, w, str(e)[:80])
                if errs: print('PAGE ERRORS', theme, w, errs[:3])
                pg.close()
        b.close()

def diff(a, b):
    from PIL import Image, ImageChops
    bad = 0
    for f in sorted(os.listdir(a)):
        if not f.endswith('.png'): continue
        pa, pb = os.path.join(a, f), os.path.join(b, f)
        if not os.path.exists(pb): print('MISSING', f); bad += 1; continue
        ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
        if ia.size != ib.size: print('SIZE', f, ia.size, ib.size); bad += 1; continue
        box = ImageChops.difference(ia, ib).getbbox()
        if box:
            g = ImageChops.difference(ia, ib).convert('L')
            n = sum(1 for px in (g.get_flattened_data() if hasattr(g, 'get_flattened_data') else g.getdata()) if px > 8)
            print('DIFF', f, 'pixels>8:', n, 'bbox', box); bad += (n > 0)
        else:
            print('same', f)
    print('RESULT:', 'IDENTICAL' if not bad else f'{bad} file(s) differ')
    return bad

if __name__ == '__main__':
    if sys.argv[1] == 'shoot': shoot(sys.argv[2], sys.argv[3])
    elif sys.argv[1] == 'diff': sys.exit(1 if diff(sys.argv[2], sys.argv[3]) else 0)
