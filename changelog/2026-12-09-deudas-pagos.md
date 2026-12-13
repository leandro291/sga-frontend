# feat: deudas y pagos simulados (3.5, front)

- **Fecha:** 2026-12-09
- **PR:** https://github.com/leandro291/sga-frontend/pull/20
- **Spec:** 2026-12-09-deudas-pagos.md

## Qué cambió
- Ventana `/deudas` («Deudas y pagos»): resumen (Total pendiente, Próximo vencimiento, Pagado en 2026) y las tablas «Deudas
  pendientes» y «Pagos realizados». Escritorio con `Tabla`; celular con tarjetas y lista de 56 px como mínimo. La banda lleva
  «Volver a Matrícula» y, en el celular, la barra de título vuelve a `/matricula`.
- Feature `deudas-pagos`: `useDeuda` (`GET /api/v1/estudiante/deuda`, `fetchClient`, clave `['deuda', userId]`, el código HTTP en
  `error.cause`) y datos de ejemplo fijos (`utils/ejemplo.ts`); `resumen(deuda)` calcula filas y cifras. Con deuda: «Derecho de
  matrícula · 2027A · S/ 120.00 · vence 26 mar 2027» (`S/ 265.00` pagados en 2026); sin deuda: «No tienes deudas pendientes.»,
  `S/ 0.00` en verde, `—` y el pago del 03 dic 2026 arriba (`S/ 385.00`). Sin «Ver código de pago» (3.6).
- `schema.d.ts` regenerado con el back de la rama (`DeudaEstudiante` y la ruta nueva). `fechaCorta` en `utils/fecha.ts`
  («26 mar 2027»). `utils/moneda.ts` nuevo: `soles()` y `DERECHO_MATRICULA`, que usan `deudas-pagos`, `matricula` y la
  alerta «Pago pendiente» de la barra. Token `--text-26` (cifras del resumen) en `index.css` y `DESIGN-SYSTEM.md`.
- La ventana «Deudas y pagos» del menú y de la alerta «Pago pendiente» ahora son enlaces a `/deudas` (`catalogo.ts`).
- Matrícula, panel «Validación»: con la deuda pendiente, bajo «Deudas» van «Ver deudas y pagos» (enlace a `/deudas`) y
  «Verificar pago» (44 px en el celular). «Verificar pago» no paga ni escribe: vuelve a leer la matrícula
  (`useReleerMatricula`; mientras tanto el botón lleva `aria-busy` y `aria-disabled`) y lo dice en una región `role="status"`: «Todavía no vemos tu pago. Puede tardar 24 horas.»,
  «Pago verificado.» (el panel pasa a «Pagado») o «No se pudo verificar. Inténtalo de nuevo.». El aviso «No se pudo
  matricular» lleva el mismo enlace cuando falta la deuda.
- `/matricula`: un error al releer con datos en pantalla ya no reemplaza la página por «No se pudo cargar la matrícula.»
  (solo lo hace si no hay datos); así «Verificar pago» puede avisar del fallo.
- Fragmento `muestras/lienzo/deudas-pagos.html` y comentario de `matricula.html`; `ARCHITECTURE.md` da de alta la feature.

## Por qué
Cierra la 3.5 (RF-35): el estudiante ve si debe y llega desde la validación de la matrícula. Alejandra queda sin deuda en el seed;
para ver el caso con deuda, el `UPDATE` reversible está en el SETUP del backend (§ seed).

## Riesgo
Bajo. Depende de `GET /api/v1/estudiante/deuda` del back de la misma rama: sin esa ruta, `/deudas` muestra «No se pudieron
cargar tus deudas y pagos.». Montos y fechas son de ejemplo; el derecho de matrícula es una sola constante del front
(`DERECHO_MATRICULA`) hasta la fase 10. La alerta «Pago pendiente» sigue siendo texto fijo, pero sale solo con deuda (la barra la recibe
de `app/routes/_auth.tsx`, que usa `useDeuda` para el estudiante). Sin conexión, «Verificar pago» dice que no pudo verificar.
