# syntax=docker/dockerfile:1
#
# Configuro site image.
#   deps    — npm ci from the lockfile (devDependencies are needed to build)
#   build   — npm run build: Vite client + SSR prerender + Shopify template demos
#   runtime — static dist/ served by scripts/serve-pages.mjs, the repo's own
#             server that mimics GitHub Pages routing (the production host),
#             as the unprivileged `node` user.

ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM deps AS build
# Public client config. Empty args fall back to the committed .env.production.
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_GTM_ID
ARG VITE_GA4_ID
COPY . .
RUN for name in VITE_SUPABASE_URL VITE_SUPABASE_ANON_KEY VITE_GTM_ID VITE_GA4_ID; do \
      eval "value=\${$name:-}"; if [ -z "$value" ]; then unset "$name"; fi; \
    done; \
    npm run build

FROM node:${NODE_VERSION}-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
# Files stay root-owned and read-only for the runtime user.
COPY --from=build /app/dist ./dist
COPY --from=build /app/scripts/serve-pages.mjs ./scripts/serve-pages.mjs
COPY --from=build /app/scripts/templates/serve-video.mjs ./scripts/templates/serve-video.mjs
USER node
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
CMD ["node", "scripts/serve-pages.mjs", "8080"]
