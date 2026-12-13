# fix: Material sin la tira de semanas

- **Fecha:** 2026-12-13
- **PR:** pendiente
- **Spec:** build normal

## Qué cambió
`MaterialSemanas` (docente y estudiante) pierde la franja bajo la cabecera del curso: unidades U1 a U4 y botones S1 a S16
con sus fechas. A cada semana se llega desplegando su unidad; la de la semana en curso abre sola, como antes.

## Por qué
Pedido del director.

## Riesgo
Bajo: solo interfaz. Ya no hay salto directo a una semana con foco.
