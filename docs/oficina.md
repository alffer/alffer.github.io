# La oficina (`oficina.html`)

Cuenta el equipo de agentes de IA (Alffer and Co).

- **Fuente de verdad**: el repo de la oficina (`REGLAS.md`, `EQUIPO.md`, `RONDA.md`). No inventar datos. No decir qué IA hizo cada PR concreto.
- **Tono**: pinceladas, no detalle exhaustivo (pesa en móvil). § 5 Cómo trabajan = 5 pasos de una línea + «Quién decide» en una frase; § 6 El día a día = 3 ideas cortas. No volver a alargar. Sin «Lo que tengo entre manos».
- **Avisos**: burbujas HTML en «Una tarde en el móvil», con textos reales, alternando lados y apareciendo una a una. Nunca capturas de ntfy con el tema visible.
- **Pixel art**: escena de 240×112 en la cabecera (Carmen, Lucía y Leo saludando en la zona de descanso), sprite en cada `.sec-top` y Bit junto a «¿Hablamos?»; bajo el mapa, tres «De cerca» con ampliaciones. Sprites con animación idle; títulos que se teclean (`teclea.js`).
- **Vídeo en vivo**: `img/oficina-en-vivo.mp4` (H.264 1280×720, sin audio) dentro del MacBook de «Así se ve», en bucle con botón de pausa; con reduced-motion arranca en pausa.
- **§ 4 En cifras**: no se menciona la instantánea del 7-dic ni se compara con ella; todo cuenta desde el 30-nov con contadores que crecen, estilo pixel art (columnas de bloques, VT323, `steps()`). Datos fijos en el script (`D`: agentes, resto, detectados y resueltos por día, hora de España). «De los agentes» = PR del registro de la oficina; hallazgos = issues con `departamento:seguridad|accesibilidad|ux|calidad|marca` en los 4 repos de producto (detectados por fecha de apertura; resueltos = cerrados como completados, sin los descartados, por fecha de cierre). Se cuenta hasta el último día completo. Colores: agentes `#3A8FC4`, resto `#E8D9B8`, resueltos `#3E8E4A`, sin resolver `#B85C5C`.
- **Actualización**: una tarea semanal (domingos, 20:59 hora de España) recalcula `D`, cifras, `aria-label` y traducciones de `oficina.html` y las cifras `.ofi-stats` de la ficha 05 del carrusel de la portada, y fusiona el PR. En la portada, el «de N» de los hallazgos también tiene su clave en `AF_D` («de N» → «of N»). En el móvil las etiquetas de días van de dos en dos y la del último día no se pega a la anterior.
- **Mi cerebro**: al final de § 5, una línea con «Verlo en mi cerebro →» lleva a `cerebro.html` (ver [cerebro.md](cerebro.md)).
