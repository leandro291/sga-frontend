# feat: Mis Cursos del estudiante (4.1, front)

- **Fecha:** 2026-12-09
- **PR:** https://github.com/leandro291/sga-frontend/pull/21
- **Spec:** 2026-12-09-mis-cursos.md

## Qué cambió
- Ruta `/cursos` (`app/routes/_auth/cursos.tsx`) y «Mis Cursos» pasa a ser enlace en el menú.
- Feature `mis-cursos`: `useCursos` (`GET /api/v1/estudiante/cursos`) y `MisCursos`, con tabla en escritorio y tarjetas en
  el celular: sección, fechas, docente, horario con aula y grupo, estado («En curso» o «Finalizado») y «Entrar al aula
  virtual» (pestaña nueva) donde hay enlace; si no, «Sin enlace».
- El periodo se elige en un desplegable «Periodo» (el actual y los pasados; abre en el actual o, si no hay, en el más
  reciente). El actual dice «Actual» en su opción; uno pasado dice «Periodo pasado» y tiene «Volver al periodo actual».
- Estados de la página: cargando, error con «Reintentar» y «Aún no tienes cursos matriculados.».
- `schema.d.ts` y `routeTree.gen.ts` regenerados.

## Por qué
Cierra la 4.1 (RF-12 y RF-38): el alumno ve los cursos del periodo actual y de los que ya llevó. El desplegable y la marca
del periodo actual salen de la prueba del director en el navegador. Quedan fuera los enlaces a
Notas, Asistencia y Sílabo y material (8.1, 8.2 y 4.3, sin pantalla todavía) y la nota final (8.1).

## Riesgo
Bajo: pantalla nueva de solo lectura. Necesita el backend con el endpoint (rama `feature/mis-cursos` de `sga-backend`).
Al mergear `feature/deudas-pagos` habrá conflictos en `catalogo.ts`, `router.test.tsx`, `ARCHITECTURE.md` y los dos
generados (se regeneran), y su prueba de `barra-sga` que usa «Mis Cursos» como ventana sin pantalla tendrá que usar otra.
