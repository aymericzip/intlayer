# syntax=docker/dockerfile:1.29.0

FROM oven/bun:1.5.0-alpine AS builder

RUN apk add --no-cache build-base zlib-dev autoconf automake

# Create app directory
WORKDIR /workspace

# Copy the rest of the source code
# Remove directories to keep the image slim
COPY \
    --exclude=**/*.stories.* \
    --exclude=apps/backend \
    --exclude=apps/marketplace \
    --exclude=apps/showcase \
    --exclude=apps/github-app \
    --exclude=apps/vscode-extension \    
    --exclude=apps/zed-extension \
    --exclude=apps/website \
    --exclude=compat \
    --exclude=docs/assets \
    --exclude=examples \
    --exclude=packages/@intlayer/chrome-extension \
    --exclude=packages/@intlayer/doc \
    --exclude=packages/@intlayer/lsp \
    --exclude=packages/@intlayer/swc \
    --exclude=packages/adonis-intlayer \
    --exclude=packages/angular-intlayer \
    --exclude=packages/astro-intlayer \
    --exclude=packages/elysia-intlayer \
    --exclude=packages/eslint-plugin-intlayer \
    --exclude=packages/express-intlayer \
    --exclude=packages/hono-intlayer \
    --exclude=packages/intlayer-editor \
    --exclude=packages/lit-intlayer \
    --exclude=packages/lynx-intlayer \
    --exclude=packages/nuxt-intlayer \
    --exclude=packages/preact-intlayer \
    --exclude=packages/react-native-intlayer \
    --exclude=packages/react-scripts-intlayer \
    --exclude=packages/remix-intlayer \
    --exclude=packages/solid-intlayer \
    --exclude=packages/svelte-intlayer \
    --exclude=packages/vanilla-intlayer \
    --exclude=packages/vue-intlayer \
    --exclude=plugins \
    . .

# Install all dependencies (dev + prod) (frozen for reproducible builds)
RUN bun install

# Build every package in the workspace (uses the root "build" script)
RUN bun x turbo run build:ci --filter=./apps/studio

# Set working directory to the app package and build it
WORKDIR /workspace/apps/studio

ENV NODE_ENV=production

# Build the app
RUN bun run build && bun scripts/generate-sw.ts

# Runner — use oven/bun base image to avoid npm install overhead
FROM oven/bun:1.5.0-alpine AS runner

LABEL org.opencontainers.image.licenses="MIT AND Apache-2.0 AND LicenseRef-Commons-Clause-1.0"

WORKDIR /app

ENV NODE_ENV=production

RUN addgroup -S app && adduser -S app -G app

COPY --from=builder --chown=app:app /workspace/apps/studio/.output ./.output

USER app

# Expose the API port (defaults to 3100 via .env, can be overridden)
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD bun -e "const r = await fetch('http://localhost:3000/healthz'); process.exit(r.ok ? 0 : 1)"

CMD ["bun", "run", ".output/server/index.mjs"]
