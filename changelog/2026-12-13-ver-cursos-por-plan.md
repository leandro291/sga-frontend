# feat: ver los cursos de cada plan de estudios (frontend)

- **Fecha:** 2026-12-13
- **PR:** pendiente
- **Spec:** 2026-12-13-ver-cursos-por-plan.md

## Qué cambió
En `/plan` (escritorio), cada fila de «Planes de estudio» se puede elegir: la URL guarda `?plan=<id>` y abajo salen los cursos
de ese plan, sin «Estado», resumen ni «Equivalencias», con «Volver a tu plan». `schema.d.ts` regenerado; hook nuevo
`useCursosDePlan` (`GET /api/v1/estudiante/planes/{plan_id}`).

## Por qué
El estudiante solo veía los cursos de su plan (RF-06 a RF-08).

## Riesgo
Bajo: solo interfaz; necesita el backend con el endpoint nuevo. «Imprimir plan» y la vista de celular siguen mostrando tu plan.
