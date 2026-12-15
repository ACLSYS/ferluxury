(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.getElementById('top');
  var heroBg = document.getElementById('heroBg');
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  var yr = document.getElementById('yr');
  if(yr) yr.textContent = new Date().getFullYear();

  // Menú transparente -> sólido y parallax suave del hero
  function onScroll(){
    var y = window.scrollY;
    header.classList.toggle('solid', y > 50);
    if(heroBg && !reduce && y < window.innerHeight){ heroBg.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0)'; }
  }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // Menú móvil
  function toggle(open){
    burger.classList.toggle('open', open);
    nav.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function(){ toggle(!nav.classList.contains('open')); });
  nav.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ toggle(false); }); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') toggle(false); });

  // Aparición al hacer scroll
  var items = document.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('on'); io.unobserve(e.target); } });
    }, {threshold:.12});
    items.forEach(function(el, i){ el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });
  } else { items.forEach(function(el){ el.classList.add('on'); }); }

  // Formulario (solo en contacto.html). Borrador: sin envío real todavía.
  var form = document.getElementById('contactForm');
  if(form){
    var msg = document.getElementById('msg');
    var map = {xv:'XV Años', destino:'Boda destino', playa:'Boda en playa', palapa:'Boda en palapa',
               jardin:'Boda en jardín', salon:'Boda en salón', tematica:'Boda temática',
               vanguardista:'Boda vanguardista', igualitaria:'Boda igualitaria', luxury:'Boda luxury'};
    var ev = new URLSearchParams(location.search).get('evento');
    if(ev && map[ev]) form.tipo.value = map[ev];
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(!form.nombre.value.trim() || !/^\S+@\S+\.\S+$/.test(form.email.value)){
        msg.textContent = 'Escribe tu nombre y un correo válido para poder responderte.';
        return;
      }
      msg.textContent = 'Borrador: aquí se conectará el envío con Resend.';
    });
  }
})();
