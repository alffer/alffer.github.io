/* Títulos que se teclean solos al llegar con el scroll (oficina.html).
   Va después de i18n.js para teclear el texto ya traducido.
   El texto completo queda para los lectores de pantalla en un .sr-only y la parte
   visual va en aria-hidden; lo que falta por teclear ocupa su sitio en transparente,
   así que el título no se mueve. Con «reducir movimiento» no se hace nada. */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var titulos=[].slice.call(document.querySelectorAll('main h1.display, main h2.display, .contact h2.display'));
  if(!titulos.length) return;

  function prepara(h){
    var trozos=[];
    [].slice.call(h.childNodes).forEach(function(n){
      if(n.nodeType!==3 || !n.nodeValue.trim()) return;
      var texto=n.nodeValue, caja=document.createElement('span'), sr=document.createElement('span'),
          vis=document.createElement('span'), resto=document.createElement('span'), cur=document.createElement('span');
      sr.className='sr-only'; sr.textContent=texto;
      caja.className='tw'; caja.setAttribute('aria-hidden','true');
      vis.className='tw-v'; resto.className='tw-r'; cur.className='tw-c';
      resto.textContent=texto;
      caja.appendChild(vis); caja.appendChild(cur); caja.appendChild(resto);
      h.insertBefore(sr,n); h.insertBefore(caja,n); h.removeChild(n);
      trozos.push({texto:texto,vis:vis,resto:resto,cur:cur});
    });
    h._tw=trozos;
    h.classList.add('tw-espera');
  }

  function teclea(h){
    var trozos=h._tw, t=0, i=0;
    if(!trozos||!trozos.length) return;
    h.classList.remove('tw-espera'); h.classList.add('tw-activo');
    function paso(){
      var tz=trozos[t];
      i++;
      tz.vis.textContent=tz.texto.slice(0,i); tz.resto.textContent=tz.texto.slice(i);
      if(i>=tz.texto.length){ t++; i=0;
        if(t>=trozos.length){ h.classList.remove('tw-activo'); setTimeout(function(){ h.classList.add('tw-hecho'); guino(h); },2000); return; }
        tz.cur.classList.add('tw-fin'); trozos[t].cur.classList.remove('tw-fin');
      }
      var c=tz.texto.charAt(i-1);
      setTimeout(paso, c===' '?70:(/[.,:;¿?¡!]/.test(c)?160:28+Math.random()*44));
    }
    trozos.forEach(function(tz,k){ if(k) tz.cur.classList.add('tw-fin'); });
    setTimeout(paso,220);
  }

  /* Al acabar, una letra de cada título hace un guiño de vez en cuando (distinto en cada uno). */
  var GUINOS=['neon','salto','giro','tiembla','cae','color'], nGuino=0;
  function guino(h){
    var tz=h._tw&&h._tw[h._tw.length-1]; if(!tz) return;
    var txt=tz.texto, letras=[], m, re=/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g;
    while((m=re.exec(txt))) letras.push(m.index);
    if(!letras.length) return;
    var i=letras[Math.floor(letras.length*(0.45+Math.random()*0.5))]||letras[letras.length-1];
    var g=document.createElement('span');
    g.className='tw-g tw-g-'+GUINOS[nGuino++%GUINOS.length];
    g.style.setProperty('--tw-d',(Math.random()*4).toFixed(2)+'s');
    g.textContent=txt.charAt(i);
    tz.vis.textContent=txt.slice(0,i);
    tz.vis.appendChild(g);
    tz.vis.appendChild(document.createTextNode(txt.slice(i+1)));
  }

  titulos.forEach(prepara);
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); teclea(e.target); } });
  },{threshold:.6,rootMargin:'0px 0px -8% 0px'});
  titulos.forEach(function(h){ io.observe(h); });
})();
