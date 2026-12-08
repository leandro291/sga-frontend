# fix: sube el contraste del borde de los campos

- **Fecha:** 2026-12-08
- **PR:** https://github.com/leandro291/sga-frontend/pull/7
- **Spec:** build normal

## Qué cambió
- `src/index.css`: `--color-borde-campo` pasa de `#c2c8da` a `#858ea8`, como en la tarjeta 0.2 del lienzo.
- `docs/DESIGN-SYSTEM.md`: la tabla de tokens muestra el valor nuevo.

## Por qué
El borde de un campo debe contrastar al menos 3:1 con su fondo; `#c2c8da` no llegaba.

## Riesgo
Ninguno: solo cambia el color del borde de los campos.
