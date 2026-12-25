# Cómo se trabaja en el repo

- Cada cambio en una rama y un PR. Un PR es fusionable si no tiene conflictos con `main`. El único control automático es el de accesibilidad (ver [accesibilidad.md](accesibilidad.md)).
- Los PR se fusionan sin pedir confirmación en cuanto están listos.
- Si el cambio sale de una decisión nueva, el mismo PR actualiza `docs/` (ver [README.md](README.md)).
- Tareas programadas:
  - Semanal, domingos 20:59 (España): actualizar los gráficos de la oficina.
  - Cada hora y al cambiar una etiqueta que afecte al reparto: reparto de la oficina (`.github/workflows/reparto.yml`, sin IA). A cada issue `nivel-a` o `aprobado` le pone `persona:<Nombre>` según su departamento, o Sergio si no tiene. Es copia de la de la oficina; las reglas están allí.
  - Mensual, día 2: revisión de accesibilidad (GitHub Actions).
  - Mensual, día 3: Lighthouse, enlaces rotos y erratas (GitHub Actions, ver [revision-mensual.md](revision-mensual.md)).
  - Semanal, domingos 21:38 (Madrid): repasar lo nuevo de la semana y proponer puntos para «Mi cerebro» (ver [cerebro.md](cerebro.md)).
  - Mensual, día 1 a las 11:23 (Madrid): añadir el mes nuevo a Sandow, Belladonna y Zephyra.
