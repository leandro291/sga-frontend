# sga-frontend

SPA de la intranet SGA (React 19 + Vite + TypeScript + Tailwind v4) que consume la API de `sga-backend`.
Instalación y requisitos: `docs/SETUP.md`.

## Documentos

Lee solo el que necesites; no se cargan solos.

- `docs/SETUP.md`: al instalar, correr los comandos de calidad o revisar la configuración inicial.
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

Flujo unidireccional `shared → features → app`, con alias `@/` → `src/`:

- **shared** (`components`, `hooks`, `lib`, `types`, `utils`, `config`, `stores`): no importa de `features` ni de `app`.
- **features**: importan de shared; nunca de `app` ni de otra feature.
- **app** (`src/app`): rutas de TanStack Router por archivos (`app/routes`) y proveedores; aquí se juntan las features.

Biome lo hace cumplir con `noRestrictedImports` en `biome.json`. Solo lee el texto del import: un
`../../otra-feature` relativo no lo detecta.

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
- **Estilos**: usa las clases de función del tema (`bg-accion`, `text-marino`, `text-texto-2`, `text-peligro`…);
  los tokens viven en `src/index.css`. Las clases/variables de shadcn (`bg-primary`…) solo dentro de
  `src/components/ui` (aún no creado).
- **Entorno**: `.env` está ignorado; solo se versiona `.env.example` (hoy solo `VITE_API_URL`). Las pruebas
  fijan `VITE_API_URL` en `vite.config.ts`.
- **`GET /api/v1/salud` responde 503 con cuerpo** (`{ api, base_datos: 'error' }`) si la BD cae: openapi-fetch
  lo entrega en `error`, no en `data`. Un fallo de red también llega en `error`, sin ese cuerpo.
