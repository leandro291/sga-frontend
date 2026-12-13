# feat: registro de asistencia del docente (7.1, front)

- **Fecha:** 2026-12-12
- **PR:** https://github.com/leandro291/sga-frontend/pull/36
- **Spec:** 2026-12-12-asistencia-docente-front.md

## Qué cambió
- «Registro de Asistencia» del menú del docente pasa a ser enlace a `/asistencia` (con `?seccion=`); también se encienden «Asistencia» de
  la portada y «Tomar asistencia» de la portada y del detalle de clase (este abre su sección).
- El docente navega las sesiones de su sección (anterior, siguiente, la de ahora o la pendiente y la rejilla de 16 semanas), marca A/T/F/J
  por alumno, marca de una vez a los que faltan como «Asistió» y guarda. Una sesión registrada se corrige con «Modificar asistencia»,
  «Guardar cambios» y «Cancelar»; una programada va bloqueada.
- Una sesión ya registrada dice «Asistencia de la sesión del <fecha>.» (la fecha de la sesión, no la del registro; el lienzo dice
  «registrada el», decisión del director); «a las HH:MM» (hora de `registrada_en`, en Lima) queda para lo recién guardado. El spec
  solo nombra el mensaje con hora: este es el cambio respecto de él.
- «Faltas en el curso» («N de M») y la etiqueta «Inhabilitado» salen como los manda el servidor; el front no calcula reglas.
- Un guardado en vuelo sigue bloqueando aunque se cambie de sección y se vuelva; el aviso de un guardado rechazado dice también el
  tipo y la hora del bloque.
- Arreglo previo de la barra: con `?seccion=` (`/notas`, `/material-clase`, `/asistencia`) la pestaña y el enlace del menú de la
  ventana activa vuelven a llevar `aria-current`.
- Feature nueva `registro-asistencia`; `ChipEstado` suma el tono `programada` (borde punteado).
- `schema.d.ts` regenerado desde el OpenAPI de la rama `feature/asistencia-docente` de `sga-backend`; muestra
  `muestras/lienzo/asistencia-docente.html` con lo que se aparta del lienzo.

## Por qué
Cierra la 7.1 (RF-26 y RF-27, regla 8): el docente registra y corrige la asistencia de sus secciones.

## Riesgo
Medio: escribe asistencia, pero el backend valida permisos, fechas y la lista completa. Necesita antes el PR del backend. Pueden chocar
`catalogo.ts`, `router.test.tsx`, `ARCHITECTURE.md` y `schema.d.ts` con ramas en vuelo (este último se regenera). Falta la revisión a mano
con una sesión real de Clerk y el seed (1440, 1024 y 390 px, solo teclado y lector de pantalla). El borrador se pierde al salir de la
página sin guardar.
