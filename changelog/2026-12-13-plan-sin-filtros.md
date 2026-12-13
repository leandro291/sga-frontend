# fix: Plan Académico sin la barra de filtros

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/46
- **Spec:** build normal

## Qué cambió
En `/plan`, «Cursos del plan» pierde el campo «Filtrar por código o curso», las píldoras «Todos», «Aprobados», «En curso»,
«Habilitados» y «Pendientes», «Quitar filtros» y el aviso sin resultados. «Expandir/Contraer todos los ciclos» queda a la
derecha, sobre la tabla. `Vacio` ya no tiene botón de acción: nadie más lo usaba.

## Por qué
Pedido del director.

## Riesgo
Bajo: solo interfaz. Ya no se puede buscar un curso ni ver solo los de un estado.
