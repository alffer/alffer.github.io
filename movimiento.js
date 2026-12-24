/* «Pausar animaciones», en el pie: para quien no quiere movimiento y no lo tiene desactivado en su sistema.
   Al activarlo, la página se comporta como si el sistema pidiera menos movimiento: así vale todo lo que ya
   respeta prefers-reduced-motion, en CSS y en JS. Se carga en el <head>, sin defer, antes que los demás. */
(function(){
  var CLAVE='animaciones', nativo=window.matchMedia.bind(window), pausado=false;
  try{ pausado=localStorage.getItem(CLAVE)==='no'; }catch(e){}
  function traduce(q){
    return q.replace(/\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/g,'(min-width:0px)')
            .replace(/\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/g,'(max-width:0px)');
  }
  function reglas(lista){
    [].forEach.call(lista,function(r){
      if(r.media&&/prefers-reduced-motion/.test(r.media.mediaText)) r.media.mediaText=traduce(r.media.mediaText);
      if(r.cssRules) reglas(r.cssRules);
    });
  }
  if(pausado) window.matchMedia=function(q){ return nativo(traduce(q)); };

  document.addEventListener('DOMContentLoaded',function(){
    if(pausado){
      [].forEach.call(document.styleSheets,function(h){ try{ reglas(h.cssRules); }catch(e){} }); // las de otro dominio no se pueden leer
      [].forEach.call(document.querySelectorAll('source[media]'),function(s){ s.media=traduce(s.media); });
    }
    /* Si el sistema ya pide menos movimiento, no hay nada que pausar */
    var pie=document.querySelector('.foot-small');
    if(!pie||nativo('(prefers-reduced-motion: reduce)').matches) return;
    var en=window.AF_EN, b=document.createElement('button');
    b.type='button'; b.className='foot-mov';
    b.textContent=pausado?(en?'Resume animations':'Reanudar animaciones'):(en?'Pause animations':'Pausar animaciones');
    b.addEventListener('click',function(){
      try{ localStorage.setItem(CLAVE,pausado?'si':'no'); sessionStorage.setItem('foco-mov','1'); }catch(e){}
      location.reload();
    });
    pie.appendChild(b);
    try{ if(sessionStorage.getItem('foco-mov')){ sessionStorage.removeItem('foco-mov'); b.focus(); } }catch(e){}
  });
})();
