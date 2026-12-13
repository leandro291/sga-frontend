# fix: cabecera de «Mis secciones» en Calificaciones

- **Fecha:** 2026-12-13
- **PR:** pendiente
- **Spec:** build normal

## Qué cambió
- En escritorio, la cabecera de «Mis secciones» queda en una línea: título a la izquierda; «Periodo» al lado del
  selector, centrados. En celular no cambia la disposición.
- El título pasa de «Mis secciones · 2026B» a «Mis secciones · N», con N = cursos del periodo elegido (también en el
  celular y en el nombre de la tabla).

## Por qué
La etiqueta encima del selector dejaba un hueco y el título abajo; el periodo ya se lee en la banda y en el selector.

## Riesgo
Ninguno: solo presentación del estudiante; el espacio docente conserva «Mis secciones · 2026B».
