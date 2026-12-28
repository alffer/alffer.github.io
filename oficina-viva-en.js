/* La oficina en vivo, en inglés. Se carga después de i18n.js y antes de oficina-viva.js.
   OV_T(texto): frase exacta; si no, parte por « · » y por líneas; si no, plantillas con nombres y zonas. */
(function(){
  if(!window.AF_EN) return;
  var Z={ // zonas, tal y como salen dentro de una frase
    "comedor del castillo":"the castle dining hall","los baños":"the toilets","zona de descanso":"the break area","la zona de descanso":"the break area",
    "recepción":"reception","la sala de servidores":"the server room","la zona de puestos":"the desks","el comedor del castillo":"the castle dining hall"
  };
  var D={
    // Departamentos, zonas y estados
    "Dirección":"Management","Vigilancia":"Monitoring","Seguridad":"Security","Accesibilidad":"Accessibility","UX y diseño":"UX and design","Calidad":"Quality","Ingeniería":"Engineering","Publicación":"Releases","Innovación":"Innovation","Marca y comunicación":"Brand and comms",
    "Puestos":"Desks","Zona de puestos":"Desk area","Servidores":"Servers","Sala de servidores":"Server room","Comedor":"Dining hall","Comedor del castillo":"Castle dining hall","Descanso":"Break","Zona de descanso":"Break area","Recepción":"Reception","Baños":"Toilets","Baño 1":"Toilet 1","Baño 2":"Toilet 2",
    "Trabajando":"Working","Revisando":"Reviewing","Libre":"Free","Descansando":"Resting","En pausa":"Paused","En el baño":"In the toilet",
    // Panel
    "El equipo trabaja":"The team is working","El equipo descansa":"The team is resting","El equipo espera su turno":"The team is waiting its turn","El equipo descansa: no quedan tareas":"The team is resting: nothing left to do","hoy":"today","el último día":"on the last day",
    "Esperando el parte de Rober…":"Waiting for Rober’s report…","Sin noticias de la oficina":"No news from the office","Sin noticias":"No news","Hasta el próximo parte no se sabe en qué está cada uno. En el mapa van por libre.":"Until the next report, there’s no telling what each of them is on. On the map, they’re doing their own thing.","Ahora nadie tiene un cambio entre manos: toca descansar.":"Nobody has a change on the go right now: time to rest.",
    // Lo que dice cada persona
    "Llevo esta oficina como un reloj. Reparto el trabajo del día y, si algo tiene que decidirlo Alba, se lo dejo apuntado en una lista.":"I run this office like clockwork. I share out the day’s work and, if something is Alba’s call, I leave it on a list for her.",
    "Hago la ronda: miro que las webs estén en pie y que nada se haya roto. Sin novedad en el frente.":"I do the rounds: I check the sites are up and nothing has broken. All quiet on the front.",
    "Cuido claves y datos. Si un cambio no es seguro, no pasa.":"I look after keys and data. If a change isn’t safe, it doesn’t get through.",
    "Miro que cualquiera pueda usar lo que hacemos: con poca vista, con teclado o con lector de pantalla.":"I make sure anyone can use what we build: with low vision, a keyboard or a screen reader.",
    "Me ocupo de que todo respire y no sobre ni un clic. Lo que está apretado me pone de los nervios.":"I make sure everything has room to breathe and no click is wasted. Cramped things get on my nerves.",
    "¿Y el test? Sin prueba, para mí no está terminado. Todo en verde, que conste.":"Where’s the test? Without one, it’s not finished. All green, for the record.",
    "Monto los arreglos. Lo que otros encuentran, yo lo dejo apañado.":"I build the fixes. What others find, I sort out.",
    "Pongo los cambios en la calle. ¡No hay nada como un estreno!":"I get the changes out the door. Nothing beats a launch!",
    "Traigo ideas nuevas cada lunes. ¿Y si probamos una?":"I bring new ideas every Monday. What if we try one?",
    "Cuido cómo suena todo. Si un texto no aguanta que lo digas en voz alta, vuelve a mi mesa.":"I look after how everything sounds. If a text doesn’t survive being read aloud, it comes back to my desk.",
    "Cuando se fusione, aquí hay fiesta.":"When it’s merged, there’s a party here.",
    // Avisos y mandos
    "¡Se ha fusionado un cambio!":"A change has been merged!","Bit ha cazado un bicho":"Bit has caught a bug",
    "Radio encendida, pulsar para apagar":"Radio on, press to turn off","Radio apagada, pulsar para encender":"Radio off, press to turn on",
    "Radio encendida":"Radio on","Radio apagada":"Radio off","¡Modo discoteca activado!":"Disco mode on!",
    "Seguir: elige primero a alguien del equipo o a Bit":"Follow: choose someone from the team or Bit first","Elige primero a alguien del equipo o a Bit":"Choose someone from the team or Bit first","Elige primero a alguien del equipo o a Bit para seguirlo.":"Choose someone from the team or Bit first to follow them.",
    "Mover mapa activado: arrastra en cualquier dirección":"Move map on: drag in any direction","Mover mapa desactivado: activar para arrastrar en todas direcciones":"Move map off: turn on to drag in all directions",
    "Mover mapa activado":"Move map on","Mover mapa desactivado":"Move map off",
    // Insignias
    // Qué está haciendo cada uno
    "Montando un cambio en {p}":"Building a change in {p}","Haciendo un arreglo en {p}":"Fixing something in {p}","Montando una mejora en {p}":"Building an improvement for {p}",
    "Poniendo al día {p}":"Bringing {p} up to date","Repasando la accesibilidad de {p}":"Checking accessibility in {p}","Ajustando el diseño de {p}":"Tweaking the design of {p}",
    "Preparando pruebas para {p}":"Preparing tests for {p}","Preparando una publicación de {p}":"Preparing a release of {p}","Probando una idea en {p}":"Trying out an idea in {p}",
    "Puliendo los textos de {p}":"Polishing the copy in {p}","Organizando el trabajo de {p}":"Organising the work on {p}","esta web":"this website",
    "Haciendo una investigación para {p}":"Doing some research for {p}","la oficina":"the office",
    "Le toca montar un cambio en {p}":"Next up: a change in {p}","Le toca hacer un arreglo en {p}":"Next up: a fix in {p}","Le toca montar una mejora en {p}":"Next up: an improvement for {p}",
    "Le toca poner al día {p}":"Next up: bringing {p} up to date","Le toca repasar la accesibilidad de {p}":"Next up: checking accessibility in {p}","Le toca ajustar el diseño de {p}":"Next up: tweaking the design of {p}",
    "Le toca preparar pruebas para {p}":"Next up: tests for {p}","Le toca preparar una publicación de {p}":"Next up: a release of {p}","Le toca probar una idea en {p}":"Next up: trying out an idea in {p}",
    "Le toca pulir los textos de {p}":"Next up: polishing the copy in {p}","Le toca organizar el trabajo de {p}":"Next up: organising the work on {p}","Le toca una investigación para {p}":"Next up: some research for {p}",
    "Le toca una revisión":"Next up: a review","Sin tarea asignada":"Nothing assigned","El trabajo está repartido":"The work is assigned",
    "Ahora no consta que nadie esté trabajando. Esto es lo que le toca a cada uno.":"As far as we know, nobody is working right now. This is what each of them has next.",
    "Con una revisión":"Doing a review","De ronda por los proyectos":"Doing the rounds of the projects",
    // Objetos y visitantes
    "Bicho de la oficina":"Office bug","Un bicho curioso de la oficina. No cuenta como fallo.":"A curious office bug. It doesn’t count as a fault.","Visitante de la oficina":"Office visitor",
    "Tarro de bichos":"Bug jar","El tarro donde Rober guarda los bichos que le trae Bit.":"The jar where Rober keeps the bugs Bit brings him.","Planta de la semana":"Plant of the week","Brote":"Sprout","Pequeña":"Small","Mediana":"Medium","Grande con flores":"Large, in flower","Enorme con flores y frutos":"Huge, with flowers and fruit","Mustia":"Wilting","3 días sin cambios":"3 days without changes",
    "Robot de limpieza":"Cleaning robot","¡Bip! Aparcado en su base de recepción, listo para dejar la oficina reluciente.":"Beep! Parked at its base in reception, ready to make the office shine.","¡Bip! Limpiando los pasillos de la oficina sin molestar a nadie.":"Beep! Cleaning the office corridors without bothering anyone.",
    "Aparcado":"Parked","Limpiando":"Cleaning","Limpiando el pasillo":"Cleaning the corridor",
    // Qué hace cada persona
    "De ronda":"On the rounds","De ronda por la oficina":"Doing the rounds of the office","De camino al puesto libre":"On the way to the free desk","En el puesto libre":"At the free desk","Tomando un café":"Having a coffee",
    "De camino al sillón de masaje":"On the way to the massage chair","En el sillón de masaje":"In the massage chair","De camino al sofá":"On the way to the sofa","En el sofá":"On the sofa",
    "De camino a la máquina de bebidas":"On the way to the drinks machine","Comprando un refresco":"Buying a soft drink","De camino a la máquina de snacks":"On the way to the snack machine","Comprando un tentempié":"Buying a snack",
    "De camino a la recreativa":"On the way to the arcade machine","Jugando a la recreativa":"Playing the arcade machine","De camino a la chimenea":"On the way to the fireplace","Al calor de la chimenea":"Warming up by the fireplace",
    "De camino a charlar":"On the way to a chat","Charlando":"Chatting","Charlando en el pasillo":"Chatting in the corridor","Paseando por el pasillo":"Strolling down the corridor","Por el pasillo":"In the corridor",
    "De camino a la cafetera":"On the way to the coffee machine","De camino a la fuente":"On the way to the water fountain","De camino al puf":"On the way to the beanbag","De camino al vending":"On the way to the vending machine",
    "De camino a la cristalera":"On the way to the big window","Mirando por la cristalera":"Looking out of the big window","De camino a su puesto":"On the way back to their desk",
    // Bit
    "Bit, el gato":"Bit the cat","Mimos":"Cuddles","Caza":"Hunting","Baila":"Dancing","Trasto":"Mischief","Siesta":"Nap","Mesa":"Desk","Sigue":"Following","Agua":"Water","Visita":"Visiting","Paseo":"Strolling",
    "Ronroneando":"Purring","Llevando un bicho a Rober":"Taking a bug to Rober","Cazando un bicho":"Hunting a bug","Modo discoteca":"Disco mode","Persiguiendo el ratón":"Chasing the pointer","Puf de descanso":"Beanbag","Junto a la cristalera":"By the big window","Junto a la chimenea":"By the fireplace","Sofá de descanso":"Sofa","Alfombra de descanso":"Rug","Fuente de agua":"Water fountain",
    "Bit se agacha en silencio y acecha un bicho curioso de la oficina.":"Bit crouches silently and stalks a curious office bug.","Bit se agacha en silencio y acecha un bicho del bug.":"Bit crouches silently and stalks a bug.",
    "¡Bit ha cazado un bicho! Se lo lleva a Rober a su puesto.":"Bit has caught a bug! It’s going to Rober’s desk.","Bit le entrega el bicho a Rober para que lo apunte.":"Bit hands the bug to Rober so he can write it down.","El bicho se ha escapado del salto de Bit, ¡pero vuelve a intentarlo!":"The bug dodged Bit’s jump, but Bit is trying again!","Bit me ha traído un bicho. Ya lo tengo apuntado":"Bit has brought me a bug. I’ve written it down",
    "¡Bit está bailando en medio de la pista!":"Bit is dancing in the middle of the floor!","Bit está persiguiendo el puntero del ratón.":"Bit is chasing the mouse pointer.",
    "Bit va hacia su puf en la zona de descanso.":"Bit is heading for the beanbag in the break area.","Bit está durmiendo la siesta en el puf.":"Bit is napping on the beanbag.","Bit se acerca a la cristalera buscando un hueco tranquilo.":"Bit is going to the big window to find a quiet spot.",
    "Bit está durmiendo la siesta junto a la cristalera.":"Bit is napping by the big window.","Bit está durmiendo la siesta al sol junto a la cristalera.":"Bit is napping in the sun by the big window.","Bit va a acurrucarse junto a la chimenea del comedor.":"Bit is going to curl up by the dining hall fireplace.","Bit está durmiendo la siesta al calor de la chimenea.":"Bit is napping in the warmth of the fireplace.",
    "Bit va a echarse una siesta en el sofá de descanso.":"Bit is off for a nap on the sofa.","Bit está durmiendo la siesta en el sofá.":"Bit is napping on the sofa.","Bit va a tumbarse sobre la alfombra de descanso.":"Bit is going to lie down on the rug.","Bit está durmiendo la siesta sobre la alfombra de descanso.":"Bit is napping on the rug.",
    "Bit va hacia la fuente a beber agua.":"Bit is going to the fountain for a drink.","Bit está bebiendo agua junto a la fuente.":"Bit is drinking by the fountain.","Bit está paseando por la oficina.":"Bit is strolling around the office.","Bit está cotilleando por los pasillos.":"Bit is snooping around the corridors."
  };
  function z(s){ return Z[s]||s; }
  // «A», «B y C» → «A», «B and C»
  function y(s){ return s.replace(/ y /g,' and '); }
  var P=[
    [/^hace (\d+) min$/,'$1 min ago'],[/^hace (\d+) h$/,'$1 h ago'],[/^hace (\d+) d$/,'$1 d ago'],[/^ahora mismo$/,'just now'],
    [/^Reparto de tareas: (.+)$/,function(m,a){return 'Tasks last assigned: '+T(a);}],
    [/^Último parte de Rober: (.+)$/,function(m,a){return 'Rober’s last report: '+T(a);}],
    
    [/^(\d+\/\d+) caricias$/,'$1 strokes'],[/^(\d+\/\d+) bichos$/,'$1 bugs'],[/^(\d+\/\d+) cafés$/,'$1 coffees'],
    [/^Bichos cazados: (\d+)$/,'Bugs caught: $1'],
    [/^Esta semana se han fusionado (\d+) cambios$/,'$1 changes merged this week'],
    [/^¡Feliz cumpleaños, (.+)!$/,function(m,a){return 'Happy birthday, '+y(a)+'!';}],
    [/^¡(.+) sube al nivel (\d+)!$/,'$1 reached level $2!'],
    [/^Siguiendo a (.+), pulsar para dejar de seguir$/,'Following $1, press to stop'],[/^Siguiendo a (.+)$/,'Following $1'],[/^Has dejado de seguir a (.+)$/,'Stopped following $1'],[/^Seguir a (.+)$/,function(m,a){return 'Follow '+a;}],
    [/^¡Bip! Repasando el suelo (?:de |del )(.+) con mimo y esquivando zapatos\.$/,function(m,a){return 'Beep! Going gently over the floor of '+z(a)+', dodging shoes.';}],
    [/^De camino (?:al|a) (.+)$/,function(m,a){return 'On the way to '+z(a);}],
    [/^En (.+)$/,function(m,a){return 'In '+z(a);}],
    [/^Teclado de (.+)$/,'$1’s keyboard'],[/^Mesa de (.+)$/,'$1’s desk'],
    [/^Bit va hacia el teclado de (.+)\.$/,'Bit is heading for $1’s keyboard.'],[/^Bit se ha dormido sobre el teclado de (.+) y escribe «zzzz»\.$/,'Bit has fallen asleep on $1’s keyboard and is typing “zzzz”.'],
    [/^Bit sube a la mesa de (.+) con mirada traviesa\.$/,'Bit climbs onto $1’s desk with a mischievous look.'],[/^Bit acaba de tirar algo de la mesa de (.+)\.$/,'Bit has just knocked something off $1’s desk.'],
    [/^Bit va a subirse a la mesa de (.+)\.$/,'Bit is about to climb onto $1’s desk.'],[/^Bit se ha subido a la mesa de (.+) y vigila junto al teclado\.$/,'Bit is on $1’s desk, keeping watch by the keyboard.'],
    [/^Bit está siguiendo a (.+) por la oficina\.$/,'Bit is following $1 around the office.'],
    [/^Bit va de visita (?:al|a) (.+)\.$/,function(m,a){return 'Bit is off to visit '+z(a)+'.';}],
    [/^Bit está cotilleando por (.+)\.$/,function(m,a){return 'Bit is snooping around '+z(a)+'.';}],
    [/^Bit está paseando por (.+)\.$/,function(m,a){return 'Bit is strolling around '+z(a)+'.';}]
  ];
  function T(s){
    if(typeof s!=='string'||!s) return s;
    if(Object.prototype.hasOwnProperty.call(D,s)) return D[s];
    if(s.indexOf('\n')>=0) return s.split('\n').map(T).join('\n');
    if(s.indexOf(' · ')>=0) return s.split(' · ').map(T).join(' · ');
    for(var i=0;i<P.length;i++) if(P[i][0].test(s)) return s.replace(P[i][0],P[i][1]);
    return s;
  }
  window.OV_T=T;
})();
