#!/usr/bin/env python3
"""Copia partials/header.html y partials/footer.html en las paginas y actualiza ?v=.
Uso desde la raiz:  python3 scripts/armar.py"""
import hashlib, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = ("index.html", "eventos.html", "servicios.html", "contacto.html")

def read(p):
    return p.read_bytes().decode("utf-8")

def main():
    header = read(ROOT / "partials/header.html").strip()
    footer = read(ROOT / "partials/footer.html").strip()
    out = {}
    for name in PAGES:
        html = read(ROOT / name)
        link = f'<a href="{name}">'
        head = header.replace(link, f'<a href="{name}" aria-current="page">')
        for tag, new in (("header", head), ("footer", footer)):
            pattern = r'<header id="top".*?</header>' if tag == "header" else r"<footer[ >].*?</footer>"
            html, n = re.subn(pattern, lambda m: new, html, flags=re.S)
            if n != 1:
                sys.exit(f"{name}: esperaba un <{tag}> y encontre {n}. No cambie ninguna pagina.")
        def version(m):
            f = ROOT / m[1]
            if not f.exists():
                return m[0]
            data = f.read_bytes().replace(b"\\r\\n", b"\\n")
            return f'"{m[1]}?v={hashlib.md5(data).hexdigest()[:8]}"'
        out[name] = re.sub(r'"((?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=\w+)?"', version, html)
    for name, html in out.items():
        if html != read(ROOT / name):
            (ROOT / name).write_bytes(html.encode("utf-8"))
            print("actualizar", name)

if __name__ == "__main__":
    main()
