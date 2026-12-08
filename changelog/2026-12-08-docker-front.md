# chore: imagen Docker del frontend

- **Fecha:** 2026-12-08
- **PR:** https://github.com/leandro291/sga-frontend/pull/10
- **Spec:** 2026-12-08-docker-front.md

## Qué cambió
- `Dockerfile` en dos etapas: `ghcr.io/pnpm/pnpm:12` + Node 24 compila con `pnpm build`; `nginx:stable-alpine` sirve
  `dist/`. `VITE_API_URL` (por defecto `http://localhost:8000`) y `VITE_CLERK_PUBLISHABLE_KEY` entran como `ARG`.
- `nginx.conf` reemplaza `default.conf`: lo que no es un archivo devuelve `index.html`, así recargar `/salud` o
  `/ingresar` no da 404.
- `.dockerignore`: sin `node_modules`, `dist`, `.env*`, `.git`, `.tanstack`, `coverage` ni logs.
- SETUP (§1, §7 y §9), ARCHITECTURE (árbol y decisión) y `CLAUDE.md` (una `VITE_*` nueva va también como `ARG`).
- Imagen `sga-frontend`: 102 MB en disco, 28.7 MB comprimida (`docker image ls sga-frontend`).

## Por qué
Correr la app completa sin Node ni pnpm en la máquina, igual que la imagen del backend.

## Riesgo
El CI no construye la imagen: una `VITE_*` nueva sin su `ARG` la rompe sin aviso. Cambiar una variable pide reconstruir.
Un archivo inexistente bajo `/assets` devuelve `index.html` (200) en vez de 404.
