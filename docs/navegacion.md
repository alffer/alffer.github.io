# Navegación

- La barra superior es la misma en todas las páginas. Estilos en `nav.css` (se carga antes del `<style>` de cada página; la portada sobrescribe el fondo con `--hero-bg`); comportamiento en `nav.js` (desplegable y rotación de la firma «___ AF.»).
- El HTML de la barra está copiado igual en cada página, no se genera por JS.
- **Añadir un caso**: su `<li>` en el desplegable «Proyectos» de TODAS las páginas, con `aria-current="page"` en la suya, y la traducción de su subtítulo en `i18n.js`.
- Molorramo enlaza a `index.html#molorramo`.
