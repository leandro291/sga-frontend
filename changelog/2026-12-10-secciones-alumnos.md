# feat: Secciones y alumnos del docente (5.2, front)

- **Fecha:** 2026-12-10
- **PR:** pendiente
- **Spec:** 2026-12-10-secciones-alumnos-front.md

## Qué cambió
- Ruta `/secciones` (`app/routes/_auth/secciones.tsx`) y «Secciones y alumnos» pasa a ser enlace en el menú del docente.
- Feature `secciones-alumnos`: `useSecciones` (`GET /api/v1/docente/secciones`) y `useAlumnos` (`GET /api/v1/secciones/{id}/alumnos`,
  se pide al elegir la sección). El docente elige una de sus secciones del periodo en curso, ve el resumen (alumnos,
  asistencia promedio, promedio parcial, clases registradas) y la lista con U1 a U4, promedio, faltas y % de asistencia, con
  un buscador por nombre o código sin tildes. Tabla en escritorio y tarjetas en el celular.
- Solo lectura; el front no calcula promedios ni porcentajes. Nota bajo 11 en rojo; sin nota, «—». Las faltas van en texto
  normal (se descarta el rojo «desde 3 faltas» del lienzo).
- Estados: cargando, error con «Reintentar» (secciones y lista) y «No tienes secciones en este periodo.».
- `normalizar` pasa de `barra-sga/utils/catalogo.ts` a `src/utils/texto.ts` para compartirlo sin importar entre features.
- `schema.d.ts` y `routeTree.gen.ts` regenerados; `muestras/lienzo/secciones-alumnos.html` con el fragmento del lienzo.

## Por qué
Cierra la 5.2 (RF-24, RF-26 y RF-37). Quedan fuera los enlaces a «Tomar asistencia», «Registro de Notas» y «Material de clase»
(sin pantalla todavía) y la portada del docente (5.1, otro worktree).

## Riesgo
Bajo: pantalla nueva de solo lectura. Necesita el backend de `feature/secciones-alumnos` de `sga-backend`. El PR espera a la 7.2:
al rebasar sobre `develop` habrá choques probables en `catalogo.ts`, `router.test.tsx`, `ARCHITECTURE.md` y los dos generados
(se regeneran). El fragmento del lienzo sale de la copia local del 6 dic: la versión publicada no se pudo abrir.
