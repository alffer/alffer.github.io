# Principios de toda la web

## Un paso por delante
- No basta con que algo no se vea viejo: cada rediseño mira qué viene (previsiones del año siguiente, con fuentes) y se adelanta. Lo que se copie de una tendencia tiene que salir de algo propio de Alba o del proyecto; si vale para cualquier web, no entra.

## Maquetación
- Los textos van contenidos en columna; lo visual o decorativo (cabeceras, «Así se ve», «¿Hablamos?») va al 100 % del ancho.
- Desde 1600 px, todas las páginas (también la barra superior y el pie) comparten un ancho máximo de 1920 px (`grande.css`, que se carga al final del `<head>` de cada página). Galerías hasta 1800 px, y hasta 2240 px desde 1920 px. `grande.css` va después del `<style>` de la página, de `deco.css` y de `movil.css`; una página nueva lo enlaza al final del `<head>`, seguido de `pie.css` (ver [navegacion.md](navegacion.md)). Desde 1920 px crecen las galerías, el monitor de Zephyra y el vídeo de la oficina. Por debajo de 1600 px no cambia nada.
- Desde 1920 px el texto sube a 18 px (y lo que va en rem, un 12,5 %).
- No mostrar una imagen por encima de su tamaño natural: se ve borrosa.
- Títulos de sección siempre dentro de `.sec-top`.
- Se revisa en un monitor de 32": probar a 2560 px o más, además de móvil.
- Nada de «baile»: ningún elemento cambia de tamaño al pasar el ratón.

## Capturas y mockups
- En el carrusel de la portada, las pantallas van sin mockup, grandes y a sangre (ver [portada.md](portada.md)). En los casos, tampoco llevan mockup ni la cabecera ni la galería «Así se ve», con todas a la vista (`casos.css`); Sandow ya no lleva galería, solo capturas recortadas (ver [casos.md](casos.md)). El único que queda es el del vídeo de Belladonna. Clases disponibles: `.dev-movil` (teléfono) o `.dev-pc` (MacBook realista: tapa negra, borde de aluminio, muesca y base plateada). Zephyra es la excepción: su web del entrenador va en un monitor de escritorio (`.dev-pc` de `zephyra.html`) de marco negro fino con pie y base, que toma la proporción de la captura (2000×1046) y la enseña entera; en `zephyra.html` redefine `.dev-pc`. Todas abren el visor (`dialog.visor`), que encaja la captura en la pantalla (las de móvil se ven enteras, sin cortarse: `.visor-fig` usa `grid-template: minmax(0,1fr) / minmax(0,1fr)` para que funcione `max-height: 100%`).
- Los móviles (`.mock` y `.dev-movil`) tienen la misma forma a cualquier tamaño: marco, esquinas, isla y barra de inicio son proporcionales al ancho del propio móvil, nunca px fijos ni `vw`. La geometría vive solo en `movil.css` (en unidades `cqw` para `.mock`, y a partir de `--w`, el ancho de la pantalla, para `.dev-movil`); cada página pone solo colores y encaje de la captura. `movil.css` va después del `<style>` de la página y antes de `grande.css`. Para cambiar el tamaño de un móvil se cambia su ancho (`--mw` o `--w`), nunca el marco.
- Nunca deformar: `width`/`height` reales y `height:auto`. Las pantallas de MacBook son 16:9: se recorta la captura, nunca se estira. El monitor de Zephyra no recorta nada: toma la proporción de la captura.
- Capturas de móvil sin barra de estado. En las de ntfy se recorta siempre la barra superior: el nombre del tema funciona como contraseña.
- Imágenes en WebP cuando se pueda.
- Cada imagen pesada lleva `srcset` con una versión pequeña, y `sizes` dice el ancho al que se ve de verdad en cada pantalla (no el del hueco ni el del visor). El visor abre siempre la grande, que es la del `src`.

## Letras
- Las letras están en `fuentes/` y se declaran en `fuentes.css`; no se piden a Google Fonts. Cada página lo enlaza antes que los demás estilos y precarga las que se ven primero (en la portada, Fraunces para el título). El navegador baja solo las que la página usa.
- Mientras llega una letra se ve otra del sistema, ajustada para ocupar lo mismo («Fraunces reserva», al final de `fuentes.css`), y el texto no salta al cambiar.
- Para añadir una letra o un grosor: el `.woff2` en `fuentes/` y su `@font-face` en `fuentes.css`, con licencia que permita servirla (las actuales son SIL OFL).

## Textos
- Siempre en primera persona (Alba), con su traducción al inglés (ver [idiomas.md](idiomas.md)).
- Breves. Evitar listas numeradas seguidas (mejor iconos de línea).
- Nada de datos de salud, personales ni de terceros, ni nombres internos de empresas.

## Movimiento y accesibilidad
- Animaciones solo con `transform`/`opacity`, pausadas fuera de pantalla y quietas con `prefers-reduced-motion`.
- Decoración siempre `aria-hidden`. El dorado no se usa en texto pequeño (contraste).
- Foco de teclado visible en todo lo interactivo.
