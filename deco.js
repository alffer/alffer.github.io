/* Decoración animada de los casos de estudio (ver deco.css).
   Añade una capa decorativa a la cabecera, a cada sección y a «¿Hablamos?»,
   pausa sus animaciones fuera de pantalla y hace entrar los bloques al hacer scroll. */
(function(){
  var root=document.documentElement, caso=root.getAttribute('data-caso');
  if(!caso || !('IntersectionObserver' in window)) return;
  var quieto=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function svg(cls,vb,body){ return '<svg class="'+cls+'" viewBox="'+vb+'" focusable="false">'+body+'</svg>'; }
  function d(s){ return ' style="--d:'+s+'s"'; }

  /* ---------- ZEPHYRA: geometría roja ---------- */
  function zPuntos(x,y,n,m,gap,rojo){
    var o='';
    for(var i=0;i<n;i++)for(var j=0;j<m;j++){
      var r=(i*m+j)===rojo;
      o+='<circle class="'+(r?'f1 a-late':'ft o-medio')+'" cx="'+(x+j*gap)+'" cy="'+(y+i*gap)+'" r="'+(r?5:2.6)+'"/>';
    }
    return o;
  }
  var Z={
    hero: svg('d-hero','0 0 800 700',
      '<circle class="k1 s2 a-gira" cx="430" cy="350" r="300" stroke-dasharray="3 16"/>'+
      '<circle class="kt s1 o-bajo a-dibuja" pathLength="1" cx="430" cy="350" r="215"'+d(.2)+'/>'+
      '<g class="a-flota"><rect class="f1" x="610" y="40" width="120" height="120" transform="rotate(15 670 100)"/></g>'+
      '<g class="a-deriva"'+d(1)+'><rect class="kt s2" x="560" y="100" width="70" height="70" transform="rotate(-8 595 135)"/></g>'+
      '<g class="a-gira-rapido"><path class="k1 s3" d="M110 590 170 694H50Z"/></g>'+
      '<g class="a-deriva"'+d(2)+'><path class="f1" d="M420 700a95 95 0 0 1 190 0Z"/></g>'+
      '<path class="k1 s3 a-dibuja" pathLength="1" d="M20 160 150 30"'+d(.6)+'/>'+
      '<path class="k1 s3 a-dibuja" pathLength="1" d="M44 184 174 54"'+d(.75)+'/>'+
      '<path class="k1 s3 a-dibuja" pathLength="1" d="M68 208 198 78"'+d(.9)+'/>'+
      zPuntos(650,500,5,5,26,12)+
      '<rect class="ft a-aparece" x="700" y="320" width="22" height="22"'+d(1.2)+'/>'),
    secs:[
      svg('d-tr','0 0 400 400',
        '<g class="a-gira"><rect class="k1 s2" x="60" y="60" width="280" height="280"/></g>'+
        '<g class="a-gira-r"><rect class="kt s1 o-medio" x="110" y="110" width="180" height="180" transform="rotate(45 200 200)"/></g>'+
        '<rect class="f1 a-late" x="176" y="176" width="48" height="48"/>'+
        '<circle class="k1 s2 a-aparece" cx="340" cy="60" r="18"'+d(.4)+'/>'),
      svg('d-br','0 0 400 400',
        '<circle class="k1 s2 a-dibuja" pathLength="1" cx="200" cy="200" r="150"/>'+
        '<g class="a-flota"><path class="f1" d="M200 50a150 150 0 0 1 0 300Z"/></g>'+
        '<path class="kt s2 a-dibuja" pathLength="1" d="M30 120H170"'+d(.3)+'/>'+
        '<path class="kt s2 a-dibuja" pathLength="1" d="M30 150H130"'+d(.45)+'/>'+
        '<path class="kt s2 a-dibuja" pathLength="1" d="M30 180H90"'+d(.6)+'/>')+
      svg('d-tl','0 0 200 200', zPuntos(20,20,4,4,28,5)),
      svg('d-tr','0 0 400 400', (function(){
        var o='',k=0;
        for(var i=0;i<3;i++)for(var j=0;j<3;j++,k++){
          var x=60+j*100,y=60+i*100, lleno=(k===2||k===4||k===7);
          o+='<path class="'+(lleno?'f1':'k1 s2')+' a-aparece" d="M'+x+' '+(y+80)+'l40-80 40 80Z"'+d(k*.12)+'/>';
        }
        return '<g class="a-deriva">'+o+'</g>';
      })()),
      svg('d-bl','0 0 300 300',
        '<g class="a-gira-r"><circle class="kt s1 o-medio" cx="150" cy="150" r="120" stroke-dasharray="2 10"/></g>'+
        '<g class="a-flota"><rect class="f1" x="110" y="110" width="80" height="80" transform="rotate(30 150 150)"/></g>')+
      svg('d-tr','0 0 300 300','<g class="a-gira-rapido"><path class="k1 s3" d="M150 40 250 210H50Z"/></g>')
    ],
    contact: svg('d-tr','0 0 400 400',
        '<g class="a-gira"><circle class="k1 s2" cx="220" cy="200" r="170" stroke-dasharray="4 14"/></g>'+
        '<g class="a-flota"><rect class="f1" x="170" y="150" width="110" height="110" transform="rotate(20 225 205)"/></g>'+
        '<g class="a-deriva"><path class="k2 s2" d="M70 330 120 250 170 330Z"/></g>')+
      svg('d-bl','0 0 300 300','<g class="a-deriva"'+d(1.5)+'><path class="f1" d="M30 300a120 120 0 0 1 240 0Z"/></g>')
  };

  /* ---------- BELLADONNA: dorado, elegancia y estrellas ---------- */
  function estrella(x,y,s,del,cls){
    return '<path class="'+(cls||'f1')+' a-titila" d="M'+x+' '+(y-s)+'C'+(x+s*.12)+' '+(y-s*.2)+' '+(x+s*.2)+' '+(y-s*.12)+' '+(x+s)+' '+y+'C'+(x+s*.2)+' '+(y+s*.12)+' '+(x+s*.12)+' '+(y+s*.2)+' '+x+' '+(y+s)+'C'+(x-s*.12)+' '+(y+s*.2)+' '+(x-s*.2)+' '+(y+s*.12)+' '+(x-s)+' '+y+'C'+(x-s*.2)+' '+(y-s*.12)+' '+(x-s*.12)+' '+(y-s*.2)+' '+x+' '+(y-s)+'Z"'+d(del)+'/>';
  }
  function esquina(cls){
    return svg(cls,'0 0 200 200',
      '<path class="k1 s1 a-dibuja" pathLength="1" d="M20 180V20H180"/>'+
      '<path class="k1 s1 a-dibuja" pathLength="1" d="M34 180V34H180"'+d(.3)+'/>'+
      '<path class="f1 a-aparece" d="M20 8 28 20 20 32 12 20Z"'+d(1)+'/>'+
      estrella(120,60,9,.4)+estrella(70,130,6,1.6));
  }
  function cielo(cls,n,semilla){
    var o='',x=semilla;
    function r(){ x=(x*9301+49297)%233280; return x/233280; }
    for(var i=0;i<n;i++) o+=estrella(Math.round(r()*380+10),Math.round(r()*380+10),Math.round(4+r()*10),+(r()*3.4).toFixed(2));
    return svg(cls,'0 0 400 400',o);
  }
  var B={
    hero: svg('d-hero','0 0 800 700',
        '<circle class="k1 s1 a-dibuja" pathLength="1" cx="460" cy="340" r="290"/>'+
        '<circle class="k1 s1 o-medio" cx="460" cy="340" r="268" stroke-dasharray="1 9"/>'+
        estrella(140,90,16,.2)+estrella(720,120,10,1.1)+estrella(760,560,14,.6)+estrella(200,620,8,1.8)+estrella(640,40,6,2.4)+estrella(90,400,7,1.4)),
    secs:[
      cielo('d-tr',8,41),
      esquina('d-tl')+cielo('d-br',9,7),
      cielo('d-tr',7,23),
      esquina('d-tl')+cielo('d-br',8,59)
    ],
    contact: (function(){
      var p=[[60,300],[130,210],[220,240],[290,140],[360,180],[330,60]], l='', s='';
      for(var i=0;i<p.length;i++){
        if(i) l+='<path class="k1 s1 o-medio a-dibuja" pathLength="1" d="M'+p[i-1][0]+' '+p[i-1][1]+'L'+p[i][0]+' '+p[i][1]+'"'+d(i*.35)+'/>';
        s+=estrella(p[i][0],p[i][1],i%2?9:13,i*.5);
      }
      return svg('d-tr','0 0 400 400',l+s)+cielo('d-bl',10,91)+
        svg('d-mid','0 0 200 200','<g class="a-flota"><path class="f1" d="M120 30A72 72 0 1 0 170 150 60 60 0 1 1 120 30Z"/></g>');
    })()
  };

  /* ---------- SANDOW: circuitos, robot y azul eléctrico ---------- */
  function circuito(cls){
    var pistas=['M0 60H120L150 90H260L290 60H400','M0 160H80L110 130H200V220L230 250H400','M60 400V330L90 300H170L200 270','M400 330H320L300 350H240'];
    var o='';
    pistas.forEach(function(p,i){
      o+='<path class="k1 s2 o-medio a-dibuja" pathLength="1" d="'+p+'"'+d(i*.25)+'/>';
      o+='<path class="k2 s3 a-pulso" pathLength="1" d="'+p+'"'+d(i*.8)+'/>';
    });
    [[260,90],[200,220],[200,270],[240,350],[150,90]].forEach(function(c,i){
      o+='<circle class="f1 a-aparece" cx="'+c[0]+'" cy="'+c[1]+'" r="6"'+d(.6+i*.15)+'/><circle class="k1 s2 a-late" cx="'+c[0]+'" cy="'+c[1]+'" r="12"'+d(i*.4)+'/>';
    });
    return svg(cls,'0 0 400 400',o);
  }
  function radar(cls){
    var t='';
    for(var i=0;i<24;i++){ var a=i*Math.PI/12, r1=176, r2=i%6?184:194; t+='M'+(200+r1*Math.cos(a)).toFixed(1)+' '+(200+r1*Math.sin(a)).toFixed(1)+'L'+(200+r2*Math.cos(a)).toFixed(1)+' '+(200+r2*Math.sin(a)).toFixed(1); }
    return svg(cls,'0 0 400 400',
      '<path class="k1 s1 o-medio" d="'+t+'"/>'+
      '<circle class="k1 s1 o-bajo" cx="200" cy="200" r="170"/>'+
      '<g class="a-gira-rapido"><circle class="k1 s3" cx="200" cy="200" r="150" stroke-dasharray="60 30 10 30"/></g>'+
      '<g class="a-gira-r"><circle class="k2 s2" cx="200" cy="200" r="118" stroke-dasharray="4 10"/></g>'+
      '<path class="k1 s1 o-medio" d="M200 70V330M70 200H330"/>'+
      '<circle class="f2 a-late" cx="200" cy="200" r="10"/>');
  }
  function robot(cls,saluda){
    return svg(cls,'0 0 140 170','<g class="a-flota">'+
      '<path class="k1 s3" d="M70 30V12"/><circle class="f2 a-led" cx="70" cy="9" r="7"/>'+
      '<rect class="k1 s3" x="26" y="30" width="88" height="64" rx="16"/>'+
      '<rect class="fb" x="37" y="43" width="66" height="36" rx="10" opacity=".9"/>'+
      '<rect class="k2 s1" x="37" y="43" width="66" height="36" rx="10"/>'+
      '<g class="a-parpadea"><circle class="f2" cx="55" cy="61" r="7"/><circle class="f2" cx="85" cy="61" r="7"/></g>'+
      '<path class="k1 s3" d="M18 52v20M122 52v20"/>'+
      '<rect class="k1 s3" x="40" y="104" width="60" height="46" rx="10"/>'+
      '<path class="k2 s3 a-pulso" pathLength="1" d="M52 118H88M52 130H74" style="stroke-dasharray:.5 .5;animation-duration:2s"/>'+
      '<path class="k1 s3" d="M40 116 24 132"/>'+
      (saluda?'<path class="k1 s3 a-saluda" d="M100 116 118 96"/>':'<path class="k1 s3" d="M100 116 116 132"/>')+
      '<path class="k1 s3" d="M56 150v14M84 150v14"/></g>');
  }
  var S={
    hero: '<div class="s-suelo"></div><div class="s-escaner"></div>'+circuito('d-tr')+robot('d-robot',true),
    secs:[ circuito('d-tr'), radar('d-br'), circuito('d-bl')+radar('d-tr'), radar('d-tr') ],
    contact: '<div class="s-escaner"></div>'+circuito('d-tr')+robot('d-mid',true)
  };

  var ARTE={zephyra:Z,belladonna:B,sandow:S}[caso];
  if(!ARTE) return;

  function capa(el,html){
    var c=document.createElement('div'); c.className='deco'; c.setAttribute('aria-hidden','true'); c.innerHTML=html;
    el.insertBefore(c,el.firstChild); return el;
  }
  var zonas=[];
  var hero=document.querySelector('main .hero'); if(hero) zonas.push(capa(hero,ARTE.hero));
  [].forEach.call(document.querySelectorAll('main .sec'),function(s,i){ zonas.push(capa(s,ARTE.secs[i%ARTE.secs.length])); });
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
