# check=skip=SecretsUsedInArgOrEnv
# La publishable key de Clerk es pública por diseño (termina en el JS del navegador): se omite ese aviso de Docker.

# Etapa 1: compila la SPA con pnpm (sin Corepack, como el ejemplo oficial de pnpm).
FROM ghcr.io/pnpm/pnpm:12 AS build
RUN pnpm runtime set node 24 -g
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# Vite incrusta las VITE_* al construir; Docker pasa cada ARG a los RUN como variable de entorno.
ARG VITE_API_URL=http://localhost:8000
ARG VITE_CLERK_PUBLISHABLE_KEY
RUN pnpm build

# Etapa 2: sirve dist/ con nginx, sin Node.
FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
