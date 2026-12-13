# feat: PROM FINAL en vivo en Registro de Notas (frontend)

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/52
- **Spec:** 2026-12-13-promedio-en-vivo-notas-front.md

## Qué cambió
En «Notas por alumno», al escribir una nota válida el `PROM FINAL` de esa fila cambia al instante y se marca «Provisional» (más
«hasta guardar las notas» para lectores de pantalla). Lo calcula `utils/promedio.ts` (`promedioDe`, `promediosPrevios`) con la regla
del backend, en enteros de centésimas y mitad hacia arriba. El estado del pie dice «Cambios sin guardar. El PROM FINAL de esas filas
es provisional.». Con un campo inválido, sin cambios o tras guardar, se muestra el valor del servidor. Los datos de prueba
(`GUARDADAS`, `CERRADAS`, `ACTA_CERRADA`, `VENCIDA_SIN_PUBLICAR`) ahora cumplen la regla.

## Por qué
El docente no veía el efecto de una nota en el promedio hasta pulsar «Guardar notas».

## Riesgo
Bajo: solo vista previa, no se guarda nada. La regla está duplicada del backend (reglas 10 y 11): un cambio allí pide actualizar
`promedio.ts` y sus pruebas espejo de `test_service.py`.
