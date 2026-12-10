# feat: material de clase del docente (7.2, front)

- **Fecha:** 2026-12-10
- **PR:** https://github.com/leandro291/sga-frontend/pull/24
- **Spec:** 2026-12-10-material-clase-front.md

## Qué cambió
- Ruta `/material-clase` y «Material de clase» pasa a ser enlace en el menú del docente.
- Feature `material-clase`: selector de sección y `MaterialSemanas` (cabecera del curso, tira S1–S16, filtros, búsqueda y
  4 unidades plegables con sus semanas), en escritorio y celular.
- El docente sube o reemplaza el sílabo, agrega un archivo, un enlace o una grabación a una semana, cambia el título y
  quita un material (con confirmación). Los errores del servidor salen en su campo o en un aviso.
- Subida multipart con el `bodySerializer` de `openapi-fetch`; `schema.d.ts` y `routeTree.gen.ts` regenerados.
- Muestra `muestras/material-semanas.html` y su fragmento del lienzo.

## Por qué
Tarjeta 7.2 (RF-37 sílabos y RF-38 materiales). Queda fuera la vista del estudiante (4.3), «N alumnos», la duración de
las grabaciones y las páginas del sílabo.

## Riesgo
Pantalla nueva. Necesita el backend de la rama `feature/material-clase` de `sga-backend`. Sin probar contra el backend,
Cloudinary ni una sesión real de Clerk. Conflictos probables con `feature/secciones-alumnos`: `catalogo.ts`,
`router.test.tsx`, `ARCHITECTURE.md` y los dos generados (se regeneran).
