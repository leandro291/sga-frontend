# feat: el ingreso se ve sobre la fortaleza del Callao

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/42
- **Spec:** build normal

## Qué cambió
- `/ingresar`: ilustración de la Fortaleza del Real Felipe (SVG propio, `features/auth/components/fondo-fortaleza.tsx`),
  con la marca, el título y el formulario de Clerk centrados y la mesa de ayuda pequeña al pie.
- Se quitan los comunicados (y `utils/comunicados.ts`) y el periodo académico.
- Tarjeta de Clerk más compacta: 400 px, sombra, menos relleno y campos de 48 px.

## Por qué
El director eligió este fondo. El sistema es de todos los periodos.

## Riesgo
El formulario y su flujo no cambian. Entre unos 460 y 1023 px de ancho (tabletas) el dibujo del celular se recorta por
arriba: la bandera y las cimas de los torreones no se ven. Capturas solo en Chrome de escritorio.
