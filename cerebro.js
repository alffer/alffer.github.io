/* Mi cerebro: grafo 3D de categorías dentro de categorías, al estilo de las vistas 3D de Obsidian.
   Alba → Cómo trabajo / Proyectos / La oficina → subcategorías → notas y decisiones.
   Sin librerías: árbol colocado en 3D, proyección en perspectiva sobre SVG.
   Datos públicos: solo nombres, una frase y relaciones. Nada de core que sea privado. */
(function(){
  var EN=!!window.AF_EN;
  function L(es,en){return EN?en:es;}
  var G={
    yo:{es:'Yo',en:'Me'},
    comun:{es:'Cómo trabajo',en:'How I work'},
    proy:{es:'Proyectos',en:'Projects'},
    dec:{es:'Decisiones',en:'Decisions'},
    dep:{es:'La oficina',en:'The office'}
  };
  // [id, tipo, padre, nombre ES, nombre EN, frase ES, frase EN, enlace]. El padre forma el árbol: categorías dentro de categorías.
  var N=[
    ['alba','yo',null,'Alba','Alba','Diseño productos y los construyo con IA. Esto es lo que tengo en la cabeza cuando trabajo.','I design products and build them with AI. This is what’s on my mind when I work.','index.html#sobre-mi'],
    ['metodo','cat','alba','Cómo trabajo','How I work','Mis reglas de siempre: valen para todos los proyectos y para la oficina.','My standing rules: they apply to every project and to the office.'],
    ['cuento','cat','metodo','Cómo lo cuento','How I tell it','Cómo suena todo lo que firmo.','How everything I sign sounds.'],
    ['disenyo','cat','metodo','Cómo diseño','How I design','Lo que miro en cada pantalla.','What I look for on every screen.'],
    ['decido-c','cat','metodo','Cómo decido','How I decide','Quién decide qué, y con qué ayuda.','Who decides what, and with what help.'],
    ['tono','nota','cuento','Tono','Tone','En primera persona, breve, con gracia y honesto. Siempre en español y en inglés.','First person, brief, with a bit of wit and honest. Always in Spanish and English.'],
    ['escrito','nota','cuento','Todo queda escrito','Everything in writing','Cada decisión se apunta con su motivo, para no tener que repetirla.','Every decision is written down with its reason, so I never have to repeat it.'],
    ['sinbaile','nota','disenyo','Diseño sin baile','No-wobble design','Nada cambia de tamaño al pasar el ratón. Textos en columna; lo visual, a todo el ancho.','Nothing changes size on hover. Text in a column; visuals full width.'],
    ['capturas','nota','disenyo','Capturas reales','Real screenshots','Siempre en mockups realistas y sin deformar: se recorta, nunca se estira.','Always in realistic mockups and never distorted: crop, never stretch.'],
    ['identidad','nota','disenyo','Identidad propia','Own identity','Cada proyecto con sus piezas reales: su logo, su mascota, sus colores.','Each project with its real pieces: its logo, its mascot, its colors.'],
    ['accesible','nota','disenyo','Accesible para todos','Accessible to all','Contraste alto, foco visible y movimiento quieto si así lo prefieres.','High contrast, visible focus and no motion if you prefer it that way.'],
    ['menos','nota','disenyo','Menos es más','Less is more','Quito lo que sobra hasta que cada pantalla se entiende de un vistazo.','I remove what’s not needed until each screen makes sense at a glance.'],
    ['decido','nota','decido-c','Quién decide','Who decides','Las decisiones gordas son mías. Si algo no está claro, se pregunta.','The big decisions are mine. If something isn’t clear, ask.'],
    ['revisado','nota','decido-c','Nada sin revisar','Nothing unreviewed','Nada llega a la gente sin que alguien lo haya mirado antes.','Nothing reaches people without someone looking at it first.'],
    ['conia','nota','decido-c','Construir con IA','Building with AI','Claude Code, Gemini, Codex y ChatGPT, cada una para lo suyo. Yo doy la dirección.','Claude Code, Gemini, Codex and ChatGPT, each for its own job. I set the direction.'],
    ['proyectos','cat','alba','Proyectos','Projects','Lo que he diseñado y construido con IA.','What I’ve designed and built with AI.','index.html#proyectos'],
    ['apps','cat','proyectos','Apps','Apps','Aplicaciones que se usan a diario.','Apps that get used every day.'],
    ['webs','cat','proyectos','Webs','Websites','Webs para mí y para una marca.','Websites for me and for a brand.'],
    ['belladonna','proy','apps','Belladonna Society','Belladonna Society','Biblioteca y club de lectura sin spoilers.','Spoiler-free library and book club.','belladonna.html'],
    ['sandow','proy','apps','Sandow','Sandow','Dieta, peso y entreno en una app.','Diet, weight and training in one app.','sandow.html'],
    ['zephyra','proy','apps','Zephyra','Zephyra','Plataforma para entrenadores personales.','Platform for personal trainers.','zephyra.html'],
    ['web','proy','webs','Esta web','This website','Mi portfolio, diseñado por mí y construido con IA.','My portfolio, designed by me and built with AI.','index.html'],
    ['molorramo','proy','webs','Molorramo','Molorramo','Web de una marca de mesas de piedra.','Website for a stone table brand.','index.html#molorramo'],
    ['spoilers','dec','belladonna','Sin spoilers','No spoilers','Un club de lectura donde nadie te destripa el final.','A book club where nobody spoils the ending.'],
    ['dorado','dec','belladonna','Dorado y estrellas','Gold and stars','La elegancia de Belladonna, con sus flores, mariposas y medallas.','Belladonna’s elegance, with its flowers, butterflies and medals.'],
    ['gato','dec','sandow','Un gato, no una S','A cat, not an S','Una letra no bastaba: hacía falta un personaje, tecnológico pero cercano.','A letter wasn’t enough: it needed a character, techy but friendly.'],
    ['quitar','dec','sandow','Quitar para entender','Remove to understand','Mostrarlo todo no aportaba nada. La gráfica va primero; el resto, aparte.','Showing everything added nothing. The chart comes first; the rest, elsewhere.'],
    ['perfiles','dec','sandow','Cada perfil ve lo suyo','Each profile sees its own','Quien solo quiere el menú no pasa por medidas ni fotos.','Someone who only wants the meal plan skips measurements and photos.'],
    ['aaa','dec','zephyra','Accesibilidad AAA','AAA accessibility','El nivel más alto, porque la usan entrenadores y clientes de todo tipo.','The highest level, because all kinds of trainers and clients use it.'],
    ['barras','dec','zephyra','Dos barras rojas','Two red bars','Su logo: dos barras inclinadas. La decoración, sutil.','Its logo: two slanted bars. Decoration, subtle.'],
    ['bilingue','dec','web','Bilingüe ES/EN','Bilingual ES/EN','En el idioma de tu navegador, y cambias con un toque.','In your browser’s language, and you can switch with one tap.'],
    ['grande','dec','web','Pensada a 32 pulgadas','Designed for 32 inches','La reviso en un monitor grande además de en el móvil.','I review it on a big monitor as well as on my phone.'],
    ['oficina','cat','alba','Alffer and Co','Alffer and Co','Mi oficina: un equipo de agentes de IA que cuida mis proyectos.','My office: a team of AI agents that looks after my projects.','oficina.html'],
    ['pinceladas','dec','oficina','Pinceladas','Brushstrokes','La oficina se cuenta con cuatro ideas, no con un manual.','The office is told in a few ideas, not a manual.'],
    ['organizan','cat','oficina','Organizan','They organize','Planean el día, vigilan que todo esté arriba y traen ideas.','They plan the day, keep everything up and bring ideas.'],
    ['construyen','cat','oficina','Construyen','They build','Arreglan y publican.','They fix and publish.'],
    ['revisan','cat','oficina','Revisan','They review','Nadie revisa lo suyo: cada cambio pasa por varios ojos.','Nobody reviews their own work: every change goes past several eyes.'],
    ['direccion','dep','organizan','Dirección','Management','Organiza el día.','Plans the day.'],
    ['vigilancia','dep','organizan','Vigilancia','Monitoring','Mira que todo esté arriba.','Makes sure everything is up.'],
    ['innovacion','dep','organizan','Innovación','Innovation','Trae ideas cada lunes.','Brings ideas every Monday.'],
    ['ingenieria','dep','construyen','Ingeniería','Engineering','Hace los arreglos.','Makes the fixes.'],
    ['release','dep','construyen','Release','Release','Publica webs y apps.','Publishes websites and apps.'],
    ['panel','dep','revisan','Panel de revisión','Review panel','Lee cada cambio antes de publicarlo.','Reads every change before it goes live.'],
    ['seguridad','dep','revisan','Seguridad','Security','Cuida claves y datos.','Looks after keys and data.'],
    ['d-acc','dep','revisan','Accesibilidad','Accessibility','Que todo se pueda leer y usar.','Makes sure everything can be read and used.'],
    ['ux','dep','revisan','UX y diseño','UX & design','Que respire y no sobren clics.','Room to breathe, no extra clicks.'],
    ['calidad','dep','revisan','Calidad','Quality','Pruebas para que nada se rompa.','Tests so nothing breaks.'],
    ['marca','dep','revisan','Marca y comunicación','Brand & communication','Cuida cómo suena todo.','Looks after how everything sounds.']
  ];
  // Enlaces cruzados: lo que conecta ramas distintas del árbol
  var X=['identidad-belladonna', 'identidad-sandow', 'identidad-zephyra', 'identidad-molorramo', 'accesible-zephyra', 'accesible-web', 'aaa-accesible', 'gato-identidad', 'dorado-identidad', 'barras-identidad', 'quitar-menos', 'perfiles-menos', 'bilingue-tono', 'grande-capturas', 'pinceladas-menos', 'd-acc-accesible', 'ux-sinbaile', 'marca-tono', 'panel-revisado', 'calidad-revisado', 'direccion-decido', 'ingenieria-conia', 'conia-web', 'conia-sandow', 'escrito-web', 'vigilancia-web', 'vigilancia-sandow', 'tono-web'];

  var wrap=document.getElementById('cb-grafo'); if(!wrap) return;
  var svg=wrap.querySelector(':scope > svg'), panel=document.getElementById('cb-panel');
  var NS='http://www.w3.org/2000/svg';
  var red=window.matchMedia('(prefers-reduced-motion: reduce)');
  var nodes=N.map(function(n){return {id:n[0],t:n[1],pid:n[2],name:L(n[3],n[4]),desc:L(n[5],n[6]),href:n[7]||null,nb:[],kids:[]};});
  var by={}; nodes.forEach(function(n){by[n.id]=n;});
  var links=[];
  nodes.forEach(function(n){ if(!n.pid) return; var p=by[n.pid]; n.p=p; p.kids.push(n); links.push({a:p,b:n,tree:true}); p.nb.push(n); n.nb.push(p); });
  X.forEach(function(s){var k=s.lastIndexOf('-'),a=by[s.slice(0,k)],b=by[s.slice(k+1)]; links.push({a:a,b:b,tree:false}); a.nb.push(b); b.nb.push(a);});
  // Nivel, rama y color
  var RAMA={metodo:'comun',proyectos:'proy',oficina:'dep'};
  nodes.forEach(function(n){var lv=0,a=n; while(a.p){lv++; if(!a.p.p) n.rama=RAMA[a.id]; a=a.p;} n.lv=lv;
    n.g=n.t==='yo'?'yo':n.t==='dec'?'dec':n.rama;});
  function sube(n){var c=0;n.kids.forEach(function(k){c+=1+sube(k);});n.desc_n=c;return c;}
  sube(by.alba);
  // Tamaño: nivel en el árbol + lo que contiene + sus conexiones. Ningún punto por debajo de un mínimo legible.
  var BASE=[19,13,9.5,7,6];
  nodes.forEach(function(n){n.r=BASE[n.lv]+Math.sqrt(n.desc_n)*.9+Math.sqrt(n.nb.length)*.8;});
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
  // Separar lo poco que se pise
  for(var it=0;it<200;it++){
    for(var i=0;i<nodes.length;i++)for(var j=i+1;j<nodes.length;j++){var p=nodes[i],q=nodes[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,md=p.r+q.r+40;
      if(d<md){var f=(md-d)*.2/d; if(p!==root){p.x-=dx*f;p.y-=dy*f;} if(q!==root){q.x+=dx*f;q.y+=dy*f;}}}
  }
  // Profundidad algo más plana que el ancho: en la vista inicial se lee bien y al girar se ve el volumen
  var R=0; nodes.forEach(function(n){R=Math.max(R,Math.hypot(n.x,n.y,n.z)+n.r);});

  // ---------- Dibujo ----------
  function el(t,a,p){var e=document.createElementNS(NS,t);for(var x in a)e.setAttribute(x,a[x]);if(p)p.appendChild(e);return e;}
  var gL=el('g',{class:'cb-links'},svg), gN=el('g',{class:'cb-nodes'},svg);
  links.forEach(function(l){l.el=el('line',{class:l.tree?'cb-t':'cb-x'},gL);});
  function ruta(n){var r=[],a=n.p; while(a){r.unshift(a.name); a=a.p;} return r;}
  nodes.forEach(function(n){
    var g=el('g',{class:'cb-n cb-'+n.g+' cb-t-'+n.t+' cb-lv'+n.lv,role:'button','aria-pressed':'false','aria-label':n.name+'. '+(n.p?L('Dentro de ','Inside ')+ruta(n).join(' › ')+'. ':'')+(n.kids.length?n.kids.length+L(' elementos dentro',' items inside')+'. ':'')+n.nb.length+L(' conexiones',' connections')});
    var sh=el('g',{class:'cb-sh'},g);
    el('circle',{r:n.r*2.2,class:'cb-halo'},sh);
    var s;
    if(n.t==='dec') s=el('rect',{x:-n.r,y:-n.r,width:n.r*2,height:n.r*2,transform:'rotate(45)',rx:1.5},sh);
    else if(n.t==='dep') s=el('rect',{x:-n.r,y:-n.r,width:n.r*2,height:n.r*2,rx:1},sh);
    else if(n.t==='cat'&&n.lv>1) s=el('polygon',{points:hex(n.r)},sh);
    else s=el('circle',{r:n.r},sh);
    s.setAttribute('class','cb-s');
    if(n.t==='yo'||n.t==='cat') el('circle',{r:n.r*.38,class:'cb-core'},sh);
    if(n.t==='yo'||n.lv===1){el('circle',{r:n.r+7,class:'cb-orb'},sh);}
    el('circle',{r:n.r+5,class:'cb-ring'},sh);
    el('circle',{r:n.r+2,class:'cb-pulse'},sh);
    var t=el('text',{y:n.r+(n.lv<=1?22:15),'text-anchor':'middle'},sh); t.textContent=n.name;
    n.el=g; n.sh=sh;
    g.addEventListener('pointerenter',function(){hov=n;paint();});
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
  var W=0,H=0,small=false, yaw=-.28, pitch=.3, zoom=1, D=1500, tyaw=null, tpitch=null;
  function fit(){var r=wrap.getBoundingClientRect(); W=r.width; H=r.height; small=W<640; svg.setAttribute('viewBox',(-W/2)+' '+(-H/2)+' '+W+' '+H); wrap.classList.toggle('cb-small',small);}
  function scale(){return Math.min(W/(2*R*1.02+(small?20:60)),H/(2*R*.9+(small?40:110)));}
  var ox=null, oy=null;
  function draw(){
    var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),S=scale()*zoom;
    nodes.forEach(function(n){
      var x=n.x*cy-n.z*sy, z=n.x*sy+n.z*cy, y=n.y*cp-z*sp; z=n.y*sp+z*cp;
      var f=D/(D+z); n.px=x*f*S; n.py=y*f*S; n.pz=z; n.pf=f;
    });
    // Centrar el conjunto en el visor (suave, para que no salte al girar)
    var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; nodes.forEach(function(n){if(oculto(n))return; x0=Math.min(x0,n.px);x1=Math.max(x1,n.px);y0=Math.min(y0,n.py);y1=Math.max(y1,n.py);});
    var tx=-(x0+x1)/2, ty=-(y0+y1)/2+8; if(ox===null||arr===false&&tyaw===null&&red.matches){ox=tx;oy=ty;} else {ox+=(tx-ox)*.08; oy+=(ty-oy)*.08;}
    nodes.forEach(function(n){n.px+=ox; n.py+=oy;});
    links.forEach(function(l){var h=oculto(l.a)||oculto(l.b); l.el.style.display=h?'none':'';
      l.el.setAttribute('x1',l.a.px.toFixed(1));l.el.setAttribute('y1',l.a.py.toFixed(1));l.el.setAttribute('x2',l.b.px.toFixed(1));l.el.setAttribute('y2',l.b.py.toFixed(1));
      var z=(l.a.pz+l.b.pz)/2; l.el.style.setProperty('--d',Math.max(.25,Math.min(1,.62-z/(R*1.6))).toFixed(2));});
    var k=Math.max(1,Math.min(1.8,S*1.6));
    nodes.slice().sort(function(a,b){return b.pz-a.pz;}).forEach(function(n){
      var h=oculto(n); n.el.style.display=h?'none':''; if(h) return;
      var near=Math.max(.35,Math.min(1,.68-n.pz/(R*1.4)));
      n.el.setAttribute('transform','translate('+n.px.toFixed(1)+','+n.py.toFixed(1)+')');
      n.sh.setAttribute('transform','scale('+(Math.max(.8,Math.min(1.2,n.pf))*k).toFixed(3)+')');
      n.el.style.setProperty('--d',near.toFixed(2));
      n.el.classList.toggle('is-lejos',n.pz>R*.5&&n.lv>=3);
      gN.appendChild(n.el);
    });
  }
  function paint(){
    var f=hov||sel, set={};
    if(f){set[f.id]=1;f.nb.forEach(function(m){set[m.id]=1;});}
    nodes.forEach(function(n){n.el.classList.toggle('is-dim',!!f&&!set[n.id]);n.el.classList.toggle('is-on',!!f&&!!set[n.id]);n.el.classList.toggle('is-sel',sel===n);n.el.setAttribute('aria-pressed',String(sel===n));});
    links.forEach(function(l){var on=f&&(l.a===f||l.b===f);l.el.classList.toggle('is-on',!!on);l.el.classList.toggle('is-dim',!!f&&!on);});
  }
  // Girar la cámara para traer un punto al frente
  function mirar(n){ if(n===root) return;
    tyaw=Math.atan2(n.x,-n.z); var h=Math.hypot(n.x,n.z); tpitch=Math.max(-.8,Math.min(.8,Math.atan2(n.y,h)*.8));
    while(tyaw-yaw>Math.PI)tyaw-=Math.PI*2; while(yaw-tyaw>Math.PI)tyaw+=Math.PI*2;
    if(red.matches){yaw=tyaw;pitch=tpitch;tyaw=tpitch=null;draw();} else kick(); }
  var foco=document.querySelector('[data-cb-foco]');
  function chip(m){return '<li><button type="button" data-id="'+m.id+'"><span class="cb-key cb-'+m.g+' cb-kt-'+m.t+'" aria-hidden="true"></span>'+m.name+'</button></li>';}
  function pick(n){
    sel=(sel===n)?null:n; paint(); if(foco) foco.textContent=sel?ruta(sel).concat(sel.name).join(' › '):'—';
    if(!panel) return;
    if(!sel){panel.innerHTML=panel.getAttribute('data-vacio');return;}
    var h='<p class="cb-p-ruta">'+(n.p?ruta(n).map(function(x){return '<span>'+x+'</span>';}).join('<i aria-hidden="true">›</i>'):L('Raíz','Root'))+'</p><h3>'+n.name+'</h3><p class="cb-p-d">'+n.desc+'</p>';
    if(n.href) h+='<p><a class="cb-p-link" href="'+n.href+'">'+(n.t==='proy'?L('Ver el proyecto →','See the project →'):L('Ver más →','See more →'))+'</a></p>';
    if(n.kids.length) h+='<p class="cb-p-lab">'+L('Dentro','Inside')+' · '+n.kids.length+'</p><ul class="cb-p-nb">'+n.kids.map(chip).join('')+'</ul>';
    var x=n.nb.filter(function(m){return m!==n.p&&n.kids.indexOf(m)<0;});
    if(x.length) h+='<p class="cb-p-lab">'+L('Conecta con','Connects to')+' · '+x.length+'</p><ul class="cb-p-nb">'+x.map(chip).join('')+'</ul>';
    if(n.p) h+='<p class="cb-p-lab">'+L('Sube a','Up to')+'</p><ul class="cb-p-nb">'+chip(n.p)+'</ul>';
    panel.innerHTML=h;
    [].forEach.call(panel.querySelectorAll('button[data-id]'),function(b){b.addEventListener('click',function(){pick(by[b.getAttribute('data-id')]);});});
  }

  // ---------- Movimiento: giro lento solo, pausado fuera de pantalla y nada con reduced-motion ----------
  var raf=0, visible=true, quieto=0, ultimo=0, arr=false;
  function loop(t){ raf=0; if(!visible) return;
    var dt=ultimo?Math.min(50,t-ultimo):16; ultimo=t;
    if(tyaw!==null){yaw+=(tyaw-yaw)*.1; pitch+=(tpitch-pitch)*.1; if(Math.abs(tyaw-yaw)<.002&&Math.abs(tpitch-pitch)<.002){tyaw=tpitch=null;}}
    else if(!arr&&t>quieto&&!sel) yaw+=dt*.00006;
    draw(); if(!red.matches) raf=requestAnimationFrame(loop); }
  function kick(){ if(red.matches){draw();return;} if(!raf) raf=requestAnimationFrame(loop); }
  if('IntersectionObserver' in window){ new IntersectionObserver(function(es){visible=es[0].isIntersecting; ultimo=0; if(visible) kick();}).observe(wrap); }

  // Arrastrar para girar; pellizcar o Ctrl/⌘ + rueda para acercar
  var ptrs={}, px0=0, py0=0, mov=0, pinch0=0, zoom0=1, sobre=null;
  wrap.addEventListener('pointerdown',function(e){ if(e.target.closest&&e.target.closest('.cb-ctrl')) return; ptrs[e.pointerId]=[e.clientX,e.clientY]; var ids=Object.keys(ptrs);
    if(ids.length===1){arr=true; mov=0; px0=e.clientX; py0=e.clientY; sobre=e.target.closest?e.target.closest('.cb-n'):null; try{wrap.setPointerCapture(e.pointerId);}catch(_){}}
    else if(ids.length===2){var a=ptrs[ids[0]],b=ptrs[ids[1]]; pinch0=Math.hypot(a[0]-b[0],a[1]-b[1]); zoom0=zoom;} tyaw=tpitch=null; });
  wrap.addEventListener('pointermove',function(e){ if(!ptrs[e.pointerId]) return; ptrs[e.pointerId]=[e.clientX,e.clientY]; var ids=Object.keys(ptrs);
    if(ids.length===2){var a=ptrs[ids[0]],b=ptrs[ids[1]]; zoom=Math.max(.6,Math.min(2.8,zoom0*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch0)); mov=99; draw(); return;}
    if(!arr) return; var dx=e.clientX-px0, dy=e.clientY-py0; px0=e.clientX; py0=e.clientY; mov+=Math.abs(dx)+Math.abs(dy);
    yaw+=dx*.008; pitch=Math.max(-1.2,Math.min(1.2,pitch+dy*.006)); draw(); });
  function fin(e){ if(!ptrs[e.pointerId]) return; delete ptrs[e.pointerId]; if(arr&&mov<6&&sobre){var n=nodes.filter(function(m){return m.el===sobre;})[0]; if(n) pick(n);} arr=false; sobre=null; quieto=performance.now()+5000; kick(); }
  wrap.addEventListener('pointerup',fin); wrap.addEventListener('pointercancel',fin);
  wrap.addEventListener('wheel',function(e){ if(!(e.ctrlKey||e.metaKey)) return; e.preventDefault(); zoom=Math.max(.6,Math.min(2.8,zoom*Math.exp(-e.deltaY*.0015))); draw(); },{passive:false});

  // Mandos
  function boton(q,fn){var b=document.querySelector(q); if(b) b.addEventListener('click',function(){fn(); quieto=performance.now()+5000; if(red.matches&&tyaw!==null){yaw=tyaw;pitch=tpitch;tyaw=tpitch=null;} draw(); kick();});}
  boton('[data-cb-z="+"]',function(){zoom=Math.min(2.8,zoom*1.25);});
  boton('[data-cb-z="-"]',function(){zoom=Math.max(.6,zoom/1.25);});
  boton('[data-cb-g="l"]',function(){tyaw=yaw-.7;tpitch=pitch;});
  boton('[data-cb-g="r"]',function(){tyaw=yaw+.7;tpitch=pitch;});
  boton('[data-cb-z="0"]',function(){zoom=1; tyaw=-.28; tpitch=.3; if(sel) pick(sel);});

  // Filtros por rama
  [].forEach.call(document.querySelectorAll('[data-cb-grupo]'),function(b){
    b.addEventListener('click',function(){var g=b.getAttribute('data-cb-grupo'),on=b.getAttribute('aria-pressed')==='true';
      b.setAttribute('aria-pressed',String(!on)); off[g]=on; if(sel&&oculto(sel)) pick(sel); draw();});
  });

  fit(); draw(); kick();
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
