#!/usr/bin/env python3
"""Recompute the CSP hash of the inline boot script in index.html and update the <meta http-equiv="Content-Security-Policy"> tag.
Run after editing that inline script:  python3 tools/csp-hash.py"""
import re, hashlib, base64, pathlib
p = pathlib.Path(__file__).resolve().parent.parent / 'index.html'; s = p.read_text(encoding='utf-8')
inner = re.search(r'<script>(\n.*?)</script>', s, re.S).group(1)
h = base64.b64encode(hashlib.sha256(inner.encode('utf-8')).digest()).decode()
s2 = re.sub(r"script-src 'self' 'sha256-[^']+'", f"script-src 'self' 'sha256-{h}'", s)
p.write_text(s2, encoding='utf-8'); print('CSP hash updated:', h)
