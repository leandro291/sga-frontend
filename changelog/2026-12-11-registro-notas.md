# feat: Registro de Notas del docente (6.2, front)

- **Fecha:** 2026-12-11
- **PR:** https://github.com/leandro291/sga-frontend/pull/29
- **Spec:** Sin spec (corrección de hallazgos del reviewer)

## Qué cambió
- `/notas` tiene dos pestañas: «Notas por alumno» (la inicial) y «Fórmula de calificación» (la 6.1). Las dos quedan montadas:
  cambiar de pestaña no pierde lo escrito. Las pestañas se mueven con las flechas, Inicio y Fin.
- «Notas por alumno»: tabla con una columna por evaluación y `PROM FINAL`; solo las evaluaciones `editable` llevan campo. Notas de
  0 a 20 con hasta 2 decimales (coma o punto); vacío borra la nota. Filtros «Todos / Con notas pendientes / Por revisar», mensaje
  de estado, franja «Fórmula» con «Editar fórmula» y datos de la sección (periodo, curso, docente, plazo, notas registradas).
- «Guardar notas» (activo solo con cambios válidos) envía solo las celdas cambiadas (`PUT /api/v1/secciones/{id}/notas`). Si el
  servidor rechaza, muestra su texto, relee y conserva lo escrito (menos en las unidades que se hayan cerrado). Sin conexión, el
  aviso sale en español.
- «Exportar a Excel» (banda en escritorio, junto a «Guardar notas» en el celular) descarga `Notas_{curso}_{sección}.xlsx`.
- Chip de estado: «Borrador» con unidades abiertas, «Publicada» si todas lo están y «Cerrada» si alguna venció sin publicar.
- Celular: la misma pantalla con la tabla desplazable; periodo y sección van en la barra de título.
- `FormulaCalificacion` ya no trae su borde ni su título: el título es la pestaña.
- `schema.d.ts` regenerado con el backend de la misma tarjeta; `muestras/lienzo/notas-por-alumno.html` con el fragmento del
  lienzo y sus diferencias.
- Corrección de hallazgos del reviewer: la regla «aprueba con 11» pasa a `src/utils/notas.ts` (`NOTA_MINIMA` y `claseNota`, que
  antes vivía en `secciones-alumnos`) y la usan las dos features; la muestra del lienzo queda igual a lo aprobado (celda de 80 × 44 px,
  hasta 2 decimales, «Guardar notas»); la prueba de guardar espera al envío y no al valor del campo.

## Por qué
Tarjeta 6.2 (RF-22, RF-47): el docente registra las notas de la unidad vigente y las descarga. Quedan fuera publicar las notas
y el cierre del acta (6.3) y lo que ve el estudiante (8.1).

## Riesgo
Medio-bajo. Necesita el backend de la misma tarjeta (`sga-backend`, PR #34): sin él, la pantalla muestra «No se pudieron cargar
las notas». Se aparta del lienzo en decimales, botón «Guardar notas» y sin «Publicar» (detalle en la muestra; aprobado por el
director). En una corrida completa de `pnpm test`, `ingresar.test.tsx` falla a veces (intermitente, ajeno a este PR). Falta la revisión a mano con sesión real de Clerk y la vista en 1440 y 390 px: no se probó en un navegador con
sesión.
