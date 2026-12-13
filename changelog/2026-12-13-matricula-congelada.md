# feat: matrícula congelada hasta cerrar el periodo en curso (frontend)

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/55
- **Spec:** 2026-12-13-matricula-congelada.md

## Qué cambió
En `/matricula`, si la API devuelve `habilita_desde`, un aviso sobre la cabecera dice: «Tu matrícula {periodo} está en curso.
Podrás matricularte en el siguiente periodo desde el {fecha}, cuando se cierren las actas.» Casillas, «Matricular» y constancia
siguen como en cualquier matrícula completada. `schema.d.ts` regenerado (campo `habilita_desde` y el `409`).

## Por qué
Tras matricularse, el estudiante ve su matrícula congelada y no arma la del siguiente periodo hasta saber si aprobó.

## Riesgo
Bajo: solo interfaz y necesita el backend con `habilita_desde`. `schema.d.ts` se generó del OpenAPI de la app sin levantar
el servidor. La portada no cambia: sigue mostrando «Matrícula 2027A».
