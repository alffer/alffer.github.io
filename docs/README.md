# Documentación de alffer.github.io

Aquí quedan las decisiones que dan forma a la web y cómo se mantiene. Es la referencia para cualquiera (persona o IA) que vaya a tocarla: antes de cambiar algo, lee su tema; si el cambio sale de una decisión nueva, documéntala en el mismo PR.

El contexto general de Alba (forma de trabajar, lenguaje, otros proyectos) vive en un repo privado aparte, `alffer/core`.

| Tema | Qué recoge |
|---|---|
| [decisiones.md](decisiones.md) | Registro con fecha, decisión, motivo y PR. Lo más nuevo arriba. |
| [principios.md](principios.md) | Reglas que valen para toda la web: anchos, mockups, capturas, textos, movimiento. |
| [portada.md](portada.md) | `index.html`: hero, carrusel de apps, numeración 01–04, franja de la oficina, experiencia, entrevista con la IA. |
| [casos.md](casos.md) | Belladonna, Sandow, Zephyra y Molorramo: estructura común, «Mes a mes», decoraciones. |
| [cerebro.md](cerebro.md) | `cerebro.html`: el mapa interactivo de cómo trabajo, al estilo de Obsidian. |
| [oficina.md](oficina.md) | `oficina.html`: de dónde salen los datos, gráficos, pixel art y la oficina en vivo que lleva dentro. |
| [idiomas.md](idiomas.md) | Español/inglés, selector ES/EN e `i18n.js`. |
| [navegacion.md](navegacion.md) | Barra superior común, cómo añadir un caso al desplegable «Proyectos» y pie. |
| [accesibilidad.md](accesibilidad.md) | Revisión automática en cada cambio y placa del pie. |
| [revision-mensual.md](revision-mensual.md) | Lighthouse, enlaces rotos y erratas, una vez al mes. |
| [ia.md](ia.md) | Herramientas de IA que se citan y de dónde salen. |
| [cv.md](cv.md) | Cómo se regenera el CV en PDF (ES y EN). |
| [flujo.md](flujo.md) | Ramas, PR, fusión y tareas programadas. |

## Cómo se documenta

- Un fichero por tema. Se escribe en presente («la portada lleva…»), no como historia.
- Cada decisión nueva: una fila en `decisiones.md` y, si cambia cómo es algo, el texto de su tema actualizado. En el mismo PR que la aplica.
- Si una decisión deja otra sin efecto, se corrige el tema y en el registro se añade la nueva fila (la vieja se queda, es historia).
- El repo es público y GitHub Pages sirve esta carpeta: nada de datos personales, de salud, de terceros, nombres internos de empresa ni secretos (tokens, temas de ntfy).
