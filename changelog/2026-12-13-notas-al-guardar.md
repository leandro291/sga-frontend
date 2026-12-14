# feat: el alumno ve la nota al guardarla

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/73
- **Spec:** 2026-12-13-notas-al-guardar.md

## Qué cambió
- «Registro de Notas» sin el botón «Publicar Unidad N» ni su diálogo. Chip «Abierta», «Editable hasta» y «Notas
  guardadas. Tus alumnos ya las ven.». El PROM FINAL provisional cuenta las notas de las unidades vencidas.
- Textos del docente sin publicar notas (anuncio, ayuda de la ventana y fórmula).
- «Registro de Calificaciones»: la columna «Publicación» pasa a «Nota»; en el celular las tarjetas muestran las notas
  sueltas de las unidades incompletas.
- `schema.d.ts` regenerado desde el backend de la misma rama.

## Por qué
El director pidió que las notas se actualicen apenas se guardan, sin botón «Publicar». Las pantallas se apartan del
lienzo en esto.

## Riesgo
Cambia el contrato: desplegar back y front juntos; con uno solo, las notas del alumno se ven mal unos minutos.
