#!/usr/bin/env python3
"""Make social/SEO URLs absolute once the site is hosted.
Usage:  python3 tools/set-site-url.py https://sainadhreddy07.github.io/your-repo/
Edits (in place): 404.html (home link), index.html (og:url, canonical, og:image, twitter:image), sitemap.xml, robots.txt.
Safe to run again with a corrected URL."""
import re, sys, pathlib
if len(sys.argv) != 2 or not re.fullmatch(r'https://[^\s/]+(/[^\s]*)?/', sys.argv[1]):
    sys.exit('Give the full site URL ending with a slash, e.g. https://example.github.io/repo/')
url = sys.argv[1]; root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'index.html'; s = p.read_text(encoding='utf-8')
s = re.sub(r'\s*<link rel="canonical"[^>]*>\n?', '\n', s); s = re.sub(r'\s*<meta property="og:url"[^>]*>\n?', '\n', s)
s = re.sub(r'(<meta property="og:image" content=")[^"]*(")', r'\g<1>' + url + r'assets/img/og.jpg\2', s)
s = re.sub(r'(<meta name="twitter:image" content=")[^"]*(")', r'\g<1>' + url + r'assets/img/og.jpg\2', s)
s = s.replace('  <meta name="author"', f'  <link rel="canonical" href="{url}">\n  <meta property="og:url" content="{url}">\n  <meta name="author"', 1)
p.write_text(s, encoding='utf-8')
(root / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>{url}</loc></url>\n</urlset>\n', encoding='utf-8')
r = root / 'robots.txt'; t = re.sub(r'\nSitemap:.*', '', r.read_text()).rstrip('\n'); r.write_text(t + f'\nSitemap: {url}sitemap.xml\n')
h = root / '404.html'
if h.exists(): h.write_text(re.sub(r'(id="home" href=")[^"]*(")', r'\g<1>' + url + r'\2', h.read_text(encoding='utf-8')), encoding='utf-8')
print('Done. Check index.html head, sitemap.xml and robots.txt.')
