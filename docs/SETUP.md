# SETUP · sga-frontend

Interfaz web del SGA: una SPA en React + Vite + TypeScript que consume la API de
[sga-backend](https://github.com/leandro291/sga-backend). En desarrollo se usa solo el servidor de Vite.
Cómo está organizado y por qué: [ARCHITECTURE.md](ARCHITECTURE.md). Colores, letra y espacios: [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

## 1. Requisitos

| Herramienta | Versión | Nota |
|---|---|---|
| Node.js | 24 LTS o más nuevo | Vite 8 exige `^20.19.0` o `>=22.12.0` |
| pnpm | la última estable | gestor de paquetes del proyecto |
| Git + GitHub CLI (`gh`) | recientes | ramas y PR |

## 2. Crear el proyecto (una sola vez)

```bash
pnpm create vite . --template react-ts   # dentro del repo clonado
pnpm install
pnpm dlx shadcn@latest init               # después de configurar Tailwind y el alias @
```

## 3. Dependencias

Se instalan cuando la primera feature las necesite (YAGNI). Esta es la lista decidida y para qué sirve cada una.

| Paquete | Para qué |
|---|---|
| `@tanstack/react-router` + `@tanstack/router-plugin` | rutas por archivos y tipadas |
| `@tanstack/react-query` | datos del servidor: caché, reintentos, estados de carga |
| `openapi-fetch` + `openapi-react-query` | cliente tipado de la API y hooks `$api.useQuery` |
| `openapi-typescript` (dev) | genera los tipos desde el OpenAPI de FastAPI |
| `tailwindcss` + `@tailwindcss/vite` | estilos (Tailwind v4, tokens en CSS) |
| shadcn/ui (CLI) | componentes base copiados en `src/components/ui` |
| `@tanstack/react-table` | tablas (notas, matrícula, reportes) |
| `react-hook-form` + `zod` + `@hookform/resolvers` | formularios y validación rápida en el cliente |
| `date-fns` | fechas |
| `@fullcalendar/react` (+ plugins) | calendario de horarios |
| `lucide-react` | iconos |
| `zustand` | estado global del cliente (solo preferencias de interfaz) |
| `@clerk/react` | inicio de sesión y sesión |
| `vitest` + `jsdom` + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` (dev) | pruebas unitarias y de componentes |
| `msw` (dev) | simular la API en pruebas |
| `@playwright/test` (dev) | pruebas de extremo a extremo |
| `@biomejs/biome` (dev) | linter y formateador |

## 4. Arquitectura de carpetas

El código solo se importa en una dirección, `shared → features → app`, y Biome lo hace cumplir. Árbol, capas,
features y reglas: [ARCHITECTURE.md](ARCHITECTURE.md).

## 5. Ejemplo: cómo se construye una pantalla

Cliente de la API, una sola vez en shared:

```ts
// src/lib/api/client.ts
import createFetchClient from 'openapi-fetch'
import createClient from 'openapi-react-query'
import { env } from '@/config/env'
import type { paths } from './schema' // generado con pnpm gen:api

export const fetchClient = createFetchClient<paths>({ baseUrl: env.VITE_API_URL })
export const $api = createClient(fetchClient)
```

Hook de la feature (solo datos):

```ts
// src/features/horarios/api/use-mi-horario.ts
import { $api } from '@/lib/api/client'

export function useMiHorario() {
  return $api.useQuery('get', '/api/v1/horarios/mio')
}
```

Componente de la feature (solo presentación):

```tsx
// src/features/horarios/components/mi-horario.tsx
import { useMiHorario } from '../api/use-mi-horario'

export function MiHorario() {
  const { data, isPending, error } = useMiHorario()
  if (isPending) return <p>Cargando horario…</p>
  if (error) return <p role="alert">No se pudo cargar el horario.</p>
  return (
    <ul>
      {data.map((clase) => (
        <li key={clase.id}>{clase.curso} · {clase.dia} {clase.inicio}</li>
      ))}
    </ul>
  )
}
```

La ruta compone la página:

```tsx
// src/app/routes/_auth/horario.tsx
import { createFileRoute } from '@tanstack/react-router'
import { MiHorario } from '@/features/horarios/components/mi-horario'

export const Route = createFileRoute('/_auth/horario')({ component: MiHorario })
```

## 6. Configuración inicial

**`vite.config.ts`**: el plugin del router va **antes** que `react()`.

```ts
/// <reference types="vitest/config" />
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      routesDirectory: './src/app/routes',
      generatedRouteTree: './src/app/routeTree.gen.ts',
    }),
    react(),
    tailwindcss(),
  ],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  test: { environment: 'jsdom', setupFiles: ['./src/testing/setup.ts'] },
})
```

**`tsconfig.json`**: alias `"paths": { "@/*": ["./src/*"] }` (lo pide shadcn).

**`.env.example`** (se versiona; `.env` no):

```
VITE_API_URL=http://localhost:8000
VITE_CLERK_PUBLISHABLE_KEY=
```

**Tema** (`src/index.css`): tokens de color, letra y espacio, y su conexión con shadcn, en [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

**Clerk**: `ClerkProvider` envuelve la app en `app/provider.tsx`, por fuera de `RouterProvider`, con
`publishableKey={env.VITE_CLERK_PUBLISHABLE_KEY}`. El token (`getToken()` de `useAuth`) se añade a cada
petición con un middleware de `openapi-fetch` (`Authorization: Bearer`). Detalle en [ARCHITECTURE.md](ARCHITECTURE.md#clerk-con-tanstack-router-por-construir).

**`biome.json`**: hace cumplir la regla de capas con `noRestrictedImports` por carpeta. Qué prohíbe y qué no detecta:
[ARCHITECTURE.md](ARCHITECTURE.md#cómo-se-hace-cumplir); la configuración vigente, en [`biome.json`](../biome.json).

## 7. Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | servidor de desarrollo de Vite (http://localhost:5173) |
| `pnpm build` | compila para producción |
| `pnpm lint` | `biome check .` |
| `pnpm typecheck` | `tsc -b` |
| `pnpm test` | `vitest run` |
| `pnpm e2e` | `playwright test` |
| `pnpm gen:api` | `openapi-typescript http://localhost:8000/openapi.json -o src/lib/api/schema.d.ts` |

## 8. Pruebas

- Un test mínimo por comportamiento nuevo: el más pequeño que falla si la lógica se rompe.
- Pruebas junto al código (`mi-horario.test.tsx`); mocks y handlers de MSW en `src/testing`.
- E2E en `e2e/` con Playwright y `@clerk/testing` para iniciar sesión.

## 9. Ramas, commits y CI

- `main` = producción, `develop` = desarrollo (por defecto). Cada cambio en `feature/<tema>` desde `develop`, PR a `develop`.
- Commits con Conventional Commits en español: `feat: agrega horario del estudiante`.
- CI (GitHub Actions, se crea con el esqueleto): en cada PR corre `lint`, `typecheck` y `test`.
- El flujo de trabajo con agentes (spec → developer → reviewer) está en `CLAUDE.md` de la carpeta `Proyecto-SGA`.
