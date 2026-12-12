# feat: calificaciones del estudiante (8.1, front)

- **Fecha:** 2026-12-12
- **PR:** https://github.com/leandro291/sga-frontend/pull/38
- **Spec:** 2026-12-12-calificaciones-estudiante-front.md

## Qué cambió
- `/calificaciones?periodo=&curso=` («Registro de Calificaciones», estudiante): por periodo, tabla de sus cursos con U1 a U4 y
  PROM FINAL (tarjetas en el celular) y, en escritorio, el detalle del curso elegido: tarjetas, fórmula armada con los pesos
  que llegan y «Estructura» con el chip Publicada, Pendiente o Sin publicar de cada unidad, con su fecha. Abre en el periodo en
  curso y el primer curso; un periodo o curso desconocido de la URL cae al primero. «Imprimir» usa `window.print()`.
- Solo se ve lo que el backend entrega publicado: una unidad sin publicar sale «—» con texto para lectores de pantalla
  («pendiente», «sin publicar»); el promedio sin las 4 unidades resueltas, «—». Notas bajo 11 en rojo y con «desaprobatoria»
  para lectores. El front no calcula notas ni promedios.
- Celular: `PestanasRegistro` (`components/`), «Calificaciones» y «Asistencia» como enlaces entre rutas; «Asistencia» queda
  atenuada y sin enlace hasta que la 8.2 ponga `ruta` a su ventana. `Tabla` acepta `destacada` para marcar la fila elegida.
- «Registro de Calificaciones» del menú, y la alerta «Notas publicadas», abren la ruta (`catalogo.ts`; `rutaDe` busca en los
  dos roles). «Mis Cursos» suma «Notas» por curso en todos los periodos, tabla y tarjeta.
- Feature nueva `calificaciones` (`useCalificaciones`, `Calificaciones`, `DetalleCurso`). `schema.d.ts` regenerado con el
  backend de la misma tarjeta (solo se añaden sus tipos). `muestras/lienzo/calificaciones.html` con el fragmento del lienzo y
  sus diferencias; muestra de `PestanasRegistro`.
- Documentos: fila `calificaciones` y pendiente en `ARCHITECTURE.md`; una línea en `CLAUDE.md`.

## Por qué
Tarjeta 8.1 (RF-24): el alumno ve U1 a U4 y su promedio, solo con notas publicadas.

## Riesgo
Necesita `GET /api/v1/estudiante/calificaciones` del backend (misma tarjeta). Sin dependencias nuevas. El lienzo oficial no
pudo abrirse: se usó la copia local del 6 dic. Falta la revisión a mano con Clerk. `catalogo.ts`, `router.test.tsx`,
`mis-cursos.tsx` y `ARCHITECTURE.md` los toca también la 8.2: puede haber conflictos de rebase triviales.
