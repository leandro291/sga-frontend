# feat: orden de pago y pago con Stripe (3.6 y 10.1, front)

- **Fecha:** 2026-12-13
- **PR:** pendiente
- **Spec:** 2026-12-13-pagos-stripe-front.md

## Qué cambió
- «Deudas y pagos» muestra los datos del back (`GET /api/v1/estudiante/deuda`): filas, total, próximo vencimiento y pagado en
  el año. Se borra `utils/ejemplo.ts`; los montos llegan en céntimos y un `periodo` nulo se muestra «—».
- Cada deuda tiene «Ver código de pago»: un diálogo (hoja en el celular) con monto, vencimiento, código, «Copiar código» y
  «Pagar S/ …», que abre la página de Stripe en modo prueba. El front no manda el monto.
- Al volver (`/deudas?pago=ok|cancelado`) un mensaje dice qué pasó. Con `ok` se relee cada 2 s, 30 s como máximo, hasta que
  no quede deuda; al confirmarse se invalida la matrícula en caché.
- `schema.d.ts` regenerado con el back de la rama. Muestra nueva `muestras/lienzo/orden-pago.html`. El `showModal` simulado
  de las pruebas ahora devuelve el foco al cerrar, como el navegador.
- Se aparta del lienzo: sin las pestañas «Ventanilla / Banca», sus pasos ni el código de barras; «Pagar» no está dibujado y
  ocupa el pie del diálogo (en el celular, «Copiar código» queda dentro de la caja del código).

- Correcciones de la revisión: «Pagar» no manda dos peticiones con clics del mismo instante (`useRef`, se libera con
  error o con `pageshow` persistido); `?pago=ok` sin deuda desde la primera lectura no muestra aviso; el fondo del
  diálogo solo cierra si el pulsar y el soltar empezaron en él (no al soltar un arrastre de selección); un 409 al
  pagar relee la deuda (`usePagar` pasa a `useMutation` + `fetchClient`, porque `$api` no da el código HTTP; el error
  lleva el `detail` de mensaje y el código en `cause`, y `mutate` recibe el id de la deuda).
- Estilo de la orden alineado con el lienzo: `letter-spacing` del código (.02em celular, .06em escritorio), rejilla
  1.25fr/1fr en celular, `wrap-anywhere` en el monto, chip en negrita en celular y semibold en escritorio, botón de
  cerrar de 52 px de alto en escritorio. `DESIGN-SYSTEM.md` ya cuenta el `text-28` de la orden.
- Sin alinear (no hay clase del sistema o se aparta a propósito): monto de 32 px y título de 21 px en escritorio (la
  escala no trae `text-32` ni `text-21`; se queda `text-28` y `text-20`), alto fijo del chip (24/22 px) y el código sin
  `nowrap` en celular (con `wrap-anywhere` un código largo no se sale de la hoja).

## Por qué
Cierra la 3.6 y la 10.1 (RF-35): el estudiante paga en línea y la deuda se actualiza sola.

## Riesgo
Se publica después del back: sin el `GET` ampliado, `/deudas` no carga. Falta la prueba a mano con claves de Stripe.
