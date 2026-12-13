# feat: pestañas de calificaciones y asistencia en /asistencia

- **Fecha:** 2026-12-12
- **PR:** https://github.com/leandro291/sga-frontend/pull/40
- **Spec:** build normal

## Qué cambió
- `/asistencia` del estudiante muestra en el celular `PestanasRegistro`, con «Asistencia» activa y «Calificaciones» hacia
  `/calificaciones`. Como en calificaciones, no salen en carga, error ni sin cursos; el docente no las ve.
- `ARCHITECTURE.md` (incluido su pendiente) y la cabecera de `muestras/lienzo/asistencia-estudiante.html` quedan al día.

## Por qué
Tarjeta 8.1: Notas y Asistencia con pestañas en el celular (dos rutas, aprobado). Desde `/asistencia` no se podía volver.

## Riesgo
Ninguno.
