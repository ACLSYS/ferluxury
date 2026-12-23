(() => {
  const fotos = document.querySelectorAll('.page-eventos .e-bodas figure');
  if (!fotos.length || !('IntersectionObserver' in window)) return;

  // Cada dibujo es media figura; la otra mitad es su espejo
  const dibujos = [
    // filigrana
    ['M150 20H40', 'M150 20C132 4 112 8 116 18c3 7 13 4 10-2', 'M118 20C100 34 78 30 82 23c3-5 10-2 8 2'],
    // flor
    ['M140 20H30', 'M160 8c-7 4-7 8 0 12', 'M160 20c-6-9-17-9-18-3 1 6 11 7 18 3', 'M160 20c-6 9-15 10-16 5', 'M128 20c-8-9-18-9-22-4 6 5 15 6 22 4'],
    // remate
    ['M150 20H60', 'M160 13l-7 7 7 7', 'M60 20c-8-8-18-4-14 2 2 3 7 2 6-1']
  ];

  const svg = paths => {
    const mitad = paths.map((d, i) =>
      `<path pathLength="1"${i > 1 ? ' class="extra"' : ''} d="${d}"/>`).join('');
    return `<svg viewBox="0 0 320 40" aria-hidden="true" focusable="false">${mitad}<g transform="matrix(-1 0 0 1 320 0)">${mitad}</g></svg>`;
  };

  const ver = new IntersectionObserver(entradas => entradas.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on');
    ver.unobserve(e.target);
  }), { threshold: 0.6 });

  [...fotos].slice(0, -1).forEach((foto, i) => {
    const adorno = document.createElement('div');
    adorno.className = 'royal';
    adorno.innerHTML = svg(dibujos[i % dibujos.length]);
    foto.after(adorno);
    ver.observe(adorno);
  });
})();
