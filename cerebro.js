/* Mi cerebro: grafo de notas conectadas, al estilo de Obsidian.
   Datos públicos: solo nombres y relaciones. Nada de core que sea privado.
   Grupos: yo, comun (cómo trabajo, vale para todo), proy (proyectos), dec (decisiones de un proyecto), dep (departamentos de la oficina). */
(function(){
  var EN=!!window.AF_EN;
  function L(es,en){return EN?en:es;}
  var G={
    yo:{es:'Yo',en:'Me'},
    comun:{es:'Cómo trabajo',en:'How I work'},
    proy:{es:'Proyectos',en:'Projects'},
    dec:{es:'Decisiones de un proyecto',en:'Project decisions'},
    dep:{es:'Departamentos de la oficina',en:'Office departments'}
  };
  // [id, grupo, nombre ES, nombre EN, descripción ES, descripción EN, enlace]
  var N=[
    ['alba','yo','Alba','Alba','Diseño productos y los construyo con IA. Esto es lo que tengo en la cabeza cuando trabajo.','I design products and build them with AI. This is what’s on my mind when I work.','index.html#sobre-mi'],

    ['tono','comun','Tono','Tone','En primera persona, breve, con gracia y honesto. Siempre en español y en inglés.','First person, brief, with a bit of wit and honest. Always in Spanish and English.'],
    ['sinbaile','comun','Diseño sin baile','No-wobble design','Nada cambia de tamaño al pasar el ratón. Textos en columna; lo visual, a todo el ancho.','Nothing changes size on hover. Text in a column; visuals full width.'],
    ['capturas','comun','Capturas reales','Real screenshots','Siempre en mockups realistas y sin deformar: se recorta, nunca se estira.','Always in realistic mockups and never distorted: crop, never stretch.'],
    ['identidad','comun','Identidad propia','Own identity','Cada proyecto con sus piezas reales: su logo, su mascota, sus colores.','Each project with its real pieces: its logo, its mascot, its colors.'],
    ['accesible','comun','Accesible para todos','Accessible to all','Contraste alto, foco visible y movimiento quieto si así lo prefieres.','High contrast, visible focus and no motion if you prefer it that way.'],
    ['menos','comun','Menos es más','Less is more','Quito lo que sobra hasta que cada pantalla se entiende de un vistazo.','I remove what’s not needed until each screen makes sense at a glance.'],
    ['decido','comun','Quién decide','Who decides','Las decisiones gordas son mías. Si algo no está claro, se pregunta.','The big decisions are mine. If something isn’t clear, ask.'],
    ['revisado','comun','Nada sin revisar','Nothing unreviewed','Nada llega a la gente sin que alguien lo haya mirado antes.','Nothing reaches people without someone looking at it first.'],
    ['conia','comun','Construir con IA','Building with AI','Claude Code, Gemini, Codex y ChatGPT, cada una para lo suyo. Yo doy la dirección.','Claude Code, Gemini, Codex and ChatGPT, each for its own job. I set the direction.'],
    ['escrito','comun','Todo queda escrito','Everything in writing','Cada decisión se apunta con su motivo, para no tener que repetirla.','Every decision is written down with its reason, so I never have to repeat it.'],

    ['belladonna','proy','Belladonna Society','Belladonna Society','Biblioteca y club de lectura sin spoilers.','Spoiler-free library and book club.','belladonna.html'],
    ['sandow','proy','Sandow','Sandow','Dieta, peso y entreno en una app.','Diet, weight and training in one app.','sandow.html'],
    ['zephyra','proy','Zephyra','Zephyra','Plataforma para entrenadores personales.','Platform for personal trainers.','zephyra.html'],
    ['molorramo','proy','Molorramo','Molorramo','Web de una marca de mesas de piedra.','Website for a stone table brand.','index.html#molorramo'],
    ['web','proy','Esta web','This website','Mi portfolio, diseñado por mí y construido con IA.','My portfolio, designed by me and built with AI.','index.html'],
    ['oficina','proy','Alffer and Co','Alffer and Co','Mi oficina: un equipo de agentes de IA que cuida mis proyectos.','My office: a team of AI agents that looks after my projects.','oficina.html'],

    ['spoilers','dec','Sin spoilers','No spoilers','Un club de lectura donde nadie te destripa el final.','A book club where nobody spoils the ending.'],
    ['dorado','dec','Dorado y estrellas','Gold and stars','La elegancia de Belladonna, con sus flores, mariposas y medallas.','Belladonna’s elegance, with its flowers, butterflies and medals.'],
    ['gato','dec','Un gato, no una S','A cat, not an S','Una letra no bastaba: hacía falta un personaje, tecnológico pero cercano.','A letter wasn’t enough: it needed a character, techy but friendly.'],
    ['quitar','dec','Quitar para entender','Remove to understand','Mostrarlo todo no aportaba nada. La gráfica va primero; el resto, aparte.','Showing everything added nothing. The chart comes first; the rest, elsewhere.'],
    ['perfiles','dec','Cada perfil ve lo suyo','Each profile sees its own','Quien solo quiere el menú no pasa por medidas ni fotos.','Someone who only wants the meal plan skips measurements and photos.'],
    ['aaa','dec','Accesibilidad AAA','AAA accessibility','El nivel más alto, porque la usan entrenadores y clientes de todo tipo.','The highest level, because all kinds of trainers and clients use it.'],
    ['barras','dec','Dos barras rojas','Two red bars','Su logo: dos barras inclinadas. La decoración, sutil.','Its logo: two slanted bars. Decoration, subtle.'],
    ['bilingue','dec','Bilingüe ES/EN','Bilingual ES/EN','En el idioma de tu navegador, y cambias con un toque.','In your browser’s language, and you can switch with one tap.'],
    ['grande','dec','Pensada a 32 pulgadas','Designed for 32 inches','La reviso en un monitor grande además de en el móvil.','I review it on a big monitor as well as on my phone.'],
    ['pinceladas','dec','Pinceladas','Brushstrokes','La oficina se cuenta con cuatro ideas, no con un manual.','The office is told in a few ideas, not a manual.'],

    ['direccion','dep','Dirección','Management','Organiza el día.','Plans the day.'],
    ['vigilancia','dep','Vigilancia','Monitoring','Mira que todo esté arriba.','Makes sure everything is up.'],
    ['seguridad','dep','Seguridad','Security','Cuida claves y datos.','Looks after keys and data.'],
    ['d-acc','dep','Accesibilidad','Accessibility','Que todo se pueda leer y usar.','Makes sure everything can be read and used.'],
    ['ux','dep','UX y diseño','UX & design','Que respire y no sobren clics.','Room to breathe, no extra clicks.'],
    ['calidad','dep','Calidad','Quality','Pruebas para que nada se rompa.','Tests so nothing breaks.'],
    ['ingenieria','dep','Ingeniería','Engineering','Hace los arreglos.','Makes the fixes.'],
    ['panel','dep','Panel de revisión','Review panel','Lee cada cambio antes de publicarlo.','Reads every change before it goes live.'],
    ['release','dep','Release','Release','Publica webs y apps.','Publishes websites and apps.'],
    ['innovacion','dep','Innovación','Innovation','Trae ideas cada lunes.','Brings ideas every Monday.'],
    ['marca','dep','Marca y comunicación','Brand & communication','Cuida cómo suena todo.','Looks after how everything sounds.']
  ];
  var E=[
    // Yo, con lo que hago y cómo lo hago
    'alba-belladonna','alba-sandow','alba-zephyra','alba-molorramo','alba-web','alba-oficina',
    'alba-tono','alba-sinbaile','alba-capturas','alba-identidad','alba-accesible','alba-menos','alba-decido','alba-revisado','alba-conia','alba-escrito',
    // Lo común, donde más se nota
    'tono-web','tono-oficina','sinbaile-web','sinbaile-zephyra','capturas-web','capturas-molorramo',
    'identidad-belladonna','identidad-sandow','identidad-zephyra','identidad-molorramo',
    'accesible-zephyra','accesible-sandow','accesible-web','menos-sandow','menos-oficina',
    'decido-oficina','revisado-oficina','conia-web','conia-sandow','conia-zephyra','conia-belladonna','conia-oficina','escrito-sandow','escrito-web',
    // Decisiones de cada proyecto, y lo común de lo que salen
    'spoilers-belladonna','dorado-belladonna','dorado-identidad',
    'gato-sandow','gato-identidad','quitar-sandow','quitar-menos','perfiles-sandow','perfiles-menos',
    'aaa-zephyra','aaa-accesible','barras-zephyra','barras-identidad',
    'bilingue-web','bilingue-tono','grande-web','grande-capturas','pinceladas-oficina','pinceladas-menos',
    // La oficina por departamentos, y con qué parte de mí conecta cada uno
    'direccion-oficina','vigilancia-oficina','seguridad-oficina','d-acc-oficina','ux-oficina','calidad-oficina','ingenieria-oficina','panel-oficina','release-oficina','innovacion-oficina','marca-oficina',
    'direccion-decido','d-acc-accesible','ux-sinbaile','ux-menos','marca-tono','marca-identidad','panel-revisado','calidad-revisado','release-revisado','ingenieria-conia',
    'vigilancia-belladonna','vigilancia-sandow','vigilancia-zephyra','vigilancia-web'
  ];

  var wrap=document.getElementById('cb-grafo'); if(!wrap) return;
  var svg=wrap.querySelector('svg'), panel=document.getElementById('cb-panel');
  var NS='http://www.w3.org/2000/svg';
  var red=window.matchMedia('(prefers-reduced-motion: reduce)');
  var nodes=N.map(function(n){return {id:n[0],g:n[1],name:L(n[2],n[3]),desc:L(n[4],n[5]),href:n[6]||null,nb:[]};});
  var by={}; nodes.forEach(function(n){by[n.id]=n;});
  var links=E.map(function(s){var k=s.lastIndexOf('-'),a=by[s.slice(0,k)],b=by[s.slice(k+1)];a.nb.push(b);b.nb.push(a);return {a:a,b:b};});
  nodes.forEach(function(n){n.r=n.g==='yo'?13:n.g==='proy'?8.5:n.g==='comun'?4.5:4; n.r+=Math.min(3,n.nb.length*.2);});
  var off={}; var sel=null, hov=null, W=0, H=0, small=false;

  // Posición inicial determinista (misma forma en cada visita), por grupos alrededor del centro
  var ang={yo:0,comun:-Math.PI/2,proy:Math.PI/6,dec:Math.PI*.55,dep:Math.PI*1.15};
  var seed=11; function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  nodes.forEach(function(n){var a=ang[n.g]+(rnd()-.5)*1.4, d=n.g==='yo'?0:120+rnd()*120; n.x=Math.cos(a)*d; n.y=Math.sin(a)*d; n.vx=0; n.vy=0;});

  function tick(alpha){
    var i,j,p,q,dx,dy,d2,d,f;
    for(i=0;i<nodes.length;i++){p=nodes[i]; if(off[p.g]) continue;
      for(j=i+1;j<nodes.length;j++){q=nodes[j]; if(off[q.g]) continue;
        dx=q.x-p.x; dy=q.y-p.y; d2=dx*dx+dy*dy+.01; if(d2>640000) continue; d=Math.sqrt(d2); f=6500/d2;
        var md=(p.g==='proy'||q.g==='proy'||p.g==='yo'||q.g==='yo')?105:60; if(d<md) f+=(md-d)*.25;
        var lw=(p.name.length+q.name.length)*4.3+(p.g==='yo'||q.g==='yo'?30:0), ady=Math.abs(q.y-p.y), adx=Math.abs(q.x-p.x); if(ady<30&&adx<lw){var push=(lw-adx)*.06*(q.x>=p.x?1:-1), pv=(30-ady)*.1*(q.y>=p.y?1:-1); p.vx-=push; q.vx+=push; p.vy-=pv; q.vy+=pv;}
        dx/=d; dy/=d; p.vx-=dx*f; p.vy-=dy*f; q.vx+=dx*f; q.vy+=dy*f;}}
    links.forEach(function(l){ if(off[l.a.g]||off[l.b.g]) return;
      var len=(l.a.g==='yo'||l.b.g==='yo')?150:l.a.g==='dep'||l.b.g==='dep'?90:120;
      dx=l.b.x-l.a.x; dy=l.b.y-l.a.y; d=Math.sqrt(dx*dx+dy*dy)||1; f=(d-len)*.035; dx/=d; dy/=d;
      l.a.vx+=dx*f; l.a.vy+=dy*f; l.b.vx-=dx*f; l.b.vy-=dy*f;});
    var asp=W/H, sx=.004/Math.max(1,asp), sy=.004*Math.max(1,asp);
    nodes.forEach(function(n){ if(n.fix){n.vx=n.vy=0;return;}
      if(n.g==='yo'){n.vx-=n.x*.05; n.vy-=n.y*.05;}
      n.vx-=n.x*sx; n.vy-=n.y*sy;
      n.x+=n.vx*alpha; n.y+=n.vy*alpha; n.vx*=.55; n.vy*=.55;});
  }
  (function(){var r=wrap.getBoundingClientRect(); W=r.width||1200; H=r.height||700;})();
  for(var k=0;k<600;k++) tick(1);

  // Dibujo
  var gL=el('g',{class:'cb-links'},svg), gN=el('g',{class:'cb-nodes'},svg);
  function el(t,a,p){var e=document.createElementNS(NS,t);for(var x in a)e.setAttribute(x,a[x]);if(p)p.appendChild(e);return e;}
  links.forEach(function(l){l.el=el('line',{},gL);});
  nodes.forEach(function(n){
    var g=el('g',{class:'cb-n cb-'+n.g,tabindex:'0',role:'button','aria-pressed':'false','aria-label':n.name+'. '+G[n.g][EN?'en':'es']+'. '+n.nb.length+L(' conexiones',' connections')},gN);
    var s;
    el('circle',{r:n.r*2.4,class:'cb-halo'},g);
    if(n.g==='dec') s=el('rect',{x:-n.r,y:-n.r,width:n.r*2,height:n.r*2,transform:'rotate(45)',rx:1.5},g);
    else if(n.g==='dep') s=el('rect',{x:-n.r,y:-n.r,width:n.r*2,height:n.r*2,rx:1},g);
    else s=el('circle',{r:n.r},g);
    s.setAttribute('class','cb-s');
    if(n.g==='yo') el('circle',{r:n.r*.4,class:'cb-core'},g);
    el('circle',{r:n.r+5,class:'cb-ring'},g);
    el('circle',{r:n.r+2,class:'cb-pulse'},g);
    var t=el('text',{y:n.r+(n.g==='proy'?18:15),'text-anchor':'middle'},g); t.textContent=n.name;
    n.el=g; n.t=t;
    g.addEventListener('pointerenter',function(){hov=n;paint();});
    g.addEventListener('pointerleave',function(){hov=null;paint();});
    g.addEventListener('focus',function(){hov=n;paint();});
    g.addEventListener('blur',function(){hov=null;paint();});
    g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(n);}});
    drag(g,n);
  });

  function place(){
    links.forEach(function(l){var h=off[l.a.g]||off[l.b.g];l.el.style.display=h?'none':'';
      l.el.setAttribute('x1',l.a.x.toFixed(1));l.el.setAttribute('y1',l.a.y.toFixed(1));l.el.setAttribute('x2',l.b.x.toFixed(1));l.el.setAttribute('y2',l.b.y.toFixed(1));});
    nodes.forEach(function(n){n.el.style.display=off[n.g]?'none':''; n.el.setAttribute('transform','translate('+n.x.toFixed(1)+','+n.y.toFixed(1)+')');});
  }
  function fit(){
    var r=wrap.getBoundingClientRect(); W=r.width; H=r.height; small=W<640;
    var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    nodes.forEach(function(n){if(off[n.g])return;x0=Math.min(x0,n.x-n.r);x1=Math.max(x1,n.x+n.r);y0=Math.min(y0,n.y-n.r);y1=Math.max(y1,n.y+n.r+22);});
    var pad=small?36:64, w=x1-x0+pad*2, h=y1-y0+pad*2, s=Math.max(w/W,h/H);
    var cx=(x0+x1)/2, cy=(y0+y1)/2;
    svg.setAttribute('viewBox',(cx-W*s/2).toFixed(1)+' '+(cy-H*s/2).toFixed(1)+' '+(W*s).toFixed(1)+' '+(H*s).toFixed(1));
    wrap.classList.toggle('cb-small',small);
  }
  function paint(){
    var f=hov||sel, set={};
    if(f){set[f.id]=1;f.nb.forEach(function(m){set[m.id]=1;});}
    nodes.forEach(function(n){n.el.classList.toggle('is-dim',!!f&&!set[n.id]);n.el.classList.toggle('is-on',!!f&&!!set[n.id]);n.el.classList.toggle('is-sel',sel===n);n.el.setAttribute('aria-pressed',String(sel===n));});
    links.forEach(function(l){var on=f&&(l.a===f||l.b===f);l.el.classList.toggle('is-on',!!on);l.el.classList.toggle('is-dim',!!f&&!on);});
  }
  var foco=document.querySelector('[data-cb-foco]');
  function pick(n){
    sel=(sel===n)?null:n; paint(); if(foco) foco.textContent=sel?sel.name:'—';
    if(!panel) return;
    if(!sel){panel.innerHTML=panel.getAttribute('data-vacio');return;}
    var h='<p class="cb-p-g">'+'<span>'+L('Nodo','Node')+' '+String(nodes.indexOf(n)+1).padStart(2,'0')+' ·</span>'+''+'<span class="cb-key cb-'+n.g+'" aria-hidden="true"></span>'+G[n.g][EN?'en':'es']+'</p><h3>'+n.name+'</h3><p class="cb-p-d">'+n.desc+'</p>';
    if(n.href) h+='<p><a class="cb-p-link" href="'+n.href+'">'+(n.g==='proy'?L('Ver el proyecto →','See the project →'):L('Ver más →','See more →'))+'</a></p>';
    h+='<p class="cb-p-lab">'+L('Conecta con','Connects to')+'</p><ul class="cb-p-nb">';
    n.nb.forEach(function(m){h+='<li><button type="button" data-id="'+m.id+'"><span class="cb-key cb-'+m.g+'" aria-hidden="true"></span>'+m.name+'</button></li>';});
    panel.innerHTML=h+'</ul>';
    [].forEach.call(panel.querySelectorAll('button[data-id]'),function(b){b.addEventListener('click',function(){var m=by[b.getAttribute('data-id')];pick(m);m.el.focus();});});
  }

  // Animación: el grafo se asienta al llegar y se mueve al arrastrar (nada con reduced-motion)
  var heat=0, raf=0;
  function run(){ raf=0; if(red.matches||heat<=0.01){heat=0;place();return;} tick(heat); heat*=.985; place(); raf=requestAnimationFrame(run); }
  function warm(v){heat=Math.max(heat,v); if(!raf&&!red.matches) raf=requestAnimationFrame(run);}
  function drag(g,n){
    var moved=false, sx=0, sy=0;
    g.addEventListener('pointerdown',function(e){ if(e.button!==0) return; moved=false; sx=e.clientX; sy=e.clientY; g.setPointerCapture(e.pointerId); n.fix=true; });
    g.addEventListener('pointermove',function(e){ if(!n.fix) return;
      if(!moved&&Math.hypot(e.clientX-sx,e.clientY-sy)<5) return; moved=true;
      var p=svg.createSVGPoint(); p.x=e.clientX; p.y=e.clientY; var m=p.matrixTransform(svg.getScreenCTM().inverse());
      n.x=m.x; n.y=m.y; if(red.matches) place(); else warm(.4);});
    g.addEventListener('pointerup',function(){ n.fix=false; if(!moved) pick(n); });
    g.addEventListener('pointercancel',function(){ n.fix=false; });
  }

  // Filtros por grupo
  [].forEach.call(document.querySelectorAll('[data-cb-grupo]'),function(b){
    b.addEventListener('click',function(){var g=b.getAttribute('data-cb-grupo'),on=b.getAttribute('aria-pressed')==='true';
      b.setAttribute('aria-pressed',String(!on)); off[g]=on; if(sel&&off[sel.g]) pick(sel); fit(); place(); warm(.3);});
  });

  // Entrada: si se ve en pantalla, se despliega desde el centro
  fit(); place();
  if(!red.matches&&'IntersectionObserver' in window){
    var start=nodes.map(function(n){return [n.x,n.y];});
    nodes.forEach(function(n){n.x*=.15;n.y*=.15;}); place();
    var io=new IntersectionObserver(function(es){ if(!es[0].isIntersecting) return; io.disconnect();
      var t0=performance.now();
      (function step(t){var p=Math.min(1,(t-t0)/1100), e=1-Math.pow(1-p,3);
        nodes.forEach(function(n,i){n.x=start[i][0]*(.15+.85*e); n.y=start[i][1]*(.15+.85*e);}); place();
        if(p<1) requestAnimationFrame(step); else warm(.15);})(t0);
    },{threshold:.25});
    io.observe(wrap);
  }
  var rt; window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){fit();},150);});

  // Versión en lista (para lectores de pantalla y para quien la prefiera)
  var lista=document.getElementById('cb-lista');
  if(lista){
    var h='';
    ['comun','proy','dec','dep'].forEach(function(g){
      h+='<h3>'+G[g][EN?'en':'es']+'</h3><ul>';
      nodes.filter(function(n){return n.g===g;}).forEach(function(n){
        h+='<li><strong>'+n.name+'</strong>. '+n.desc+' <span class="cb-l-nb">'+L('Conecta con: ','Connects to: ')+n.nb.map(function(m){return m.name;}).join(', ')+'.</span></li>';});
      h+='</ul>';});
    lista.innerHTML=h;
  }
  [].forEach.call(document.querySelectorAll('[data-cb-n]'),function(e){e.textContent=nodes.length;});
  [].forEach.call(document.querySelectorAll('[data-cb-e]'),function(e){e.textContent=links.length;});
  window.CB_DEBUG={nodes:nodes,pick:pick};
})();
