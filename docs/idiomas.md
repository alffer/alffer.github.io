# Idiomas

La web está en español e inglés.

- Por defecto, el idioma del navegador: español si lo prefiere, inglés en cualquier otro caso. `?lang=es|en` en la URL manda y se mantiene en los enlaces internos.
- Motor común en `i18n.js`. Cada página define `window.AF_D` (`title`, `text`, `attr`) antes de cargarlo; las claves son el texto exacto del nodo (sin espacios a los lados).
- Textos comunes (cabecera, pie, «¿Hablamos?», visor) van en `i18n.js`. Textos puestos por JS: `AF_T('…')`; HTML creado por JS: `AF_tr(nodo)`.
- El selector ES/EN lo inserta `i18n.js` antes de `#theme-toggle`.
- Todo texto nuevo lleva su traducción en el diccionario de su página, en primera persona.
- El enlace al CV cambia al PDF en inglés cuando la web está en inglés.
