# Portada (`index.html`)

- **Hero**: fondo marfil, titular grueso en mayúsculas con burdeos y tres móviles escalonados (01 Belladonna, 02 Zephyra, 03 Sandow) sobre bloques burdeos y hormigón, con líneas técnicas, cruces e índice.
- **Carrusel de apps**: Belladonna, Sandow y Zephyra en `.carrusel` con pestañas, compartiendo una celda de grid (altura fija, fundido). En ordenador: anterior/pausa/siguiente, avanza cada 10 s y se para con el ratón, el foco, fuera de pantalla o con el botón; no rota con reduced-motion. En móvil (≤800 px): pestañas sin flechas ni pausa, se cambia tocando o deslizando y no avanza solo. Los enlaces `#belladonna`, `#sandow`, `#zephyra` abren su ficha. Molorramo va fuera del carrusel.
- **Fichas**: resumen del caso. Belladonna = una línea por mes (`.meses`, se añade una por mes nuevo, igual que en su caso); Sandow = PDF→menú, progreso sin juzgar, el gato; Zephyra = portátil + móvil, AAA, datos a salvo. Cada ficha lleva `.p-meta` (desde cuándo · estado). Zephyra y Molorramo en portátil.
- **Numeración única**: 01 Belladonna, 02 Sandow, 03 Zephyra, 04 Molorramo, igual en fichas, hero y cabecera de cada caso.
- Sin bloque de introducción: tras el hero entra el carrusel, con un `h2` «Proyectos» solo para lectores de pantalla. Secciones: § 1 La oficina, § 2 Experiencia, § 3 Sobre mí.
- **Franja de la oficina**: escena pixel art y 3 cifras con su fecha (`.ofi-stats`). Se actualizan a la vez que las de `oficina.html`.
- **Competencias**: tres grupos, Producto y UX / Frontend / IA (Claude Code, agentes, tareas programadas, Gemini, Codex, ChatGPT imagen). Sin Photoshop; Angular en pequeño. React y Supabase solo en la ficha de Zephyra.
- **Experiencia**: en el trabajo creó skills propias (crear tareas, MRs) y un agente que revisa MRs en GitLab, sin nombres internos.
- **Entrevista con la IA** (antetítulo «Cómo trabajo con IA»): 6 preguntas con respuestas de 1–2 frases en burbujas `.ia-chat` que aparecen una a una, ficha de broma de la entrevistada y enlace a la oficina. A partir de 1700 px, en dos columnas. Respuestas breves, con gracia y honestas, no solo halagos. No alargarla sin que se pida.
