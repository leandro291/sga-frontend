# fix: la tabla de notas se actualiza al cambiar la fórmula

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/51
- **Spec:** build normal

## Qué cambió
Al guardar la fórmula de una sección, «Registro de Notas» relee las notas: una evaluación nueva aparece como columna
editable sin recargar la página. `useGuardarFormula` invalida la caché de notas de la sección; `useClaveNotas` se exporta
para no repetir la clave.

## Por qué
Con la fórmula guardada, la tabla seguía con las evaluaciones anteriores y el docente no podía registrar la nota nueva
hasta recargar.

## Riesgo
Ninguno: una lectura más de las notas tras guardar la fórmula.
