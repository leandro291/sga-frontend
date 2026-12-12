# feat: plan académico del estudiante (9.1, frontend)

- **Fecha:** 2026-12-12
- **PR:** https://github.com/leandro291/sga-frontend/pull/39
- **Spec:** 2026-12-12-plan-academico-front.md

## Qué cambió
- `/plan` («Plan Académico», estudiante): banda marino «Plan Académico · {plan}» con chip Vigente e «Imprimir plan», tabla de planes
  de la carrera con «Tu plan», cabecera «Ingreso · Ciclo actual · Sede» (formato «05 - Quinto») y el resumen que manda el servidor
  (cursos y créditos aprobados, créditos electivos y promedio ponderado).
- Pestaña «Cursos del plan»: tabla agrupada por ciclos plegables (abre el actual; con filtro se abren los que coinciden), filtro por
  estado con conteo, búsqueda por código o nombre sin tildes, «Quitar filtros» y «Expandir/Contraer todos». Los cuatro estados usan
  `ChipEstado` (tono nuevo `habilitado`).
- Detalle del curso: panel a la derecha desde `xl` y hoja inferior por debajo; mensaje según el estado («Aprobado con 15 en el
  periodo 2025B», «Ya aprobaste sus requisitos» con enlace a `/matricula`, «Te falta aprobar …»), «Requisitos» y «Es requisito de»
  (se arma invirtiendo `requisitos`) como botones que cambian el curso.
- Pestaña «Equivalencias con el plan 2026» (con su conteo; sin `equivalencias` no sale): equivalente, tipo (Directa, Por contenido,
  Sin equivalencia) y «Tu situación» tomada del estado del curso. ISEG206 dice «Sin equivalente en el plan 2026».
- Celular: tira de ciclos con marca de estado, «Ciclo actual» y una tarjeta por curso; sin planes, filtros ni pestañas.
- «Imprimir plan» llama a `window.print()`: la hoja (título, alumno, código, plan, promedio ponderado y tabla por ciclo) sale solo al
  imprimir y el resto de la página lleva `print:hidden`.
- La ventana «Plan Académico» del menú y del buscador abre `/plan`. Feature nueva `plan-academico`. `schema.d.ts` regenerado desde
  el OpenAPI de la rama `feature/plan-academico` de `sga-backend`; muestra `muestras/lienzo/plan-academico.html`.

## Por qué
Tarjeta 9.1 (RF-06 a RF-09, RF-28 y RF-29): el alumno ve su avance en el plan y puede imprimirlo.

## Diferencias con el lienzo
- El lienzo no dibuja un resumen de cursos aprobados. El backend cuenta `cursos_total` y `cursos_aprobados` solo con obligatorios
  (Alejandra: 26 de 61; los 5 electivos van aparte, en créditos: 0 de 9) y así se muestra («Cursos obligatorios aprobados»). El lienzo
  cuenta los 66 cursos en «Todos» y en la pestaña, y aquí esos conteos salen de `cursos[]` (66), como el lienzo. No se tocó el backend.
- Con el seed hay 5 habilitados (ISEE304, ISEE406 y los sin requisitos ISEE6E1, ISEE904 e ISEE1003), no solo los dos del lienzo, y 66
  filas de equivalencias (65 con equivalente más ISEG206), no las 10 del lienzo.
- Sin «Ver mis notas», sin «2026B» ni «matrícula 2027A» fijos, sin «se convalida» ni «se reconoce como electivo» en «Tu situación»
  (ninguna regla del servidor los respalda) y sin visor PDF: ver la cabecera de la muestra.
- El buscador de cursos mide 44 px de alto (el lienzo, 40 px): objetivo táctil de 44 px.
- «Pendiente» conserva el icono de punto de `ChipEstado`; el lienzo dibuja un candado.
- El tipo de hora lectiva del detalle («Teórico-Práctico», etc.) lo deriva `tipoDeHoras` de las horas semanales T/P/L; el servidor no manda el tipo.

## Riesgo
Bajo: solo lectura. Necesita `GET /api/v1/estudiante/plan-academico` del backend (misma tarjeta). Pueden chocar `catalogo.ts`,
`router.test.tsx`, `ARCHITECTURE.md`, `CLAUDE.md`, `routeTree.gen.ts` y `schema.d.ts` con las ramas de 8.1 y 8.2 (los generados se
regeneran tras rebasar). Falta la revisión a mano con una sesión real de Clerk y el seed (1440, 1024 y 390 px, solo teclado, vista
previa de impresión); `HojaCurso` repite el `<dialog>` de `HojaClase` (`horarios`).
