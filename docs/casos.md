# Casos de estudio

Belladonna (`belladonna.html`), Sandow (`sandow.html`) y Zephyra (`zephyra.html`) comparten plantilla. Molorramo no tiene página: vive en el carrusel de la portada como ficha 04 (`index.html#molorramo`).

## Estructura común
- § 2 «Así se ve»: una sola tira `.galeria.tira` con móvil y ordenador juntos, altura fija (`--h`), avance automático con pausa si no caben.
- Ficha «Herramientas» con las IA usadas (ver [ia.md](ia.md)).
- «¿Hablamos?» al final, a todo el ancho.

## Belladonna
- Centrada en por qué la hizo y cómo creció: sección «Mes a mes» (Mes 1 septiembre, Mes 2 octubre…), una tarjeta por mes con 3–4 líneas sencillas. Sin decisiones, descartes ni «qué queda por probar».
- Fuente: repo de Belladonna, `lib/whatsNew.ts` (changelog por días). Primer commit: 8-sep-2026.
- Solo capturas nuevas (biblioteca, sociedad, recién salidos, xteink, menú) y vídeo recorrido. Titular del hero en minúsculas con Fraunces.

## Sandow
- § 4 «Mes a mes» (primera versión 16-oct). § 5 Identidad: el gato y sus poses; las imágenes se hacen con ChatGPT dándole ella la dirección y una guía de estilo.
- Fuente: repo de Sandow, `CHANGELOG.md` y `docs/decisiones.md`; las cifras de la página salen de ahí.
- Las capturas reales van solo en la galería de `sandow.html`; portada, cabecera y antes/después usan las de datos ficticios.
- «Hecha a mi medida» usa iconos de línea, no 01–08.

## Zephyra
- Especial: versión web del entrenador y versión móvil.

## «Mes a mes»
- Una tarea mensual (día 1, 11:23 hora de Madrid) cierra el mes recién terminado en Sandow y Belladonna: 3–4 puntos, ES + EN, y fusiona el PR.

## Decoraciones (`deco.js` + `deco.css`, `html[data-caso]`)
- **Zephyra**: sutil. Motivo = las dos barras romboides inclinadas de su logo (rojas, la segunda algo más apagada), círculos punteados finos y rejillas de puntos tenues, una pieza por sección. Nada de cuadrados, triángulos ni semicírculos.
- **Belladonna**: dorado y estrellas con piezas reales de sus assets (flor, mariposa, medallas, esquina, hojas en `img/belladonna-deco`). Nada de ramas dibujadas a mano.
- **Sandow**: turquesa `#27D6CC` (no azul) y su gato mascota real, no un robot.
