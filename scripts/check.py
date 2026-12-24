#!/usr/bin/env python3
"""Comprobaciones SEO/GEO antes de publicar. Sale con código 1 si hay errores críticos.
Uso:  python3 scripts/check.py
"""
import os, re, sys, json
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLACEHOLDER = "https://TU-DOMINIO.com"
errors, warns = [], []
err = lambda m: errors.append(m)
warn = lambda m: warns.append(m)

class Page(HTMLParser):
    def __init__(s):
        super().__init__(); s.title=""; s.in_title=False; s.meta={}; s.canonical=None
        s.h1=0; s.ld=[]; s.in_ld=False; s.hrefs=[]; s.assets=[]; s.imgs_no_alt=0
        s.in_footer=False; s.credit=False; s.lang=None; s.buf=""
    def handle_starttag(s,t,a):
        a=dict(a)
        if t=="html": s.lang=a.get("lang")
        if t=="title": s.in_title=True
        if t=="meta" and a.get("name"): s.meta[a["name"].lower()]=a.get("content","")
        if t=="link" and a.get("rel")=="canonical": s.canonical=a.get("href")
        if t=="link" and a.get("rel")=="stylesheet" and a.get("href"): s.assets.append(a["href"])
        if t=="script" and a.get("src"): s.assets.append(a["src"])
        if t=="script" and a.get("type")=="application/ld+json": s.in_ld=True; s.buf=""
        if t=="h1": s.h1+=1
        if t=="footer": s.in_footer=True
        if t=="a" and a.get("href"):
            s.hrefs.append(a["href"])
            if s.in_footer and a["href"].startswith("https://aclsys.net") and a.get("rel","").find("noopener")>=0: s.credit=True
        if t=="img" and a.get("alt") is None: s.imgs_no_alt+=1
    def handle_endtag(s,t):
        if t=="title": s.in_title=False
        if t=="script" and s.in_ld: s.in_ld=False; s.ld.append(s.buf)
        if t=="footer": s.in_footer=False
    def handle_data(s,d):
        if s.in_title: s.title+=d
        if s.in_ld: s.buf+=d

# robots.txt
rp=os.path.join(ROOT,"robots.txt")
if not os.path.exists(rp): err("Falta robots.txt")
else:
    r=open(rp,encoding="utf-8").read()
    if not re.search(r"^Sitemap:\s*https://",r,re.M): err("robots.txt sin URL absoluta de Sitemap")
    if re.search(r"^Disallow:\s*/\s*$",r,re.M): err("robots.txt bloquea todo el sitio (Disallow: /)")
    if PLACEHOLDER in r: warn("robots.txt aún usa el dominio provisional")

# sitemap
sm={}
sp=os.path.join(ROOT,"sitemap.xml")
if not os.path.exists(sp): err("Falta sitemap.xml")
else:
    try:
        tree=ET.parse(sp)
        for u in tree.getroot():
            loc=u.find("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")
            if loc is not None: sm[loc.text.strip()]=True
    except ET.ParseError as e: err(f"sitemap.xml no es XML válido: {e}")
    if any(PLACEHOLDER in k for k in sm): warn("sitemap.xml aún usa el dominio provisional")

pages=sorted(f for f in os.listdir(ROOT) if f.endswith(".html"))
titles,descs,canons={}, {}, {}
for f in pages:
    s=open(os.path.join(ROOT,f),encoding="utf-8").read()
    p=Page(); p.feed(s)
    t=p.title.strip(); d=p.meta.get("description","").strip()
    if not t: err(f"{f}: sin <title>")
    if not d: err(f"{f}: sin meta description")
    if len(t)>70: warn(f"{f}: título largo ({len(t)} caracteres)")
    if d and not 50<=len(d)<=175: warn(f"{f}: meta description de {len(d)} caracteres")
    titles.setdefault(t,[]).append(f); descs.setdefault(d,[]).append(f)
    if not p.canonical: err(f"{f}: sin canonical")
    else: canons[f]=p.canonical
    if p.h1!=1: err(f"{f}: tiene {p.h1} H1 (debe ser 1)")
    if "noindex" in p.meta.get("robots","").lower(): err(f"{f}: tiene noindex")
    if not p.lang: err(f"{f}: sin lang")
    if p.imgs_no_alt: err(f"{f}: {p.imgs_no_alt} imagen(es) sin alt")
    if not p.credit: err(f"{f}: falta el crédito ACLSYS en el footer")
    for j in p.ld:
        try: json.loads(j)
        except Exception as e: err(f"{f}: JSON-LD inválido ({e})")
    for h in p.hrefs+p.assets:
        if re.match(r"(https?:|mailto:|tel:|#|//)",h) or not h.strip(): continue
        path=urlparse(h).path or "index.html"
        if not os.path.exists(os.path.join(ROOT,path)): err(f"{f}: enlace/recurso roto → {h}")
    if sm and p.canonical and p.canonical not in sm: err(f"{f}: su canonical no está en sitemap.xml")
    if PLACEHOLDER in s: warn(f"{f}: usa el dominio provisional (ejecuta scripts/set_domain.py)")
for k,v in titles.items():
    if len(v)>1: err(f"Títulos duplicados en {v}")
for k,v in descs.items():
    if len(v)>1: err(f"Meta descriptions duplicadas en {v}")
for u in sm:
    name=os.path.basename(urlparse(u).path) or "index.html"
    if not os.path.exists(os.path.join(ROOT,name)): err(f"sitemap.xml apunta a una página que no existe: {u}")

print(f"Páginas revisadas: {', '.join(pages)}")
for w in dict.fromkeys(warns): print("AVISO :",w)
for e in errors: print("ERROR :",e)
print("Resultado:", "FALLÓ" if errors else "OK (sin errores críticos)")
sys.exit(1 if errors else 0)
