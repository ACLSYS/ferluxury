# Fernando González — Luxury Wedding & Event Planner (borrador visual)

Sitio estático: Inicio, Eventos, Servicios y Contacto. Sin dependencias.

## Estructura
```
index.html  eventos.html  servicios.html  contacto.html
css/styles.css   js/main.js   img/
robots.txt   sitemap.xml
scripts/set_domain.py   scripts/check.py
```

## Probar en local
```
python3 -m http.server 8080      # y abre http://localhost:8080
```

## Antes de publicar
1. Pon tus archivos en `img/` (ver `img/LEEME.txt`).
2. Define el dominio real (reemplaza `https://TU-DOMINIO.com` en canonicals, JSON-LD, robots y sitemap):
   `python3 scripts/set_domain.py https://tudominio.com`
3. Corre las comprobaciones: `python3 scripts/check.py` (sale con error si hay problemas críticos).

## SEO / GEO (skill ACLSYS) — hecho en código
- `lang="es-MX"`, título, meta description y canonical únicos por página; un solo H1 por página.
- `robots.txt` abierto a buscadores (sin bloquear CSS/JS/imágenes) y con sitemap absoluto; `sitemap.xml` con las 4 páginas (sin `lastmod` inventado).
- JSON-LD: `ProfessionalService` en Inicio y `Service` en Servicios, solo con datos visibles en el sitio (nombre, correo, zona de servicio, Instagram, membresías).
- Crédito "Desarrollado por ACLSYS" enlazado en el footer de todas las páginas.
- `prefers-reduced-motion` respetado.

## Pendiente (requiere acceso externo o datos tuyos)
- Dominio, DNS y HTTPS en el VPS (Nginx/Caddy). Confirmar redirección www ↔ sin www.
- Google Search Console: verificar la propiedad y enviar `sitemap.xml` (no está hecho).
- URL de Facebook de Fernando para `sameAs`/enlace (hoy el enlace de Facebook es `#`).
- Imagen para compartir (`og:image`) y fotos reales con `alt`.
- Perfil de Google Business y dirección/teléfono si Fernando quiere SEO local (no se inventaron).
- **Formulario:** hoy solo valida y muestra un aviso. Falta el backend (Node/Express + Resend, con la API key en `.env`) y apuntar el `fetch` del formulario a ese endpoint.
- Validar el JSON-LD con la prueba de resultados enriquecidos de Google una vez publicado.

Estas medidas mejoran la capacidad de descubrimiento; no garantizan indexación, posicionamiento ni recomendaciones de buscadores con IA.
