(function(){
  if(!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('js-fx');

  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting){ e.target.classList.add('ver'); io.unobserve(e.target); }
    });
  }, {threshold:.2});
  document.querySelectorAll('.fx').forEach(function(f){ io.observe(f); });

  var banda = document.querySelector('.srv-banda img');
  if(!banda) return;
  var espera = false;
  function mover(){
    var r = banda.parentNode.getBoundingClientRect();
    var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    banda.style.transform = 'scale(1.12) translateY(' + (Math.max(-1, Math.min(1, p)) * -4) + '%)';
    espera = false;
  }
  addEventListener('scroll', function(){ if(!espera){ espera = true; requestAnimationFrame(mover); } }, {passive:true});
  mover();
})();
