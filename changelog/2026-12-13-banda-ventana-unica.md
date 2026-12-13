# fix: banda de ventana única, igual en todas las pantallas

- **Fecha:** 2026-12-13
- **PR:** pendiente
- **Spec:** 2026-12-13-banda-ventana-unica.md

## Qué cambió
- `components/banda-ventana.tsx` es la única fuente de la tira marino: `BandaVentana` (con `contexto` y carpeta tipada), `BotonBanda`, `EnlaceBanda`, `TextoBanda`, `clasesBotonBanda` y `pie` en `BarraTitulo`.
- La banda mide 60 px en todas las pantallas (antes 60 o 64 px): el botón pasa a 40 px, con variantes `contorno` y `resalte`.
- Las pantallas (horario, plan, cursos, deudas, mérito, secciones, calificaciones, asistencia, notas, matrícula) dejan sus clases propias.
- Títulos «Ventana · periodo» o «Ventana · sección»; matrícula y deudas ya no llevan el nombre del alumno. «Sílabo y material» de `/cursos` pasa a contorno.
- La fila «Imprimir constancia» del celular entra en la barra de título (`pie`).
- Prueba guardia `banda-ventana.guardia.test.ts` contra clases de banda sueltas; documentos y muestra al día.

## Por qué
Al pasar de una pantalla a otra, la tira azul «cambiaba» de alto y de botones. Pedido del director.

## Riesgo
Bajo: solo interfaz. La hoja impresa no cambia. Con un título largo y dos botones, entre 1024 y ~1100 px la banda puede partirse en dos líneas (no medido).
