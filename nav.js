/* Barra superior común: menú de móvil, desplegable «Proyectos» y firma "___ AF." que rota.
   Se carga con defer, después de i18n.js (que ya ha traducido los textos y añadido ?lang=). */
(function(){
  var dd=document.querySelector('.nav-dd');
  if(dd){
    var btn=dd.querySelector('.nav-dd-btn'), menu=dd.querySelector('.nav-dd-menu');
    var items=function(){return [].slice.call(menu.querySelectorAll('a'));};
    function isOpen(){return btn.getAttribute('aria-expanded')==='true';}
    function open(focus){
      btn.setAttribute('aria-expanded','true'); menu.hidden=false;
      if(focus==='first') items()[0].focus();
      else if(focus==='last'){var l=items();l[l.length-1].focus();}
    }
    function close(back){
      if(!isOpen()) return;
      btn.setAttribute('aria-expanded','false'); menu.hidden=true;
      if(back) btn.focus();
    }
    btn.addEventListener('click',function(){ isOpen()?close():open(); });
    btn.addEventListener('keydown',function(e){
      if(e.key==='ArrowDown'){e.preventDefault();open('first');}
      else if(e.key==='ArrowUp'){e.preventDefault();open('last');}
    });
    menu.addEventListener('keydown',function(e){
      var l=items(), i=l.indexOf(document.activeElement);
      if(e.key==='ArrowDown'){e.preventDefault();l[(i+1)%l.length].focus();}
      else if(e.key==='ArrowUp'){e.preventDefault();l[(i-1+l.length)%l.length].focus();}
      else if(e.key==='Home'){e.preventDefault();l[0].focus();}
      else if(e.key==='End'){e.preventDefault();l[l.length-1].focus();}
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&isOpen()){e.preventDefault();close(dd.contains(document.activeElement));}
    });
    /* Se cierra al pulsar fuera, al salir con el tabulador o al elegir un enlace de esta misma página */
    document.addEventListener('pointerdown',function(e){ if(!dd.contains(e.target)) close(); });
    dd.addEventListener('focusout',function(e){ if(e.relatedTarget&&!dd.contains(e.relatedTarget)) close(); });
    menu.addEventListener('click',function(e){ if(e.target.closest('a')) close(); });
    window.addEventListener('pageshow',function(){ close(); });
  }

  /* Menú de móvil y tableta: el botón abre un panel con los enlaces, el idioma y el tema */
  var mb=document.querySelector('.menu-btn'), panel=document.getElementById('nav-panel');
  if(mb&&panel){
    var nav=mb.closest('nav');
    function abrir(on,back){
      if((mb.getAttribute('aria-expanded')==='true')===on) return;
      mb.setAttribute('aria-expanded',String(on)); panel.classList.toggle('is-open',on);
      document.documentElement.classList.toggle('menu-open',on);
      if(back) mb.focus();
    }
    mb.addEventListener('click',function(){ abrir(mb.getAttribute('aria-expanded')!=='true'); });
    panel.addEventListener('click',function(e){ if(e.target.closest('.links a')) abrir(false); });
    nav.querySelector('.brand').addEventListener('click',function(){ abrir(false); });
    /* Escape cierra primero la lista de proyectos (arriba, que cancela el evento) y después el panel */
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!e.defaultPrevented) abrir(false,panel.contains(document.activeElement)); });
    nav.addEventListener('focusout',function(e){ if(e.relatedTarget&&!nav.contains(e.relatedTarget)) abrir(false); });
    window.matchMedia('(min-width:901px)').addEventListener('change',function(e){ if(e.matches) abrir(false); });
    window.addEventListener('pageshow',function(){ abrir(false); });
  }

  /* Firma "___ AF.": rota el adjetivo cada 2,2 s (todas las firmas a la vez); nada con reduced-motion */
  var sigs=[].slice.call(document.querySelectorAll('[data-af] .af-words'));
  if(!sigs.length) return;
  var n=sigs[0].children.length, i=0, mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  (function tick(){
    setTimeout(function(){
      if(!mq.matches&&!document.hidden){
        var prev=i; i=(i+1)%n;
        sigs.forEach(function(s){
          var w=s.children;
          for(var k=0;k<n;k++) w[k].classList.remove('is-out');
          w[prev].classList.remove('is-on'); w[prev].classList.add('is-out');
          w[i].classList.add('is-on');
        });
      }
      tick();
    },2200);
  })();
})();
