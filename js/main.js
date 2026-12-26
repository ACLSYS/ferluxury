(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.getElementById('top');
  var heroBg = document.getElementById('heroBg');
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  var yr = document.getElementById('yr');
  if(yr) yr.textContent = new Date().getFullYear();

  // Aparición al hacer scroll (va primero: así el contenido no queda oculto)
  var items = document.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting) return;
        e.target.classList.add('on');
        io.unobserve(e.target);
        setTimeout(function(){ e.target.style.transitionDelay = ''; }, 1500);
      });
    }, {threshold:.12});
    items.forEach(function(el, i){ el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });
  } else {
    items.forEach(function(el){ el.classList.add('on'); });
  }

  // Menú transparente -> sólido y parallax suave del hero
  function onScroll(){
    if(!header) return;
    var y = window.scrollY;
    header.classList.toggle('solid', y > 50);
    if(heroBg && !reduce && y < window.innerHeight){
      heroBg.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0)';
    }
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // Menú móvil
  if(!header || !burger || !nav) return;
  function toggle(open){
    burger.classList.toggle('open', open);
    nav.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function(){ toggle(!nav.classList.contains('open')); });
  nav.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ toggle(false); }); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') toggle(false); });
  window.addEventListener('resize', function(){
    if(!burger.getClientRects().length && nav.classList.contains('open')) toggle(false);
  });
})();