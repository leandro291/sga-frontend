# feat: matrícula, cursos habilitados y borrador

- **Fecha:** 2026-12-08
- **PR:** [#14](https://github.com/leandro291/sga-frontend/pull/14) y [#15](https://github.com/leandro291/sga-frontend/pull/15) (ajustes)
- **Spec:** 2026-12-08-matricula-borrador.md y 2026-12-08-matricula-ajustes.md

## Qué cambió
- `schema.d.ts` regenerado con `GET` y `PUT /api/v1/matricula` (trae también los endpoints de material y verificar, que
  faltaban en el archivo versionado), y otra vez con los ajustes: `elegida` y el `PUT` usan pares `{seccion, grupo}` y
  cada sección trae `libres` y sus `grupos`.
- Feature `matricula`: `useMatricula` (con el código HTTP en `error.cause`) y `useGuardarBorrador` (la respuesta del
  `PUT` reemplaza la caché).
- `CabeceraMatricula`: 6 datos en una fila en escritorio y 3 en el celular (N.º y tipo arriba y el plan debajo); plazo
  y ciclo formateados sin `date-fns`. Sin «Estado documento» ni «Sede»: el estado ya va en el chip de la barra de
  título y `sede` sigue en la API para la constancia.
- `CursosHabilitados`: tabla en escritorio y tarjetas en el celular con los cursos que el estudiante puede matricular.
  Columna «Cupos libres» con «libres/cupo» (de la sección elegida o, sin marcar, la suma de sus secciones; lleno con
  fondo atenuado). Submenú nativo por curso (`details`, un `fieldset` por sección y un radio por grupo de laboratorio
  o práctica, o «Elegir 01S» si no tiene grupos) con el horario del par en su botón. Marcar un curso o cambiar la
  sección o el grupo de uno marcado guarda la lista completa; la elección de un curso sin marcar no se guarda hasta
  marcarlo. Grupo o sección llenos y no elegidos, desactivados; mientras guarda, los radios llevan `aria-disabled`.
  Error del `PUT`: aviso «No se pudo guardar la matrícula» con el `detail`.
- Rediseño del submenú de sección y grupo: botón con calendario, «01S · 90G», el horario del par y «Cambiar»; una
  tarjeta por sección con su teoría arriba y sus grupos debajo como opciones enteras («L · Laboratorio» o
  «P · Práctica», día, hora y cupos), el elegido en marino con ✓ y el lleno atenuado con «Lleno». «libres/cupo» lleva
  una barra de lo libre (vacía con 0 libres). Los radios siguen nativos (ocultos a la vista) y el horario pasa de la
  línea de debajo al botón. `textoHorario` da paso a `textoBloque`.
- Ruta `/matricula` con banda, barra de título y chip «Borrador» o «Completada»; `404` → «No hay matrícula abierta.».
  El menú la enlaza.
- Fragmento del lienzo en `muestras/lienzo/matricula.html`; su cabecera dice que «Cupos libres», el submenú, la
  cabecera de la matrícula y el color del curso elegido se apartan del lienzo.
- Menores de la revisión: `DIAS` y los nombres de tipo («Teoría», «Práctica», «Laboratorio») salen de
  `horario-semanal.tsx` y no se repiten en la matrícula; con la matrícula completada el submenú dice «Ver», sus
  opciones van `disabled` y con `cursor-default` (mientras guarda siguen con `aria-disabled`); sin el espacio de más
  al final de cada renglón de horario; el curso elegido va en `accion-suave` con una franja marina a la izquierda, igual
  en escritorio y celular (antes `dorado-suave` en escritorio, que se reserva para «Ahora»).

## Por qué
Tarjeta 3.1: el estudiante elige cursos, sección y grupo, y su elección queda como borrador (primera mitad de RF-16 y
RF-20). Los ajustes del director antes del merge: solo los cursos matriculables, «Cupos libres» y elegir el grupo;
luego, el rediseño del submenú de sección y grupo y la cabecera sin «Estado documento» ni «Sede».

## Riesgo
Guardar al cambiar un radio, sin botón, sigue la decisión de la 3.1 (cada cambio guarda); Modern Web Guidance lo
desaconseja. Los specs de la 3.2 hablan de botones de sección y del chip «Cruce de horario» en «Situación»: se ajustan
después.
