# feat: esqueleto del frontend

- **Fecha:** 2026-12-06
- **PR:** https://github.com/leandro291/sga-frontend/pull/2
- **Spec:** 2026-12-06-esqueleto-front.md

## Qué cambió
- Proyecto Vite 8 + React + TypeScript con pnpm; TanStack Router (rutas por archivos) y TanStack Query.
- Tailwind v4 con el tema cobalto y Atkinson Hyperlegible Next; shadcn inicializado.
- Biome con la regla de capas `shared → features → app`; también detecta imports profundos.
- Variables de entorno validadas con Zod y cliente tipado de la API (`schema.d.ts` generado del backend).
- Página de inicio «Estado del sistema» (feature `salud`): muestra si la API y la base de datos responden.
- 2 pruebas con Vitest y MSW; CI de GitHub Actions (`lint`, `typecheck`, `test`) con permisos de solo lectura.

## Por qué
Dejar la SPA lista para construir pantallas y probar que front y back están conectados.

## Riesgo
TypeScript queda en 5.9 porque `openapi-typescript` no funciona con la 7. Depende de `sga-backend` (spec gemelo).
