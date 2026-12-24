# Accesibilidad

Objetivo: WCAG 2.2 AA en todas las páginas.

## Revisión automática

- `.github/workflows/accesibilidad.yml` revisa todas las páginas en cada PR, en cada cambio que entra en `main` y el día 2 de cada mes. Móvil y escritorio, claro y oscuro, y a 320 px.
- El motor se llama Aridela y vive en un repo privado. El flujo lo descarga con el secreto `MOTOR_TOKEN` (solo lectura de ese repo). Sin el secreto, avisa y no revisa nada. Caduca el 24 de diciembre de 2027: ese día la revisión sale en rojo hasta que se renueve.
- Los fallos van a una única issue con la etiqueta `departamento:accesibilidad`, que se cierra sola cuando se arreglan.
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
- Es el nivel («AA») en grande con la letra de los títulos, una línea fina y el texto al lado, sin caja. Las letras grandes son decorativas: el lector de pantalla oye la norma entera en la frase.
- Los textos, en español e inglés, están al principio de `placa.js`.
- Una página nueva enlaza `placa.css` después de `nav.css` y `placa.js` después de `nav.js`.
