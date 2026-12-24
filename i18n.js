/* Idioma de la web: español o inglés.
   1. Si la dirección lleva ?lang=es o ?lang=en, manda eso, y se mantiene al navegar entre páginas.
   2. Si no, el idioma del navegador: español si lo prefiere; si no, inglés.
   Cada página define antes window.AF_D con su diccionario (text, attr, title). */
(function(){
  var C={
    text:{
      "Saltar al contenido":"Skip to content",
      "Alba Fernández, inicio":"Alba Fernández, home",
      "Alba Fernández, volver arriba":"Alba Fernández, back to top",
      "Inicio":"Home",
      "Menú":"Menu",
      "Proyectos":"Projects",
      "La oficina":"The office",
      "Experiencia":"Experience",
      "Sobre mí":"About me",
      "Contacto":"Contact",
      "Web pensada para el móvil":"Web designed for mobile",
      "App Android":"Android app",
      "Biblioteca y sociedad de lectura sin spoilers":"Spoiler-free library and reading society",
      "Dieta, peso y entreno en una app":"Diet, weight and training in one app",
      "Plataforma para entrenadores personales":"Platform for personal trainers",
      "Web de una marca de mesas de piedra":"Website for a stone table brand",
      "Mi equipo de agentes de IA":"My team of AI agents",
      "Ver todos en la portada":"See them all on the home page",
      "← Volver al portfolio":"← Back to portfolio",
      "¿Hablamos?":"Shall we talk?",
      "Si te pica la curiosidad por cómo lo pensé, escríbeme. Me encanta contarlo con calma.":"If you’re curious about how I thought it through, write to me. I love talking about it at length.",
      "Escríbeme un email":"Send me an email",
      ", se abre en otra pestaña":", opens in a new tab",
      "GIJÓN (ASTURIAS) · REMOTO 100%":"GIJÓN (ASTURIAS) · 100% REMOTE",
      "Alba Fernández · Diseñada por mí y construida con IA.":"Alba Fernández · Designed by me and built with AI.",
      "Pantallas":"Screens",
      "Herramientas":"Tools",
      "Plataforma":"Platform",
      "Estado":"Status",
      "Rol":"Role",
      "Decisiones":"Decisions",
      "Qué decidí y por qué":"What I decided and why",
      "Así se ve":"How it looks",
      "Así se ve en el móvil":"How it looks on mobile"
    },
    attr:{
      "aria-label|Principal":"Main",
      "aria-label|Cambiar a modo oscuro":"Switch to dark mode",
      "aria-label|Captura anterior":"Previous screenshot",
      "aria-label|Captura siguiente":"Next screenshot",
      "aria-label|Pausar el avance automático":"Pause autoplay",
      "aria-label|Reanudar el avance automático":"Resume autoplay",
      "aria-label|Cerrar":"Close",
      "aria-label|Navegación entre casos":"Case study navigation",
      "aria-label|Navegación":"Navigation",
      "aria-label|Alba Fernández, volver al portfolio":"Alba Fernández, back to portfolio",
      "aria-label|Contacto":"Contact",
      "aria-label|Volver arriba":"Back to top",
      "content|es_ES":"en_US",
      "content|Alba Fernández. Algunas ideas merecen salir de la cabeza. Product Designer / UX/UI / AI-assisted workflows & Design QA":"Alba Fernández. Some ideas deserve to leave my head. Product Designer / UX/UI / AI-assisted workflows & Design QA"
    },
    js:{
      "Cambiar a modo claro":"Switch to light mode",
      "Cambiar a modo oscuro":"Switch to dark mode",
      "Captura ampliada":"Enlarged screenshot",
      "Ampliar captura: ":"Enlarge screenshot: ",
      "Pausar el avance automático":"Pause autoplay",
      "Reanudar el avance automático":"Resume autoplay",
      " de ":" of "
    }
  };
  var P=window.AF_D||{};
  function merge(k){var o={},s;for(s in C[k])o[s]=C[k][s];if(P[k])for(s in P[k])o[s]=P[k][s];return o;}
  var D={text:merge('text'),attr:merge('attr'),js:merge('js')};

  var q=new URLSearchParams(location.search).get('lang');
  if(q!=='es'&&q!=='en') q=null;
  function detect(){
    var l=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||''];
    for(var i=0;i<l.length;i++){var m=/^(es|en)\b/i.exec(l[i]||'');if(m)return m[1].toLowerCase();}
    return 'en';
  }
  var lang=q||detect(), en=lang==='en';
  window.AF_LANG=lang; window.AF_EN=en;
  window.AF_T=function(s){return en&&D.js[s]!==undefined?D.js[s]:s;};

  var ATTRS=['alt','aria-label','title','content','data-cap','placeholder'];
  function tr(root){
    if(!en||!root) return;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,list=[];
    while((n=w.nextNode())){
      var pe=n.parentElement;
      if(pe&&/^(SCRIPT|STYLE)$/.test(pe.tagName))continue;
      list.push(n);
    }
    list.forEach(function(t){
      var k=t.nodeValue.trim();
      if(k&&D.text[k]!==undefined) t.nodeValue=t.nodeValue.replace(k,D.text[k]);
    });
    var els=root.querySelectorAll?[root].concat([].slice.call(root.querySelectorAll('*'))):[];
    els.forEach(function(e){
      if(!e.hasAttribute) return;
      ATTRS.forEach(function(a){
        if(e.hasAttribute(a)){
          var key=a+'|'+e.getAttribute(a);
          if(D.attr[key]!==undefined) e.setAttribute(a,D.attr[key]);
        }
      });
    });
  }
  window.AF_tr=tr;

  if(en){
    document.documentElement.lang='en';
    if(P.title&&document.title===P.title[0]) document.title=P.title[1];
    tr(document.body);
    /* El CV descargable también en inglés */
    [].forEach.call(document.querySelectorAll('a[href="Alba-Fernandez-CV.pdf"]'),function(a){a.setAttribute('href','Alba-Fernandez-CV-EN.pdf');});
    [].forEach.call(document.head.querySelectorAll('meta[content]'),function(m){
      var key='content|'+m.getAttribute('content');
      if(D.attr[key]!==undefined) m.setAttribute('content',D.attr[key]);
    });
  }

  /* Si el idioma viene en la dirección, se lleva a los enlaces internos */
  function withLang(href,l){
    try{
      var u=new URL(href,location.href);
      if(u.protocol!==location.protocol||u.host!==location.host) return null;
      if(!/(\.html|\/)$/.test(u.pathname)) return null;
      u.searchParams.set('lang',l);
      return u.protocol==='file:'?u.href:u.pathname+u.search+u.hash;
    }catch(e){return null;}
  }
  if(q){
    [].forEach.call(document.querySelectorAll('a[href]'),function(a){
      var h=a.getAttribute('href');
      if(!h||h.charAt(0)==='#'||/^[a-z]+:/i.test(h)||a.hasAttribute('download')) return;
      var nh=withLang(h,q); if(nh) a.setAttribute('href',nh);
    });
  }

  /* Selector ES / EN en la cabecera */
  function href(l){var u=new URL(location.href);u.searchParams.set('lang',l);return u.search+u.hash;}
  var st=document.createElement('style');
  st.textContent='.lang-sel{display:inline-flex;align-items:center;border:1px solid var(--line-control,currentColor);border-radius:var(--r-sm,6px);padding:2px;gap:2px;flex:0 0 auto}'+
    '.lang-sel a{display:inline-grid;place-items:center;min-width:44px;min-height:44px;padding:0 6px;border-radius:calc(var(--r-sm,6px) - 2px);font:600 .8rem/1 var(--font-body,inherit);letter-spacing:.06em;text-decoration:none;color:var(--text,inherit);transition:background-color .25s,color .25s}'+
    '.lang-sel a:hover{text-decoration:underline;text-underline-offset:3px}'+
    '.lang-sel a[aria-current="true"]{background:var(--text,#171717);color:var(--bg,#fff);text-decoration:none}'+
    '@media (max-width:900px),(pointer:coarse){.lang-sel a{min-width:48px;min-height:48px}}';
  document.head.appendChild(st);
  var tb=document.getElementById('theme-toggle');
  if(tb&&tb.parentNode){
    var g=document.createElement('div');
    g.className='lang-sel'; g.setAttribute('role','group'); g.setAttribute('aria-label',en?'Language':'Idioma');
    [['es','ES','Español'],['en','EN','English']].forEach(function(o){
      var a=document.createElement('a');
      a.href=href(o[0]); a.lang=o[0]; a.hreflang=o[0]; a.textContent=o[1];
      a.setAttribute('aria-label',o[1]+', '+o[2]);
      a.title=o[2];
      if(o[0]===lang) a.setAttribute('aria-current','true');
      g.appendChild(a);
    });
    tb.parentNode.insertBefore(g,tb);
  }
  var sw=document.getElementById('lang-switch');
  if(sw){ sw.textContent=en?'Español':'English'; sw.setAttribute('lang',en?'es':'en'); sw.setAttribute('href',href(en?'es':'en')); }
})();
