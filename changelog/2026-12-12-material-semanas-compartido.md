# refactor: MaterialSemanas pasa a components/material

- **Fecha:** 2026-12-12
- **PR:** https://github.com/leandro291/sga-frontend/pull/32
- **Spec:** 2026-12-12-material-semanas-compartido.md

## Qué cambió
- `MaterialSemanas` y lo que arrastra (`semana-material`, `tarjeta-material`, `formulario-material`, `formulario-silabo`, `icono`,
  `clases.ts`, `formato.ts`) pasan de `features/material-clase` a `src/components/material/` con `git mv`.
- `Edicion` se define a mano en `components/material/edicion.ts`; `useEdicion(): Edicion` lo importa y el compilador vigila que el hook lo cumpla.
- `FOCO` de `clases.ts` se borra y se usa `foco` de `@/utils/estilos` (comentario ajustado: ya no es «de la portada»).
- Rutas `/material-clase` y `/material`, `testing/pagina.tsx` y la muestra importan de `@/components/material/...`.
- Las 4 pruebas de componente se quedan en `features/material-clase/components/`; solo cambia el import de `material-semanas.test.tsx`.
- `ARCHITECTURE.md`, `SETUP.md` §7 y los dos fragmentos del lienzo citan las rutas nuevas.

## Por qué
Tarjeta 7.2: `MaterialSemanas` lo usan el docente (edita) y el estudiante (solo lee); es un componente compartido, no de una feature.
Sin cambio de comportamiento ni de API. `pnpm test`: 290 pruebas, las mismas que en `origin/develop`.

## Riesgo
Ninguno funcional; conflictos de merge con ramas en vuelo (ver spec): `feature/deudas-pagos` y `feature/programacion-horaria-docente`
tocan `ARCHITECTURE.md`, `router.test.tsx`, `catalogo.ts` y quizá `routes/_auth/material-clase.tsx`. El que entre segundo rebasa sobre `develop`.
