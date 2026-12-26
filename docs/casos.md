# Casos de estudio

Belladonna (`belladonna.html`), Sandow (`sandow.html`) y Zephyra (`zephyra.html`) comparten plantilla. Molorramo (`molorramo.html`), el encargo freelance, usa la misma con otro orden (ver abajo).

## Qué tiene que contar un caso
- **La protagonista es Alba, no la app.** Un caso no vende la app ni explica cómo funciona, qué funciones tiene o qué se le fue añadiendo. Alba (25-dic): «no quiero que vendas la app ni que digas como funciona o que metimos, no estoy vendiendo la app».
- Cuenta **qué la llevó a hacerlo, cómo decide y de qué es capaz**: «la gente no quiere ver exactamente lo que hice sino que me llevo a hacerlo y que soy capaz». Qué es la app cabe en una línea, la de la cabecera.
- Las decisiones se cuentan por el criterio, no por la función: «Mejor aproximado que vacío», no «la lista de la compra calcula cantidades». Salen del registro del proyecto; nada inventado.
- **Que se vea lo que hizo.** Además de la cabecera y de dos recortes junto a las decisiones, cada caso lleva «Así se ve» con las pantallas enteras. El 25-dic se quitaron por miedo a que copiaran las apps, y el 26 Alba las pidió de vuelta: «sino se entiende poco lo que hice o no se ve nada». Las pantallas no llevan explicación de funciones, solo su nombre. Lo que no se enseña no se queda como archivo en `img/`.
- Sin tono de anuncio. Nada se esconde en desplegables: si no hace falta, no está.
- Se aplica en los tres casos desde el 25-dic.

## Estructura común
Los tres proyectos personales siguen este orden, con `aire.css` (clases `.aire`, `.frase`, `.apunte`, `.decisiones`): pocas palabras, mucho aire y una frase grande por sección.
1. **Qué me llevó a hacerla** (`#motivo`).
2. **Así se ve en el móvil** (Sandow y Belladonna, cinco pantallas) o **en el ordenador** (Zephyra, tres de la web del entrenador) (`#pantallas`, `.pantallas`; con `.pc`, la primera va a lo ancho). Sin mockup y todas a la vista; en el móvil se pasan con el dedo y asoma la siguiente. En anchos intermedios la galería de móvil usa tres columnas para mantener legibles las capturas. Se amplían en el visor (`visor.js`).
3. **Cómo decido** (`#decisiones`, `.aire.banda`, con el color del proyecto): tres criterios, cada uno con lo que se probó, se descartó o era lo fácil, y con qué se quedó. Dos llevan un recorte al lado (`li.con-img`; con `.entera` no se desvanece por abajo).
4. **Cómo trabajo con la IA** (`#como`): Yo / La IA.
5. **Lo que me llevo** (`#demuestra`): tres ideas.

Ningún caso lleva «Mes a mes», lista de funciones, vídeo, tecnología explicada, «Qué falta» ni «qué queda por probar».

- **Cabecera** (`.hero`, estilos en `casos.css`): es el banner del carrusel de la portada, que sigue en el caso. Fondo del color del proyecto (`--c`, el mismo que en `index.html`: si cambia uno, cambia el otro), igual en claro y en oscuro; una sola pantalla sin marco sale de la penumbra por la derecha (en el móvil, por arriba); el nombre, a tamaño contenido (hasta 8,4 rem) y con la letra de su app, y la ficha en una franja abajo. Sin mockup ni decoración.
  - **Paso del carrusel al caso**: al abrir un caso, su banner se transforma en la cabecera en medio segundo, y también de un caso a otro. Es CSS (`@view-transition` y los nombres `pantalla`, `texto` y `barra`, repetidos en `index.html` y `casos.css`), sin JS. Donde el navegador no lo admite, o con movimiento reducido, la página se abre como siempre.
  - Descartado al elegirla: el «cartel», con el nombre a todo el ancho (a Alba le pareció «un poco excesivo»), y «Silencio», con el nombre pequeño y la frase en grande.
