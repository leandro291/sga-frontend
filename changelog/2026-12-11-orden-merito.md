# feat: orden de mérito del estudiante (9.2, front)

- **Fecha:** 2026-12-11
- **PR:** https://github.com/leandro291/sga-frontend/pull/34
- **Spec:** 2026-12-11-orden-merito.md

## Qué cambió
- `/merito` («Orden de Mérito», estudiante): banda marino con el promedio ponderado acumulado, selector de año (flechas) y de
  periodo (botones `aria-pressed` con ciclo, promedio o puesto, «· empate» y medalla en el podio de escritorio) y panel del
  periodo: tarjeta «Reconocimiento · {periodo}» con puesto, total, promedio y ciclo si quedó en el podio, o el estado vacío
  «No se encontró información» (fuera del podio, en curso o sin periodos).
- Abre en el periodo más reciente con puesto publicado; si no hay, en el primero. El front no calcula puestos ni promedios.
- Feature nueva `merito` (`useMerito`, `OrdenMerito`, `SelectorPeriodo`, `PanelMerito`). `OrdenMerito` deja el lugar de los
  botones de la 9.3 con la prop `acciones`, que solo se llama en el podio.
- La ventana «Orden de Mérito» del menú abre `/merito`. `schema.d.ts` regenerado con el backend de la misma tarjeta (solo se
  conservan las rutas y tipos del mérito). `muestras/lienzo/orden-merito.html` con el fragmento del lienzo y sus diferencias
  (sin hoja A4 ni botones de PDF).
- Documentos: fila `merito` en `ARCHITECTURE.md`.

## Por qué
Tarjeta 9.2 (RF-25): el estudiante ve su puesto y su promedio ponderado por periodo. El reconocimiento en PDF es la 9.3.

## Riesgo
Necesita `GET /api/v1/estudiante/merito` del backend (misma tarjeta). Sin dependencias nuevas. Con el seed, el estudiante de
demo sale 2.º en 2026A y 3.º en 2025A (hay que volver a correr `python -m app.seed`).
