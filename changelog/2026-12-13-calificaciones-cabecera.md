# fix: cabecera de «Mis secciones» en Calificaciones

- **Fecha:** 2026-12-13
- **PR:** pendiente
- **Spec:** build normal

## Qué cambió
- En escritorio, la cabecera de «Mis secciones» queda en una línea: título a la izquierda; «Periodo» al lado del
  selector, centrados. En celular no cambia la disposición.
- El título pasa de «Mis secciones · 2026B» a «Mis secciones · N», con N = cursos del periodo elegido (también en el
  celular y en el nombre de la tabla).
- La hoja impresa lleva «Periodo 2026B» (el periodo elegido) junto a «Mis secciones · N»; en pantalla no se ve.

## Por qué
La etiqueta encima del selector dejaba un hueco y el título abajo; en pantalla, el periodo ya se lee en la banda y en
el selector. Al imprimir ambos se ocultan y el título era el único sitio con el periodo, así que se añade solo para la hoja.

## Riesgo
Bajo: solo presentación del estudiante, en pantalla y en la hoja impresa; el espacio docente conserva «Mis secciones · 2026B».
