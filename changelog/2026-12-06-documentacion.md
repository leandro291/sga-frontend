# docs: documentación del frontend

- **Fecha:** 2026-12-06
- **PR:** https://github.com/leandro291/sga-frontend/pull/4
- **Spec:** 2026-12-06-documentacion-front.md

## Qué cambió
- `docs/ARCHITECTURE.md`: capas, árbol de `src`, features y su módulo del backend, decisiones con su motivo y plan de Clerk.
- `docs/DESIGN-SYSTEM.md`: tokens, fuente, tamaños, reglas de contenido y uso con Tailwind y shadcn.
- `docs/SETUP.md`: sin el árbol, el tema ni el bloque de Biome, que ahora viven en los documentos nuevos.
- `src/index.css`: tokens `--text-12` a `--text-20` y `--spacing`; ninguna pantalla los usa todavía.
- `src/index.css`: `@source not` excluye `docs/`, `changelog/` y `CLAUDE.md` del escaneo de Tailwind; el CSS compilado baja de 12,2 kB a 9,4 kB.
- `docs/SETUP.md` al día: `.env.example` solo con `VITE_API_URL`, enlace a `vite.config.ts`, sin `pnpm e2e`, CI existente y columna Estado (instalado/pendiente) en las dependencias.
- Regla de clases: la excepción de shadcn incluye la capa `@layer base` de `src/index.css` (`DESIGN-SYSTEM.md` y `CLAUDE.md`); `ARCHITECTURE.md` suma `main.tsx` al árbol.
- `CLAUDE.md` con los enlaces a los documentos nuevos y `changelog/` con esta entrada y la del esqueleto.
- `CLAUDE.md` recortado de 53 a 27 líneas (comandos, arquitectura, cosas no obvias y mapa de documentos; el detalle vive en `docs/`).
- `docs/SETUP.md`: fila de `cn` (^0.5.2, reemplaza a `clsx` + `tailwind-merge`, usado en `src/lib/utils.ts`) en las dependencias.
- `CLAUDE.md` autónomo: ya no remite a archivos de la raíz.

## Por qué
Las decisiones del front estaban en el Drive, que ya no es accesible; ahora quedan en el repo, cada dato en un solo lugar.

## Riesgo
Bajo: solo documentación, tokens de CSS sin uso y exclusiones de escaneo; las clases de la pantalla de salud siguen en el CSS compilado.
