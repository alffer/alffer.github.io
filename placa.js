/* Placa de accesibilidad del pie.
   Los datos están en accesibilidad.json, que renueva o retira la revisión automática (docs/accesibilidad.md).
   Aquí solo se decide cómo se cuenta. Sin JS o sin datos, no hay placa. */
var AF_PLACA=(function(){
  var pie=document.querySelector('.foot-inner');
  if(!pie||!window.fetch) return;
  var en=window.AF_EN, T=en?{
    cumple:'Meets {norma}', revisada:'Checked against {norma}',
    otorgada:'Granted {conforme} · renewed {revisada}'
  }:{
    cumple:'Cumple {norma}', revisada:'Revisada según {norma}',
    otorgada:'Otorgada {conforme} · renovada {revisada}'
  };
  /* 24.12.2026 en español; en inglés, 24 Dec 2026, para que no se confundan día y mes */
  function dia(s){
    if(!en) return s.split('-').reverse().join('.');
    return new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  }
  /* Aridela, el motor que revisa la web: una araña cangrejo blanca (Misumena vatia) junto a las letras */
  var ARANA='<svg class="placa-a" aria-hidden="true" focusable="false" viewBox="0 0 60 52" fill="none" stroke="currentColor" stroke-linecap="round"><path stroke-width="1.7" d="M33.6 22Q46 6 43 3M34.4 24Q53 13 54 8M26.4 22Q14 6 17 3M25.6 24Q7 13 6 8"/><path stroke-width="1.3" d="M34.2 27Q47 27 50 37M33.4 29.5Q41 33 42 43M25.799999999999997 27Q13 27 10 37M26.6 29.5Q19 33 18 43"/><ellipse cx="30" cy="24" rx="4.6" ry="4.4" fill="currentColor" stroke="none"/><path fill="currentColor" stroke="none" d="M30 27.5C35 27.5 39.5 32.5 39.5 38C39.5 43.2 35 46 30 46C25 46 20.5 43.2 20.5 38C20.5 32.5 25 27.5 30 27.5Z"/></svg>';
  function linea(clase,texto){ var s=document.createElement('span'); s.className=clase; s.textContent=texto; return s; }

  return fetch('accesibilidad.json',{cache:'no-cache'}).then(function(r){ return r.ok?r.json():null; }).then(function(d){
    if(!d||!d.activa||!d.revisada) return;
    /* «WCAG 2.2 AA»: el nivel va en grande y, para los lectores de pantalla, dentro de la frase */
    var partes=d.norma.match(/^(.*) (A{1,3})$/)||[,d.norma,''], nivel=partes[2];
    var v={norma:partes[1].replace(/ /g,'\u00a0'),revisada:dia(d.revisada),conforme:d.conforme?dia(d.conforme):''};
    function pon(t){ return t.replace(/\{(\w+)\}/g,function(_,k){return v[k];}); }
    var p=document.createElement('p'), textos=linea('placa-x',''), titulo=linea('placa-t',pon(d.conforme?T.cumple:T.revisada));
    p.className='placa';
    if(nivel){
      var letras=linea('placa-n',nivel);
      letras.setAttribute('aria-hidden','true');
      letras.insertAdjacentHTML('beforeend',ARANA);
      p.appendChild(letras);
      titulo.appendChild(linea('sr-only',' '+nivel+'. '));
    }
    textos.appendChild(titulo);
    textos.appendChild(linea('placa-f',d.conforme?pon(T.otorgada):v.revisada));
    p.appendChild(textos);
    pie.appendChild(p);
    return {caja:textos,fecha:d.revisada};
  }).catch(function(){});
})();

/* Notas de calidad, junto a «AA»; sin placa, bajo la firma del pie. Salen de notas.json, que renueva la revisión mensual
   (docs/revision-mensual.md). Solo se cuentan si son buenas y recientes; si no, no hay línea. */
(function(){
  var pie=document.querySelector('.foot-legal'), en=window.AF_EN;
  if(!pie||!window.fetch) return;
  function dia(s){
    if(!en) return s.split('-').reverse().join('.');
    return new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  }
  function reciente(x){ if(!x||!x.fecha) return false; var d=Date.now()-Date.parse(x.fecha); return d<75*864e5&&d>-864e5; } // dos revisiones y pico; ni futuras de más de un día
  Promise.all([fetch('notas.json',{cache:'no-cache'}).then(function(r){ return r.ok?r.json():null; }),AF_PLACA]).then(function(x){
    var d=x[0], placa=x[1];
    if(!d) return;
    var l=d.lighthouse, c=d.carbono, partes=[];
    if(reciente(l)&&l.min>=95) partes.push(['Lighthouse '+(l.min===l.max?l.min:l.min+'–'+l.max),l.fecha]);
    if(reciente(c)&&/^A\+?$/.test(c.nota)) partes.push([(en?'Carbon footprint ':'Huella de carbono ')+c.nota,c.fecha]);
    if(!partes.length) return;
    var misma=partes.every(function(x){ return x[1]===partes[0][1]; });
    var p=document.createElement(placa?'span':'p'); p.className=placa?'placa-f placa-notas':'foot-notas';
    /* La fecha no se repite si es la misma que la de la placa, justo encima */
    var datos=misma?partes.map(function(x){ return x[0]; }).concat(placa&&placa.fecha===partes[0][1]?[]:dia(partes[0][1]))
      :partes.map(function(x){ return x[0]+' ('+dia(x[1])+')'; });
    datos.forEach(function(x){ var s=document.createElement('span'); s.className='nota'; s.textContent=x; p.appendChild(s); p.appendChild(document.createTextNode(' ')); });
    (placa?placa.caja:pie).appendChild(p);
  }).catch(function(){});
})();
