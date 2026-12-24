(() => {
  // Aparición de ornamentos y textos en las tarjetas de bodas
  const textos = document.querySelectorAll('.page-eventos .e-bodas figcaption');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ver = new IntersectionObserver(entradas => entradas.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on');
    ver.unobserve(e.target);
  }), { threshold: 0.15 });

  textos.forEach(t => { t.classList.add('anim'); ver.observe(t); });
})();
