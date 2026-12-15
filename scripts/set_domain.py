#!/usr/bin/env python3
"""Reemplaza el dominio provisional por el real en HTML, robots.txt y sitemap.xml.
Uso:  python3 scripts/set_domain.py https://midominio.com
"""
import os, sys
OLD = "https://TU-DOMINIO.com"
if len(sys.argv) != 2 or not sys.argv[1].startswith("https://"):
    sys.exit("Uso: python3 scripts/set_domain.py https://midominio.com")
new = sys.argv[1].rstrip("/")
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
n = 0
for name in os.listdir(root):
    if name.endswith((".html", ".txt", ".xml")):
        p = os.path.join(root, name)
        s = open(p, encoding="utf-8").read()
        if OLD in s:
            open(p, "w", encoding="utf-8").write(s.replace(OLD, new)); n += 1
print(f"Dominio actualizado en {n} archivo(s): {new}")
