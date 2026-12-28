(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const msg = document.getElementById('msg');
  const boton = form.querySelector('button');
  const textoBoton = boton.textContent;

  const q = new URLSearchParams(location.search);
  const evento = q.get('evento');
  const bodas = ['boda', 'destino', 'playa', 'salon', 'palapa', 'jardin', 'tematica', 'vanguardista', 'igualitaria', 'luxury'];
  if (evento === 'xv') form.tipo.value = 'XV años';
  else if (bodas.includes(evento)) form.tipo.value = 'Boda';

  const citas = { 'cita-novia': 'vestido de novia', 'cita-xv': 'vestido de XV años' };
  const vestido = citas[q.get('motivo')];
  if (vestido) {
    form.tipo.value = 'Showroom';
    document.getElementById('c-titulo').textContent = 'Agenda tu cita.';
    form.mensaje.placeholder = 'Cuéntanos qué ' + vestido + ' buscas';
    form.insertAdjacentHTML('beforeend', '<input type="hidden" name="motivo">');
    form.motivo.value = 'Cita: ' + vestido;
  }

  if (form.fecha.type !== 'month') form.fecha.placeholder = 'Ej. junio 2027';

  const reglas = {
    nombre: v => v.trim() ? '' : '¿Cómo te llamas?',
    email: v => !v.trim() ? 'Déjanos tu correo para poder responderte.'
      : /^\S+@\S+\.\S+$/.test(v.trim()) ? '' : 'Revisa tu correo, parece que falta algo.'
  };
  const revisar = campo => {
    const error = reglas[campo](form[campo].value);
    document.getElementById(campo + '-error').textContent = error;
    form[campo].setAttribute('aria-invalid', error ? 'true' : 'false');
    return !error;
  };

  form.addEventListener('input', e => {
    if (reglas[e.target.name] && e.target.getAttribute('aria-invalid') === 'true') revisar(e.target.name);
    if (!boton.disabled) boton.textContent = textoBoton;
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    msg.textContent = '';
    const fallos = Object.keys(reglas).filter(c => !revisar(c));
    if (fallos.length) { form[fallos[0]].focus(); return; }
    boton.disabled = true;
    boton.textContent = 'Enviando...';
    try {
      const r = await fetch('/api/contacto', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      boton.textContent = 'Mensaje enviado';
      msg.textContent = 'Gracias. Recibimos tu mensaje y pronto conversaremos.';
    } catch {
      boton.textContent = textoBoton;
      msg.textContent = 'No pudimos enviar tu mensaje. Escríbenos con el icono de correo.';
    }
    boton.disabled = false;
  });

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ver = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on');
    ver.unobserve(e.target);
  }), { threshold: 0.6 });
  document.querySelectorAll('.c-page .orn, .faq .orn').forEach(o => { o.classList.add('dibuja'); ver.observe(o); });
})();
