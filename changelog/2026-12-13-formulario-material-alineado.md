# fix: el formulario «Agregar material» y el del sílabo cuadran

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/54
- **Spec:** build normal

## Qué cambió
- «Tipo», «Título» y «Archivo» o «Enlace» quedan con las etiquetas en la misma línea y los controles en la misma línea, todos de 48 px, con o sin mensaje de error; «Publicar» y «Cancelar» quedan en la línea de los controles. El panel pasa de `items-end` a `items-start` y los botones llevan arriba un relleno del alto de una etiqueta más 8 px desde `sm` (`sm:pt-[calc(1lh+--spacing(2))]`). La línea de error sigue siempre montada para el lector de pantalla.
- Campo de archivo: `h-12`, botón «Seleccionar archivo» o «Examinar» con estilo (`file:`) y `text-15` (antes `cn` lo quitaba). La columna del archivo y del enlace mide `w-104` (416 px): con menos, el navegador corta el texto nativo por el medio. Si la fila no alcanza (menos de ~1600 px de pantalla), el archivo y los botones pasan juntos a una fila de abajo.
- Por debajo de `lg`: en el celular (390 px) no cambia la disposición (el campo mide 2 px menos, el botón nativo tiene estilo y los botones siguen en su propia fila). En el sílabo, entre 640 y ~788 px, los botones pasan de estar al lado del campo a una fila propia. En tableta (800 px), en el material el archivo y los botones bajan juntos de la fila del título a la de abajo; cuando los botones van al lado del archivo (material y sílabo) quedan en la línea del control. Entre 640 px y el ancho en que caben al lado, los botones en su propia fila quedan a 38 px del campo (antes 24).

## Por qué
Pedido del director: en escritorio las etiquetas salían a tres alturas, los campos no empezaban en la misma línea y el texto nativo del archivo se cortaba en medio.

## Riesgo
Bajo: solo clases de interfaz; sin cambios de datos ni de API. Por debajo de ~1600 px el archivo y los botones bajan a una segunda fila (antes iban en la primera, con el texto cortado).
