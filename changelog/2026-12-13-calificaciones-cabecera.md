# fix: cabecera en una línea en Calificaciones y Mis Cursos

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/47
- **Spec:** build normal

## Qué cambió
- En escritorio, las cabeceras de «Mis secciones» (Calificaciones) y de «Mis cursos» quedan en una línea: título a la
  izquierda; «Periodo» al lado del selector, a la derecha y centrados. En celular no cambia la disposición.
- Calificaciones: el título pasa de «Mis secciones · 2026B» a «Mis secciones · N», con N = cursos del periodo elegido
  (también en el celular y en el nombre de la tabla).
- Calificaciones: la hoja impresa lleva «Periodo 2026B» (el periodo elegido) junto a «Mis secciones · N»; en pantalla
  no se ve.
- Mis Cursos: la cabecera de escritorio gana el título «Mis cursos · N» y pierde el resumen «N cursos · periodo en
  curso» (o «periodo terminado»).

## Por qué
La etiqueta encima del selector dejaba un hueco y, en Calificaciones, el título abajo; el director pidió lo mismo en
Mis Cursos. En pantalla, el periodo ya se lee en la banda y en el selector. Al imprimir Calificaciones ambos se ocultan
y el título era el único sitio con el periodo, así que se añade solo para la hoja.

## Riesgo
Bajo: solo presentación del estudiante, en pantalla y en la hoja impresa; el espacio docente conserva «Mis secciones · 2026B».
