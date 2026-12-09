# feat: matrícula, cursos habilitados y borrador

- **Fecha:** 2026-12-08
- **PR:** [#14](https://github.com/leandro291/sga-frontend/pull/14)
- **Spec:** 2026-12-08-matricula-borrador.md y 2026-12-08-matricula-ajustes.md

## Qué cambió
- `schema.d.ts` regenerado con `GET` y `PUT /api/v1/matricula` (trae también los endpoints de material y verificar, que
  faltaban en el archivo versionado), y otra vez con los ajustes: `elegida` y el `PUT` usan pares `{seccion, grupo}` y
  cada sección trae `libres` y sus `grupos`.
- Feature `matricula`: `useMatricula` (con el código HTTP en `error.cause`) y `useGuardarBorrador` (la respuesta del
  `PUT` reemplaza la caché).
- `CabeceraMatricula`: 8 datos en escritorio y 4 en el celular; plazo y ciclo formateados sin `date-fns`.
- `CursosHabilitados`: tabla en escritorio y tarjetas en el celular con los cursos que el estudiante puede matricular.
  Columna «Cupos libres» con «libres/cupo» (de la sección elegida o, sin marcar, la suma de sus secciones; lleno con
  fondo atenuado). Submenú nativo por curso (`details`, un `fieldset` por sección y un radio por grupo de laboratorio
  o práctica, o «Elegir 01S» si no tiene grupos) con el horario del par en su botón. Marcar un curso o cambiar la sección o
  el grupo de uno marcado guarda la lista completa; la elección de un curso sin marcar no se guarda hasta marcarlo.
  Grupo o sección llenos y no elegidos, desactivados; mientras guarda, los radios llevan `aria-disabled`. Error del
  `PUT`: aviso «No se pudo guardar la matrícula» con el `detail`.
- Rediseño del submenú de sección y grupo: botón con calendario, «01S · 90G», el horario del par y «Cambiar»; una
  tarjeta por sección con su teoría arriba y sus grupos debajo como opciones enteras («L · Laboratorio» o
  «P · Práctica», día, hora y cupos), el elegido en marino con ✓ y el lleno atenuado con «Lleno». «libres/cupo» lleva
  una barra de lo ocupado. Los radios siguen nativos (ocultos a la vista) y el horario pasa de la línea de debajo al
  botón. `textoHorario` da paso a `textoBloque`.
- Ruta `/matricula` con banda, barra de título y chip «Borrador» o «Completada»; `404` → «No hay matrícula abierta.».
  El menú la enlaza.
- La cabecera pierde «Estado documento» y «Sede» (el estado ya va en el chip de la barra de título; `sede` sigue en
  la API para la constancia): 6 datos en una fila en escritorio y, en el celular, N.º y tipo arriba y el plan debajo.
- Fragmento del lienzo en `muestras/lienzo/matricula.html`; su cabecera dice que «Cupos libres» y el submenú se
  apartan del lienzo.

## Por qué
Tarjeta 3.1: el estudiante elige cursos, sección y grupo, y su elección queda como borrador (primera mitad de RF-16 y
RF-20). Los ajustes del director antes del merge: solo los cursos matriculables, «Cupos libres» y elegir el grupo.

## Riesgo
Guardar al cambiar un radio, sin botón, sigue la decisión de la 3.1 (cada cambio guarda); Modern Web Guidance lo
desaconseja. Los specs de la 3.2 hablan de botones de sección y del chip «Cruce de horario» en «Situación»: se ajustan
después.
