# Navegación

- La barra superior es la misma en todas las páginas. Estilos en `nav.css` (se carga antes del `<style>` de cada página; la portada sobrescribe el fondo con `--hero-bg`); comportamiento en `nav.js` (desplegable y rotación de la firma «___ AF.»).
- **Hasta 900 px** la barra es una sola fila de 56 px: la firma y el botón «Menú». El panel (`.nav-panel`) ocupa el resto de la pantalla con los enlaces, los proyectos desplegables dentro, el idioma y el tema. En escritorio el panel es `display:contents`: no cambia nada. Sin JS, los enlaces quedan a la vista.
- El HTML de la barra está copiado igual en cada página, no se genera por JS.
- **Añadir un caso**: su `<li>` en el desplegable «Proyectos» de TODAS las páginas, con `aria-current="page"` en la suya, y la traducción de su subtítulo en `i18n.js`.
- La oficina no tiene enlace propio en la barra: está dentro del desplegable «Proyectos», al final.
- El nombre accesible de la firma sale de su propio texto oculto («Creative AF. Alba Fernández, inicio»), sin `aria-label`: así incluye lo que se ve. El adjetivo que rota es solo visual.

## Pie

- Es un solo bloque con «¿Hablamos?», sin raya que los separe. A la izquierda, el título y la placa de accesibilidad; a la derecha, el contacto, «Gijón (Asturias) · Remoto 100%», el © y «Pausar animaciones».
- No repite enlaces: Email, LinkedIn, CV y «Volver al portfolio» están en «¿Hablamos?», y el idioma y el inicio, en la barra. Tampoco lleva «AF», para no competir con «AA».
- Junto al enlace `mailto:` de «¿Hablamos?», `nav.js` añade un botón discreto «Copiar correo» («Copy email» en inglés, textos en `i18n.js` y estilos en `pie.css`) que toma la dirección del `href`, la copia al portapapeles y muestra «Copiado» / «Copied» (o «No se pudo copiar» / «Could not copy» si falla) sin cambiar de tamaño, anunciándolo con `aria-live="polite"`. Sin JavaScript queda solo el enlace.
- Estilos en `pie.css`, el último del `<head>` (después de `grande.css`). También reparte «¿Hablamos?» en dos columnas: desde 1100 px, y en los casos desde 1600 px, porque antes sus dibujos quedarían detrás del texto. En el móvil va todo en una columna.
