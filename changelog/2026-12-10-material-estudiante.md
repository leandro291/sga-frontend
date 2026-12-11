# feat: sílabo y material del estudiante (4.3, front)

- **Fecha:** 2026-12-10
- **PR:** https://github.com/leandro291/sga-frontend/pull/26
- **Spec:** 2026-12-10-material-estudiante.md

## Qué cambió
- Ruta `/material` (solo lectura): la alumna elige uno de sus cursos, descarga el sílabo y ve el material de las 16
  semanas. El curso va en la URL (`?curso=ISEE504`). «Sílabo y material» pasa a ser enlace en su menú.
- `SelectorSeccion` sirve también para sus cursos (con docente); `MaterialSemanas` sin edición dice «Descargar sílabo» o
  «Sin sílabo publicado». La pantalla del docente no cambia.
- Accesos nuevos: «Mis Cursos» (botón en la banda; enlaces en la fila y la tarjeta del periodo en curso) y «Ver sílabo y
  material» en el detalle de una clase de «Programación Horaria».
- `schema.d.ts` y `routeTree.gen.ts` regenerados; fragmentos del lienzo en `muestras/lienzo/`.

## Por qué
Tarjeta 4.3 (RF-37 sílabos, RF-38 materiales y RF-02 cada quien ve lo suyo).

## Riesgo
Necesita el backend de la rama `feature/material-estudiante` de `sga-backend`. Sin probar contra el backend, Cloudinary
ni una sesión real de Clerk.
