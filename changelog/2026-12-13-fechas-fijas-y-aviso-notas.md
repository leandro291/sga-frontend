# fix: sin plazos inventados y aviso de que las notas guardadas aún no se ven

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/70
- **Spec:** build normal

## Qué cambió
- Se quitan los textos fijos de la demo con plazos de notas y fin de clases: anuncios «18 de diciembre» y «Cierre del
  semestre», el «Plazo: 18 dic» del docente y las alertas «Plazo de notas» y «Notas publicadas» (Unidad 3).
- La tarjeta del celular del docente se llama «Registro de notas» (antes, «Notas de la Unidad 4»).
- Al guardar notas: «Tus alumnos las verán cuando publiques la unidad».
- La alerta «Pago pendiente» ya no nombra periodo («Derecho de matrícula · S/ …»): un alumno nuevo paga 2026B, no 2027A.

## Por qué
Los plazos fijos contradecían el calendario real, y la alerta decía que había notas publicadas sin haberlas. Las notas
guardadas no las ve el alumno hasta publicar, y la pantalla no lo decía.

## Riesgo
Bajo: solo textos.
