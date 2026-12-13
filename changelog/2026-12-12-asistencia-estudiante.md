# feat: asistencia del estudiante (8.2, front)

- **Fecha:** 2026-12-12
- **PR:** https://github.com/leandro291/sga-frontend/pull/37
- **Spec:** 2026-12-12-asistencia-estudiante-front.md

## Qué cambió
- «Registro de Asistencia» del menú del alumno pasa a ser enlace a `/asistencia`, que ahora elige su página por rol
  (`PaginaDocente` sin cambios y `PaginaEstudiante`); cada rol pide solo su endpoint. `validateSearch` acepta `?seccion=` (docente) y `?curso=` (alumno).
- El alumno ve, por cada curso del periodo en curso, sus totales Asistió, Tardanza, Falta y Justificada, las sesiones programadas y su %
  de asistencia (los del servidor: el front no calcula reglas), y una cuadrícula con su marca en cada clase de cada semana
  (ventana de 8 semanas en escritorio y 6 en el celular, `‹ ›`, abre en la semana actual; práctica de grupo con «Grupo 02P»; cada celda con
  `aria-label` y letra, no solo color). Elegir una fila cambia `?curso=`; en el celular, una tarjeta por curso.
- Si algún curso llega al 30 % de faltas: chip «Inhabilitado» junto al curso y un bloque fijo sobre las tablas que lo nombra. Solo informa.
- «Imprimir» (escritorio) con `window.print()` y una hoja con periodo, alumno y la tabla de totales con «Inhabilitado» escrito.
- «Mis Cursos» enlaza «Asistencia» por curso del periodo en curso (`/asistencia?curso=`), en escritorio y celular.
- Feature nueva `asistencia` (hook, componentes, datos de ejemplo y pruebas); `schema.d.ts` regenerado desde el backend de la 8.2;
  `muestras/lienzo/asistencia-estudiante.html` con lo que se aparta del lienzo.

## Por qué
Cierra la 8.2 (RF-26 y RF-27, regla 8): el alumno consulta su asistencia y se entera de que quedó inhabilitado. Sin periodos pasados, sin aviso al 20 %,
sin chip en «Mis Cursos» y sin enlace a «Calificaciones» (8.1).

## Riesgo
Bajo: pantalla nueva de solo lectura. Depende del PR del backend de la 8.2 (los tipos salen de él). La ruta `/asistencia` del docente (7.1) cambió de
archivo solo por el selector de rol; sus pruebas siguen iguales. Pueden chocar `catalogo.ts`, `router.test.tsx`, `mis-cursos.tsx` y `ARCHITECTURE.md`
con la 8.1 (cada rama edita solo lo suyo). Falta la revisión a mano con una sesión real de Clerk de la alumna (1440 y 390 px, teclado, lector de
pantalla, «Imprimir»). El lienzo es la copia local del 6 dic: el artifact oficial no se pudo abrir.
