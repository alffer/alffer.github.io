/* Mi cerebro: grafo 3D de categorías dentro de categorías, al estilo de las vistas 3D de Obsidian.
   Alba → Cómo trabajo / Proyectos / La oficina → subcategorías → notas y decisiones.
   Sin librerías: árbol colocado en 3D, proyección en perspectiva sobre SVG.
   Datos públicos: solo nombres, una frase y relaciones. Nada de core que sea privado. */
(function(){
  function esFoco(el,focoEl){return !!(focoEl&&(el===focoEl||(el.contains&&el.contains(focoEl))));}
  function enfocar(el){
    if(!el||!el.focus) return;
    try{el.focus({preventScroll:true});}catch(_){el.focus();}
  }
  function ordenarNodos(gN,vis,focoEl){
    var fi=-1, ref, prev, i;
    for(i=0;i<vis.length;i++){if(esFoco(vis[i],focoEl)){fi=i;break;}}
    if(fi>=0){
      ref=vis[fi];
      for(i=fi-1;i>=0;i--){if(vis[i].nextSibling!==ref)gN.insertBefore(vis[i],ref);ref=vis[i];}
      prev=vis[fi];
      for(i=fi+1;i<vis.length;i++){if(prev.nextSibling!==vis[i])gN.insertBefore(vis[i],prev.nextSibling);prev=vis[i];}
    }else{
      ref=null;
      for(i=vis.length-1;i>=0;i--){if(vis[i].nextSibling!==ref)gN.insertBefore(vis[i],ref);ref=vis[i];}
    }
  }
  function ajustarFocoFiltro(orden,tabi,oculto,focoEl,contenedor){
    var focoOculto=false, i;
    for(i=0;i<orden.length;i++){if(oculto(orden[i])&&esFoco(orden[i].el,focoEl)){focoOculto=true;break;}}
    var cur=orden[tabi], pri=cur&&!oculto(cur)?cur:null;
    if(!pri){for(i=0;i<orden.length;i++){if(!oculto(orden[i])){pri=orden[i];break;}}}
    if(pri){
      if(cur&&cur!==pri) cur.el.setAttribute('tabindex','-1');
      tabi=orden.indexOf(pri);
      if(!pri.el.getAttribute||pri.el.getAttribute('tabindex')!=='0') pri.el.setAttribute('tabindex','0');
    }else if(cur){
      cur.el.setAttribute('tabindex','-1');
    }
    if(focoOculto){
      if(pri){
        if(pri.el.style&&pri.el.style.display==='none') pri.el.style.display='';
        enfocar(pri.el);
      }else if(contenedor){
        var ti=contenedor.getAttribute&&contenedor.getAttribute('tabindex');
        if(ti===null||ti===undefined||ti==='') contenedor.setAttribute('tabindex','-1');
        enfocar(contenedor);
      }
    }
    return tabi;
  }
  if(typeof module!=='undefined'&&module.exports){
    module.exports={enfocar:enfocar,ordenarNodos:ordenarNodos,ajustarFocoFiltro:ajustarFocoFiltro};
  }
  if(typeof window==='undefined'||typeof document==='undefined') return;
  var EN=!!window.AF_EN;
  function L(es,en){return EN?en:es;}
  function withLang(href){
    var q=new URLSearchParams(location.search).get('lang');
    if((q!=='es'&&q!=='en')||!href||href.charAt(0)==='#'||/^[a-z]+:/i.test(href)) return href;
    try{
      var u=new URL(href,location.href);
      if(u.protocol!==location.protocol||u.host!==location.host) return href;
      if(!/(\.html|\/)$/.test(u.pathname)) return href;
      u.searchParams.set('lang',q);
      return u.protocol==='file:'?u.href:u.pathname+u.search+u.hash;
    }catch(e){return href;}
  }
  var G={
    yo:{es:'Yo',en:'Me'},
    comun:{es:'Cómo trabajo',en:'How I work'},
    proy:{es:'Proyectos',en:'Projects'},
    dep:{es:'La oficina',en:'The office'}
  };
  // [id, tipo, padre, nombre ES, nombre EN, frase ES, frase EN, enlace]. El padre forma el árbol: categorías dentro de categorías.
  var N=[
    ['alba','yo',null,'Alba','Alba','Diseño productos y los construyo con IA. Esto es lo que tengo en la cabeza cuando trabajo.','I design products and build them with AI. This is what’s on my mind when I work.','index.html#sobre-mi'],
    ['metodo','cat','alba','Cómo trabajo','How I work','Mis reglas de siempre: valen para todos los proyectos y para la oficina.','My standing rules: they apply to every project and to the office.'],
    ['cuento','cat','metodo','Comunicación','Communication','Cómo suena y se explica todo lo que firmo.','How everything I sign sounds and is explained.'],
    ['disenyo','cat','metodo','Diseño','Design','Lo que miro en cada pantalla.','What I look for on every screen.'],
    ['decido-c','cat','metodo','Proceso','Process','Quién decide qué, cómo se revisa y con qué herramientas.','Who decides what, how it’s reviewed and with which tools.'],
    ['tono','nota','cuento','Tono','Tone','En primera persona, breve, con gracia y honesto.','First person, brief, with a bit of wit and honest.'],
    ['idiomas','nota','cuento','Idiomas','Languages','Todo en español y en inglés.','Everything in Spanish and English.'],
    ['escrito','nota','cuento','Documentación','Documentation','Cada decisión se apunta con su motivo, para no tener que repetirla.','Every decision is written down with its reason, so I never have to repeat it.'],
    ['sinbaile','nota','disenyo','Maquetación','Layout','Textos en columna, lo visual a todo el ancho y nada que se mueva al pasar el ratón.','Text in a column, visuals full width and nothing that jumps on hover.'],
    ['capturas','nota','disenyo','Capturas','Screenshots','Pantallas enteras y grandes, sin mockup y sin deformar.','Whole screens, large, with no mockup and never distorted.'],
    ['tendencias','nota','disenyo','Tendencias','Trends','No me vale con ponerme al día: miro lo que viene y lo llevo a mi terreno.','Being up to date isn’t enough: I look at what’s coming and make it my own.'],
    ['identidad','nota','disenyo','Identidad de marca','Brand identity','Cada proyecto con sus piezas reales: su logo, su mascota, sus colores.','Each project with its real pieces: its logo, its mascot, its colors.'],
    ['estilo','nota','disenyo','Estilo propio','My own style','Minimalista goth: pocos elementos, mucho vacío, negro y contraste.','Goth minimalist: few elements, lots of empty space, black and contrast.'],
    ['accesible','nota','disenyo','Accesibilidad','Accessibility','Contraste alto, foco visible y movimiento quieto si así lo prefieres.','High contrast, visible focus and no motion if you prefer it that way.'],
    ['decido','nota','decido-c','Permisos','Permissions','Qué se hace sin preguntar y qué decido siempre yo.','What gets done without asking and what I always decide.'],
    ['revisado','nota','decido-c','Revisión','Review','Nada llega a la gente sin que alguien lo haya mirado antes.','Nothing reaches people without someone looking at it first.'],
    ['privacidad','nota','decido-c','Privacidad','Privacy','Las capturas que enseño en público llevan siempre datos ficticios.','The screenshots I show in public always use made-up data.'],
    ['conia','nota','decido-c','IA','AI','Claude Code, Gemini, Codex y ChatGPT, cada una para lo suyo. Yo doy la dirección.','Claude Code, Gemini, Codex and ChatGPT, each for its own job. I set the direction.'],
    ['proyectos','cat','alba','Proyectos','Projects','Lo que he diseñado y construido.','What I’ve designed and built.','index.html#proyectos'],
    ['apps','cat','proyectos','Apps','Apps','Aplicaciones pensadas para el uso diario.','Apps designed for everyday use.'],
    ['webs','cat','proyectos','Webs','Websites','Webs para mí y para una marca.','Websites for me and for a brand.'],
    ['herramientas','cat','proyectos','Herramientas','Tools','Lo que construyo para trabajar mejor.','What I build to work better.'],
    ['belladonna','proy','apps','Belladonna Society','Belladonna Society','Biblioteca y sociedad de lectura sin spoilers.','Spoiler-free library and reading society.','belladonna.html'],
    ['sandow','proy','apps','Sandow','Sandow','Dieta, peso y entreno en una app.','Diet, weight and training in one app.','sandow.html'],
    ['zephyra','proy','apps','Zephyra','Zephyra','Plataforma para entrenadores personales.','Platform for personal trainers.','zephyra.html'],
    ['web','proy','webs','Esta web','This website','Mi portfolio, diseñado por mí y construido con IA.','My portfolio, designed by me and built with AI.','index.html'],
    ['molorramo','proy','webs','Molorramo','Molorramo','Web de una marca de mesas de piedra.','Website for a stone table brand.','molorramo.html'],
    ['aridela','proy','herramientas','Aridela','Aridela','Revisa si una web es accesible, explica qué falla y comprueba cada arreglo.','Checks whether a website is accessible, explains what fails and verifies every fix.'],
    ['bel-bib','nota','belladonna','Biblioteca','Library','Los libros que tengo para leer y los que ya he leído.','The books I have to read and the ones I’ve read.'],
    ['bel-club','nota','belladonna','Sociedad de lectura','Reading society','Leer en grupo sin que nadie te cuente el final.','Reading together without anyone spoiling the ending.'],
    ['san-menu','nota','sandow','Menú y compra','Menu & shopping','El plan del entrenador convertido en menú diario y lista de la compra.','The trainer’s plan turned into a daily menu and shopping list.'],
    ['san-prog','nota','sandow','Progreso','Progress','Peso, medidas y fotos a lo largo del tiempo.','Weight, measurements and photos over time.'],
    ['san-ent','nota','sandow','Entrenos','Workouts','El plan de entreno y lo que se hace cada semana.','The training plan and what gets done each week.'],
    ['zep-web','nota','zephyra','Web del entrenador','Trainer web app','Donde el entrenador prepara planes y sigue a sus clientes.','Where the trainer builds plans and follows clients.'],
    ['zep-app','nota','zephyra','App del cliente','Client app','Donde el cliente ve su plan y apunta su seguimiento.','Where the client sees their plan and logs progress.'],
    ['oficina','cat','alba','Alffer and Co','Alffer and Co','Mi oficina: un equipo de agentes de IA que cuida mis proyectos.','My office: a team of AI agents that looks after my projects.','oficina.html'],
    ['organizan','cat','oficina','Organizan','They organize','Planean el día, vigilan que todo esté arriba y traen ideas.','They plan the day, keep everything up and bring ideas.'],
    ['construyen','cat','oficina','Construyen','They build','Arreglan y publican.','They fix and publish.'],
    ['revisan','cat','oficina','Revisan','They review','Nadie revisa lo suyo: cada cambio pasa por varios ojos.','Nobody reviews their own work: every change goes past several eyes.'],
    ['direccion','dep','organizan','Dirección','Management','Organiza el día.','Plans the day.'],
    ['vigilancia','dep','organizan','Vigilancia','Monitoring','Mira que todo esté arriba.','Makes sure everything is up.'],
    ['innovacion','dep','organizan','Innovación','Innovation','Trae ideas cada lunes.','Brings ideas every Monday.'],
    ['radar','nota','innovacion','Radar de mercado','Market radar','Dos veces al mes busca ideas de negocio con hueco real.','Twice a month it looks for business ideas with a real gap in the market.'],
    ['ingenieria','dep','construyen','Ingeniería','Engineering','Hace los arreglos.','Makes the fixes.'],
    ['release','dep','construyen','Publicación','Releases','Publica webs y apps.','Publishes websites and apps.'],
    ['panel','dep','revisan','Panel de revisión','Review panel','Lee cada cambio antes de publicarlo.','Reads every change before it goes live.'],
    ['seguridad','dep','revisan','Seguridad','Security','Cuida claves y datos.','Looks after keys and data.'],
    ['d-acc','dep','revisan','Accesibilidad','Accessibility','Que todo se pueda leer y usar.','Makes sure everything can be read and used.'],
    ['ux','dep','revisan','UX y diseño','UX & design','Que respire y no sobren clics.','Room to breathe, no extra clicks.'],
    ['calidad','dep','revisan','Calidad','Quality','Pruebas para que nada se rompa.','Tests so nothing breaks.'],
    ['marca','dep','revisan','Marca y comunicación','Brand & communication','Cuida cómo suena todo.','Looks after how everything sounds.']
  ];
  // Enlaces cruzados («origen|destino»): lo que conecta ramas distintas del árbol
  var X=['identidad|belladonna', 'identidad|sandow', 'identidad|zephyra', 'identidad|molorramo', 'accesible|zephyra', 'accesible|web', 'd-acc|accesible', 'd-acc|aridela', 'aridela|web', 'ux|sinbaile', 'marca|tono', 'panel|revisado', 'calidad|revisado', 'direccion|decido', 'ingenieria|conia', 'conia|web', 'conia|sandow', 'escrito|web', 'vigilancia|web', 'vigilancia|sandow', 'vigilancia|belladonna', 'vigilancia|zephyra', 'tono|web', 'accesible|sandow', 'identidad|web', 'estilo|web', 'revisado|belladonna', 'idiomas|web', 'accesible|zep-app', 'identidad|bel-club', 'seguridad|privacidad', 'capturas|privacidad'];

  var wrap=document.getElementById('cb-grafo'); if(!wrap) return;
  var svg=wrap.querySelector(':scope > svg'), panel=document.getElementById('cb-panel');
  var NS='http://www.w3.org/2000/svg';
  var red=window.matchMedia('(prefers-reduced-motion: reduce)');
  var nodes=N.map(function(n){return {id:n[0],t:n[1],pid:n[2],name:L(n[3],n[4]),desc:L(n[5],n[6]),href:n[7]||null,nb:[],kids:[]};});
  var by={}; nodes.forEach(function(n){by[n.id]=n;});
  var links=[];
  nodes.forEach(function(n){ if(!n.pid) return; var p=by[n.pid]; n.p=p; p.kids.push(n); links.push({a:p,b:n,tree:true}); p.nb.push(n); n.nb.push(p); });
  X.forEach(function(s){var k=s.indexOf('|'),a=by[s.slice(0,k)],b=by[s.slice(k+1)]; links.push({a:a,b:b,tree:false}); a.nb.push(b); b.nb.push(a);});
  // Nivel, rama y color
  var RAMA={metodo:'comun',proyectos:'proy',oficina:'dep'};
  nodes.forEach(function(n){var lv=0,a=n; while(a.p){lv++; if(!a.p.p) n.rama=RAMA[a.id]; a=a.p;} n.lv=lv;
    n.g=n.t==='yo'?'yo':n.t==='dec'?'dec':n.rama;});
  function sube(n){var c=0;n.kids.forEach(function(k){c+=1+sube(k);});n.desc_n=c;return c;}
  sube(by.alba);
  // Tamaño: nivel en el árbol + lo que contiene + sus conexiones. Ningún punto por debajo de un mínimo legible.
  // Puntos finos: el tamaño solo marca el nivel; lo que se pulsa es un círculo invisible más grande
  var BASE=[8,6,4.6,3.4,3];
  nodes.forEach(function(n){n.r=BASE[n.lv]+Math.sqrt(n.desc_n)*.25+Math.sqrt(n.nb.length)*.25;});
  var off={}, sel=null, hov=null;

  // ---------- Árbol en 3D ----------
  // Árbol radial: cada rama recibe un sector proporcional a lo que contiene, y cada nivel queda en una capa más lejos del centro.
  // La profundidad (z) separa las capas y abre cada sector en volumen, para que al girar se vea en 3D.
  function hojas(n){return n.kids.length?n.kids.reduce(function(s,k){return s+hojas(k);},0):1;}
  var RAD=[0,200,350,480,590];
  var root=by.alba; root.x=root.y=root.z=0;
  (function reparte(n,a0,a1){var tot=hojas(n),a=a0;
    n.kids.forEach(function(k,i){var w=(a1-a0)*hojas(k)/tot, m=a+w/2, r=RAD[k.lv];
      k.ang=m; k.x=Math.cos(m)*r; k.y=Math.sin(m)*r; k.z=(k.lv%2?1:-1)*k.lv*26+Math.sin(m*3+i)*k.lv*22;
      reparte(k,a+w*.06,a+w*.94); a+=w;});
  })(root,-Math.PI/2-Math.PI*.98,-Math.PI/2+Math.PI*.98);
  // ---------- Constelación ----------
  // Cada punto queda en el anillo de su nivel, en el ángulo de su rama, como estrellas unidas por líneas finísimas.
  // El conjunto forma un cuenco suave (z) para que al girarlo se vea el volumen. Detrás, un cielo de estrellas tenues.
  var WEB=RAD[RAD.length-1]+50, CUENCO=60;
  function zc(r){return Math.pow(r/WEB,2)*CUENCO;}
  // Separar puntos del mismo anillo que queden demasiado juntos (solo en ángulo, para no salirse del radio)
  for(var it=0;it<120;it++){
    nodes.forEach(function(p){ if(p===root) return; nodes.forEach(function(q){
      if(q===p||q.lv!==p.lv||q===root) return; var r=RAD[p.lv], da=q.ang-p.ang, md=(p.r+q.r+26)/r;
      if(Math.abs(da)<md){var f=(md-Math.abs(da))*.25*(da<0?-1:1); p.ang-=f; q.ang+=f;}});});
  }
  nodes.forEach(function(n){ if(n===root) return; var r=RAD[n.lv]; n.x=Math.cos(n.ang)*r; n.y=Math.sin(n.ang)*r; n.z=zc(r); });
  // Ángulos de los puntos: sirven para centrar el conjunto por su borde exterior
  var radios=nodes.filter(function(n){return n!==root;}).map(function(n){return n.ang;});
  var R=0; nodes.forEach(function(n){R=Math.max(R,Math.hypot(n.x,n.y,n.z)+n.r);}); R=Math.max(R,WEB);

  // ---------- Dibujo ----------
  function el(t,a,p){var e=document.createElementNS(NS,t);for(var x in a)e.setAttribute(x,a[x]);if(p)p.appendChild(e);return e;}
  // Cielo: estrellas tenues de fondo, siempre en el mismo sitio (semilla fija), ocultas a lectores de pantalla
  var gS=el('g',{class:'cb-cielo','aria-hidden':'true'},svg), semilla=7;
  function azar(){semilla=(semilla*9301+49297)%233280; return semilla/233280;}
  for(var si=0;si<260;si++) el('circle',{cx:((azar()-.5)*2600).toFixed(0),cy:((azar()-.5)*1700).toFixed(0),r:(azar()*.9+.2).toFixed(2),opacity:(azar()*.5+.1).toFixed(2)},gS);
  var gL=el('g',{class:'cb-links'},svg), gN=el('g',{class:'cb-nodes'},svg);
  links.forEach(function(l){l.el=el('path',{class:l.tree?'cb-t':'cb-x'},gL);});
  function ruta(n){var r=[],a=n.p; while(a){r.unshift(a.name); a=a.p;} return r;}
  nodes.forEach(function(n){
    var g=el('g',{class:'cb-n cb-'+n.g+' cb-t-'+n.t+' cb-lv'+n.lv,role:'button','aria-pressed':'false','aria-label':n.name+'. '+(n.p?L('Dentro de ','Inside ')+ruta(n).join(' › ')+'. ':'')+(n.kids.length?n.kids.length+L(' elementos dentro',' items inside')+'. ':'')+n.nb.length+L(' conexiones',' connections')});
    var sh=el('g',{class:'cb-sh'},g);
    n.halo=el('circle',{r:Math.max(22,n.r*2.2),class:'cb-halo'},sh);
    var s;
    // Sin colores: la forma dice la rama (puntos, cómo trabajo; rombos, proyectos; cuadrados, la oficina)
    if(n.t==='dec'||(n.t==='nota'&&n.rama==='proy')) s=el('rect',{x:-n.r,y:-n.r,width:n.r*2,height:n.r*2,transform:'rotate(45)',rx:1.5},sh);
    else if(n.t==='dep'||(n.t==='nota'&&n.rama==='dep')) s=el('rect',{x:-n.r,y:-n.r,width:n.r*2,height:n.r*2,rx:1},sh);
    else if(n.t==='cat'&&n.lv>1) s=el('polygon',{points:hex(n.r)},sh);
    else s=el('circle',{r:n.r},sh);
    s.setAttribute('class','cb-s');
    if(n.t==='yo') el('circle',{r:n.r*.38,class:'cb-core'},sh);
    if(n.t==='yo'){el('circle',{r:n.r+6,class:'cb-orb'},sh);}
    el('circle',{r:n.r+5,class:'cb-ring'},sh);
    el('circle',{r:n.r+2,class:'cb-pulse'},sh);
    var t=el('text',{y:n.r+(n.lv<=1?22:15),'text-anchor':'middle'},sh); t.textContent=n.name; n.txt=t;
    n.el=g; n.sh=sh;
    g.addEventListener('pointerleave',function(){hov=null;paint();});
    g.addEventListener('focus',function(){hov=n;paint();});
    g.addEventListener('blur',function(){hov=null;paint();});
    g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(n);}});
    gN.appendChild(g);
  });
  function hex(r){var p=[];for(var i=0;i<6;i++){var a=Math.PI/6+i*Math.PI/3;p.push((Math.cos(a)*r*1.1).toFixed(1)+','+(Math.sin(a)*r*1.1).toFixed(1));}return p.join(' ');}
  // Teclado: un solo punto en el tabulador; las flechas recorren el árbol en orden (de arriba abajo)
  var orden=[]; (function rec(n){orden.push(n); n.kids.forEach(rec);})(root);
  orden.forEach(function(n,i){n.el.setAttribute('tabindex',i===0?'0':'-1');});
  var tabi=0;
  gN.addEventListener('keydown',function(e){
    var d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0; if(!d) return;
    e.preventDefault(); var vis=orden.filter(function(n){return !oculto(n);}); var i=vis.indexOf(orden[tabi]); i=(i+d+vis.length)%vis.length;
    orden[tabi].el.setAttribute('tabindex','-1'); tabi=orden.indexOf(vis[i]); vis[i].el.setAttribute('tabindex','0'); vis[i].el.focus();});
  function oculto(n){ if(n.t==='dec'&&off.dec) return true; return !!(n.rama&&off[n.rama]); }

  // ---------- Cámara ----------
  var W=0,H=0,small=false, yaw=-.28, pitch=.22, zoom=1, D=1500, tyaw=null, tpitch=null;
  function fit(){var r=wrap.getBoundingClientRect(); W=r.width; H=r.height; small=W<640; svg.setAttribute('viewBox',(-W/2)+' '+(-H/2)+' '+W+' '+H); wrap.classList.toggle('cb-small',small); nodes.forEach(function(n){n.tw=0;n.lado=null;});}
  function scale(){return Math.min(W/(2*R*1.02+(small?20:60)),H/(2*R*.9+(small?40:110)));}
  var ox=null, oy=null, centrando=false;
  function draw(){
    var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),S=scale()*zoom;
    function pr(X,Y,Z){var x=X*cy-Z*sy, z=X*sy+Z*cy, y=Y*cp-z*sp; z=Y*sp+z*cp; var f=D/(D+z); return [x*f*S,y*f*S,z,f];}
    nodes.forEach(function(n){var q=pr(n.x,n.y,n.z); n.px=q[0]; n.py=q[1]; n.pz=q[2]; n.pf=q[3];});
    // Centrar el conjunto en el visor (suave, para que no salte al girar)
    // La red se centra por su borde exterior, para que quepa entera al girarla
    var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; radios.forEach(function(a){var q=pr(Math.cos(a)*WEB,Math.sin(a)*WEB,zc(WEB)); x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});
    var tx=-(x0+x1)/2, ty=-(y0+y1)/2+6;
    if(ox===null||arr===false&&tyaw===null&&red.matches){ox=tx;oy=ty;}
    else {ox+=(tx-ox)*.08; oy+=(ty-oy)*.08; if(Math.abs(tx-ox)<.05&&Math.abs(ty-oy)<.05){ox=tx;oy=ty;}}
    centrando=(ox!==tx||oy!==ty);
    nodes.forEach(function(n){n.px+=ox; n.py+=oy;});
    links.forEach(function(l){var h=oculto(l.a)||oculto(l.b); l.el.style.display=h?'none':'';
      // Las del árbol, rectas; las cruzadas se curvan un poco hacia el centro
      var A=l.a.px.toFixed(1)+' '+l.a.py.toFixed(1), B=l.b.px.toFixed(1)+' '+l.b.py.toFixed(1), d='M'+A+'L'+B;
      if(!l.tree){var mx=(l.a.px+l.b.px)/2-ox, my=(l.a.py+l.b.py)/2-oy; d='M'+A+'Q'+(mx*.55+ox).toFixed(1)+' '+(my*.55+oy).toFixed(1)+' '+B;}
      l.el.setAttribute('d',d);
      var z=(l.a.pz+l.b.pz)/2; l.el.style.setProperty('--d',Math.max(.25,Math.min(1,.62-z/(R*1.6))).toFixed(2));});
    var k=Math.max(1,Math.min(1.8,S*1.6))*(small?.8:1);
    var focoEl=document.activeElement, vis=[];
    nodes.slice().sort(function(a,b){return b.pz-a.pz;}).forEach(function(n){
      var h=oculto(n); n.el.style.display=h?'none':''; if(h) return;
      var near=Math.max(.35,Math.min(1,.68-n.pz/(R*1.4)));
      n.el.setAttribute('transform','translate('+n.px.toFixed(1)+','+n.py.toFixed(1)+')');
      var esc=Math.max(.8,Math.min(1.2,n.pf))*k;
      n.sh.setAttribute('transform','scale('+esc.toFixed(3)+')');
      n.halo.setAttribute('r',Math.max(22.1/esc,n.r*2.2).toFixed(1)); // 44 px reales al pulsar, también en el móvil
      n.el.style.setProperty('--d',near.toFixed(2));
      n.el.classList.toggle('is-lejos',n.pz>R*.5&&n.lv>=3);
      n.sc=Math.max(.8,Math.min(1.2,n.pf))*k;
      vis.push(n.el);
    });
    ordenarNodos(gN,vis,focoEl);
    tapa();
  }
  // Nombres que no se pisan. Se colocan por importancia (Alba y ramas, luego categorías y proyectos, luego hojas).
  // Cada nombre prueba debajo, encima, a la derecha y a la izquierda de su punto; si no cabe en ningún sitio, se oculta
  // hasta que pasas por encima o lo tocas. El punto resaltado y sus vecinos siempre muestran el nombre.
  function imp(n){return n.lv<=1?2:(n.t==='cat'||n.t==='proy')?1:0;}
  function choca(c,lista){for(var i=0;i<lista.length;i++){var o=lista[i]; if(c[0]<o[2]&&c[2]>o[0]&&c[1]<o[3]&&c[3]>o[1]) return o;} return null;}
  function tapa(){
    var f=hov||sel, cajas=[], puntos=[];
    nodes.forEach(function(n){if(oculto(n))return; var r=(n.r+3)*n.sc; puntos.push([n.px-r,n.py-r,n.px+r,n.py+r,n]);});
    var lista=nodes.filter(function(n){return !oculto(n);}).sort(function(a,b){
      var fa=f&&(a===f||f.nb.indexOf(a)>=0)?0:1, fb=f&&(b===f||f.nb.indexOf(b)>=0)?0:1;
      return fa-fb||imp(b)-imp(a)||a.lv-b.lv||b.r-a.r;});
    lista.forEach(function(n){
      var t=n.txt; if(!n.tw){var bb=t.getBBox(); n.tw=bb.width; n.th=bb.height;}
      if(!n.tw||(n.el.classList.contains('is-lejos')&&!n.el.classList.contains('is-on'))){n.tw=0; return;}
      var k=n.sc, w=n.tw*k, h=n.th*.78*k, gap=(n.lv<=1?9:5)*k, r=n.r*k;
      var dg=r*.72+gap;
      var pos=[['b',n.px-w/2,n.py+r+gap],['a',n.px-w/2,n.py-r-gap-h],['d',n.px+r+gap,n.py-h/2],['i',n.px-r-gap-w,n.py-h/2],
        ['bd',n.px+dg,n.py+dg],['bi',n.px-dg-w,n.py+dg],['ad',n.px+dg,n.py-dg-h],['ai',n.px-dg-w,n.py-dg-h]];
      if(n.lado){var pr=pos.filter(function(p){return p[0]===n.lado;})[0]; pos.splice(pos.indexOf(pr),1); pos.unshift(pr);}
      // Ramas, categorías y proyectos pueden pasar por encima de un punto hoja; las hojas no tapan ningún punto
      var ok=null, obst=puntos.filter(function(q){return q[4]!==n&&(!imp(n)||imp(q[4]));});
      for(var i=0;i<pos.length&&!ok;i++){var p=pos[i], c=[p[1]-2,p[2]-1,p[1]+w+2,p[2]+h+1];
        var dentro=c[0]>-W/2+4&&c[2]<W/2-4&&c[1]>-H/2+4&&c[3]<H/2-4;
        if(dentro&&!choca(c,cajas)&&!choca(c,obst)) ok=[p[0],c];}
      var forzado=!ok&&(n===root||(f&&(n===f||f.nb.indexOf(n)>=0)));
      if(forzado) ok=['b',[n.px-w/2-2,n.py+r+gap-1,n.px+w/2+2,n.py+r+gap+h+1]];
      n.el.classList.toggle('is-tapado',!ok);
      if(!ok) return;
      cajas.push(ok[1]);
      if(n.lado!==ok[0]){n.lado=ok[0]; var R0=n.r, G=n.lv<=1?9:5, TH=n.th*.78, asc=TH*.8;
        var D=R0*.72+G;
        var cfg={b:[0,R0+G+asc,'middle'],a:[0,-R0-G-TH+asc,'middle'],d:[R0+G,asc-TH/2,'start'],i:[-R0-G,asc-TH/2,'end'],
          bd:[D,D+asc,'start'],bi:[-D,D+asc,'end'],ad:[D,-D-TH+asc,'start'],ai:[-D,-D-TH+asc,'end']}[ok[0]];
        t.setAttribute('x',cfg[0].toFixed(1)); t.setAttribute('y',cfg[1].toFixed(1)); t.setAttribute('text-anchor',cfg[2]);}
    });
  }
  function paint(){
    var f=hov||sel, set={};
    if(f){set[f.id]=1;f.nb.forEach(function(m){set[m.id]=1;});}
    nodes.forEach(function(n){n.el.classList.toggle('is-dim',!!f&&!set[n.id]);n.el.classList.toggle('is-on',!!f&&!!set[n.id]);n.el.classList.toggle('is-sel',sel===n);n.el.setAttribute('aria-pressed',String(sel===n));});
    links.forEach(function(l){var on=f&&(l.a===f||l.b===f);l.el.classList.toggle('is-on',!!on);l.el.classList.toggle('is-dim',!!f&&!on);});
    if(nodes[0].sc) tapa();
  }
  // Girar la cámara para traer un punto al frente
  function mirar(n){ if(n===root) return;
    tyaw=Math.atan2(n.x,-n.z); var h=Math.hypot(n.x,n.z); tpitch=Math.max(-.8,Math.min(.8,Math.atan2(n.y,h)*.8));
    while(tyaw-yaw>Math.PI)tyaw-=Math.PI*2; while(yaw-tyaw>Math.PI)tyaw+=Math.PI*2;
    if(red.matches){yaw=tyaw;pitch=tpitch;tyaw=tpitch=null;draw();} else kick(); }
  var foco=document.querySelector('[data-cb-foco]');
  function chip(m){return '<li><button type="button" data-id="'+m.id+'"><span class="cb-key cb-'+m.g+' cb-kt-'+(m.t==='nota'&&m.rama==='proy'?'dec':m.t==='nota'&&m.rama==='dep'?'dep':m.t)+'" aria-hidden="true"></span>'+m.name+'</button></li>';}
  function pick(n){
    sel=(sel===n)?null:n; paint(); if(foco) foco.textContent=sel?ruta(sel).concat(sel.name).join(' › '):'—';
    if(!panel) return;
    var estabaEnPanel=!!(document.activeElement&&panel.contains(document.activeElement));
    if(!sel){
      panel.innerHTML=panel.getAttribute('data-vacio');
      if(estabaEnPanel){panel.setAttribute('tabindex','-1');enfocar(panel);}
      return;
    }
    var h='<p class="cb-p-ruta">'+(n.p?ruta(n).map(function(x){return '<span>'+x+'</span>';}).join('<i aria-hidden="true">›</i>'):L('Raíz','Root'))+'</p><h3 tabindex="-1">'+n.name+'</h3><p class="cb-p-d">'+n.desc+'</p>';
    if(n.href) h+='<p><a class="cb-p-link" href="'+withLang(n.href)+'">'+(n.t==='proy'?L('Ver el proyecto →','See the project →'):L('Ver más →','See more →'))+'</a></p>';
    if(n.kids.length) h+='<p class="cb-p-lab">'+L('Dentro','Inside')+' · '+n.kids.length+'</p><ul class="cb-p-nb">'+n.kids.map(chip).join('')+'</ul>';
    var x=n.nb.filter(function(m){return m!==n.p&&n.kids.indexOf(m)<0;});
    if(x.length) h+='<p class="cb-p-lab">'+L('Conecta con','Connects to')+' · '+x.length+'</p><ul class="cb-p-nb">'+x.map(chip).join('')+'</ul>';
    if(n.p) h+='<p class="cb-p-lab">'+L('Sube a','Up to')+'</p><ul class="cb-p-nb">'+chip(n.p)+'</ul>';
    panel.innerHTML=h;
    [].forEach.call(panel.querySelectorAll('button[data-id]'),function(b){b.addEventListener('click',function(){pick(by[b.getAttribute('data-id')]);});});
    if(estabaEnPanel) enfocar(panel.querySelector('h3'));
  }

  // ---------- Movimiento: giro lento solo, pausado fuera de pantalla y nada con reduced-motion ----------
  var raf=0, visible=true, quieto=0, ultimo=0, arr=false;
  // Solo gira sola mientras nadie lo usa: se para con el ratón encima o el foco dentro, y en cuanto lo tocas no vuelve a girar sola
  var encima=false, tocado=false;
  wrap.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse') encima=true;});
  wrap.addEventListener('pointerleave',function(){encima=false;});
  wrap.addEventListener('focusin',function(){encima=true;});
  wrap.addEventListener('focusout',function(e){if(!wrap.contains(e.relatedTarget)) encima=false;});
  wrap.addEventListener('pointerdown',function(){tocado=true;});
  wrap.addEventListener('wheel',function(){tocado=true;},{passive:true});
  function loop(t){ raf=0; if(!visible) return;
    var dt=ultimo?Math.min(50,t-ultimo):16; ultimo=t;
    var cambio=centrando;
    if(tyaw!==null){yaw+=(tyaw-yaw)*.1; pitch+=(tpitch-pitch)*.1; cambio=true; if(Math.abs(tyaw-yaw)<.002&&Math.abs(tpitch-pitch)<.002){yaw=tyaw;pitch=tpitch;tyaw=tpitch=null;}}
    else if(!arr&&!tocado&&!encima&&!sel&&!hov&&t>quieto){yaw+=dt*.00006; cambio=true;}
    if(cambio) draw();
    if(!red.matches) raf=requestAnimationFrame(loop); }
  function kick(){ if(red.matches){draw();return;} if(!raf) raf=requestAnimationFrame(loop); }
  if('IntersectionObserver' in window){ new IntersectionObserver(function(es){visible=es[0].isIntersecting; ultimo=0; if(visible) kick();}).observe(wrap); }

  // Arrastrar para girar; pellizcar o Ctrl/⌘ + rueda para acercar
  // Las zonas de toque se solapan en el móvil: sobre un nombre gana su punto; en lo demás, el punto más cercano
  function cerca(e){ var g=e.target.closest?e.target.closest('.cb-n'):null; if(!g) return null;
    if(e.target.tagName==='text') return nodes.filter(function(m){return m.el===g;})[0]||null;
    var r=wrap.getBoundingClientRect(), x=e.clientX-r.left-W/2, y=e.clientY-r.top-H/2, mejor=null, dm=1/0;
    nodes.forEach(function(m){ if(oculto(m)) return; var d=Math.hypot(m.px-x,m.py-y); if(d<dm){dm=d;mejor=m;} });
    return mejor; }
  wrap.addEventListener('pointermove',function(e){ if(arr) return; var n=cerca(e); if(n!==hov&&(n||e.pointerType==='mouse')){hov=n;paint();} });
  var ptrs={}, px0=0, py0=0, mov=0, pinch0=0, zoom0=1, sobre=null;
  wrap.addEventListener('pointerdown',function(e){ if(e.target.closest&&e.target.closest('.cb-ctrl')) return; ptrs[e.pointerId]=[e.clientX,e.clientY]; var ids=Object.keys(ptrs);
    if(ids.length===1){arr=true; mov=0; px0=e.clientX; py0=e.clientY; sobre=cerca(e); try{wrap.setPointerCapture(e.pointerId);}catch(_){}}
    else if(ids.length===2){var a=ptrs[ids[0]],b=ptrs[ids[1]]; pinch0=Math.hypot(a[0]-b[0],a[1]-b[1]); zoom0=zoom;} tyaw=tpitch=null; });
  wrap.addEventListener('pointermove',function(e){ if(!ptrs[e.pointerId]) return; ptrs[e.pointerId]=[e.clientX,e.clientY]; var ids=Object.keys(ptrs);
    if(ids.length===2){var a=ptrs[ids[0]],b=ptrs[ids[1]]; zoom=Math.max(.6,Math.min(2.8,zoom0*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch0)); mov=99; draw(); return;}
    if(!arr) return; var dx=e.clientX-px0, dy=e.clientY-py0; px0=e.clientX; py0=e.clientY; mov+=Math.abs(dx)+Math.abs(dy);
    yaw+=dx*.008; pitch=Math.max(-1.2,Math.min(1.2,pitch+dy*.006)); draw(); });
  function fin(e){ if(!ptrs[e.pointerId]) return; delete ptrs[e.pointerId]; if(arr&&mov<6&&sobre) pick(sobre); arr=false; sobre=null; quieto=performance.now()+5000; kick(); }
  wrap.addEventListener('pointerup',fin); wrap.addEventListener('pointercancel',fin);
  wrap.addEventListener('wheel',function(e){ if(!(e.ctrlKey||e.metaKey)) return; e.preventDefault(); zoom=Math.max(.6,Math.min(2.8,zoom*Math.exp(-e.deltaY*.0015))); draw(); },{passive:false});

  // Mandos
  function boton(q,fn){var b=document.querySelector(q); if(b) b.addEventListener('click',function(){fn(); quieto=performance.now()+5000; if(red.matches&&tyaw!==null){yaw=tyaw;pitch=tpitch;tyaw=tpitch=null;} draw(); kick();});}
  boton('[data-cb-z="+"]',function(){zoom=Math.min(2.8,zoom*1.25);});
  boton('[data-cb-z="-"]',function(){zoom=Math.max(.6,zoom/1.25);});
  boton('[data-cb-g="l"]',function(){tyaw=yaw-.7;tpitch=pitch;});
  boton('[data-cb-g="r"]',function(){tyaw=yaw+.7;tpitch=pitch;});
  boton('[data-cb-z="0"]',function(){zoom=1; tyaw=-.28; tpitch=.22; if(sel) pick(sel);});

  // Filtros por rama
  var contFoco=svg&&svg.focus?svg:wrap;
  [].forEach.call(document.querySelectorAll('[data-cb-grupo]'),function(b){
    b.addEventListener('click',function(){var g=b.getAttribute('data-cb-grupo'),on=b.getAttribute('aria-pressed')==='true';
      b.setAttribute('aria-pressed',String(!on)); off[g]=on; if(sel&&oculto(sel)) pick(sel);
      tabi=ajustarFocoFiltro(orden,tabi,oculto,document.activeElement,contFoco);
      draw();});
  });

  fit(); draw(); kick();
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){nodes.forEach(function(n){n.tw=0;n.lado=null;}); draw();});
  var rt; window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){fit();draw();},150);});
  if(red.addEventListener) red.addEventListener('change',kick);

  // Alternativa para lectores de pantalla (no se ve): el árbol entero en texto
  var lista=document.getElementById('cb-lista');
  if(lista){
    var h=(function rec(n){var s='<li>'+n.name+'. '+n.desc; var x=n.nb.filter(function(m){return m!==n.p&&n.kids.indexOf(m)<0;});
      if(x.length) s+=' '+L('Conecta con: ','Connects to: ')+x.map(function(m){return m.name;}).join(', ')+'.';
      if(n.kids.length) s+='<ul>'+n.kids.map(rec).join('')+'</ul>'; return s+'</li>';})(root);
    lista.innerHTML='<ul>'+h+'</ul>';
  }
  [].forEach.call(document.querySelectorAll('[data-cb-n]'),function(e){e.textContent=nodes.length;});
  [].forEach.call(document.querySelectorAll('[data-cb-e]'),function(e){e.textContent=links.length;});
  [].forEach.call(document.querySelectorAll('[data-cb-c]'),function(e){e.textContent=nodes.filter(function(n){return n.t==='cat';}).length;});
  window.CB_DEBUG={nodes:nodes,pick:pick,cam:function(y,p,z){yaw=y;pitch=p;if(z)zoom=z;draw();}};
})();
