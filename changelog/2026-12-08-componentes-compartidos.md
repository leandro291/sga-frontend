# feat: componentes compartidos del front

- **Fecha:** 2026-12-08
- **PR:** https://github.com/leandro291/sga-frontend/pull/9
- **Spec:** 2026-12-08-componentes-compartidos.md

## Qué cambió
- `src/components/`: `ChipEstado` (7 tonos), estados de carga, error y vacío, `Aviso` con su región viva `Avisos`, `Tabla`
  (TanStack Table 9.3.1), `VisorPDF` (`<dialog>` a pantalla completa; el PDF se pide solo al abrirlo en escritorio y sigue al ancho al girar o redimensionar), `HorarioSemanal` (grilla propia de Tailwind, sin
  FullCalendar) y `BandaVentana` + `BarraTitulo`. Reciben datos y callbacks por props; ninguno llama a la API.
- Escritorio y celular en el DOM, ocultos con clases en el corte `lg`.
- `muestras/`: una página por componente (`/muestras/<archivo>.html` con `pnpm dev`), fuera de `dist/`; `typecheck` las revisa.
- 12 pruebas nuevas (aviso, tabla, visor, horario y banda).
- ARCHITECTURE y SETUP: `components/` y `muestras/`, TanStack Table instalada, FullCalendar descartado y cómo usar un worktree.

## Por qué
Las pantallas de horario, matrícula, constancias y carga académica (3.x a 9.x) los reutilizan sin copiar código.

## Riesgo
Ninguna pantalla los usa todavía: la primera puede ajustar sus props. Las franjas del horario copian las del seed.
Tailwind escanea `muestras/`, así que sus pocas clases propias entran al CSS de producción hasta excluirla en `index.css`.
