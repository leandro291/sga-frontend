# docs: ajusta el alcance al lienzo

- **Fecha:** 2026-12-06
- **PR:** https://github.com/leandro291/sga-frontend/pull/5
- **Spec:** 2026-12-06-alcance-lienzo.md

## Qué cambió
- `docs/ARCHITECTURE.md`: la tabla de features quita `admin`, `tramites` y `reportes`; `constancias` pasa a «descarga de
  la constancia y del reconocimiento; página pública `/verificar/{código}`».
- `docs/SETUP.md`: TanStack Table queda para «notas, matrícula, asistencia».

## Por qué
El director redujo el MVP al lienzo «SGA · Rediseño visual» (solo estudiante y docente). Ninguna feature debe apuntar a
un módulo del backend que ya no existe.

## Riesgo
Ninguno: solo documentación.
