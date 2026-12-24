/* Placa de accesibilidad del pie.
   Los datos están en accesibilidad.json, que renueva o retira la revisión automática (docs/accesibilidad.md).
   Aquí solo se decide cómo se cuenta. Sin JS o sin datos, no hay placa. */
(function(){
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
  function linea(clase,texto){ var s=document.createElement('span'); s.className=clase; s.textContent=texto; return s; }

  fetch('accesibilidad.json',{cache:'no-cache'}).then(function(r){ return r.ok?r.json():null; }).then(function(d){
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
      p.appendChild(letras);
      titulo.appendChild(linea('sr-only',' '+nivel+'. '));
    }
    textos.appendChild(titulo);
    textos.appendChild(linea('placa-f',d.conforme?pon(T.otorgada):v.revisada));
    p.appendChild(textos);
    pie.appendChild(p);
  }).catch(function(){});
})();
