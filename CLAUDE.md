# sga-frontend

SPA de la intranet SGA (React 19 + Vite + TypeScript + Tailwind v4) que consume la API de `sga-backend`.
Instalación y requisitos: `docs/SETUP.md`.

## Documentos

Lee solo el que necesites; no se cargan solos.

- `docs/SETUP.md`: al instalar, correr los comandos de calidad o revisar la configuración inicial.
- `docs/ARCHITECTURE.md`: al crear una feature o tocar capas, rutas, datos, Clerk o `biome.json`.
- `docs/DESIGN-SYSTEM.md`: al escribir estilos o pantallas (tokens, tamaños, reglas de contenido).
- [SYSTEM-DESIGN del backend](https://github.com/leandro291/sga-backend/blob/develop/docs/SYSTEM-DESIGN.md): requisitos y flujos.
- `changelog/`: una entrada por PR (plantilla en `../docs/PLANTILLA-CHANGELOG.md`).
- Mapa de documentos comunes (specs, agentes, diseño): `../CLAUDE.md`, que ya se carga solo.

## Comandos

```bash
pnpm dev         # Vite en http://localhost:5173
pnpm build       # tsc -b && vite build
pnpm lint        # biome check . (no revisa Markdown)
pnpm typecheck   # tsc -b
pnpm test        # vitest run (jsdom + MSW)
pnpm gen:api     # regenera src/lib/api/schema.d.ts; exige el backend en http://localhost:8000
```

CI (`.github/workflows/ci.yml`) corre `lint`, `typecheck` y `test` en cada PR.

## Arquitectura

Flujo unidireccional `shared → features → app`, con alias `@/` → `src/`; Biome lo hace cumplir con
`noRestrictedImports` (no detecta un `../../otra-feature` relativo). Capas y árbol: `docs/ARCHITECTURE.md`.

Datos: `src/lib/api/client.ts` exporta `fetchClient` (openapi-fetch) y `$api` (openapi-react-query), tipados con
`schema.d.ts`. Cada feature los usa en `api/use-*.ts`. `src/features/salud` es el ejemplo completo
(hook, componente y prueba). `src/config/env.ts` valida las variables `VITE_*` con Zod al arrancar.

## Cosas no obvias

- **TypeScript fijado en `~5.9`**: openapi-typescript no funciona con TS 7. No lo subas.
- **Archivos generados y versionados, no se editan a mano**: `src/app/routeTree.gen.ts` (plugin del router, al
  correr `dev`/`build`) y `src/lib/api/schema.d.ts` (`pnpm gen:api`). Biome los ignora.
- **MSW se enciende al cargar `src/testing/setup.ts`**, no en `beforeAll`: openapi-fetch guarda
  `globalThis.fetch` al crear el cliente y MSW debe parchearlo antes. Con `onUnhandledFrame: 'error'`, toda
  petición sin handler falla la prueba; los handlers se añaden con `server.use(...)` en cada test.
- **Estilos**: clases de función del tema (`bg-accion`, `text-marino`, `text-texto-2`…) y tokens de letra
  (`text-13`) en vez de `text-sm` o `text-[13px]`; las de shadcn (`bg-primary`…) solo dentro de
  `src/components/ui` (aún no creado) y la capa `@layer base` de `src/index.css`, que genera shadcn. Detalle en `docs/DESIGN-SYSTEM.md`.
- **Entorno**: `.env` está ignorado; solo se versiona `.env.example` (hoy solo `VITE_API_URL`). Las pruebas
  fijan `VITE_API_URL` en `vite.config.ts`.
- **`GET /api/v1/salud` responde 503 con cuerpo** (`{ api, base_datos: 'error' }`) si la BD cae: openapi-fetch
  lo entrega en `error`, no en `data`. Un fallo de red también llega en `error`, sin ese cuerpo.
