# feat: reconocimiento al mérito en PDF (9.3, front)

- **Fecha:** 2026-12-11
- **PR:** https://github.com/leandro291/sga-frontend/pull/35
- **Spec:** 2026-12-11-reconocimiento.md

## Qué cambió
- En «Orden de Mérito» (`/merito`), un periodo del podio muestra «Imprimir» (abre el PDF en el visor; solo escritorio) y
  «Descargar PDF» (baja `Reconocimiento_{periodo}.pdf` y avisa «Descarga iniciada: …»; en celular, de ancho completo y 48 px).
  En 4.º puesto o más, o en curso, no aparece nada. Si falla, un aviso lo dice y los botones siguen disponibles.
- `useReconocimiento` (mutación `{periodo}` → URL `blob:` y nombre) y `AccionesReconocimiento`, en la feature `constancias`.
  `merito.tsx` solo pasa `acciones` a `OrdenMerito` (con `key` por periodo).
- `schema.d.ts` regenerado con el backend de la misma tarjeta (solo se suma la ruta del reconocimiento).
- Los botones marcan `aria-busy` mientras piden el PDF y, si se cambia de periodo con la petición en vuelo, la URL `blob:` se revoca.
- `usePedirPdf` (`constancias/api`): pide el PDF, revoca la URL `blob:` si el componente se desmontó con la petición en vuelo y deja el error de la acción por `console.error` en vez de un rechazo sin manejar. También lo usa `ImprimirConstancia`, que antes dejaba la URL sin revocar al desmontarse (toca la constancia, fuera del alcance original de la 9.3; el comportamiento visible no cambia).
- `muestras/lienzo/reconocimiento.html`: fragmento del lienzo (hoja A4 y botones de escritorio y celular).
- Documentos: filas `constancias` y `merito` de `ARCHITECTURE.md`.

## Por qué
Tarjeta 9.3 (RF-25 y RF-32, simplificado): quien queda entre los tres primeros puestos descarga su reconocimiento.

## Riesgo
Necesita `GET /api/v1/estudiante/merito/{periodo}/reconocimiento` del backend (misma tarjeta). Sin dependencias nuevas.
`OrdenMerito` pinta el mismo nodo en escritorio y en celular: los botones no llevan `id`.
