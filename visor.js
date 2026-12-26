/* Visor de los casos: amplía las pantallas de «Así se ve» (.pantallas). Estilos en aire.css. Ver docs/casos.md */
(function(){
  var imgs=[].slice.call(document.querySelectorAll('.pantallas img'));
  if(!imgs.length || !window.HTMLDialogElement) return;
  var d=document.createElement('dialog'); d.className='visor'; d.setAttribute('aria-label',AF_T('Captura ampliada'));
  d.innerHTML='<div class="visor-in"><button type="button" class="visor-cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><figure class="visor-fig"><img alt=""></figure><div class="visor-pie"><button type="button" data-v="-1" aria-label="Captura anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg></button><p class="visor-txt" aria-live="polite"></p><button type="button" data-v="1" aria-label="Captura siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg></button></div></div>';
  if(window.AF_tr) AF_tr(d);
  document.body.appendChild(d);
  var vi=d.querySelector('.visor-fig img'), vt=d.querySelector('.visor-txt'), idx=0, origen=null;
  function muestra(i){
    idx=(i+imgs.length)%imgs.length; var im=imgs[idx];
    vi.src=im.getAttribute('src'); vi.alt=im.alt;
    vt.textContent=im.closest('figure').querySelector('figcaption').textContent+' · '+(idx+1)+AF_T(' de ')+imgs.length;
  }
  imgs.forEach(function(im,i){
    im.tabIndex=0; im.setAttribute('role','button');
    im.setAttribute('aria-label',AF_T('Ampliar captura: ')+im.alt);
    function abre(){ origen=im; muestra(i); d.showModal(); }
    im.addEventListener('click',abre);
    im.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); abre(); } });
  });
  d.querySelector('.visor-cerrar').addEventListener('click',function(){ d.close(); });
  [].forEach.call(d.querySelectorAll('[data-v]'),function(b){ b.addEventListener('click',function(){ muestra(idx+ +b.getAttribute('data-v')); }); });
  d.addEventListener('keydown',function(e){ if(e.key==='ArrowRight') muestra(idx+1); if(e.key==='ArrowLeft') muestra(idx-1); });
  d.addEventListener('click',function(e){ if(!e.target.closest('button,img,.visor-pie')) d.close(); });
  d.addEventListener('close',function(){ if(origen) origen.focus(); });
})();
