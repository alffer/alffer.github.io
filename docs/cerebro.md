# Mi cerebro (`cerebro.html`)

Mapa interactivo, al estilo del grafo de Obsidian, de cómo trabaja Alba: lo común a todos los proyectos, cada proyecto, las decisiones de un solo proyecto y los departamentos de la oficina, unidos por lo que tienen que ver.

- **Dónde se enlaza**: no está en la barra superior (para que siga corta). Se llega desde la ficha de Alffer and Co del carrusel de la portada («Ver mi cerebro →», junto a «Ver la oficina →») y desde el final de § 5 de `oficina.html` («Verlo en mi cerebro →»).
- **Datos**: en `cerebro.js` (`N` nodos con nombre y frase en ES/EN, `E` enlaces `origen-destino`). Salen del repo privado de contexto de Alba y de lo que ya cuentan los casos y la oficina, pero aquí solo van nombres, una frase y relaciones. Nada de salud, terceros, nombres internos, temas de ntfy ni registros privados.
- **Grupos y forma**: Alba (círculo grande), Cómo trabajo (círculo verde), Proyectos (círculo morado con anillo), Decisiones de un proyecto (rombo), Departamentos (cuadrado). La forma repite el color para no depender de él; los colores tienen 3:1 o más sobre el fondo en claro y en oscuro.
- **Interacción**: pasar o enfocar un punto resalta sus conexiones; tocarlo o Intro abre su ficha en el panel lateral (debajo en móvil), con enlace a su página y botones a sus vecinos. Los puntos se arrastran. Los filtros de la barra ocultan grupos.
- **Movimiento**: el grafo se despliega desde el centro al verse y se asienta. Con `prefers-reduced-motion` aparece ya colocado y sin animación. La posición inicial es fija (semilla), así que se ve igual en cada visita.
- **Accesibilidad**: cada punto es un botón con tabulador; hay una versión en lista («Ver el mapa como lista») con la misma información.
- **Añadir algo**: una fila en `N` y sus enlaces en `E`. Lo común se une a Alba y a los proyectos donde más se nota, no a todos, para que el grafo no se vuelva una maraña.

## Estética

- Futurista y mínima, inspirada en la atmósfera de la ciencia ficción ciberpunk (Alba citó Altered Carbon): neón frío sobre fondo casi negro, retícula tenue, esquinas de visor, lecturas tipo HUD y tipografía técnica en mayúsculas (IBM Plex Mono). Solo la atmósfera: nada de logos, nombres, personajes ni imágenes de la serie.
- Colores por grupo: cian (cómo trabajo), magenta (proyectos), ámbar (decisiones), violeta (departamentos). En claro, las mismas tintas más oscuras sobre blanco frío y sin brillo.
- Movimiento solo con `transform`/`opacity`: línea de escaneo lenta, pulso en Alba y en el punto elegido. Con reduced-motion no hay ninguno.
