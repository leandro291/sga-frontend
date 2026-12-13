# feat: matrícula, validaciones y botón «Matricular»

- **Fecha:** 2026-12-09
- **PR:** [#16](https://github.com/leandro291/sga-frontend/pull/16)
- **Spec:** 2026-12-08-matricula-completar-front.md

## Qué cambió
- `schema.d.ts` regenerado con el back de la 3.2: `max_creditos`, `validacion` (créditos, cruces, sin cupo y
  correquisitos) y `POST /api/v1/matricula/completar`.
- Hooks: la clave de la caché pasa a `['matricula', userId]` (como `useYo`); `useCompletar` guarda la respuesta en la
  caché y un `PUT` fallido vuelve a pedir la matrícula para dejar al día cupos y validación.
- Panel «Validación» (`validacion-matricula.tsx`): en escritorio, «N pendientes» o «Todo en orden» y 5 líneas
  (Requisitos, Créditos, Cruce de horario, Cupos y Deudas) con icono y «: cumple / no cumple» para el lector; en el
  celular, el plazo, lo que falla y una línea con lo que cumple. Lo que falta sale de `utils/validacion.ts`, que lee la
  `validacion` del back sin calcular nada. Ya matriculado, el panel dice «Ya te matriculaste: tu matrícula no se puede
  cambiar.».
- `CursosHabilitados`: chip «Cruce de horario» (tono aviso) y fondo de aviso en los cursos elegidos que se cruzan, en
  la columna «Curso» bajo los requisitos y, en el celular, bajo el código. Las casillas llevan `aria-disabled` mientras
  guarda, así el foco no se pierde. El submenú del curso elegido lleva borde marino (el de campo daba 2,82:1 sobre
  `accion-suave`) y, con la matrícula completada, las opciones llenas usan `cursor-default`.
- `EstadoGuardado`: «Guardando…», «✓ Cambios guardados» o «No se pudo guardar» en una región `aria-live="polite"`
  siempre montada.
- `HorarioSemanal`: sin `lunes` ni `alElegir` es una plantilla sin fechas ni botones (la prueba anterior no cambia).
  `HorarioResultante` la usa con la sección y el grupo elegidos de cada curso; las clases que se pisan salen «Cruce».
- `Matricular`: botón «Matricular» en la banda (escritorio) y en una barra fija abajo con «Total de créditos» (celular).
  Con pendientes muestra el aviso con la lista y no llama al back; sin ellos abre un `<dialog>` nativo con los cursos,
  el total y «Después no podrás cambiar tu matrícula.». Al matricular, aviso «Matrícula completada», pantalla de solo
  lectura y el foco va al panel «Validación». Un `422` o `409` del back sale en un aviso con su `detail`. El aviso de
  error de guardado pasa de `CursosHabilitados` a `Matricular` para compartir una sola región de avisos.
- Corrección de la revisión: con el último cupo de su sección, el alumno ya puede cambiar de grupo en ella (los demás
  grupos de esa sección no salen «Lleno»); `DESIGN-SYSTEM.md` aclara que `resalte` también es el botón «Matricular» de
  la banda y `ARCHITECTURE.md` lista `testing/`.
- Un curso sin marcar que haría pasar el total de `max_creditos` no se puede marcar: casilla desactivada y el texto
  «Pasarías de 22 créditos» enlazado con `aria-describedby` (escritorio y celular). El total sale de
  `validacion.creditos`; el back sigue rechazando los excesos. Desmarcar siempre se puede.
- Corrección de la revisión: la sección «llena» de un curso sin marcar se mide con la sección guardada
  (`curso.elegida`), no con la elegida en pantalla, así sus otros grupos no se abren si se llenó después.
- `testing/matricula.ts` guarda la matrícula de ejemplo que comparten las pruebas de la feature.
- Fragmentos del lienzo y sus desvíos en `muestras/lienzo/matricula.html`; `ARCHITECTURE.md` al día.
- Pendientes anotados en `ARCHITECTURE.md`: Esc y foco del `<dialog>` sin probar en navegador real, menores que la revisión dejó a propósito, guardado automático del radio y tope de créditos.

## Por qué
La 3.2 cierra el flujo de la matrícula: el estudiante ve qué falta, matricula con confirmación y, ya hecho, no puede
cambiarlo (regla del back).

## Riesgo
Bajo. `HorarioSemanal` es compartido: el modo nuevo es opcional y su prueba actual sigue igual. La clave de la caché
cambia: no hay datos viejos que migrar. Alejandra tiene deuda en el seed: en la demo ve «1 pendiente» y no puede
matricularse hasta la 3.5.
