# La oficina (`oficina.html`)

Cuenta el equipo de agentes de IA (Alffer and Co).

- **Fuente de verdad**: el repo de la oficina (`REGLAS.md`, `EQUIPO.md`, `RONDA.md`). No inventar datos. No decir qué IA hizo cada PR concreto.
- **Tono**: pinceladas, no detalle exhaustivo (pesa en móvil). § 4 Cómo trabajan = 5 pasos de una línea + «Quién decide» en una frase. Es la última sección antes de «¿Hablamos?»: no hay sección de principios aparte («Tres cosas que no negocio» repetía «Quién decide»). No volver a alargar. Sin «Lo que tengo entre manos».
- **Avisos**: burbujas HTML en «Una tarde en el móvil», con textos reales, alternando lados y apareciendo una a una. Nunca capturas de ntfy con el tema visible.
- **Pixel art**: escena de 240×112 en la cabecera (Carmen, Lucía y Leo saludando en la zona de descanso), sprite en cada `.sec-top` y Bit junto a «¿Hablamos?». Sprites con animación idle; títulos que se teclean (`teclea.js`).
- **Sin capturas**: la página no lleva vídeo ni ampliaciones de la oficina. La oficina en vivo ocupa su sitio, en § 1.
- **§ 3 En cifras**: no se menciona la instantánea del 7-dic ni se compara con ella; todo cuenta desde el 30-nov con contadores que crecen, estilo pixel art (columnas de bloques, VT323, `steps()`). Datos fijos en el script (`D`: agentes, resto, detectados y resueltos por día, hora de España). «De los agentes» = PR del registro de la oficina; hallazgos = issues con `departamento:seguridad|accesibilidad|ux|calidad|marca` en los 4 repos de producto (detectados por fecha de apertura; resueltos = cerrados como completados, sin los descartados, por fecha de cierre). Se cuenta hasta el último día completo. Colores: agentes `#3A8FC4`, resto `#E8D9B8`, resueltos `#3E8E4A`, sin resolver `#B85C5C`.
- **Actualización**: una tarea semanal (domingos, 20:59 hora de España) recalcula `D`, cifras, `aria-label` y traducciones de `oficina.html` y las cifras `.ofi-stats` de la ficha 05 del carrusel de la portada, y fusiona el PR. En la portada, el «de N» de los hallazgos también tiene su clave en `AF_D` («de N» → «of N»). En el móvil las etiquetas de días van de dos en dos y la del último día no se pega a la anterior.
- **Mi cerebro**: al final de § 4, bajo «Quién decide», una línea («Estas reglas salen de cómo trabajo, y están todas en mi cerebro.») con «Verlo en mi cerebro →» lleva a `cerebro.html` (ver [cerebro.md](cerebro.md)).

## La oficina en vivo (dentro de `oficina.html`, § 1)

Un solo rectángulo justo después de la cabecera: a la izquierda, el mapa en pixel art con el equipo moviéndose; a la derecha, «Qué están haciendo». En el móvil, la lista va debajo. `oficina-viva.html` fue su página propia el primer día y solo redirige a `oficina.html#en-vivo`, para no romper enlaces.

- **Archivos**: el marcado está en `oficina.html` (`#en-vivo`); `oficina-viva.js` es el juego, en canvas; `oficina-viva.css`, sus estilos (todo cuelga de `.ov`, para no tocar el resto de la página), y `oficina-viva-en.js`, la traducción de lo que escribe el juego. Los textos fijos van en `AF_D`. Un texto nuevo en el juego pasa por `T(…)` y lleva su traducción ahí.
- **La lista**: el equipo y Bit, con quien trabaja arriba. De cada tarea se dice el tipo y el proyecto («Haciendo un arreglo en Zephyra»), con las frases de `TAREAS`. Quien no trabaja sale descansando. Si no trabaja nadie, lo dice una línea encima. Si Rober espera, la línea dice por qué, sin cifras: «El equipo espera su turno» (sin cuota) o «El equipo descansa: no quedan tareas». El parte solo trae el motivo (`espera`: `turno` o `sin-tareas`); la cuota nunca sale en la web.
- **Lo que nunca sale**: el título o el texto del encargo, nada de seguridad (se queda en «Con una revisión», sin proyecto), cuota, cola, decisiones, propuestas, fallos abiertos ni diario. El código del juego sabe pintar algunas de esas cosas, pero no le llegan: `leerParte()` copia solo los campos permitidos y solo acepta los tipos y proyectos de su lista.
- **Lo que no lleva**: rincones secretos, insignias ni contador de fusiones. A Alba no le aportaban. Los objetos siguen dibujados, pero no se tocan.
- **De dónde salen los datos**: un JSON público, `oficina.json`, en la rama `oficina-datos` de este repo. Lo deja el script de cifras de la oficina al final de cada ronda, reemplazando el único commit de la rama. La página lo lee cada 5 minutos, sin llaves. No publica la web de nuevo ni lanza la revisión de accesibilidad. Esa rama no se fusiona ni se borra.
- **Sin datos o con datos viejos**: el equipo sale descansando y se dice de cuándo es el último parte. A partir de 150 minutos nadie sale trabajando.
- **Movimiento**: botón «Pausar», se para fuera de pantalla y sale quieta con `prefers-reduced-motion`. La radio nunca arranca sola.
