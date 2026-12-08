# feat: inicio de sesión con Clerk en el frontend

- **Fecha:** 2026-12-07
- **PR:** pendiente
- **Spec:** 2026-12-07-clerk-frontend.md

## Qué cambió
- `@clerk/react` 6.20.1 y `@clerk/localizations` (`<SignIn />` en español, `esMX`); `VITE_CLERK_PUBLISHABLE_KEY` obligatoria.
- `/ingresar` pinta `<SignIn />` (solo código por correo); las rutas privadas cuelgan de `_auth` y sin sesión llevan ahí.
- Cada llamada a la API lleva `Authorization: Bearer <token>` (middleware de `openapi-fetch`).
- Feature `auth`: `PuertaAcceso` pide `GET /api/v1/yo` y distingue 200, 401, 403 y API caída; `/` muestra nombre, rol y
  «Cerrar sesión». El estado de la API pasa a `/salud` (pública).
- `schema.d.ts` regenerado: solo agrega `/api/v1/yo` y el esquema `Yo`.
- 7 pruebas nuevas (cliente, rutas y puerta), sin llamar a Clerk.

## Por qué
La API ya exige sesión (0.6); el front tiene que saber quién lo usa y mandar su token.

## Riesgo
Que `<SignIn />` con navegación por hash no conviva con TanStack Router o que Clerk no ponga `http://localhost:5173` en el
`azp` (se vería «Tu sesión no es válida.»): se comprueba de punta a punta. `@clerk/react` fija `react ~19.3`.
El bundle principal sube a ~590 kB por Clerk (aviso de Vite de chunk mayor de 500 kB).
