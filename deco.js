/* Decoración animada de los casos de estudio (ver deco.css).
   Añade una capa decorativa a la cabecera, a cada sección y a «¿Hablamos?»,
   pausa sus animaciones fuera de pantalla y hace entrar los bloques al hacer scroll. */
(function(){
  var root=document.documentElement, caso=root.getAttribute('data-caso');
  if(!caso || !('IntersectionObserver' in window)) return;
  var quieto=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function svg(cls,vb,body){ return '<svg class="'+cls+'" viewBox="'+vb+'" focusable="false">'+body+'</svg>'; }
  function d(s){ return ' style="--d:'+s+'s"'; }

  /* ---------- ZEPHYRA: su marca (dos barras inclinadas), en poca cantidad ---------- */
  function zPuntos(x,y,n,m,gap,rojo){
    var o='';
    for(var i=0;i<n;i++)for(var j=0;j<m;j++){
      var r=(i*m+j)===rojo;
      o+='<circle class="'+(r?'f1':'ft o-bajo')+'" cx="'+(x+j*gap)+'" cy="'+(y+i*gap)+'" r="'+(r?3.5:2.2)+'"/>';
    }
    return o;
  }
  // Las dos barras romboides del logo, inclinadas como en la app.
  // hueco=true: solo el contorno.
  function zBarras(x,y,h,hueco,extra){
    var w=h*.4, s=h*.36, g=h*.14, o='';
    for(var i=0;i<2;i++){
      var x0=x+i*(w+g);
      o+='<path class="'+(hueco?'k1 s2':'f1')+(i?' o-medio':'')+'" d="M'+x0+' '+(y+h)+'L'+(x0+s)+' '+y+'H'+(x0+s+w)+'L'+(x0+w)+' '+(y+h)+'Z"/>';
    }
    return '<g class="'+(extra||'')+'">'+o+'</g>';
  }
  var Z={
    hero: svg('d-hero','0 0 800 700',
      '<g class="a-gira"><circle class="kt s1 o-bajo" cx="430" cy="350" r="300" stroke-dasharray="2 14"/></g>'+
      zBarras(560,70,84,false,'a-flota')+
      zPuntos(660,520,4,4,24,10)),
    secs:[
      svg('d-tr','0 0 400 400', zBarras(230,70,70,true,'a-flota')),
      svg('d-br','0 0 400 400', zPuntos(250,250,4,4,24,-1)),
      svg('d-tr','0 0 400 400', zBarras(240,80,56,false,'a-deriva o-medio')),
      svg('d-bl','0 0 300 300','<g class="a-gira-r"><circle class="kt s1 o-bajo" cx="150" cy="150" r="120" stroke-dasharray="2 10"/></g>'),
      svg('d-tr','0 0 400 400', zBarras(240,80,56,true,'a-flota'))
    ],
    contact: svg('d-tr','0 0 400 400',
        '<g class="a-gira"><circle class="k1 s1 o-bajo" cx="220" cy="200" r="170" stroke-dasharray="2 12"/></g>'+
        zBarras(170,150,90,false,'a-flota'))
  };

  /* ---------- BELLADONNA: solo la flor ---------- */
  // Piezas reales de los assets de Belladonna (img/belladonna-deco)
  /* Las piezas más pesadas tienen versión pequeña: [ancho en px, tamaño al que se ve] */
  var CHICAS={'flor-belladonna':[300,'(min-width:861px) clamp(120px,15vw,290px), 120px']};
  function pieza(cls,nombre,w,h,anim,envoltura){
    var r='img/belladonna-deco/'+nombre, c=CHICAS[nombre];
    return '<div class="d-img '+cls+(envoltura?' '+envoltura:'')+'"><img class="'+anim+'" src="'+r+'.webp"'+(c?' srcset="'+r+'-'+c[0]+'.webp '+c[0]+'w, '+r+'.webp '+w+'w" sizes="'+c[1]+'"':'')+' alt="" width="'+w+'" height="'+h+'" loading="lazy" decoding="async"></div>';
  }
  // Solo la flor: en la cabecera y en «¿Hablamos?»
  var B={
    hero: pieza('p-flor','flor-belladonna',460,586,'a-mece'),
    secs:[],
    contact: pieza('p-flor','flor-belladonna',460,586,'a-mece')
  };

  /* ---------- SANDOW: solo su mascota ---------- */
  // La mascota real de Sandow (el gato), flotando con un halo turquesa
  function gato(cls,pose){
    var r='img/cs-sandow-mascota-'+pose;
    return '<div class="'+cls+' s-gato"><img class="a-flota" src="'+r+'.webp" srcset="'+r+'-300.webp 300w, '+r+'.webp 600w" sizes="'+(cls==='d-mid'?'clamp(120px,16vw,280px)':'clamp(110px,11vw,210px)')+'" alt="" width="600" height="548" loading="lazy" decoding="async"></div>';
  }
  var S={
    hero: gato('d-robot','hola'),
    secs:[],
    contact: gato('d-mid','logro')
  };

  var ARTE={zephyra:Z,belladonna:B,sandow:S}[caso];
  if(!ARTE) return;

  function capa(el,html){
    var c=document.createElement('div'); c.className='deco'; c.setAttribute('aria-hidden','true'); c.innerHTML=html;
    el.insertBefore(c,el.firstChild); return el;
  }
  var zonas=[];
  var hero=document.querySelector('main .hero'); if(hero) zonas.push(capa(hero,ARTE.hero));
  [].forEach.call(document.querySelectorAll('main .sec'),function(s,i){ if(ARTE.secs.length) zonas.push(capa(s,ARTE.secs[i%ARTE.secs.length])); });
  var con=document.querySelector('.contact'); if(con) zonas.push(capa(con,ARTE.contact));

  // Las animaciones solo corren con la zona en pantalla
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ e.target.classList.toggle('en-vista',e.isIntersecting); }); },{rootMargin:'80px 0px'});
  zonas.forEach(function(z){ io.observe(z); });

  if(quieto) return;

  // Entrada de los bloques al aparecer
  var sel=['.hero-grid>*','.sec-top','.sec .prose','.sec .sub>h3','.sec .note','.checks>li','.next>li','.feat>li','.feats>li','.pains>li','.stats>div','.big-q','.ba>figure','.idn>*','.poses>h3','.poses>p','.result-chips','.contact h2','.contact .lede','.contact-cta'].join(',');
  var els=[].filter.call(document.querySelectorAll(sel),function(el){ return !el.closest('.galeria'); });
  var hermanos=new Map();
  els.forEach(function(el){
    var p=el.parentNode, n=hermanos.get(p)||0; hermanos.set(p,n+1);
    el.style.setProperty('--rv',Math.min(n*.08,.6)+'s');
    el.classList.add('rv');
  });
  var io2=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('rv-on'); io2.unobserve(e.target); } });
  },{rootMargin:'0px 0px -8% 0px'});
  els.forEach(function(el){ io2.observe(el); });

  // Sandow: las cifras cuentan hasta su valor
  if(caso==='sandow'){
    [].forEach.call(document.querySelectorAll('.stats b'),function(b){
      var fin=parseInt(b.textContent,10); if(isNaN(fin)||String(fin)!==b.textContent.trim()) return;
      var io3=new IntersectionObserver(function(es){
        if(!es[0].isIntersecting) return; io3.disconnect();
        var t0=null; b.setAttribute('aria-label',String(fin));
        function paso(t){ if(!t0)t0=t; var k=Math.min((t-t0)/1400,1); b.textContent=Math.round(fin*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(paso); }
        requestAnimationFrame(paso);
      });
      io3.observe(b);
    });
  }
})();
