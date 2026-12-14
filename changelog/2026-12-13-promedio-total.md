# fix: el PROM FINAL provisional divide entre el peso total del curso (frontend)

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/64
- **Spec:** build normal

## Qué cambió
`utils/promedio.ts` (`promedioDe`) sigue la regla nueva del backend: `Σ(peso·nota)` entre el peso de todas las evaluaciones,
lo que falta vale 0 y cada nota escrita cuenta aunque su unidad esté incompleta. Datos de prueba y pruebas ajustados.

## Por qué
La vista previa del docente debe dar lo mismo que el servidor.

## Riesgo
Bajo: solo vista previa. Requiere el backend con la misma regla (`sga-backend`, rama `fix/promedio-total`).
