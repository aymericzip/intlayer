# syntax=docker/dockerfile:1.29.0

# Builder stage
FROM oven/bun:1.5.0-alpine AS builder

WORKDIR /workspace

# Copy the monorepo, excluding packages not needed by the app
COPY \
    --exclude=**/*.stories.* \
    --exclude=apps/studio \
    --exclude=apps/marketplace \
    --exclude=apps/showcase \
    --exclude=apps/backend \
    --exclude=apps/vscode-extension \    
    --exclude=apps/zed-extension \
    --exclude=apps/website \
    --exclude=compat \
    --exclude=docs/assets \
    --exclude=docs/docs \
    --exclude=docs/blog \
    --exclude=docs/frequent_questions \
    --exclude=docs/legal \
    --exclude=examples \
    --exclude=packages/@intlayer/chrome-extension \
    --exclude=packages/@intlayer/design-system \
    --exclude=packages/@intlayer/editor \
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

RUN bun install --ignore-scripts --filter=./apps/github-app

RUN bun x turbo run build:ci --filter=./apps/github-app

# Strip source files to reduce image size
RUN find . -path "*/src/*" -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.map" \) -not -path "*/node_modules/*" -delete

# Runner stage
FROM oven/bun:1.5.0-alpine AS runner

ENV NODE_ENV=production

RUN addgroup -S app && adduser -S app -G app

COPY --from=builder --chown=app:app /workspace /workspace

WORKDIR /workspace/apps/github-app

USER app

# Expose the HTTP port
EXPOSE 3110

HEALTHCHECK --interval=10s --timeout=5s --start-period=15s --retries=5 \
  CMD bun -e "const r = await fetch('http://localhost:3110/health'); process.exit(r.ok ? 0 : 1)"

CMD ["bun", "dist/esm/index.mjs"]
