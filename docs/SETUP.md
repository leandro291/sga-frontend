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
| Docker | reciente (probado con 29.9) | opcional: solo para construir la imagen (§7) |

## 2. Crear el proyecto (una sola vez)

```bash
pnpm create vite . --template react-ts   # dentro del repo clonado
pnpm install
pnpm dlx shadcn@latest init               # después de configurar Tailwind y el alias @
```

## 3. Dependencias

Esta es la lista **decidida** (el stack), no lo que ya hay en `package.json`: la columna Estado marca qué está instalado.
Lo pendiente se instala cuando la primera feature lo necesite (YAGNI).

| Paquete | Para qué | Estado |
|---|---|---|
| `@tanstack/react-router` + `@tanstack/router-plugin` | rutas por archivos y tipadas | instalado |
| `@tanstack/react-query` | datos del servidor: caché, reintentos, estados de carga | instalado |
| `openapi-fetch` + `openapi-react-query` | cliente tipado de la API y hooks `$api.useQuery` | instalado |
| `openapi-typescript` (dev) | genera los tipos desde el OpenAPI de FastAPI | instalado |
| `tailwindcss` + `@tailwindcss/vite` | estilos (Tailwind v4, tokens en CSS) | instalado |
| shadcn/ui (CLI) | componentes base copiados en `src/components/ui` | instalado (sin componentes aún) |
| `cn` | helper de clases (paquete de shadcn-ui que reemplaza a `clsx` + `tailwind-merge`), en `src/lib/utils.ts` | instalado |
| `@tanstack/react-table` | tablas (notas, matrícula, asistencia); API de v9 (`useTable`, `tableFeatures`) | instalado |
| `react-hook-form` + `zod` + `@hookform/resolvers` | formularios y validación rápida en el cliente | `zod` instalado; el resto **pendiente** |
| `date-fns` | fechas | **pendiente** |
| `@fullcalendar/react` (+ plugins) | calendario de horarios | **descartado**: el horario es una grilla propia de Tailwind (`src/components/horario-semanal.tsx`) |
| `lucide-react` | iconos | **pendiente** |
| `zustand` | estado global del cliente (solo preferencias de interfaz) | **pendiente** |
| `@clerk/react` | inicio de sesión y sesión; el formulario de `/ingresar` es propio (`useSignIn`) | instalado |
| `vitest` + `jsdom` + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` (dev) | pruebas unitarias y de componentes | instalado, salvo `user-event` (**pendiente**) |
| `msw` (dev) | simular la API en pruebas | instalado |
| `@playwright/test` (dev) | pruebas de extremo a extremo | **pendiente** |
| `@biomejs/biome` (dev) | linter y formateador | instalado |

## 4. Arquitectura de carpetas

El código solo se importa en una dirección, `shared → features → app`, y Biome lo hace cumplir. Árbol, capas, features y reglas: [ARCHITECTURE.md](ARCHITECTURE.md).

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

**`vite.config.ts`**: ver [`vite.config.ts`](../vite.config.ts). Lo esencial: el plugin del router va **antes** que `react()`.

**`tsconfig.json`**: alias `"paths": { "@/*": ["./src/*"] }` (lo pide shadcn).

**`.env.example`** (se versiona; `.env` no):

```
VITE_API_URL=http://localhost:8000
VITE_CLERK_PUBLISHABLE_KEY=
```

`VITE_CLERK_PUBLISHABLE_KEY` es obligatoria: sin ella (o si no empieza con `pk_`) la app no arranca y Zod la nombra.

**Tema** (`src/index.css`): tokens de color, letra y espacio, y su conexión con shadcn, en [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

**Clerk** (se instaló a mano con `pnpm add`, sin `clerk init` ni `clerk env pull`). Pasos manuales, una vez:

1. Dashboard de Clerk (instancia de desarrollo) → **API keys**: copiar la **Publishable key** (`pk_test_…`) en `.env` como
   `VITE_CLERK_PUBLISHABLE_KEY` (si no hay `.env`, `cp .env.example .env`). La Secret key nunca va al front.
2. **User & authentication**: modo Invite-only; username activo para iniciar sesión, opcional y que admita solo números;
   contraseña y código por correo activos (recuperar la contraseña y verificar un equipo nuevo usan el código).
   **SSO connections → Google**, activo. Paso a paso en el SETUP del backend, que
   además pone a las cuentas de demo su código y contraseña.
   **Toda cuenta necesita usuario y contraseña**: sin contraseña no se puede entrar con el código ni ponerse una desde
   «¿Olvidaste tu contraseña?». `app.seed.clerk` se la pone a las de demo; a una creada a mano en el Dashboard hay que
   ponerle las dos, y la invitación (tarjeta 1.2) tendrá que exigir contraseña.
3. El backend necesita `CLERK_AUTHORIZED_PARTIES=http://localhost:5173` (ver el SETUP del backend).

