# fix: el horario de un periodo que aún no empieza no marca «hoy»

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/68
- **Spec:** build normal

## Qué cambió
- «Programación Horaria» del estudiante: antes del primer día del periodo muestra su primera semana, sin «hoy», «Ahora»
  ni «Terminada».

## Por qué
El backend ya muestra el próximo periodo matriculado a quien no tiene matrícula en el que está en curso.

## Riesgo
Bajo: con el periodo en curso nada cambia.
