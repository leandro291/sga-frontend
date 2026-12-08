# feat: campo de archivo compartido

- **Fecha:** 2026-12-08
- **PR:** https://github.com/leandro291/sga-frontend/pull/11
- **Spec:** 2026-12-08-cloudinary.md

## Qué cambió
- `src/components/campo-archivo.tsx`: `CampoArchivo` con etiqueta, `<input type="file" accept>` y validación rápida
  (formato, vacío y 50 MB) con los textos del lienzo; error con `aria-invalid`, `aria-describedby` y región viva, y
  borde discontinuo que pasa a 2 px `peligro`. Recibe `formatos`, `alCambiar(archivo | null)` y el `error` del servidor;
  no llama a la API. 4 pruebas.
- `muestras/campo-archivo`: los dos usos del lienzo, «Archivo» (PDF, PPTX, DOCX, XLSX o ZIP) y «Archivo PDF del sílabo».
- `muestras/lienzo/campo-archivo.html`: fragmento de `MaterialSemanas.dc.html` (`ms-file`, `ms-sil` y sus validaciones);
  `biome.json` ignora `muestras/lienzo`.
- Token `--text-14` (14 px, el error de un campo) en `index.css` y DESIGN-SYSTEM. ARCHITECTURE nombra `campo-archivo`.

## Por qué
El docente subirá el sílabo y su material (7.2); `MaterialSemanas` usará este campo dos veces.

## Riesgo
Ninguna pantalla lo usa todavía. El backend vuelve a validar: si los textos cambian allá, el `error` del servidor manda.
