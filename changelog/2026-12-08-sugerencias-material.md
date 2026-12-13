# chore: aplica sugerencias del reviewer en material

- **Fecha:** 2026-12-08
- **PR:** [#13](https://github.com/leandro291/sga-frontend/pull/13)
- **Spec:** 2026-12-08-sugerencias-material.md

## Qué cambió
- `campo-archivo.test.tsx`: caso nuevo con un ZIP de 10 MB justos (10 485 760 bytes), que se acepta.

## Por qué
Sugerencia del reviewer al aprobar el tope de 10 MB: la prueba solo cubría 10 MB + 1 byte, no el límite exacto.

## Riesgo
Ninguno: solo una prueba.
