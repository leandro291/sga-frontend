# feat: Programación Horaria del docente (5.3, front)

- **Fecha:** 2026-12-12
- **PR:** https://github.com/leandro291/sga-frontend/pull/33
- **Spec:** 2026-12-12-programacion-horaria-docente-front.md

## Qué cambió
- «Programación Horaria» del menú del docente pasa a ser enlace a `/horario`, que ahora elige su página por rol
  (`HorarioEstudiante` sin cambios y `HorarioDocente`); cada rol pide solo sus endpoints.
- El docente ve su semana del periodo en curso (grilla en escritorio, días y tarjetas en el celular, con «Ahora» y «Terminada» de la
  fecha y la hora del servidor) y, en escritorio, la lista «Lista». Al elegir una clase, el detalle (panel desde 1280 px, hoja por debajo)
  muestra curso, horario, aula, sección, grupo, «Alumnos de la sección», «Clase virtual» y todas las sesiones de la sección.
- Accesos del detalle: «Registro de Notas» y «Material de clase» abren la sección elegida (`/notas?seccion=` y `/material-clase?seccion=`,
  que ahora leen ese parámetro; sin él o con una sección ajena, la primera). «Tomar asistencia» sale atenuado («Disponible pronto»).
- El conteo de alumnos viene de `useSecciones`; si falla, el horario sale igual y los alumnos se ven «—».
- Compartido con el estudiante: `CabeceraSemana`, `PanelClase`, `HojaClase` (contenido por `children`) y `utils/semana.ts`; `rutaDe` pasa a `catalogo.ts`.
- `schema.d.ts` regenerado con `pnpm gen:api` contra el back de `develop` (`grupo` en los bloques y `enlace_clase` en las secciones);
  datos de ejemplo del docente y `muestras/lienzo/horario-docente.html` con lo que se aparta del lienzo.

## Por qué
Cierra la 5.3 (RF-12 y RF-37): el docente ve su semana y abre cada clase. Sin Imprimir ni Excel, sin «horas por semana» y sin la pantalla de asistencia (lista 7).

## Riesgo
Bajo: pantalla nueva de solo lectura; el backend ya está en `develop` (PR #36 de `sga-backend`). Pueden chocar `catalogo.ts`, `router.test.tsx`,
`ARCHITECTURE.md` y `schema.d.ts` con ramas en vuelo (este último se regenera). Falta la revisión a mano con una sesión real de Clerk del
docente a 1440 y 390 px. La grilla solo dibuja bloques que calzan en las 8 franjas del seed (la lista los muestra todos). El celular del
lienzo publicado difiere de lo construido en lo que está anotado en la muestra (alumnos en la tarjeta, «Tomar asistencia» en azul, sin grupo ni enlace).
