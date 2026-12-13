# fix: el formulario «Agregar material» y el del sílabo cuadran

- **Fecha:** 2026-12-13
- **PR:** pendiente
- **Spec:** build normal

## Qué cambió
- «Tipo», «Título» y «Archivo» o «Enlace» quedan con las etiquetas en la misma línea y los controles en la misma línea, todos de 48 px, con o sin mensaje de error; «Publicar» y «Cancelar» quedan en la línea de los controles. El panel pasa de `items-end` a `items-start` y los botones llevan un tramo vacío del alto de una etiqueta (`lg:before:h-lh`). La línea de error sigue siempre montada para el lector de pantalla.
- Campo de archivo: `h-12`, botón «Seleccionar archivo» o «Examinar» con estilo (`file:`) y `text-15` (antes `cn` lo quitaba). La columna del archivo y del enlace mide `basis-104` (416 px): con menos, el navegador corta el texto nativo por el medio. Si la fila no alcanza (menos de ~1600 px de pantalla), el archivo y los botones pasan juntos a una fila de abajo.
- Celular (`max-lg`): sin cambios de disposición.

## Por qué
Pedido del director: en escritorio las etiquetas salían a tres alturas, los campos no empezaban en la misma línea y el texto nativo del archivo se cortaba en medio.

## Riesgo
Bajo: solo clases de interfaz; sin cambios de datos ni de API. Por debajo de ~1600 px el archivo y los botones bajan a una segunda fila (antes iban en la primera, con el texto cortado).
