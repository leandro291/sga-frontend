# feat: aviso de la deuda de matrícula en el inicio del estudiante nuevo

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/62
- **Spec:** 2026-12-13-alta-con-deuda-matricula.md

## Qué cambió
`MiMatricula` (inicio del estudiante): sin matrícula del periodo y con deuda pendiente, en lugar de «No tienes matrícula
en este periodo.» dice «Tienes pendiente el derecho de matrícula (S/ 120.00). Págalo para matricularte en {siguiente}.»
(`text-peligro`, monto de `DERECHO_MATRICULA`) con el enlace «Ir a Deudas y pagos» a `/deudas`. Sin deuda, el texto de
siempre. Prueba nueva en `mi-matricula.test.tsx`; el estado queda anotado en `muestras/lienzo/espacio-estudiante.html`
(el lienzo no lo dibuja). El OpenAPI cambió solo en un texto: la descripción del `503` de `GET /yo` (sin periodo de
matrícula, sin concepto o sin códigos libres); `schema.d.ts` se regeneró y solo cambia ese comentario, sin tipos nuevos.

## Por qué
Con el backend, el estudiante nuevo nace con la deuda del derecho de matrícula y debe pagarla para matricular el primer
ciclo; el inicio le dice qué hacer (RF-16, RF-35). Matrícula ya tenía sus tres señales: no se añade otra.

## Riesgo
Bajo: solo cambia un texto y un enlace de una tarjeta. Si la deuda pendiente no fuera la de matrícula, el aviso la
nombraría igual (el monto y la alerta de la barra ya son fijos, SYSTEM-DESIGN §1).
