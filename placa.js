/* Placa de accesibilidad del pie.
   Los datos están en accesibilidad.json, que renueva o retira la revisión automática (docs/accesibilidad.md).
   Aquí solo se decide cómo se cuenta. Sin JS o sin datos, no hay placa. */
(function(){
  var pie=document.querySelector('.foot-inner');
  if(!pie||!window.fetch) return;
  var en=window.AF_EN, T=en?{
    cumple:'Meets {norma}', revisada:'Checked against {norma}',
    otorgada:'Granted on {conforme} · renewed on {revisada}', fecha:'Last automated check: {revisada}'
  }:{
    cumple:'Cumple {norma}', revisada:'Revisada según {norma}',
    otorgada:'Otorgada el {conforme} · renovada el {revisada}', fecha:'Última revisión automática: {revisada}'
  };
  function dia(s){ return new Date(s+'T12:00:00Z').toLocaleDateString(en?'en-GB':'es-ES',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}); }
  function linea(clase,texto){ var s=document.createElement('span'); s.className=clase; s.textContent=texto; return s; }

  fetch('accesibilidad.json',{cache:'no-cache'}).then(function(r){ return r.ok?r.json():null; }).then(function(d){
    if(!d||!d.activa||!d.revisada) return;
    var v={norma:d.norma,revisada:dia(d.revisada),conforme:d.conforme?dia(d.conforme):''};
    function pon(t){ return t.replace(/\{(\w+)\}/g,function(_,k){return v[k];}); }
    var p=document.createElement('p'), textos=document.createElement('span');
    p.className='placa';
    p.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.5l3.5 3.5L17 9"/></svg>';
    textos.appendChild(linea('placa-t',pon(d.conforme?T.cumple:T.revisada)));
    textos.appendChild(linea('placa-f',pon(d.conforme?T.otorgada:T.fecha)));
    p.appendChild(textos);
    pie.appendChild(p);
  }).catch(function(){});
})();
