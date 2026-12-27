# syntax=docker/dockerfile:1.29.0


FROM oven/bun:1.5.0-alpine AS builder

ARG INTLAYER_CLIENT_ID
ARG VITE_DOMAIN
ARG VITE_WEBSITE_URL
ARG VITE_EDITOR_URL
ARG VITE_STUDIO_URL
ARG VITE_BACKEND_DOMAIN
ARG VITE_BACKEND_URL
ARG VITE_ENABLE_SERVICE_WORKER
ARG INTLAYER_BACKEND_URL
ARG DISABLE_OPTIMIZATION

ENV INTLAYER_CLIENT_ID=${INTLAYER_CLIENT_ID}
ENV VITE_DOMAIN=${VITE_DOMAIN}
ENV VITE_WEBSITE_URL=${VITE_WEBSITE_URL}
ENV VITE_EDITOR_URL=${VITE_EDITOR_URL}
ENV VITE_STUDIO_URL=${VITE_STUDIO_URL}
ENV VITE_BACKEND_DOMAIN=${VITE_BACKEND_DOMAIN}
ENV VITE_BACKEND_URL=${VITE_BACKEND_URL}
ENV VITE_ENABLE_SERVICE_WORKER=${VITE_ENABLE_SERVICE_WORKER}
ENV INTLAYER_BACKEND_URL=${INTLAYER_BACKEND_URL}
ENV DISABLE_OPTIMIZATION=${DISABLE_OPTIMIZATION}
ENV CI=true

# Create app directory
WORKDIR /workspace

# Copy the rest of the source code
# Remove directories to keep the image slim
COPY \
    --exclude=**/*.stories.* \
    --exclude=apps/studio \
    --exclude=apps/backend \
    --exclude=apps/marketplace \
    --exclude=apps/showcase \
    --exclude=apps/github-app \
    --exclude=apps/vscode-extension \    
    --exclude=apps/zed-extension \
    --exclude=compat \
    --exclude=docs/assets/*.gif \
    --exclude=examples \
    --exclude=packages/@intlayer/chrome-extension \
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

# Install all dependencies (dev + prod)
RUN bun install

# Build workspace package dependencies (packages/* and docs) that this app depends on
# INTLAYER_CLIENT_SECRET is a BuildKit secret, not an ARG/ENV, so it never lands
# in the image layers or history. Pass it with:
#   docker build --secret id=INTLAYER_CLIENT_SECRET,env=INTLAYER_CLIENT_SECRET …
RUN --mount=type=secret,id=INTLAYER_CLIENT_SECRET,env=INTLAYER_CLIENT_SECRET \
    bun x turbo run build:ci --filter=website-tanstack^... --filter=./docs

# Set working directory to the tanstack website package and build it
WORKDIR /workspace/apps/website

ENV NODE_ENV=production

# Add the months missing from the npm and GitHub histories compared in the docs
# (commits are read with git). A history that fails keeps its committed months.
RUN apk add --no-cache git \
    && bun run update:repository-stats \
    || echo '⚠️  repository stats partly updated (non-fatal) — committed months kept'

# Build the React Router website 
# (Note: postbuild script in package.json will auto-trigger generate-sw.ts)
RUN --mount=type=secret,id=INTLAYER_CLIENT_SECRET,env=INTLAYER_CLIENT_SECRET \
    bun run build && bun scripts/baidu-push.ts 

# ---------------------------------------------------------
# Runner Stage
# ---------------------------------------------------------
FROM oven/bun:1.5.0-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0

# Create non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Nitro bundles all JS dependencies — only the .output dir is needed.
# @intlayer/docs is an exception: docs.entry.mjs reads markdown files from the
# filesystem at runtime via existsSync/readFile, so the package must be present
# alongside the server bundle for those paths to resolve correctly.
COPY --from=builder --chown=appuser:appgroup /workspace/apps/website/.output ./.output
COPY --from=builder --exclude=assets --chown=appuser:appgroup /workspace/docs ./.output/server/node_modules/@intlayer/docs

USER appuser

EXPOSE 3000

# Healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD bun -e "const r = await fetch('http://localhost:3000/api/health'); process.exit(r.ok ? 0 : 1)"

CMD ["bun", "run", ".output/server/index.mjs"]
