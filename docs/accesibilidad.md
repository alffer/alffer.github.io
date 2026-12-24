# Accesibilidad

Objetivo: WCAG 2.2 AA en todas las páginas.

## Revisión automática

- `.github/workflows/accesibilidad.yml` revisa todas las páginas en cada PR, en cada cambio que entra en `main` y el día 2 de cada mes. Móvil y escritorio, claro y oscuro, y a 320 px.
- El motor se llama Aridela y vive en un repo privado. El flujo lo descarga con el secreto `MOTOR_TOKEN` (solo lectura de ese repo). Sin el secreto, avisa y no revisa nada. Caduca el 24 de diciembre de 2027: ese día la revisión sale en rojo hasta que se renueve.
- Los fallos van a una única issue con la etiqueta `departamento:accesibilidad`, que se cierra sola cuando se arreglan.
- **Avisos:** en un PR, los fallos salen en rojo como estado «Aridela» y no mandan correo. En la web publicada, además de la issue, la ejecución falla y GitHub avisa por correo.
- La herramienta encuentra solo una parte de los fallos. El teclado, el lector de pantalla y si los textos se entienden los prueba una persona.

## La placa del pie

`placa.js` la pinta en todas las páginas con los datos de `accesibilidad.json`. Ese archivo lo actualiza el flujo: no se edita a mano.

| Situación | Qué dice |
|---|---|
| Sin fallos automáticos | «Revisada según WCAG 2.2 AA», con la fecha |
| Además, Alba ha dado el visto bueno | «Cumple WCAG 2.2 AA», con la fecha en que se otorgó y la de la última renovación |
| Con fallos | Nada: la placa se retira hasta que se arreglen |

- La fecha se renueva en cada revisión sin fallos. Si alguna página no se pudo revisar, no cambia.
- **Dar el visto bueno:** después de probar la web con teclado y lector de pantalla, en Actions › Accesibilidad › Run workflow, marcando la casilla. Vale un año.
- Es el nivel («AA») en grande con la letra de los títulos, una línea fina y el texto al lado, sin caja. Junto a las letras, la araña de Aridela: una araña cangrejo blanca (*Misumena vatia*). Letras y araña son decorativas: el lector de pantalla oye la norma entera en la frase.
- Los textos, en español e inglés, están al principio de `placa.js`.
- Una página nueva enlaza `placa.css` después de `nav.css` y `placa.js` después de `nav.js`.

## Pausar animaciones

El pie lleva «Pausar animaciones» en todas las páginas (`movimiento.js`). La norma pide poder parar lo que se mueve solo más de cinco segundos, y la firma, los dibujos y el grafo lo hacen.

- Al pulsarlo, la página se recarga y se comporta como si el sistema pidiera menos movimiento. Se recuerda en todas las páginas.
- Por eso toda animación nueva solo tiene que respetar `prefers-reduced-motion`, en CSS o en JS.
- Si el sistema ya pide menos movimiento, el botón no sale.
- `movimiento.js` va en el `<head>`, sin `defer`, antes de `nav.css`.

## Prueba a mano (24-dic-2026)

Hecha con un navegador real en las seis páginas, en claro y oscuro.

| Qué | Resultado |
|---|---|
| Teclado: orden, foco visible, menús, visor, pestañas, grafo, saltar al contenido | Bien. Corregido: en el móvil, la captura con el foco podía quedar casi fuera de la pantalla |
| Zoom al 200 % y al 400 % | Bien, sin desplazamiento horizontal |
| Texto con más espaciado | Corregido: el título de la portada se cortaba en el móvil |
| Nombres, títulos, regiones, idioma y textos alternativos que recibe un lector de pantalla | Bien, en español e inglés |
| Contraste medido sobre la imagen real de cada texto | Corregido: 19 nombres del grafo de «Mi cerebro» bajaban de 4,5:1 |
| Movimiento | Corregido: no se podía parar |
| Vídeos | Sin sonido, con descripción y botón de pausa |

Falta por probar, porque necesita a una persona: escuchar la web con un lector de pantalla de verdad (NVDA o VoiceOver) y usarla con el dedo en un móvil real.
