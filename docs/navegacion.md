# Navegación

- La barra superior es la misma en todas las páginas. Estilos en `nav.css` (se carga antes del `<style>` de cada página; la portada sobrescribe el fondo con `--hero-bg`); comportamiento en `nav.js` (desplegable y rotación de la firma «___ AF.»).
- **Hasta 900 px** la barra es una sola fila de 56 px: la firma y el botón «Menú». El panel (`.nav-panel`) ocupa el resto de la pantalla con los enlaces, los proyectos desplegables dentro, el idioma y el tema. En escritorio el panel es `display:contents`: no cambia nada. Sin JS, los enlaces quedan a la vista.
- El HTML de la barra está copiado igual en cada página, no se genera por JS.
- **Añadir un caso**: su `<li>` en el desplegable «Proyectos» de TODAS las páginas, con `aria-current="page"` en la suya, y la traducción de su subtítulo en `i18n.js`.
- Molorramo enlaza a `index.html#molorramo`.
- El nombre accesible de la firma sale de su propio texto oculto («Creative AF. Alba Fernández, inicio»), sin `aria-label`: así incluye lo que se ve. El adjetivo que rota es solo visual.