Cómo encaja con el router: [ARCHITECTURE.md](ARCHITECTURE.md#clerk-con-tanstack-router).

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
| `pnpm gen:api` | `openapi-typescript http://localhost:8000/openapi.json -o src/lib/api/schema.d.ts` |

**Muestras** (`muestras/`, solo desarrollo): una página por archivo de `src/components/`, con su nombre
(`muestras/chip-estado.html` + `chip-estado.tsx`; de una subcarpeta, la de su entrada: `material-semanas` para `components/material/`), datos del lienzo y sin Clerk, API ni rutas de la app; cada `.tsx` llama a
`montar` (`muestras/montar.tsx`). Con `pnpm dev` se abren en `http://localhost:5173/muestras/<archivo>.html`. `vite build`
solo toma `index.html`, así que no llegan a `dist/`; `typecheck` las revisa (`tsconfig.app.json`). Si una muestra recién
creada no tiene sus clases de Tailwind, reinicia `pnpm dev`.

**Imagen Docker** (opcional, sin Node ni pnpm en la máquina): el `Dockerfile` compila con `pnpm build` en
`ghcr.io/pnpm/pnpm:12` (Node 24) y sirve `dist/` con `nginx:stable-alpine`; `nginx.conf` devuelve `index.html` en las
rutas de la SPA. Vite incrusta las `VITE_*` al construir, así que van como `--build-arg` (la imagen no lee `.env`, y
`.dockerignore` lo deja fuera):

```bash
docker build --build-arg VITE_API_URL=http://localhost:8000 \
  --build-arg VITE_CLERK_PUBLISHABLE_KEY=pk_test_… -t sga-frontend .
docker run --rm -p 8080:80 sga-frontend          # http://localhost:8080
```

`VITE_API_URL` es opcional (por defecto `http://localhost:8000`). Sin la clave la imagen se construye igual, pero la app
no arranca y Zod la nombra en la consola. Cambiar una variable pide reconstruir. Para iniciar sesión desde
`http://localhost:8080`, súmalo a `CORS_ORIGINS` y `CLERK_AUTHORIZED_PARTIES` del `.env` del backend.

## 8. Pruebas

- Un test mínimo por comportamiento nuevo: el más pequeño que falla si la lógica se rompe.
- Pruebas junto al código (`mi-horario.test.tsx`); mocks y handlers de MSW en `src/testing`.
- Ninguna prueba llama a Clerk: `vi.mock('@clerk/react')` (con fábrica si hace falta, p. ej. `useClerk` con un `signOut` falso).
  Las rutas se prueban con `createMemoryHistory` y el contexto `{ auth: { isSignedIn } }` (ver `src/app/router.test.tsx`).
- E2E (pendiente) en `e2e/` con Playwright y `@clerk/testing` para iniciar sesión.

## 9. Ramas, commits y CI

- `main` = producción y rama por defecto; `develop` = integración, protegida (PR con CI verde y rama al día). Cada cambio en `feature/<tema>` desde `develop`, PR a `develop`; a `main` solo `develop`.
- Commits con Conventional Commits en español: `feat: agrega horario del estudiante`.
- CI: el workflow está en [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) y en cada PR corre `lint`, `typecheck` y `test`.
  No construye la imagen Docker: se prueba a mano con `docker build` (§7).
- El flujo de trabajo con agentes (spec → developer → reviewer) está en `CLAUDE.md` de la carpeta `Proyecto-SGA`.
- **Worktree** (para trabajar dos ramas a la vez), desde `sga-frontend/`:

  ```bash
  git fetch origin
  git worktree add --no-track -b feature/<tema> ../worktrees/<tema>/front origin/develop
  cd ../worktrees/<tema>/front && pnpm install && cp ../../../sga-frontend/.env .   # .env está ignorado
  pnpm dev --port 5174 --strictPort                                                  # si el clon principal usa 5173
  ```

  Para la app completa en 5174, suma `http://localhost:5174` a `CORS_ORIGINS` y `CLERK_AUTHORIZED_PARTIES` del `.env` del
  backend. Al terminar: `git worktree remove ../worktrees/<tema>/front` (desde `sga-frontend/`).

## 10. Despliegue

El front en línea es `sga-intranet` en **Vercel** y habla con la API `sga-api` en Render. Es el paso C de «Despliegue»
del [SETUP del backend](https://github.com/leandro291/sga-backend/blob/develop/docs/SETUP.md), que trae el orden
completo (Render va antes), Stripe, las cuentas y la verificación.

1. `vercel.json` ya está en `main` (el código pasa de `develop` a `main` por PR con merge commit).
2. Vercel › Add New › Project › `sga-frontend`, nombre `sga-intranet`, preset Vite. Vercel deriva la URL del nombre:
   `https://sga-intranet.vercel.app` (con un sufijo si está ocupado).
3. Variables de **Production**:

   | Variable | Valor |
   |---|---|
   | `VITE_API_URL` | la URL de Render (`https://….onrender.com`), sin `/` final |
   | `VITE_CLERK_PUBLISHABLE_KEY` | `pk_test_…` (la misma aplicación de Clerk que en local) |
   | `ENABLE_EXPERIMENTAL_COREPACK` | `1`, para usar el pnpm de `packageManager` |

4. Settings › Build and Deployment › Node.js **24.x** y volver a desplegar.
5. Confirmar la URL final (Settings › Domains). El backend ya trae la prevista (`https://sga-intranet.vercel.app`, sin `/`
   final) en `CLERK_AUTHORIZED_PARTIES`, `CORS_ORIGINS`, `PAGOS_URL_RETORNO` (+ `/deudas`) y `VERIFICAR_URL_BASE`
   (+ `/verificar`), puestas en el paso B. Si la URL final es otra, corregir esas cuatro variables en Render y redesplegar.
6. Comprobar: el log dice Node 24 y pnpm 12; abrir `/horario` directo y recargar no da 404.

Cambiar una `VITE_*` exige redesplegar (se incrusta al construir). **Volver atrás:** redesplegar la versión anterior.

**Solo `main`, sin previews.** `vercel.json` desactiva los despliegues de las demás ramas: la API acepta una lista exacta
de orígenes (`CORS_ORIGINS` y `CLERK_AUTHORIZED_PARTIES`) y cada preview tiene otra URL, así que no podría hablar con
ella. El mismo archivo devuelve `index.html` en las rutas de la SPA (el `nginx.conf` solo sirve a la imagen Docker).

La imagen Docker (§7) sigue siendo opcional: Vercel no la usa.
