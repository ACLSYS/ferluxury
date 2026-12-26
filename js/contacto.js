(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const msg = document.getElementById('msg');
  const boton = form.querySelector('button');

  // Preselección por enlace: ?evento= y ?motivo=
  const q = new URLSearchParams(location.search);
  const eventos = { xv: 'XV Años', destino: 'Boda destino', playa: 'Boda en playa', salon: 'Boda en salón',
    palapa: 'Boda en palapa', jardin: 'Boda en jardín', tematica: 'Boda temática',
    vanguardista: 'Boda vanguardista', igualitaria: 'Boda igualitaria', luxury: 'Boda luxury' };
  if (eventos[q.get('evento')]) form.tipo.value = eventos[q.get('evento')];

  // Variante: cita para vestido
  const citas = { 'cita-novia': 'vestido de novia', 'cita-xv': 'vestido de XV años' };
  const vestido = citas[q.get('motivo')];
  if (vestido) {
    form.tipo.value = 'Cita en showroom';
    document.getElementById('c-titulo').textContent = 'Agenda tu cita.';
    form.mensaje.placeholder = 'Cuéntanos qué ' + vestido + ' buscas';
    form.insertAdjacentHTML('beforeend', '<input type="hidden" name="motivo">');
    form.motivo.value = 'Cita: ' + vestido;
  }

  // Navegadores sin type="month" lo convierten en texto
  if (form.fecha.type !== 'month') form.fecha.placeholder = 'Ej. junio 2027';

  // Solo confirma el envío si el servidor responde correctamente
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.nombre.value.trim() || !/^\S+@\S+\.\S+$/.test(form.email.value)) {
      msg.textContent = 'Escribe tu nombre y un correo válido para poder responderte.';
      return;
    }
    boton.disabled = true;
    msg.textContent = 'Enviando...';
    try {
      const r = await fetch('/api/contacto', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      msg.textContent = 'Gracias. Tu mensaje fue enviado.';
    } catch {
      msg.textContent = 'No pudimos enviar tu mensaje. Escríbenos con el icono de correo.';
    }
    boton.disabled = false;
  });

  // Las líneas de los ornamentos se dibujan una sola vez
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ver = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on');
    ver.unobserve(e.target);
  }), { threshold: 0.6 });
  document.querySelectorAll('.c-page .orn, .faq .orn').forEach(o => { o.classList.add('dibuja'); ver.observe(o); });
})();