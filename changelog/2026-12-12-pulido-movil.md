# feat: pulido en el celular

- **Fecha:** 2026-12-12
- **PR:** https://github.com/leandro291/sga-frontend/pull/41
- **Spec:** `docs/specs/2026-12-12-pulido-movil-front.md`

## Qué cambió
- En pantallas táctiles, todo campo mide 16 px: tocar un campo ya no debería hacer zoom en iPhone.
- En pantallas táctiles, los botones y las marcas de asistencia se encogen un poco al presionarlos; con ratón, no.
- Las hojas, confirmaciones y el visor de PDF entran con animación; con «reducir movimiento», sin ella.
- Barra del navegador en marino (`theme-color`).
- Fuente de respaldo ajustada para que el texto no salte al llegar la fuente.
- «Cargando…» fuera de tarjetas reserva el 60 % del alto de la pantalla.
- Calificaciones, Mis secciones (docente) y Asistencia parten los nombres largos en vez de desplazar la tabla.
  Muestra nueva: `muestras/nombres-largos.html`.

## Antes (medido en las muestras)
- Sin Google Fonts, el respaldo (`system-ui`) era 4 a 5,5 % más ancho y en peso 700 pasaba de 5 a 6 líneas. Ahora, con
  el mismo texto de prueba, difiere 1,2 % como máximo y mantiene las líneas en los pesos 400 a 700; el 800 queda fuera
  (llega a 4 %). Con otros textos las cifras cambian y puede sumarse una línea.
- A 1440 px se desplazaban de lado las tablas de Calificaciones (1586 px en 1374), Mis secciones del docente (1282 en
  862) y Asistencia (1506 en 1374). La de Secciones y alumnos ya cabía y no se tocó.

## Por qué
La intranet debe sentirse bien en el teléfono.

## Riesgo
Medido solo en Chrome de escritorio con táctil emulado: falta probar en iPhone y Android. `theme-color` puede no verse
en iPhone con iOS 26. La cara Roboto se midió con la Roboto de Linux, no con la de Android.
