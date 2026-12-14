# fix: muestra el motivo cuando el primer ingreso responde 503 (frontend)

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/66
- **Spec:** 2026-12-13-matricula-segun-fecha.md

## Qué cambió
La pantalla de acceso muestra el `detail` que manda la API en un `503` de `GET /api/v1/yo` (sin él, «No se pudo conectar
con la API.»). `401`, `403` y los demás, igual. `schema.d.ts` regenerado: solo cambian las descripciones de
`/matricula` y `/estudiante/inicio`.

## Por qué
Un alta rechazada por falta de matrícula abierta o de códigos se veía como un fallo de conexión.

## Riesgo
Bajo: solo texto de un aviso que ya existía.
