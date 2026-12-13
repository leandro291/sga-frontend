# feat: el rol se define en Clerk y el registro se crea solo en el primer ingreso

- **Fecha:** 2026-12-13
- **PR:** pendiente
- **Spec:** 2026-12-13-rol-en-clerk.md

## Qué cambió
`PuertaAcceso`: el aviso del `403` de `/api/v1/yo` pasa de «Tu cuenta no tiene acceso.» a «Tu cuenta aún no tiene un rol
asignado. Pide a quien administra el SGA que te lo asigne y vuelve a ingresar.»; mismo botón («Cerrar sesión») y mismo
estilo. Se ajusta el texto en `docs/ARCHITECTURE.md`.

## Por qué
Ahora el rol se escribe en Clerk y la API crea el registro en el primer ingreso (spec del backend): un `403` casi siempre
es una cuenta sin rol asignado.

## Riesgo
Bajo: solo cambia un texto. El mismo `403` también sale por rol distinto al registrado o correo no válido; el texto no lo
distingue (la API no dice el motivo).
