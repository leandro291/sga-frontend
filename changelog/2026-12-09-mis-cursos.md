# feat: Mis Cursos del estudiante (4.1, front)

- **Fecha:** 2026-12-09
- **PR:** pendiente
- **Spec:** 2026-12-09-mis-cursos.md

## Qué cambió
- Ruta `/cursos` (`app/routes/_auth/cursos.tsx`) y «Mis Cursos» pasa a ser enlace en el menú.
- Feature `mis-cursos`: `useCursos` (`GET /api/v1/estudiante/cursos`) y `MisCursos`, con selector de periodo (todos los que
  tienen matrícula completada; abre en el que está en curso), tabla en escritorio y tarjetas en el celular: sección, fechas,
  docente, horario con aula y grupo, estado («En curso», «Finalizado» o «Por iniciar») y «Entrar al aula virtual» (pestaña
  nueva) donde hay enlace; si no, «Sin enlace».
- Estados de la página: cargando, error con «Reintentar» y «Aún no tienes cursos matriculados.».
- `schema.d.ts` y `routeTree.gen.ts` regenerados.

## Por qué
Cierra la 4.1 (RF-12 y RF-38): el alumno ve los cursos de cualquier periodo en que se matriculó. Quedan fuera los enlaces a
Notas, Asistencia y Sílabo y material (8.1, 8.2 y 4.3, sin pantalla todavía) y la nota final (8.1).

## Riesgo
Bajo: pantalla nueva de solo lectura. Necesita el backend con el endpoint (rama `feature/mis-cursos` de `sga-backend`).
Al mergear `feature/deudas-pagos` habrá conflictos en `catalogo.ts`, `router.test.tsx`, `ARCHITECTURE.md` y los dos
generados (se regeneran), y su prueba de `barra-sga` que usa «Mis Cursos» como ventana sin pantalla tendrá que usar otra.
