# feat: el rol se define en Clerk y el registro se crea solo en el primer ingreso

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/61
- **Spec:** 2026-12-13-rol-en-clerk.md

## Qué cambió
`PuertaAcceso`: el aviso del `403` de `/api/v1/yo` pasa de «Tu cuenta no tiene acceso.» a «No pudimos darte acceso al SGA con esta cuenta. Pide a quien administra el SGA que revise tu rol y tu correo institucional, y vuelve a ingresar.»; mismo botón («Cerrar sesión») y mismo
estilo. Se ajusta el texto en `docs/ARCHITECTURE.md`.

## Por qué
Ahora el rol se escribe en Clerk y la API crea el registro en el primer ingreso (spec del backend). El mismo `403` sale por
sin rol, rol distinto, correo no verificado, fuera de dominio, correo ya existente o `sub` ajeno; el texto anterior
(«aún no tiene un rol asignado») engañaba en la mayoría. El nuevo manda a revisar rol y correo.

## Riesgo
Bajo: solo cambia un texto, aprobado por el director. La API no dice el motivo del `403`, así que el texto no lo distingue.
