# docs: documentación del frontend

- **Fecha:** 2026-12-06
- **PR:** https://github.com/leandro291/sga-frontend/pull/4
- **Spec:** 2026-12-06-documentacion-front.md

## Qué cambió
- `docs/ARCHITECTURE.md`: capas, árbol de `src`, features y su módulo del backend, decisiones con su motivo y plan de Clerk.
- `docs/DESIGN-SYSTEM.md`: tokens, fuente, tamaños, reglas de contenido y uso con Tailwind y shadcn.
- `docs/SETUP.md`: sin el árbol, el tema ni el bloque de Biome, que ahora viven en los documentos nuevos.
- `src/index.css`: tokens `--text-12` a `--text-20` y `--spacing`; ninguna pantalla los usa todavía.
- `CLAUDE.md` con los enlaces a los documentos nuevos y `changelog/` con esta entrada y la del esqueleto.

## Por qué
Las decisiones del front estaban en el Drive, que ya no es accesible; ahora quedan en el repo, cada dato en un solo lugar.

## Riesgo
Ninguno: solo documentación y tokens de CSS sin uso.
