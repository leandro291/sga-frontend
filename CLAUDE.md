# sga-frontend

SPA de la intranet SGA (React 19 + Vite + TypeScript + Tailwind v4) que consume la API de `sga-backend`.

## Comandos y arquitectura

`pnpm dev` (http://localhost:5173) · `build` · `lint` (Biome) · `typecheck` · `test` (Vitest) · `gen:api` (exige el backend en :8000).
Flujo `shared → features → app`, alias `@/` → `src/`; Biome lo hace cumplir. Detalle: `docs/ARCHITECTURE.md`.

## Cosas no obvias

- TypeScript fijado en `~5.9`: openapi-typescript no funciona con TS 7.
- `src/app/routeTree.gen.ts` y `src/lib/api/schema.d.ts` son generados y versionados: no se editan.
- MSW se enciende al cargar `src/testing/setup.ts`; toda petición sin handler falla la prueba.
- `GET /api/v1/salud` responde 503 con cuerpo: openapi-fetch lo entrega en `error`, no en `data`.
- `.env` está ignorado; solo se versiona `.env.example`. `VITE_CLERK_PUBLISHABLE_KEY` es obligatoria (Zod la exige).
- Una variable `VITE_*` nueva también va como `ARG` en el `Dockerfile`: se incrusta al construir y la imagen no lee `.env`.
- `useYo` llama a `/api/v1/yo` con `fetchClient` (no `$api.useQuery`) para tener el código HTTP: 401 y 403 traen el mismo `{detail}`.
- `/calificaciones` es del estudiante (`features/calificaciones`, `useCalificaciones`; referencia `muestras/lienzo/calificaciones.html`); `/notas` es del docente.
- Clases: las de función del tema (`bg-accion`); las de shadcn solo en `components/ui` y `@layer base` (`docs/DESIGN-SYSTEM.md`).
- `/plan` (Plan Académico): `resumen.cursos_total` y `cursos_aprobados` cuentan solo cursos obligatorios (26 de 61 en el seed; el lienzo cuenta los 66 en «Todos»); la vista móvil y la de escritorio van las dos en el DOM y la hoja de impresión sale con `print:block`.
- `/plan?plan=<id>` muestra los cursos de otro plan de la carrera (`useCursosDePlan`, solo escritorio): llegan sin `estado` (tipo `CursoVisto`); un id propio o que no esté en `planes[]` muestra el del alumno.

## Documentos

Léelos solo cuando hagan falta. Reglas comunes de ambos repos: `CLAUDE.md` de la carpeta contenedora `Proyecto-SGA/` (solo local; Claude Code lo carga solo).

- `docs/SETUP.md`: al instalar, correr comandos de calidad o revisar la configuración.
- `docs/ARCHITECTURE.md`: al crear una feature o tocar capas, rutas, datos, Clerk o `biome.json`.
- `docs/DESIGN-SYSTEM.md`: al escribir estilos o pantallas.
- [SYSTEM-DESIGN del backend](https://github.com/leandro291/sga-backend/blob/develop/docs/SYSTEM-DESIGN.md): requisitos y flujos.
- `changelog/`: una entrada por PR; copia el formato de las entradas existentes en `changelog/`.
