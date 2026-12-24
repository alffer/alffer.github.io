# Revisión mensual

El día 3 de cada mes, `.github/workflows/revision-mensual.yml` revisa la web publicada. También se puede lanzar a mano en Actions › Revisión mensual › Run workflow.

- **Qué mira:** Lighthouse en todas las páginas (móvil y escritorio, mediana de tres pasadas), enlaces rotos y erratas en español e inglés.
- **Qué hace con lo que encuentra:** una sola issue con la etiqueta `departamento:calidad`, que se cierra sola cuando se arregla. Una nota de Lighthouse por debajo de 95 cuenta como algo que arreglar.
- **Avisos:** si todo va bien, no abre nada ni manda correos. La ejecución solo falla si no pudo revisar la web entera.
- **`notas.json`:** la nota más baja y la más alta de Lighthouse y la huella según Website Carbon, con su fecha. Lo escribe el flujo: no se edita a mano. Si algo no se pudo medir, se queda como estaba.
- **En el pie:** junto a «AA», debajo de la fecha de la placa, una línea con las dos notas (`placa.js`). Lleva su propia fecha si no coincide con la de la placa; si la placa no sale, la línea va bajo la firma. Lighthouse solo sale si la nota más baja es 95 o más, y la huella, si es A o A+. Con más de 75 días, desaparecen solas. La huella es la de la portada.
- El código vive en un repo privado, junto a Aridela, y usa el mismo secreto (`MOTOR_TOKEN`). No toca la placa de accesibilidad.

La accesibilidad la revisa Aridela en cada cambio (ver [accesibilidad.md](accesibilidad.md)).
