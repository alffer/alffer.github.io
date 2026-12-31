/* Barra superior común: menú de móvil, desplegable «Proyectos», firma "___ AF." que rota
   y botón «Copiar correo» junto al mailto: de contacto.
   Se carga con defer, después de i18n.js (que ya ha traducido los textos y añadido ?lang=). */
(function(){
  function correoDeHref(href){
    if(typeof href!=='string') return '';
    var m=/^mailto:([^?#]+)/i.exec(href.trim());
    if(!m) return '';
    try{ return decodeURIComponent(m[1]).trim(); }catch(e){ return m[1].trim(); }
  }

  function copiarTexto(texto,nav){
    var n=nav!==undefined?nav:(typeof navigator!=='undefined'?navigator:null);
    if(!texto||!n||!n.clipboard||typeof n.clipboard.writeText!=='function'){
      return Promise.resolve(false);
    }
    try{
      return Promise.resolve(n.clipboard.writeText(texto)).then(
        function(){ return true; },
        function(){ return false; }
      );
    }catch(e){
      return Promise.resolve(false);
    }
  }

  function iniciarCopiarCorreo(doc,opts){
    var d=doc||(typeof document!=='undefined'?document:null);
    if(!d) return [];
    var o=opts||{};
    var T=o.T||(typeof window!=='undefined'&&window.AF_T)||function(s){ return s; };
    var duracion=typeof o.duracion==='number'?o.duracion:2000;
    var enlaces=[].slice.call(d.querySelectorAll('.contact a[href]'));
    var botones=[];
    enlaces.forEach(function(enlace){
      if(!correoDeHref(enlace.getAttribute('href'))||!enlace.parentNode) return;
      if(enlace.nextElementSibling&&enlace.nextElementSibling.classList&&enlace.nextElementSibling.classList.contains('btn-copiar')) return;
      var tCopiar=T('Copiar correo'), tCopiado=T('Copiado'), tError=T('No se pudo copiar');
      var btn=d.createElement('button');
      btn.type='button';
      btn.className='btn ghost alt btn-copiar';
      var caja=d.createElement('span');
      caja.className='btn-copiar-txt';
      var lbl=d.createElement('span');
      lbl.className='btn-copiar-lbl';
      lbl.textContent=tCopiar;
      var ok=d.createElement('span');
      ok.className='btn-copiar-ok';
      ok.setAttribute('aria-hidden','true');
      ok.textContent=tCopiado;
      var err=d.createElement('span');
      err.className='btn-copiar-err';
      err.setAttribute('aria-hidden','true');
      err.textContent=tError;
      caja.appendChild(lbl);
      caja.appendChild(ok);
      caja.appendChild(err);
      btn.appendChild(caja);
      var live=d.createElement('span');
      live.className='sr-only';
      live.setAttribute('aria-live','polite');
      live.setAttribute('aria-atomic','true');
      enlace.parentNode.insertBefore(btn,enlace.nextSibling);
      enlace.parentNode.insertBefore(live,btn.nextSibling);
      var timer=null, seq=0;
      btn.addEventListener('click',function(){
        var turno=++seq;
        if(timer){ clearTimeout(timer); timer=null; }
        live.textContent='';
        var dir=correoDeHref(enlace.getAttribute('href'));
        copiarTexto(dir,o.navigator).then(function(hecho){
          if(turno!==seq) return;
          btn.classList.remove('is-copiado');
          btn.classList.remove('is-error');
          btn.classList.add(hecho?'is-copiado':'is-error');
          live.textContent=hecho?tCopiado:tError;
          timer=setTimeout(function(){
            timer=null;
            btn.classList.remove('is-copiado');
            btn.classList.remove('is-error');
            live.textContent='';
          },duracion);
        });
      });
      botones.push(btn);
    });
    return botones;
  }

  if(typeof module==='object'&&module.exports){
    module.exports={
      correoDeHref:correoDeHref,
      copiarTexto:copiarTexto,
      iniciarCopiarCorreo:iniciarCopiarCorreo
    };
  }

  if(typeof document==='undefined') return;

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

  iniciarCopiarCorreo(document);

  /* Firma "___ AF.": rota el adjetivo cada 2,2 s (todas las firmas a la vez); nada con reduced-motion */
  var sigs=[].slice.call(document.querySelectorAll('[data-af] .af-words'));
  if(sigs.length){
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
  }
})();
