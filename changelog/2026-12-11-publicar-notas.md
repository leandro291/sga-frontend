# feat: publicar unidad y acta cerrada (6.3, front)

- **Fecha:** 2026-12-11
- **PR:** https://github.com/leandro291/sga-frontend/pull/30
- **Spec:** Sin spec (decisión del director)

## Qué cambió
- «Publicar Unidad N» en «Registro de Notas» (banda en escritorio; junto a «Guardar notas» en el celular): publica la unidad
  vigente (`POST /api/v1/secciones/{id}/unidades/{n}/publicar`). Se activa aunque falten notas (quedan en blanco y cuentan 0), mientras no
  haya cambios sin guardar; si los hay, queda desactivado y el motivo («Guarda tus cambios antes de publicar.») se ve junto al botón y
  lo describe con `aria-describedby`. Sin alumnos también
  queda desactivado («No hay alumnos en esta sección.»). Pulsarlo desde la pestaña «Fórmula de calificación» vuelve a «Notas por alumno»,
  donde están el aviso, el foco y el error del servidor.
- Confirmación en un diálogo modal (título `h2`: «Publicar la Unidad N · Tus N alumnos verán estas notas y no podrás cambiarlas.»),
  con «Cancelar» primero, como el de «Completar matrícula». Si `notas_faltantes` de la unidad es mayor que 0, suma «Faltan N notas;
  quedarán en blanco y contarán 0.» («Falta 1 nota; quedará en blanco y contará 0.»).
- Tras publicar: mensaje «Publicaste las notas. Tus N alumnos ya las ven en su Registro de Calificaciones.», chip «Publicada»,
  el foco en ese mensaje y la pantalla de solo lectura; la fórmula (6.1) se relee y queda bloqueada. Si el servidor rechaza, muestra su texto, relee y
  cierra el diálogo; sin conexión, el aviso sale en español.
- Chip de estado: «Borrador» con una unidad abierta, «Acta cerrada» si el servidor ya la cerró, «Publicada» si todas lo están y
  «Cerrada» (aviso) si alguna venció sin publicar.
- `schema.d.ts` regenerado con el backend de la misma tarjeta (nuevo `unidades[].notas_faltantes`); `muestras/lienzo/notas-por-alumno.html`
  con el fragmento al día con lo aprobado (celda de 80 × 44 px, «Publicar Unidad N» con confirmación, chips).
- Corrección de hallazgos del reviewer: «Publicar» ya no exige la unidad completa (backend #35: la unidad vigente se decide por
  calendario) y se integra #29, que comparte `NOTA_MINIMA` y `claseNota` en `src/utils/notas.ts`. Vuelta 2: pruebas del plural
  de «Faltan N notas», de sin alumnos y de publicar desde «Fórmula».

## Por qué
Tarjeta 6.3 (RF-22, RF-23): el docente publica las notas de la unidad y se ve que, al vencer la U4, el acta se cierra. Lo que ve el
alumno es de la 8.1.

## Riesgo
Medio-bajo. Apila sobre la 6.2 (PR #29, sin mezclar) y necesita el backend de la misma tarjeta (`sga-backend`, PR #35): sin él,
«Publicar» responde error. Publicar no se puede deshacer desde la app y exige tener guardado lo escrito. En una corrida completa de `pnpm test`, `ingresar.test.tsx` falla a veces
(intermitente, ajeno a este PR). Falta la revisión a mano con sesión real de Clerk y la vista en 1440 y 390 px:
no se probó en un navegador con sesión.
