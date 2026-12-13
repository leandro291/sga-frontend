# feat: pulido en el celular

- **Fecha:** 2026-12-12
- **PR:** pendiente
- **Spec:** `docs/specs/2026-12-12-pulido-movil-front.md`

## Qué cambió
- En pantallas táctiles, todo campo mide 16 px: tocar un campo ya no debería hacer zoom en iPhone.
- Los botones y las marcas de asistencia se encogen un poco al presionarlos.
- Las hojas, confirmaciones y el visor de PDF entran con animación; con «reducir movimiento», sin ella.
- Barra del navegador en marino (`theme-color`).
- Fuente de respaldo ajustada para que el texto no salte al llegar la fuente.
- «Cargando…» fuera de tarjetas reserva el 60 % del alto de la pantalla.
- Calificaciones, Mis secciones (docente) y Asistencia parten los nombres largos en vez de desplazar la tabla.
  Muestra nueva: `muestras/nombres-largos.html`.

## Por qué
La intranet debe sentirse bien en el teléfono.

## Riesgo
Medido solo en Chrome de escritorio con táctil emulado: falta probar en iPhone y Android. `theme-color` puede no verse
en iPhone con iOS 26. La cara Roboto se midió con la Roboto de Linux, no con la de Android.
