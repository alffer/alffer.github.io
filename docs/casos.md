# Casos de estudio

Belladonna (`belladonna.html`), Sandow (`sandow.html`) y Zephyra (`zephyra.html`) comparten plantilla. Molorramo no tiene página: vive en el carrusel de la portada como ficha 04 (`index.html#molorramo`).

## Qué tiene que contar un caso
- **Qué llevó a Alba a hacerlo y de qué es capaz**, antes que lo que hizo exactamente. Alba (25-dic): «Supongo que la gente no quiere ver exactamente lo que hice sino que me llevo a hacerlo y que soy capaz». El motivo y las decisiones van a la vista; el listado de funciones, plegado o fuera.
- **Pocas capturas**: solo las que hacen falta para entender una decisión, y recortadas, nunca la pantalla entera, para que no copien las apps. Lo que no se enseña tampoco se queda como archivo en `img/`: se borra o se recorta el propio archivo.
- Se aplica ya en Sandow. Belladonna y Zephyra, cuando les toque.

## Estructura común
Belladonna y Zephyra siguen este orden de secciones (Sandow ya tiene el suyo, ver [Sandow](#sandow)):
1. **§ 1 Qué es**: por qué existe la app (el titular es propio de cada caso).
2. **§ 2 Pantallas**: «Así se ve».
3. **§ 3 Mes a mes**: «Cómo ha ido creciendo», una tarjeta por mes con 3–4 puntos.
4. **§ 4 y § 5 (opcionales)**: lo propio de cada proyecto. Zephyra: «Decisiones» y «Arquitectura». Belladonna no tiene.

Ningún caso lleva «Qué falta», «Estado» ni «qué queda por probar». Las secciones § 3 y § 5 van con fondo alterno (`.sec.alt`).

- **Cabecera** (`.hero`, estilos en `casos.css`): es el banner del carrusel de la portada, que sigue en el caso. Fondo del color del proyecto (`--c`, el mismo que en `index.html`: si cambia uno, cambia el otro), igual en claro y en oscuro; una sola pantalla sin marco sale de la penumbra por la derecha (en el móvil, por arriba); el nombre, a tamaño contenido (hasta 8,4 rem) y con la letra de su app, y la ficha en una franja abajo. Sin mockup ni decoración.
  - **Paso del carrusel al caso**: al abrir un caso, su banner se transforma en la cabecera en medio segundo, y también de un caso a otro. Es CSS (`@view-transition` y los nombres `pantalla`, `texto` y `barra`, repetidos en `index.html` y `casos.css`), sin JS. Donde el navegador no lo admite, o con movimiento reducido, la página se abre como siempre.
  - Descartado al elegirla: el «cartel», con el nombre a todo el ancho (a Alba le pareció «un poco excesivo»), y «Silencio», con el nombre pequeño y la frase en grande.
- «Así se ve» (`.galeria.pantallas`, estilos en `casos.css`): todas las pantallas a la vista, sin mockup, sin atenuar y sin moverse solas. Sandow ya no la lleva. En el móvil se pasan con el dedo y asoma la siguiente. En Zephyra, la primera de la web del entrenador va a lo ancho, y las otras dos, apiladas junto a las del portal. Se amplían en el visor.
- Los títulos de sección van solos, sin etiqueta «§ n · …» encima; la numeración de arriba es solo el orden.
- Ficha «Herramientas» con las IA usadas (ver [ia.md](ia.md)).
- «¿Hablamos?» al final, a todo el ancho.

## Belladonna
- Centrada en por qué la hizo y cómo creció: sección «Mes a mes» (Mes 1 septiembre, Mes 2 octubre…), una tarjeta por mes con 3–4 líneas sencillas. Sin decisiones, descartes ni «qué queda por probar».
- Fuente: repo de Belladonna, `lib/whatsNew.ts` (changelog por días). Primer commit: 8-sep-2026.
- Solo capturas nuevas (biblioteca, sociedad, recién salidos, xteink, menú) y vídeo recorrido. El nombre, en la cabecera, en minúsculas con Fraunces.

## Sandow
- **Un caso con aire que sirve de portfolio** (`aire.css`, clases `.aire`, `.frase`, `.mas`): poco texto a la vista, una frase grande por sección y el detalle en desplegables (`<details>`). Lo que se ve primero tiene que enseñar cómo piensa Alba, no solo la app. Es el primero de los tres; Belladonna y Zephyra siguen con la plantilla de arriba hasta que Alba lo decida.
- Orden: el problema y su motivo · **Tres decisiones** · **Cómo la hice** (Yo / La IA) · «Hecha a mi medida» · mes a mes · el gato.
- **Cuatro capturas**, todas recortadas (`sandow-caso-*.webp` y `sandow-comida-libre.webp`): el menú en la cabecera y una por decisión. Sin galería ni visor.
- **Tres decisiones**: cada una con el problema, las tres opciones (la elegida, en negrita) y por qué esa. Salen del registro de decisiones de Sandow; no se inventa ninguna ni se redondea el motivo.
- **Yo / La IA**: qué hace Alba y qué hace la IA, sin adornar. No lleva resultados porque no hay ninguno medido.
- Las cifras van redondeadas a la baja («+100 versiones», «+130 decisiones») para que no caduquen. Antes de subirlas, se cuentan solo las decisiones que podrían salir en la web.
- Mes a mes (`.crece`): todo en el desplegable «Ver mes a mes», cada mes con una frase y su lista. Primera versión, 16-oct.
- El gato es una nota al final: una frase a tamaño de texto, y el icono y las poses en el desplegable. Sin banda oscura ni gato en grande: Alba no quiere que su diseño tenga tanta importancia en el caso. Las imágenes se hacen con ChatGPT dándole ella la dirección y una guía de estilo.
- Fuente: repo de Sandow, `CHANGELOG.md` y `docs/decisiones.md`; las cifras de la página salen de ahí.
- Todas las capturas llevan un perfil de prueba («Demo»), con peso, altura y medidas ficticios. Nunca un nombre ni datos del cuerpo reales, tampoco difuminados: un difuminado se puede leer.
- «Hecha a mi medida» enseña tres ideas y guarda otras cinco en el desplegable, sin iconos ni números.

## Zephyra
- Las capturas llevan el cliente ficticio «Carlos Ruiz», también en el portal del móvil.
- Especial: versión web del entrenador y versión móvil.
- § 3 «Mes a mes» desde noviembre (primer commit: 16-nov-2026). Fuente: commits y PR fusionados del repo de Zephyra (sin cambios de versión), porque no tiene changelog. Su rejilla `.meses` llega como mucho a 2 columnas.

## «Mes a mes»
- Una tarea mensual (día 1, 11:23 hora de Madrid) cierra el mes recién terminado en Sandow, Belladonna y Zephyra: 3–4 puntos, ES + EN, y fusiona el PR. En Sandow añade también la frase que resume el mes. No toca la portada: sus fichas ya no llevan puntos de novedades (ver [portada.md](portada.md)).

## Decoraciones (`deco.js` + `deco.css`, `html[data-caso]`)
- Viven en `deco.js` (un SVG por caso) y `deco.css`.
- **Zephyra**: sutil. Motivo = las dos barras romboides inclinadas unos 20° de su logo (rojas, la segunda algo más apagada; función `zBarras`), también en el subrayado de «¿Hablamos?», círculos punteados finos y rejillas de puntos tenues, una pieza por sección, sin contar la cabecera. Nada de cuadrados, triángulos ni semicírculos.
- **Belladonna**: solo la flor de belladona, en «¿Hablamos?». Sin medallas, esquinas, estrellas, luna ni mariposas sueltas.
- **Sandow**: solo su gato mascota real, en «¿Hablamos?», con turquesa `#27D6CC` (no azul). Sin circuitos, dianas, rejillas ni luces.
