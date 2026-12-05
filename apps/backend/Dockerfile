# syntax=docker/dockerfile:1.28.0

# Base stage: system deps shared between builder and runner
FROM oven/bun:1.4.5-alpine AS base

# System deps for headless Chromium (Puppeteer)
RUN apk add --no-cache \
  chromium \
  nss \
  freetype \
  harfbuzz \
  ca-certificates \
  ttf-freefont \
  font-noto-emoji \
  fontconfig \
  udev

# Tell Puppeteer to use system Chromium instead of downloading its own
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV PUPPETEER_CACHE_DIR=/home/app/.cache/puppeteer
ENV TMPDIR=/workspace/apps/backend/tmp

# Builder stage
FROM base AS builder

WORKDIR /workspace

# Copy the monorepo, excluding packages not needed by the backend
COPY \
    --exclude=**/*.stories.* \
    --exclude=apps/app \
    --exclude=apps/marketplace \
    --exclude=apps/showcase \
    --exclude=apps/vscode-extension \    
    --exclude=apps/zed-extension \
    --exclude=apps/website \
    --exclude=compat \
    --exclude=docs/assets \
    --exclude=docs/blog \
    --exclude=docs/frequent_questions \
    --exclude=docs/legal \
    --exclude=examples \
    --exclude=packages/@intlayer/chrome-extension \
    --exclude=packages/@intlayer/design-system \
    --exclude=packages/@intlayer/editor \
    --exclude=packages/@intlayer/editor-react \
    --exclude=packages/@intlayer/lsp \
    --exclude=packages/@intlayer/swc \
    --exclude=packages/@intlayer/webpack \
    --exclude=packages/adonis-intlayer \
    --exclude=packages/angular-intlayer \
    --exclude=packages/astro-intlayer \
    --exclude=packages/elysia-intlayer \
    --exclude=packages/eslint-plugin-intlayer \
    --exclude=packages/express-intlayer \
    --exclude=packages/hono-intlayer \
    --exclude=packages/intlayer-cli \
    --exclude=packages/intlayer-editor \
    --exclude=packages/lit-intlayer \
    --exclude=packages/lynx-intlayer \
    --exclude=packages/next-intlayer \
    --exclude=packages/nuxt-intlayer \
    --exclude=packages/preact-intlayer \
    --exclude=packages/react-intlayer \
    --exclude=packages/react-native-intlayer \
    --exclude=packages/react-scripts-intlayer \
    --exclude=packages/remix-intlayer \
    --exclude=packages/solid-intlayer \
    --exclude=packages/svelte-intlayer \
    --exclude=packages/vanilla-intlayer \
    --exclude=packages/vite-intlayer \
    --exclude=packages/vue-intlayer \
    --exclude=plugins \
    . .

COPY docs/docs/en/                 docs/docs/en/
COPY docs/blog/en/                 docs/blog/en/
COPY docs/frequent_questions/en/   docs/frequent_questions/en/
COPY docs/legal/en/                docs/legal/en/
# Read at runtime: the intlayer configuration inherits the design system's preset
COPY packages/@intlayer/design-system/intlayer.preset.ts \
     packages/@intlayer/design-system/intlayer.preset.ts

RUN bun install --ignore-scripts --filter=./apps/backend

RUN bun x turbo run build:ci --filter=./apps/backend

# Strip source files to reduce image size
RUN find . -path "*/src/*" -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.map" \) -not -path "*/node_modules/*" -delete

# Runner stage — inherits system deps (chromium etc.) from base
FROM base AS runner

ENV NODE_ENV=production

RUN addgroup -S app && adduser -S app -G app

RUN mkdir -p /workspace/apps/backend/tmp /home/app/.cache/puppeteer && \
    chown -R app:app /workspace /home/app/.cache

COPY --from=builder --chown=app:app /workspace /workspace

WORKDIR /workspace/apps/backend

USER app

# Expose the API port
EXPOSE 3100

HEALTHCHECK --interval=10s --timeout=5s --start-period=15s --retries=5 \
  CMD bun -e "const r = await fetch('http://localhost:3100/health'); process.exit(r.ok ? 0 : 1)"

CMD ["bun", "dist/esm/index.mjs"]
