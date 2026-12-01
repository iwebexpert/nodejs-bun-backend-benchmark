# syntax=docker/dockerfile:1
#
# One build, three runtimes: the JavaScript and the production node_modules are produced once
# (Node 24 + tsc + `pnpm deploy --prod`) and copied unchanged into each runtime image.
#
#   docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-express \
#                [--build-arg ENTRY=dist/server.js] --target node24 -t nbb/express:node24 .
#   targets: node24 | node26 | bun

ARG NODE24_IMAGE=node:24.22.3-trixie-slim
ARG NODE26_IMAGE=node:26.13.1-trixie-slim
ARG BUN_IMAGE=oven/bun:1.4.5-slim

FROM ${NODE24_IMAGE} AS build
RUN npm install --global --no-fund --no-audit pnpm@12.23.0
WORKDIR /repo
# Dependency layer, shared by every backend and cached until the lockfile changes: `pnpm fetch` needs only the lockfile.
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
RUN pnpm fetch
COPY . .
# Declared after the cached layer so that all backends share it.
ARG BACKEND
# Install (offline, from the fetched store) only the selected backend, its workspace dependencies and the
# root toolchain (TypeScript); compile; produce a self-contained production deployment in /out
# (`deploy` reads registry metadata for pnpm's supply-chain policy check; tarballs come from the store).
RUN test -n "${BACKEND}" \
 && pnpm install --offline --frozen-lockfile --filter "${BACKEND}..." --filter "nodejs-bun-backend-benchmark" \
 && pnpm exec tsc -b "${BACKEND}" \
 && pnpm --filter "${BACKEND}" --prod deploy /out \
 && rm -rf /out/src /out/tsconfig.json

FROM ${NODE24_IMAGE} AS node24
ARG ENTRY=dist/server.js
ENV NODE_ENV=production NBB_ENTRY=${ENTRY}
WORKDIR /app
COPY --from=build --chown=node:node /out /app
USER node
EXPOSE 3000
# `exec` replaces the shell, so the runtime is PID 1 (receives SIGTERM, measured via /proc/1).
CMD ["sh", "-c", "exec node \"$NBB_ENTRY\""]

FROM ${NODE26_IMAGE} AS node26
ARG ENTRY=dist/server.js
ENV NODE_ENV=production NBB_ENTRY=${ENTRY}
WORKDIR /app
COPY --from=build --chown=node:node /out /app
USER node
EXPOSE 3000
CMD ["sh", "-c", "exec node \"$NBB_ENTRY\""]

FROM ${BUN_IMAGE} AS bun
ARG ENTRY=dist/server.js
ENV NODE_ENV=production NBB_ENTRY=${ENTRY}
WORKDIR /app
COPY --from=build --chown=bun:bun /out /app
USER bun
EXPOSE 3000
CMD ["sh", "-c", "exec bun \"$NBB_ENTRY\""]
