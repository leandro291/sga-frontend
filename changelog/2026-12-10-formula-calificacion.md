# feat: Fórmula de calificación del docente (6.1, front)

- **Fecha:** 2026-12-10
- **PR:** https://github.com/leandro291/sga-frontend/pull/27
- **Spec:** 2026-12-10-formula-calificacion.md

## Qué cambió
- Ruta `/notas` («Registro de Notas»): el menú, la portada del docente y la alerta «Plazo de notas» la abren.
- Feature `registro-notas`: el docente elige una sección del periodo en curso, cambia los pesos, agrega o quita
  evaluaciones, ve la vista previa del promedio final y guarda (`GET` y `PUT /api/v1/secciones/{id}/formula`).
- «Guardar fórmula» se activa solo con cambios que sumen 100 %. Las unidades publicadas o vencidas van desactivadas. Si el
  servidor rechaza el guardado, se muestra su texto, se vuelve a leer la fórmula y el borrador se conserva (menos en
  las unidades que se hayan cerrado, que muestran lo guardado). Sin conexión, el aviso sale en español.
- «Volver a la fórmula original» deja 4 × 25 % sin guardar.
- En el celular, la misma pantalla con la tabla compacta.
- `schema.d.ts` y `routeTree.gen.ts` regenerados; `muestras/lienzo/formula-calificacion.html` con el fragmento del lienzo.
- En `router.test.tsx`, la portada del docente ya espera el enlace «Notas» (antes salía atenuado).

## Por qué
Tarjeta 6.1 (RF-21). Quedan fuera registrar notas (6.2), publicarlas (6.3) y la fórmula que ve el estudiante (8.1).

## Riesgo
Bajo: pantalla nueva. Necesita el backend de la misma tarjeta (`sga-backend`, rama `feature/formula-calificacion`). La 4.3
(PR #26) ya está en `develop` y la rama la integra. Falta la revisión a mano con sesión real de Clerk (F4).
