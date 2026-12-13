# fix: filas de tabla clicables enteras y manita en todo lo pulsable

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/50
- **Spec:** build normal

## Qué cambió
En las tablas donde la fila elige un curso (Calificaciones y Registro de Asistencia del estudiante, y las listas de clases
de Programación horaria del estudiante y del docente) el clic en cualquier parte de la fila elige el curso, no solo en
el nombre. El botón del curso sigue siendo el mismo (teclado y lector de pantalla no cambian); su capa `::after` cubre la
fila y el foco se dibuja alrededor de toda ella. El hover de la fila lo avisa; la fila elegida sigue marcada. `Tabla`
recibe la prop `clicable`. En Asistencia, la marca de la fila elegida pasa del botón a la fila (`aria-current` en la fila,
como en Calificaciones). Además, una regla global en `index.css` pone la manita a botones, resúmenes, desplegables,
casillas, radios, archivos y etiquetas que los envuelven, salvo desactivados.

## Por qué
Pedido del director: había que apuntar justo al nombre del curso, y muchos botones mostraban la flecha.

## Riesgo
Bajo: solo interfaz. La hoja impresa no cambia. Dentro de una fila clicable, un control nuevo debe llevar `relative z-10`.
