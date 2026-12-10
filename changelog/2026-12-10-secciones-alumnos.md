# feat: Secciones y alumnos del docente (5.2, front)

- **Fecha:** 2026-12-10
- **PR:** https://github.com/leandro291/sga-frontend/pull/25
- **Spec:** 2026-12-10-secciones-alumnos-front.md

## Qué cambió
- Ruta `/secciones` (`app/routes/_auth/secciones.tsx`) y «Secciones y alumnos» pasa a ser enlace en el menú del docente.
- Feature `secciones-alumnos`: `useSecciones` (`GET /api/v1/docente/secciones`) y `useAlumnos` (`GET /api/v1/secciones/{id}/alumnos`,
  se pide al elegir la sección). El docente elige una de sus secciones del periodo en curso, ve el resumen (alumnos,
  asistencia promedio, promedio parcial, clases registradas) y la lista con U1 a U4, promedio, faltas y % de asistencia, con
  un buscador por nombre o código sin tildes. Tabla en escritorio; en el celular, tarjetas con el promedio junto al nombre y U1 a U4 debajo.
- Solo lectura; el front no calcula promedios ni porcentajes. Nota bajo 11 en rojo; sin nota, «—». Las faltas van en texto
  normal (se descarta el rojo «desde 3 faltas» del lienzo). Sin nota, el texto para lectores es «Sin registrar».
- Estados: cargando, error con «Reintentar» (secciones y lista) y «No tienes secciones en este periodo.».
- `normalizar` pasa de `barra-sga/utils/catalogo.ts` a `src/utils/texto.ts` para compartirlo sin importar entre features.
- `schema.d.ts` y `routeTree.gen.ts` regenerados; `muestras/lienzo/secciones-alumnos.html` con el fragmento del lienzo.
- Celular según el borrador oficial del lienzo (aprobado el 10 dic): chip elegido en marino, medidas más holgadas (chips de 48 px, buscador de 48 px,
  padding 16) y, en escritorio, «Promedio parcial de la sección».

## Por qué
Cierra la 5.2 (RF-24, RF-26 y RF-37). Quedan fuera los enlaces a «Tomar asistencia» y «Registro de Notas» (sin pantalla todavía),
el de «Material de clase» (la 7.2 ya existe, esta pantalla no la enlaza) y la portada del docente (5.1, otro worktree).

## Riesgo
Bajo: pantalla nueva de solo lectura. Necesita el backend de la misma tarjeta (`sga-backend`, rama `feature/secciones-alumnos`).
La 7.2 y la 5.1 (portada del docente, PR #23) ya están en `develop` y la rama las integra; la portada no enlaza a
`/secciones`, que se abre desde el menú. Deudas y pagos (PR #20) toca `catalogo.ts`, `router.test.tsx`, `ARCHITECTURE.md` y
los generados: quien entre después integra `develop` y regenera `schema.d.ts` y `routeTree.gen.ts`. El celular del fragmento
sale del lienzo publicado; el escritorio, de la copia local del 6 dic.
Falta la revisión a mano (F7) con Clerk real.