- Los títulos de sección van solos, sin etiqueta «§ n · …» encima; la numeración de arriba es solo el orden.
- Ficha «Herramientas» con las IA usadas (ver [ia.md](ia.md)).
- «¿Hablamos?» al final, a todo el ancho.

## Belladonna
- Criterios: «Esconder, pero dejar elegir», «Acompañar, no comparar» y «Cada cosa en su sitio». Salen de `docs/historial/` de su repo y de lo que Alba ya había publicado aquí.
- Recortes: `belladonna-caso-sociedad.webp` y `belladonna-caso-menu.webp`. Nunca caras, nombres ni avatares de miembros. El nombre, en la cabecera, en minúsculas con Fraunces.

- «Quién la usa» (`#uso`), entre las pantallas y las decisiones: la usan cinco personas y qué resuelve para leer en grupo. Sin cifras de uso que no estén medidas.

## Sandow
- Pantallas de «Así se ve» (`sandow-movil-*.webp`, 800 × 1696): sacadas el 26-dic de la versión web de la app con sus datos de ejemplo (`src/lib/demo.ts`), sin el segundo perfil. Las de antes no se recuperan: se borraron del historial porque algunas llevaban datos reales. Para rehacerlas, siempre con esos datos.
- Fue el primero de los tres.
- Las demás capturas: la de la cabecera (`sandow-caso-menu.webp`) y dos recortes (`sandow-comida-libre.webp` y `sandow-caso-progreso.webp`), recortadas en el propio archivo.
- Sin sección del gato, que se queda en una frase y en «¿Hablamos?».
- No lleva resultados medidos porque no los hay. Las cifras van redondeadas a la baja («+100 versiones», «+130 decisiones»); se cuentan solo las decisiones que podrían salir en la web.
- Fuente: repo de Sandow, `CHANGELOG.md` y `docs/decisiones.md`; las cifras y los criterios de la página salen de ahí.
- Todas las capturas llevan un perfil de prueba («Demo»), con peso, altura y medidas ficticios. Nunca un nombre ni datos del cuerpo reales, tampoco difuminados: un difuminado se puede leer.

## Zephyra
- Las capturas llevan el cliente ficticio «Carlos Ruiz», también en el portal del móvil.
- Criterios: «Separar mejor que esconder», «Completa o nada» y «La marca no tapa el texto». Salen de `docs/decisiones.md` de su repo, que no guarda alternativas descartadas: por eso la etiqueta es «Lo fácil» y no «Lo que probé».
- Recortes: `zephyra-caso-revision.webp` y `zephyra-caso-portal.webp`. Fuera de los recortes las condiciones de salud, aunque sean ficticias.
- Dice que todavía no la usan clientes reales, mientras sea así.

## Molorramo
- Orden: qué me encontré, así quedó (con el enlace a la web), cómo decido (dos criterios, con lo que hizo), y cómo lo hice.
- Se hizo **sin IA**: diseño en Figma, retoque de fotos con Photoshop, textos propios y WordPress a mano. No lleva «Cómo trabajo con la IA».
- Se cuenta como un encargo real, sin resultados: no los hay medidos. Tampoco hay capturas de la web anterior.
- Va el último de los cuatro, por ser el más antiguo. Fondo arena (`#E9E0D8`), banda ciruela (`#4A323D`, de su pie de página) y el nombre en Poppins. Sin decoración en `deco.js`.

## Decoraciones (`deco.js` + `deco.css`, `html[data-caso]`)
- Viven en `deco.js` (un SVG por caso) y `deco.css`.
- **Zephyra**: sutil. Motivo = las dos barras romboides inclinadas unos 20° de su logo (rojas, la segunda algo más apagada; función `zBarras`), también en el subrayado de «¿Hablamos?», círculos punteados finos y rejillas de puntos tenues, una pieza por sección, sin contar la cabecera. Nada de cuadrados, triángulos ni semicírculos.
- **Belladonna**: solo la flor de belladona, en «¿Hablamos?». Sin medallas, esquinas, estrellas, luna ni mariposas sueltas.
- **Sandow**: solo su gato mascota real, en «¿Hablamos?», con turquesa `#27D6CC` (no azul). Sin circuitos, dianas, rejillas ni luces.
