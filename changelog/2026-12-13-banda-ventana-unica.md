# fix: banda de ventana única, igual en todas las pantallas

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/53
- **Spec:** 2026-12-13-banda-ventana-unica.md

## Qué cambió
- `components/banda-ventana.tsx` es la única fuente de la tira marino: `BandaVentana` (con `contexto` y carpeta tipada), `BotonBanda`, `EnlaceBanda`, `TextoBanda`, `clasesBotonBanda` y `pie` en `BarraTitulo`.
- La banda mide 60 px en todas las pantallas (antes 60 o 64 px): el botón pasa a 40 px, con variantes `contorno` y `resalte`.
- Las pantallas (horario, plan, cursos, deudas, mérito, secciones, calificaciones, asistencia, notas, matrícula) dejan sus clases propias.
- Títulos «Ventana · periodo» o «Ventana · sección»; matrícula y deudas ya no llevan el nombre del alumno. «Sílabo y material» de `/cursos` pasa a contorno.
- La fila «Imprimir constancia» del celular entra en la barra de título (`pie`).
- El botón ocupado (`aria-busy`) pone el cursor de progreso; el desactivado por regla (`aria-disabled`) deja la flecha.
- Prueba guardia `banda-ventana.guardia.test.ts` contra clases de banda sueltas; documentos y muestra al día.

## Por qué
Al pasar de una pantalla a otra, la tira azul «cambiaba» de alto y de botones. Pedido del director.

## Riesgo
Bajo: solo interfaz. La hoja impresa no cambia. Medido en Chromium real a 1024, 1180, 1280, 1366 y 1440 px: la banda mide 60 px en los casos pesados (registro de notas con motivo y dos botones, asistencia, matrícula, plan con estado, secciones), sin solapes y con botones de 40 px y 15 px sin encogerse. Para eso la banda no se parte: el título se recorta con «…» (queda completo en `title` y en el nombre accesible). Peor caso: notas con motivo a 1024 px, el título muestra ~110 de 474 px; sin motivo, ~376 px.
