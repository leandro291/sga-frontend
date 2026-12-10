# feat: Programación Horaria del estudiante (4.2, front)

- **Fecha:** 2026-12-09
- **PR:** https://github.com/leandro291/sga-frontend/pull/22
- **Spec:** 2026-12-09-programacion-horaria.md

## Qué cambió
- Ruta `/horario` (`app/routes/_auth/horario.tsx`) y «Programación Horaria» pasa a ser enlace en el menú.
- Feature `horarios`: la semana actual con «Ahora» y «Terminada», vista «Lista» (solo escritorio) y detalle de la clase
  (panel a la derecha desde 1280 px y, por debajo, hoja desde abajo).
- `HorarioSemanal` (compartido, también en matrícula): código, hora, aula, marcas y selector de día vuelven a sus
  13 y 15 px (`cn` borraba el tamaño al sumar un color). En la grilla, «Ahora», «Terminada» y «Cruce» bajan de línea si
  no caben; en un bloque de una franja la hora y el aula se cortan con «…» para que el nombre siempre se vea.
- «Imprimir» saca una hoja con el periodo, el alumno y la lista; la barra SGA no se imprime.
- «Exportar a Excel» descarga `Horario_{periodo}.xlsx`; si falla, avisa.
- «Mis clases de hoy» enlaza a la pantalla («Ver programación horaria»).
- `textoHora` y `textoAula` pasan de `mis-cursos` a `utils/horario.ts`. `schema.d.ts` y `routeTree.gen.ts` regenerados.

## Por qué
Cierra la 4.2 (RF-12, RF-13 y RF-47) salvo «Ver sílabo y material», que llega con la 4.3. Sin Imprimir ni Excel en el
celular y sin horarios de otros periodos, como decidió el director.

## Riesgo
Bajo: pantalla nueva de solo lectura. Necesita el backend con el endpoint del Excel (rama `feature/programacion-horaria`
de `sga-backend`). Al mergear `feature/deudas-pagos` habrá conflictos en `catalogo.ts`, `router.test.tsx`,
`ARCHITECTURE.md` y los dos generados (se regeneran).
