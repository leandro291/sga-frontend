# feat: globo «Pago realizado con éxito» al volver de Stripe

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/49
- **Spec:** build normal

## Qué cambió
Componente compartido `Globo` (`components/globo.tsx`): aviso de éxito fijo arriba al centro, `role="status"`, con botón de
cierre de 44 px, cierre automático a los 8 s (en pausa con el mouse encima o el foco dentro) y sin animación si el usuario
reduce el movimiento. Reusa `Aviso`. En «Deudas y pagos», al confirmarse el pago aparece el globo «Pago realizado con éxito»
en lugar del texto en página «Pago registrado.»; los demás mensajes de regreso de Stripe no cambian. `PRODUCT.md` ya
describe los pagos como Stripe en modo prueba.

## Por qué
Pedido del director: confirmar el pago de forma visible sin ocupar la página.

## Riesgo
Bajo: solo interfaz. El globo se cierra solo; el resumen y las tablas ya muestran la deuda en cero.
