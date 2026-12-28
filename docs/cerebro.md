# Mi cerebro (`cerebro.html`)

Mapa interactivo, al estilo del grafo de Obsidian, de cómo trabaja Alba: su forma de trabajar, sus proyectos con sus áreas y la oficina con sus departamentos, unidos por lo que tienen que ver.

- **Dónde se enlaza**: no está en la barra superior (para que siga corta). Se llega desde el bloque de la IA de la portada («Mi cerebro →», junto a «Mi oficina de agentes →») y desde el final de § 4 de `oficina.html`, bajo «Quién decide» («Verlo en mi cerebro →»).
- **Organización**: un árbol de categorías dentro de categorías, como los mapas de contenido (MOC) de Obsidian. Alba en el centro; tres ramas: Cómo trabajo (Comunicación, Diseño, Proceso → Tono, Idiomas, Documentación, Maquetación, Capturas, Tendencias, Identidad de marca, Estilo propio, Accesibilidad, Permisos, Revisión, Privacidad, IA), Proyectos (Apps, Webs, Herramientas → cada proyecto → sus áreas) y Alffer and Co (Organizan, Construyen, Revisan → departamentos). Las líneas continuas son el árbol; las punteadas, conexiones entre ramas (`X`, «origen|destino»).
- **Qué es un nodo**: solo temas o conceptos claros (una forma de trabajar, un proyecto, un área de un proyecto, un departamento). Nada de eslóganes, anécdotas ni detalles estéticos sueltos (Alba quitó «Un gato, no una S», «Pinceladas», «Menos es más», «Sin spoilers», «Dorado y estrellas»…).
- **Datos**: en `cerebro.js` (`N`: id, tipo, padre, nombre y frase ES/EN, enlace; `X`: enlaces cruzados). Solo nombres, una frase y relaciones. Nada de salud, terceros, nombres internos, temas de ntfy ni registros privados.
- **Tamaño y forma** (Alba, 24-dic: nada de colores ni puntos gruesos): puntos finos y en un solo tono gris claro; el tamaño solo marca el nivel. La forma dice la rama: puntos, cómo trabajo; rombos, áreas de proyectos; cuadrados, la oficina; anillos finos, proyectos; hexágonos huecos, categorías. Cada punto tiene un círculo invisible de al menos 44 px reales, sea cual sea la escala, para pulsarlo bien en el móvil.
- **Vista 3D, como una constelación** (elegida por Alba el 24-dic entre placa metálica, constelación, rosetón gótico y raíces; antes fue una telaraña, que no la convenció): cada rama ocupa un sector según lo que contiene y cada punto queda en el anillo de su nivel. Los puntos son estrellas finas, las líneas del árbol son rectas y finísimas y las cruzadas, punteadas, se curvan un poco hacia el centro. Detrás hay un cielo de estrellas tenues con semilla fija (`.cb-cielo`, oculto a lectores de pantalla). El conjunto forma un cuenco suave para que al girarlo se vea el volumen. Proyección en perspectiva sobre SVG, sin librerías. Arrastrar gira, pellizcar o Ctrl/⌘ + rueda acerca (la rueda sola sigue bajando la página), y hay botones de girar, acercar, alejar y volver. En móvil, el gesto vertical sigue haciendo scroll.
- **Interacción**: pasar o enfocar resalta las conexiones; tocar abre la ficha con su ruta (Alba › Proyectos › Apps…), lo que tiene dentro, con qué conecta y a qué sube. Los filtros ocultan ramas.
- **Movimiento**: gira muy despacio solo mientras nadie lo usa. Se para con el ratón encima, con el foco dentro o con un punto elegido, y en cuanto lo tocas, arrastras o usas la rueda ya no vuelve a girar solo (pedido de Alba, 24-dic: el giro le impedía ver las conexiones). También está quieto fuera de pantalla y con `prefers-reduced-motion`.
- **Accesibilidad**: no hay lista visible. El mapa es un solo punto de tabulador; las flechas lo recorren en el orden del árbol e Intro abre la ficha. Para lectores de pantalla hay una copia del árbol en texto oculta a la vista (`#cb-lista`, `.sr-only`).
- **Añadir algo**: una fila en `N` con su padre (el árbol lo coloca solo) y, si conecta con otra rama, su par en `X`. Las conexiones cruzadas, pocas: si no, el árbol se vuelve maraña.
- **Mantenerlo al día**: cada domingo una tarea compara lo nuevo con `N` y propone los puntos que falten, con capturas. No se publica ninguno sin el visto bueno de Alba: la página es pública y solo entran temas claros. Lo que está conectado (conectores) no sale en el mapa.

## Estética

- Futurista y mínima, inspirada en la atmósfera de la ciencia ficción ciberpunk (Alba citó Altered Carbon): neón frío sobre fondo casi negro, retícula tenue, esquinas de visor, lecturas tipo HUD y tipografía técnica en mayúsculas (IBM Plex Mono). Solo la atmósfera: nada de logos, nombres, personajes ni imágenes de la serie.
- Sin colores por rama: todo en grises fríos sobre negro; Alba y lo seleccionado, en blanco. Los nombres de Alba, ramas, categorías y proyectos (y el título del panel) van en la serif de la web (Gloock), sin mayúsculas; las hojas, en IBM Plex Mono pequeña.
- El bloque del cerebro (cabecera, filtros, grafo y panel) es **siempre oscuro**, aunque la web esté en claro; la barra superior y el contacto sí siguen el tema. Las variables `--cx-*` y `--cb-*` solo tienen valores oscuros.

## Nombres de los puntos

- Nunca se pisan entre sí. Se colocan por importancia: Alba y las tres ramas, luego categorías y proyectos, luego las hojas.
- Cada nombre prueba ocho sitios alrededor de su punto (debajo, encima, a los lados y en diagonal), sin salirse del recuadro. Si no cabe, se oculta y aparece al pasar por encima o tocar el punto o un vecino.
- Las hojas no tapan ningún punto; ramas, categorías y proyectos pueden pasar sobre una hoja.
- En el móvil los puntos y nombres son algo más pequeños, el espaciado de letras es menor y las hojas solo muestran nombre al tocarlas.
- Movimiento solo con `transform`/`opacity`: línea de escaneo lenta, pulso en Alba y en el punto elegido. Con reduced-motion no hay ninguno.
