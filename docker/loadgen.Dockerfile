# syntax=docker/dockerfile:1
# Load generator image (same Node.js 24 build as the native generator; TypeScript runs via type stripping).
ARG NODE24_IMAGE=node:24.22.3-trixie-slim

FROM ${NODE24_IMAGE} AS build
RUN npm install --global --no-fund --no-audit pnpm@12.23.0
WORKDIR /repo
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
RUN pnpm fetch
COPY . .
RUN pnpm install --offline --frozen-lockfile --filter "@nbb/bench..." --filter "nodejs-bun-backend-benchmark" \
 && pnpm exec tsc -b shared \
 && pnpm --filter @nbb/bench --prod deploy /out

FROM ${NODE24_IMAGE}
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /out /app
USER node
ENTRYPOINT ["node", "src/loadgen/cli.ts"]
