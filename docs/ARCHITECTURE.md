# ARCHITECTURE · sga-frontend

Cómo está hecho el frontend y por qué. Qué hace el sistema (requisitos RF-xx y flujos) está en el
[SYSTEM-DESIGN del backend](https://github.com/leandro291/sga-backend/blob/develop/docs/SYSTEM-DESIGN.md).
Instalación y comandos: [SETUP.md](SETUP.md). Colores, letra y espacios: [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

Si este documento y el código difieren, manda el código (`src/`, `package.json`, `biome.json`) y se corrige el documento.

## Capas

Basada en Bulletproof React. El código solo se importa en una dirección:

```
shared  →  features  →  app
```

- **shared** (`components`, `hooks`, `lib`, `types`, `utils`, `config`, `stores`): no importa de `features` ni de `app`.
- **features**: importan de `shared`; nunca de `app` ni de otra feature.
- **app**: compone features y shared. Si dos features deben trabajar juntas, se juntan en `app/routes`.

Dentro de una feature se importa con rutas relativas; entre capas, siempre con el alias `@/` (→ `src/`). Así
`@/features/**` queda prohibido en todo el código de las features y ninguna importa de otra.

## Estructura de `src`

Lo marcado con (*) todavía no existe: se crea cuando una pantalla lo necesite.

```
src
├── app
│   ├── routes/            # rutas de TanStack Router (archivos); aquí se arman las páginas
│   ├── routeTree.gen.ts   # generado por el plugin (no se edita)
│   ├── app.tsx            # AppProvider + RouterProvider
│   ├── provider.tsx       # hoy solo QueryClientProvider; ClerkProvider llegará con el spec de Clerk
│   └── router.tsx         # crea el router
├── assets/                # (*) imágenes y archivos estáticos
├── components/ui/         # (*) componentes de shadcn/ui
├── config/env.ts          # variables VITE_* validadas con Zod al arrancar
├── features/              # una carpeta por funcionalidad (hoy solo salud)
├── hooks/                 # (*)
├── lib/
│   ├── api/               # client.ts (openapi-fetch + $api) y schema.d.ts generado
│   └── utils.ts           # cn() de shadcn
├── main.tsx               # punto de entrada: monta `App`
├── stores/                # (*) Zustand
├── testing/               # setup.ts (MSW) y server.ts
├── types/                 # (*)
└── utils/                 # (*)
e2e/                       # (*) Playwright, fuera de src
```

Una feature trae solo las carpetas que necesita (`api/`, `components/`, `hooks/`, `stores/`, `types/`, `utils/`).
`src/features/salud` es el ejemplo completo: `api/use-salud.ts`, `components/estado-salud.tsx` y su prueba.
Nombres de features en español y archivos en kebab-case.

## Features

| Feature | Para qué | Módulo del backend |
|---|---|---|
| `salud` (existe) | estado de la API y la base de datos | ninguno: `GET /api/v1/salud` vive en `app/api/router.py` |
| `auth` | inicio de sesión, sesión y roles | `identidad` |
| `admin` | usuarios y catálogos | `estructura_academica`, `planes_estudio`, `programacion`, `identidad` |
| `plan-estudios` | planes de estudio y avance curricular | `planes_estudio` |
| `horarios` | horarios y calendario | `programacion` |
| `matricula` | matrícula con sus validaciones | `matricula` |
| `notas` | registro y consulta de notas | `evaluacion` |
| `asistencia` | registro y consulta de asistencia | `asistencia` |
| `tramites` | solicitudes y seguimiento | `tramites` |
| `constancias` | solicitud, descarga y verificación | `constancias` |
| `reportes` | reportes básicos | `reportes` |

Solo `salud` existe; el resto es la propuesta inicial y puede cambiar. Anuncios y notificaciones no tendrán módulo
del backend: su contenido es fijo, de ejemplo (decisión en el SYSTEM-DESIGN).

## Dónde va cada pieza

| Pieza | Dónde |
|---|---|
| TanStack Router | rutas en `app/routes`; el plugin de Vite lee `routesDirectory` y escribe `routeTree.gen.ts`. Cada archivo de ruta arma la página con componentes de las features |
| TanStack Query | `QueryClient` en `app/provider.tsx` |
| Cliente de la API | `lib/api/client.ts`; cada feature expone sus hooks en su `api/` con `$api.useQuery` |
| shadcn/ui + Tailwind | componentes en `components/ui`; el tema, en `src/index.css` |
| TanStack Table, FullCalendar | genéricos en `components`; los de una sola feature, en su `components` |
| React Hook Form + Zod | esquemas y formularios en la feature que los usa; los comunes, en `lib` o `utils` |
| Zustand | solo estado del cliente; compartido en `stores`, de una feature en su `stores`. Lo del servidor se queda en Query |
| Vitest + MSW | pruebas junto al código; `testing/` guarda el arranque de MSW y el servidor |
| Playwright | `e2e/` en la raíz del repo |

Hoy están instalados: React, Router, Query, `openapi-fetch`, `openapi-react-query`, Tailwind, shadcn, Zod, Vitest,
Testing Library y MSW. El resto de la lista del [SETUP §3](SETUP.md) se instala cuando una feature lo pide.

## Cómo se hace cumplir

`biome.json` aplica `noRestrictedImports` por carpeta con `overrides`, con patrones `**`
(`@/features/**`, `@/app/**`):

- En `components`, `hooks`, `lib`, `types`, `utils`, `config` y `stores`: prohíbe importar de features y de app.
- En `features`: prohíbe importar de otras features y de app.

La regla lee el texto del import: un relativo que sale de la feature (`../../otra-feature`) no se detecta y queda
para la revisión.

## Decisiones y por qué

| Decisión | Motivo |
|---|---|
| SPA con React + Vite; sin Next.js ni TanStack Start | Todo está tras un inicio de sesión: no hace falta SEO ni render en servidor. Con ~100 usuarios la carga la fija la API. Se sirve como estáticos, sin Node intermedio. Se reconsidera si hay una parte pública que deba salir en buscadores |
| TanStack Router, por archivos | rutas tipadas y contexto para proteger rutas con `beforeLoad` |
| TanStack Query + `openapi-react-query` | caché, reintentos y estados de carga; hooks tipados por el esquema |
| `openapi-typescript` + `openapi-fetch` | tipos y cliente salen del OpenAPI de FastAPI: un solo contrato |
| shadcn/ui + Tailwind v4 | componentes copiados al repo, sin dependencia de una librería de UI; tokens en CSS |
| TanStack Table, FullCalendar, React Hook Form + Zod, `date-fns`, `lucide-react` | tablas, calendario de horarios, formularios con validación rápida, fechas e iconos. Zod repite reglas de Pydantic: el backend valida siempre |
| Zustand | estado global del cliente, sin más ceremonia que un hook |
| Biome, sin plugins de ESLint | un solo programa para lint y formato. Biome no ejecuta plugins de ESLint y no hay equivalente del de TanStack Query; si se echa de menos, una regla GritQL o ESLint solo con ese plugin |
| Sin i18n | la interfaz es solo en español |
| PDF y QR en el backend | el front no lleva librerías de PDF ni QR: muestra el botón de descarga o la vista previa. Para exportar sin valor oficial se usa la impresión del navegador |
| pnpm y Node 24 | gestor del proyecto y LTS vigente |
| TypeScript fijado en `~5.9` | `openapi-typescript` no funciona con TypeScript 7 |
| `routeTree.gen.ts` y `schema.d.ts` versionados | el CI no tiene backend para generar los tipos; TanStack recomienda versionar el árbol de rutas. Biome los ignora |
| MSW se enciende al cargar `testing/setup.ts` | `openapi-fetch` guarda `globalThis.fetch` al crear el cliente; MSW debe parchearlo antes |

## Clerk con TanStack Router (por construir)

Aún no hay código de Clerk; este es el plan, con la API ya consultada en la documentación de Clerk.

- `ClerkProvider` envuelve la app por fuera de `RouterProvider`, con la clave pública de una variable `VITE_*`. El
  router se crea una vez a nivel de módulo, así que se importa sin hooks.
- Navegación: `ClerkProvider` recibe `routerPush` y `routerReplace` (los dos o ninguno). Clerk solo documenta el
  ejemplo con React Router; con TanStack Router el equivalente es `router.navigate` (**por comprobar** de punta a punta).
- Rutas protegidas: el router se crea con `auth: undefined!` en su contexto y se pasa el estado real con
  `<RouterProvider router={router} context={{ auth }} />`. `beforeLoad` lee `context.auth` (no usa hooks) y lanza
  `redirect({ to: '/sign-in' })` si no hay sesión. El contexto se tipa con `createRootRouteWithContext`.
- No se pinta el router hasta que `isLoaded` de `useAuth` sea verdadero.
- Token: un middleware de `openapi-fetch` (`client.use({ onRequest })`) llama a `getToken()` y pone
  `Authorization: Bearer`. Como `getToken` solo está en `useAuth()`, un componente del proveedor guarda esa función
  en `lib/api` y el middleware la llama en cada petición; `openapi-react-query` usa el mismo cliente.

## Pendiente

- Qué va en Zustand (por ejemplo, preferencias de interfaz).
- Errores y estados de carga: error boundaries, avisos (shadcn trae Sonner) y esqueletos.
- Criterio de accesibilidad y cómo se comprueba (las reglas base están en DESIGN-SYSTEM).
- Aviso en el CI si `schema.d.ts` se desfasa del backend.
