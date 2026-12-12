# feat: publicar unidad y acta cerrada (6.3, front)

- **Fecha:** 2026-12-11
- **PR:** https://github.com/leandro291/sga-frontend/pull/30
- **Spec:** 2026-12-11-publicar-notas.md

## Qué cambió
- «Publicar Unidad N» en «Registro de Notas» (banda en escritorio; junto a «Guardar notas» en el celular): publica la unidad
  vigente (`POST /api/v1/secciones/{id}/unidades/{n}/publicar`). Se activa solo con la unidad completa y guardada; si no, el texto
  dice por qué («Faltan notas por registrar para publicar.» / «Guarda tus cambios antes de publicar.»).
- Confirmación en un diálogo modal («Publicar la Unidad N · Tus N alumnos verán estas notas y no podrás cambiarlas.»), con
  «Cancelar» primero, como el de «Completar matrícula».
- Tras publicar: mensaje «Publicaste las notas. Tus N alumnos ya las ven en su Registro de Calificaciones.», chip «Publicada» y
  la pantalla de solo lectura; la fórmula (6.1) se relee y queda bloqueada. Si el servidor rechaza, muestra su texto, relee y
  cierra el diálogo; sin conexión, el aviso sale en español.
- Chip de estado: «Borrador» con una unidad abierta, «Acta cerrada» si el servidor ya la cerró, «Publicada» si todas lo están y
  «Cerrada» (aviso) si alguna venció sin publicar.
- `schema.d.ts` regenerado con el backend de la misma tarjeta; `muestras/lienzo/notas-por-alumno.html` con las diferencias nuevas.

## Por qué
Tarjeta 6.3 (RF-22, RF-23): el docente publica las notas de la unidad y se ve que, al vencer la U4, el acta se cierra. Lo que ve el
alumno es de la 8.1.

## Riesgo
Medio-bajo. Apila sobre la 6.2 (PR #29, sin mezclar) y necesita el backend de la misma tarjeta (`sga-backend`, PR #35): sin él,
«Publicar» responde error. Publicar no se puede deshacer desde la app. Se aparta del lienzo en la confirmación y en exigir guardar
antes de publicar (pendiente del OK del director). Falta la revisión a mano con sesión real de Clerk y la vista en 1440 y 390 px:
no se probó en un navegador con sesión.
