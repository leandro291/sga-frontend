# fix: app al 80 % en escritorio y limpieza de filtros, aviso y buscador

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/56
- **Spec:** build normal

## Qué cambió
- En escritorio con ratón (desde 1024 px) toda la app se ve como con el zoom del navegador al 80 % (`zoom: 0.8` en
  `src/index.css`). El alto de la ventana pasa a `min-h-pantalla` y a porcentajes en los diálogos. Celular, táctil e
  impresión no cambian.
- «Registro de Notas»: sin los filtros «Todos / Con notas pendientes / Por revisar» y sin el aviso «Faltan notas por
  registrar (…). Plazo: …».
- Sin el buscador «Ir a una ventana» (barra y menú «Aplicación») ni el atajo Ctrl K, en las dos vistas.
- El título «Espacio de trabajo» ya no se ve tampoco en el inicio del docente ni en el de otros roles; queda como
  `h1` para lectores de pantalla, como en el del estudiante.

## Por qué
Pedido del director: la app se veía demasiado grande y esos controles sobraban.

## Riesgo
`zoom` no cambia los puntos de corte ni `vh`/`dvh`: un `dvh` nuevo en escritorio dejaría hueco (usar
`min-h-pantalla`). En Safari anterior a 26.4 los paneles de la barra se cierran al hacer clic dentro.
