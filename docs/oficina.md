# La oficina (`oficina.html`)

Cuenta el equipo de agentes de IA (Alffer and Co).

- **Fuente de verdad**: el repo de la oficina (`REGLAS.md`, `EQUIPO.md`, `RONDA.md`). No inventar datos. No decir qué IA hizo cada PR concreto.
- **Tono**: pinceladas, no detalle exhaustivo (pesa en móvil). § 4 Cómo trabajan = 5 pasos de una línea + «Quién decide» en una frase. Es la última sección antes de «¿Hablamos?»: no hay sección de principios aparte («Tres cosas que no negocio» repetía «Quién decide»). No volver a alargar. Sin «Lo que tengo entre manos».
- **Avisos**: burbujas HTML en «Una tarde en el móvil», con textos reales, alternando lados y apareciendo una a una. Nunca capturas de ntfy con el tema visible.
- **Pixel art**: escena de 240×112 en la cabecera (Carmen, Lucía y Leo saludando en la zona de descanso), sprite en cada `.sec-top` y Bit junto a «¿Hablamos?»; bajo el mapa, tres «De cerca» con ampliaciones. Sprites con animación idle; títulos que se teclean (`teclea.js`).
- **Vídeo en vivo**: `img/oficina-en-vivo.mp4` (H.264 1280×720, sin audio) dentro del MacBook de «Así se ve», en bucle con botón de pausa; con reduced-motion arranca en pausa.
- **§ 3 En cifras**: no se menciona la instantánea del 7-dic ni se compara con ella; todo cuenta desde el 30-nov con contadores que crecen, estilo pixel art (columnas de bloques, VT323, `steps()`). Datos fijos en el script (`D`: agentes, resto, detectados y resueltos por día, hora de España). «De los agentes» = PR del registro de la oficina; hallazgos = issues con `departamento:seguridad|accesibilidad|ux|calidad|marca` en los 4 repos de producto (detectados por fecha de apertura; resueltos = cerrados como completados, sin los descartados, por fecha de cierre). Se cuenta hasta el último día completo. Colores: agentes `#3A8FC4`, resto `#E8D9B8`, resueltos `#3E8E4A`, sin resolver `#B85C5C`.
- **Actualización**: una tarea semanal (domingos, 20:59 hora de España) recalcula `D`, cifras, `aria-label` y traducciones de `oficina.html` y las cifras `.ofi-stats` de la ficha 05 del carrusel de la portada, y fusiona el PR. En la portada, el «de N» de los hallazgos también tiene su clave en `AF_D` («de N» → «of N»). En el móvil las etiquetas de días van de dos en dos y la del último día no se pega a la anterior.
- **Mi cerebro**: al final de § 4, bajo «Quién decide», una línea («Estas reglas salen de cómo trabajo, y están todas en mi cerebro.») con «Verlo en mi cerebro →» lleva a `cerebro.html` (ver [cerebro.md](cerebro.md)).

## La oficina en vivo (`oficina-viva.html`)

El mapa en pixel art con el equipo moviéndose. Se entra desde la cabecera de `oficina.html`; no está en la barra superior.

- **Archivos**: `oficina-viva.js` (el juego, en canvas), `oficina-viva.css` (todo cuelga de `.ov`, para no tocar la barra ni el pie) y `oficina-viva-en.js` (la traducción de lo que escribe el juego; los textos fijos van en `AF_D`, como en el resto). Un texto nuevo en el juego pasa por `T(…)` y lleva su traducción ahí.
- **Qué se ve**: mapa, equipo, quién trabaja (sin decir en qué), fusiones de hoy y de 7 días, insignias y rincones secretos. Al tocar a alguien, se presenta. **Nunca**: cuota, cola, decisiones, propuestas, fallos abiertos, títulos de tareas ni diario. El código del juego sabe pintar algunas de esas cosas, pero no le llegan: `leerParte()` copia solo los campos permitidos.
- **De dónde salen los datos**: un JSON público, `oficina.json`, en la rama `oficina-datos` de este repo. Lo deja el script de cifras de la oficina al final de cada ronda, reemplazando el único commit de la rama. La página lo lee cada 5 minutos, sin llaves. No publica la web de nuevo ni lanza la revisión de accesibilidad. Esa rama no se fusiona ni se borra.
- **Sin datos o con datos viejos**: el equipo sale descansando y se dice de cuándo es el último parte. A partir de 150 minutos nadie sale trabajando.
- **Movimiento**: botón «Pausar», se para fuera de pantalla y sale quieta con `prefers-reduced-motion`. La radio nunca arranca sola.
