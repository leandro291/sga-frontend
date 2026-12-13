# feat: portada del docente (5.1, front)

- **Fecha:** 2026-12-10
- **PR:** https://github.com/leandro291/sga-frontend/pull/23
- **Spec:** 2026-12-10-portada-docente-front.md

## Qué cambió
- `/` del docente deja de ser solo el título: feature `espacio-docente` con `useInicioDocente`
  (`GET /api/v1/docente/inicio`, una llamada), construida contra el lienzo del docente
  (`muestras/lienzo/espacio-docente.html`).
- **Escritorio:** «Anuncios académicos» (3 diapositivas de texto fijo) y «Mis secciones · 2026B» (`Tabla` con Curso, Horario con
  una línea por bloque y aula, y los accesos Notas, Asistencia y Material); «Mis clases de hoy» con «Tomar asistencia de la clase
  de ahora» y «Calendario académico» (los 8 eventos con bloque de día y mes y el estado escrito: «Terminado», «En curso», «Próximo»).
  Subtítulo con `· N secciones`.
- **Celular:** «Tu clase de ahora» (tarjeta marino con «Hasta las HH:MM» y el botón «Tomar asistencia»; no se pinta sin clase
  «ahora»), anuncios, «Notas de la Unidad 4» (una fila por sección, con «Plazo: 18 dic») y el calendario.
- El DOM lleva el orden del celular y del escritorio a la vez y oculta lo de un solo ancho con `max-lg:hidden` y `lg:hidden`, sin
  `order-*`: el Tab sigue el orden visual en 1440 y 390 px.
- Los accesos sin pantalla salen atenuados y sin enlace: la ruta lee `ruta` de las ventanas `dnotas`, `dasis` y `dmat` de
  `catalogo.ts`; se encienden solos cuando cada pantalla exista. «Material» ya es enlace (la 7.2 trajo `/material-clase`), sin
  llevar la sección de la fila: esa ruta no la recibe.
- `Tarjeta`, `ClasesDeHoy` y `Anuncios` pasan de `espacio-estudiante` a `src/components/` (con muestras): `ClasesDeHoy`
  recibe `pie` y `Anuncios` sus `diapositivas`; el estudiante les pasa su enlace y sus textos. `foco` pasa a `utils/estilos.ts`.
- `schema.d.ts` regenerado con el OpenAPI de la rama `feature/portada-docente` de `sga-backend`: `SeccionDelDocente` trae
  `curso_codigo` y `bloques` (con aula), sin `dias`.
- `muestras/lienzo/espacio-docente.html` reemplaza a `mis-secciones.html` (era del estudiante).

## Por qué
Cierra la 5.1 (RF-10, RF-37, RF-43): el docente ve sus secciones, sus clases de hoy y el calendario, como en el lienzo del docente.

## Riesgo
Bajo: pantalla nueva de solo lectura; la portada del estudiante cambia solo de lugar sus componentes (sus pruebas pasan igual).
Necesita el backend con el endpoint y los `bloques` (B5). `Tarjeta`, `Anuncios` y `ClasesDeHoy` siguen la medida compartida con el
estudiante, no la del lienzo del docente (ver «Pendiente» de `ARCHITECTURE.md`). La 7.2 ya está integrada; al mergear la 5.2
habrá conflictos en `ARCHITECTURE.md` y, si toca `catalogo.ts`, en la ruta `/` (se regenera `schema.d.ts`).
