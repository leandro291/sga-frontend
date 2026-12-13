# chore: prepara el front para publicarlo en Vercel

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/58
- **Spec:** 2026-12-13-despliegue.md

## Qué cambió
- `vercel.json`: todas las rutas devuelven `index.html` y solo `main` se despliega.
- Documentos: `SETUP.md` (§10 «Despliegue», con la URL prevista del front y su confirmación; `main` como rama por defecto)
  y `ARCHITECTURE.md`.

## Por qué
El SGA se publica como demo en línea (Vercel, Render y Neon).

## Riesgo
Ninguno en local ni en la imagen Docker. Sin probar en Vercel: recargar `/horario` y que otra rama no despliegue se
comprueban en línea.
