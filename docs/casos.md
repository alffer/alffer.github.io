# Casos de estudio

Belladonna (`belladonna.html`), Sandow (`sandow.html`) y Zephyra (`zephyra.html`) comparten plantilla. Molorramo no tiene página: vive en el carrusel de la portada como ficha 04 (`index.html#molorramo`).

## Estructura común
Las tres páginas siguen el mismo orden de secciones:
1. **§ 1 Qué es**: por qué existe la app (el titular es propio de cada caso).
2. **§ 2 Pantallas**: «Así se ve».
3. **§ 3 Mes a mes**: «Cómo ha ido creciendo», una tarjeta por mes con 3–4 puntos.
4. **§ 4 y § 5 (opcionales)**: lo propio de cada proyecto. Sandow: «Hecha a mi medida» e «Identidad». Zephyra: «Decisiones» y «Arquitectura». Belladonna no tiene.

Ningún caso lleva «Qué falta», «Estado» ni «qué queda por probar». Las secciones § 3 y § 5 van con fondo alterno (`.sec.alt`).

- § 2 «Así se ve»: una sola tira `.galeria.tira` con móvil y ordenador juntos, altura fija (`--h`), avance automático con pausa si no caben. Las que no están en el centro se atenúan solo en la captura, nunca en el pie, para que su texto mantenga el contraste.
- Ficha «Herramientas» con las IA usadas (ver [ia.md](ia.md)).
- «¿Hablamos?» al final, a todo el ancho.

## Belladonna
- Centrada en por qué la hizo y cómo creció: sección «Mes a mes» (Mes 1 septiembre, Mes 2 octubre…), una tarjeta por mes con 3–4 líneas sencillas. Sin decisiones, descartes ni «qué queda por probar».
- Fuente: repo de Belladonna, `lib/whatsNew.ts` (changelog por días). Primer commit: 8-sep-2026.
- Solo capturas nuevas (biblioteca, sociedad, recién salidos, xteink, menú) y vídeo recorrido. Titular del hero en minúsculas con Fraunces.

## Sandow
- § 3 «Mes a mes» (primera versión 16-oct). § 5 Identidad: el gato y sus poses; las imágenes se hacen con ChatGPT dándole ella la dirección y una guía de estilo.
- Fuente: repo de Sandow, `CHANGELOG.md` y `docs/decisiones.md`; las cifras de la página salen de ahí.
- Todas las capturas llevan un perfil de prueba («Demo»), con peso, altura y medidas ficticios. Nunca un nombre ni datos del cuerpo reales, tampoco difuminados: un difuminado se puede leer.
- «Hecha a mi medida» usa iconos de línea, no 01–08.

## Zephyra
- Especial: versión web del entrenador y versión móvil.
- § 3 «Mes a mes» desde noviembre (primer commit: 16-nov-2026). Fuente: commits y PR fusionados del repo de Zephyra (sin cambios de versión), porque no tiene changelog. Su rejilla `.meses` llega como mucho a 2 columnas.

## «Mes a mes»
- Una tarea mensual (día 1, 11:23 hora de Madrid) cierra el mes recién terminado en Sandow, Belladonna y Zephyra: 3–4 puntos, ES + EN, y fusiona el PR. Renueva también los puntos «Nuevo · <mes> <año>:» de las fichas de las tres apps en la portada con lo más relevante de ese mes (ver [portada.md](portada.md)).

## Decoraciones (`deco.js` + `deco.css`, `html[data-caso]`)
- Viven en `deco.js` (un SVG por caso) y `deco.css`.
- **Zephyra**: sutil. Motivo = las dos barras romboides inclinadas unos 20° de su logo (rojas, la segunda algo más apagada; función `zBarras`), también en el punto del título y el subrayado de «¿Hablamos?», círculos punteados finos y rejillas de puntos tenues, una pieza por sección. Nada de cuadrados, triángulos ni semicírculos.
- **Belladonna**: dorado y estrellas con piezas reales de sus assets (flor, mariposa, medallas, esquina, hojas en `img/belladonna-deco`). Nada de ramas dibujadas a mano. En el móvil, la luna de «¿Hablamos?» va en el hueco a la derecha de «Volver al portfolio», nunca detrás de un botón.
- **Sandow**: turquesa `#27D6CC` (no azul) y su gato mascota real, no un robot.
