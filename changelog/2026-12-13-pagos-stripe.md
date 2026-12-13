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

## Por qué
Cierra la 3.6 y la 10.1 (RF-35): el estudiante paga en línea y la deuda se actualiza sola.

## Riesgo
Se publica después del back: sin el `GET` ampliado, `/deudas` no carga. Falta la prueba a mano con claves de Stripe.
