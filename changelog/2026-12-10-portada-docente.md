# feat: portada del docente (5.1, front)

- **Fecha:** 2026-12-10
- **PR:** pendiente
- **Spec:** 2026-12-10-portada-docente-front.md

## Qué cambió
- `/` del docente deja de ser solo el título: feature `espacio-docente` con `useInicioDocente`
  (`GET /api/v1/docente/inicio`, una llamada) y cuatro bloques: anuncios (texto fijo), «Mis secciones» (curso, sección, días y
  accesos a Notas, Asistencia y Material), «Mis clases de hoy» con «Tomar asistencia de la clase de ahora» y «Calendario
  académico» (los eventos del periodo con su estado en texto: «Terminado», «En curso», «Próximo»).
- Los accesos sin pantalla salen atenuados y sin enlace: la ruta lee `ruta` de las ventanas `dnotas`, `dasis` y `dmat` de
  `catalogo.ts`; se encienden solos cuando cada pantalla exista.
- `Tarjeta`, `ClasesDeHoy` y `Anuncios` pasan de `espacio-estudiante` a `src/components/` (con muestras): `ClasesDeHoy`
  recibe `pie` y `Anuncios` sus `diapositivas`; el estudiante les pasa su enlace y sus textos. `foco` pasa a `utils/estilos.ts`.
- `schema.d.ts` regenerado con el OpenAPI de la rama `feature/portada-docente` de `sga-backend`.

## Por qué
Cierra la 5.1 (RF-10, RF-37, RF-43): el docente ve sus secciones, sus clases de hoy y el calendario. El orden de los bloques y
el calendario son propuesta: el lienzo del docente no se pudo leer y falta compararlo (tarea F7 del spec).

## Riesgo
Bajo: pantalla nueva de solo lectura; la portada del estudiante cambia solo de lugar sus componentes (sus pruebas pasan igual).
Necesita el backend con el endpoint. Al mergear 7.2 y 5.2 habrá conflictos en `ARCHITECTURE.md` y, si tocan `catalogo.ts`,
en la ruta `/` (se regenera `schema.d.ts`).
