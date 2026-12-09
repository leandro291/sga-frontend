# feat: matrícula, cursos habilitados y borrador

- **Fecha:** 2026-12-08
- **PR:** [#14](https://github.com/leandro291/sga-frontend/pull/14)
- **Spec:** 2026-12-08-matricula-borrador.md

## Qué cambió
- `schema.d.ts` regenerado con `GET` y `PUT /api/v1/matricula` (trae también los endpoints de material y verificar, que
  faltaban en el archivo versionado).
- Feature `matricula`: `useMatricula` (con el código HTTP en `error.cause`) y `useGuardarBorrador` (la respuesta del
  `PUT` reemplaza la caché).
- `CabeceraMatricula`: 8 datos en escritorio y 4 en el celular; plazo y ciclo formateados sin `date-fns`.
- `CursosHabilitados`: tabla en escritorio y tarjetas en el celular con todos los cursos sin aprobar. Marcar un curso o
  cambiar la sección de uno marcado guarda la lista completa; la sección de un curso sin marcar no se guarda hasta
  marcarlo. Sección llena y no elegida, desactivada. Error del `PUT`: aviso «No se pudo guardar la matrícula» con el
  `detail`.
- `ChipEstado`: tonos `elegido` y `bloqueado`, con su muestra.
- Ruta `/matricula` con banda, barra de título y chip «Borrador» o «Completada»; `404` → «No hay matrícula abierta.».
  El menú la enlaza.
- Fragmento del lienzo en `muestras/lienzo/matricula.html`.

## Por qué
Tarjeta 3.1: el estudiante elige cursos y secciones y su elección queda como borrador (primera mitad de RF-16 y RF-20).

## Riesgo
Alejandra ve 35 filas y solo 6 se eligen; en el celular, 35 tarjetas. Si molesta, plegar los ciclos siguientes.
