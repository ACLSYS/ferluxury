#!/usr/bin/env python3
"""
parche-hero.py
Conecta img/hero.jpg como fondo del hero, quita la etiqueta placeholder y precarga la imagen.

Uso (desde la raiz del proyecto):   python3 parche-hero.py
- Idempotente. Respaldo .bakN. Todo o nada (aborta sin escribir si algo no coincide).
- Si img/hero.jpg no existe, avisa y no modifica nada.
"""
import os
import re
import sys

ROOT = os.getcwd()
MARK = "/* parche:hero-imagen v1 */"
CSS = os.path.join(ROOT, "css", "styles.css")
HTML = os.path.join(ROOT, "index.html")
IMG = os.path.join(ROOT, "img", "hero.jpg")

OLD_BG = ".hero-bg{position:absolute;inset:-8% 0;background:linear-gradient(135deg,#8a7b6e 0%,#b5a393 45%,#6d6259 100%);will-change:transform}"
NEW_BG = (".hero-bg{position:absolute;inset:-8% 0;"
          "background:#6d6259 url(\"../img/hero.jpg\") center/cover no-repeat;will-change:transform}")
OLD_LABEL = ('.hero-bg::after{content:"FOTO HERO · pareja / ceremonia en Cozumel";position:absolute;right:28px;'
             'bottom:26px;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.6)}\n')
PRELOAD = '<link rel="preload" as="image" href="img/hero.jpg" fetchpriority="high">\n'


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def backup(p):
    n = 1
    while os.path.exists(f"{p}.bak{n}"):
        n += 1
    with open(p, "rb") as a, open(f"{p}.bak{n}", "wb") as b:
        b.write(a.read())
    return os.path.basename(f"{p}.bak{n}")


if not os.path.exists(IMG):
    sys.exit("No existe img/hero.jpg. No se modifico nada.")

css, html = read(CSS), read(HTML)
plan, errors = [], []

if MARK in css:
    print("= ya aplicado: css/styles.css")
else:
    for old in (OLD_BG, OLD_LABEL):
        if css.count(old) != 1:
            errors.append(f"css/styles.css: se esperaba 1 coincidencia y hay {css.count(old)} -> {old[:50]}...")
    if not errors:
        new = css.replace(OLD_BG, NEW_BG, 1).replace(OLD_LABEL, "", 1)
        plan.append((CSS, new.rstrip() + "\n\n" + MARK + "\n"))

if 'href="img/hero.jpg"' in html:
    print("= ya aplicado: index.html")
else:
    m = re.search(r'(<link rel="stylesheet" href="css/styles\.css)(\?v=(\d+))?(">)\n', html)
    if not m:
        errors.append("index.html: no encontre el <link> de styles.css")
    else:
        v = int(m.group(3)) + 1 if m.group(3) else 2
        repl = f'{m.group(1)}?v={v}{m.group(4)}\n{PRELOAD}'
        plan.append((HTML, html[:m.start()] + repl + html[m.end():]))

if errors:
    print("ABORTADO. No se escribio nada:")
    for e in errors:
        print("  -", e)
    sys.exit(1)

if not plan:
    sys.exit("Nada que hacer.")

for p, content in plan:
    b = backup(p)
    with open(p, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"+ modificado: {os.path.relpath(p, ROOT)}   (respaldo: {b})")
print("\nListo. Recarga con Cmd+Shift+R para saltar el cache.")
