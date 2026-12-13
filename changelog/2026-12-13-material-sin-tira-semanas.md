# fix: Material sin la tira de semanas ni los filtros

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/46
- **Spec:** build normal

## Qué cambió
`MaterialSemanas` (docente y estudiante) pierde la franja bajo la cabecera del curso: unidades U1 a U4 y botones S1 a S16
con sus fechas. A cada semana se llega desplegando su unidad; la de la semana en curso abre sola, como antes.

También sale entera la fila de filtros «Todo», «Archivos», «Enlaces», «Grabaciones» y el buscador «Buscar material»
(con su conteo, «Quitar filtros» y el aviso sin resultados). Las unidades quedan directamente bajo la cabecera.

## Por qué
Pedido del director.

## Riesgo
Bajo: solo interfaz. Ya no hay salto directo a una semana con foco, ni forma de filtrar o buscar material.
