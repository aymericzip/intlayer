# syntax=docker/dockerfile:1.29.0
#
# Intlayer self-hosting images. One Dockerfile, three build targets:
#
#   --target backend     API only (Fastify + Bun + Chromium)         -> intlayer/cms-backend
#   --target app         dashboard only (TanStack Start + Bun)       -> intlayer/cms-frontend
#   --target all-in-one  app + backend + MongoDB + Redis + MinIO,    -> intlayer/cms-all
#                        opt-in Mailpit, supervised by s6-overlay
#                        (default target)
#
# `backend` and `app` are the building blocks of docker/selfhost/docker-compose.yml,
# where every process (and datastore) runs in its own container and can be scaled
# independently. `all-in-one` is the "one box" image for quick trials.
#
# Build context MUST be the monorepo root:
#   docker build -f docker/selfhost/Dockerfile -t intlayer/cms-all .
#   docker build -f docker/selfhost/Dockerfile --target backend -t intlayer/cms-backend .
#   docker build -f docker/selfhost/Dockerfile --target app     -t intlayer/cms-frontend .
#
# The builder stages are shared by every target, so building the three images
# from the same BuildKit cache only compiles the app and the backend once.

# ---------------------------------------------------------------------------
# backend-builder — mirrors apps/backend/Dockerfile build logic
# ---------------------------------------------------------------------------
FROM oven/bun:1.5.0-alpine AS backend-builder

RUN apk add --no-cache build-base zlib-dev autoconf automake

WORKDIR /workspace

COPY \
    --exclude=**/*.stories.* \
    --exclude=apps/studio \
    --exclude=apps/marketplace \
    --exclude=apps/showcase \
    --exclude=apps/github-app \
    --exclude=apps/vscode-extension \
    --exclude=apps/zed-extension \
    --exclude=apps/website \
    --exclude=compat \
    --exclude=docs/assets \
    --exclude=docs/blog \
    --exclude=docs/docs \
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

# The dashboard chatbot runs the MCP doc tools in-process (`@intlayer/mcp/tools`,
# no MCP server needed); `get-doc*` read these markdown files from disk at
# runtime. English only: the tools always read the default locale.
COPY docs/docs/en/ docs/docs/en/

RUN bun install --ignore-scripts --filter=./apps/backend
RUN bun x turbo run build:ci --filter=./apps/backend

# Slim the workspace before it is copied into the runtime images:
#  - the backend runs from dist/esm; the src/ and dist/assets/ copies are
#    redundant
#  - the doc assistant is a cloud-only feature (SELF_HOSTED skips its routes
#    and indexing), so its ~130 MB of embeddings are dropped as well
#  - source maps, the turbo cache and the type declarations are build-only
#  - devDependencies are not needed to run: the stages below reinstall the
#    production ones
RUN rm -rf apps/backend/src .turbo apps/backend/dist/esm/utils/AI/askDocQuestion/embeddings \
    && find . -type d -path "*/dist/assets" -not -path "*/node_modules/*" -prune -exec rm -rf {} + \
    && find . -type d -path "*/dist/types" -not -path "*/node_modules/*" -prune -exec rm -rf {} + \
    && find . -path "*/src/*" -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.map" \) -not -path "*/node_modules/*" -delete \
    && find . -path "*/dist/*" -name "*.map" -not -path "*/node_modules/*" -delete \
    && rm -rf node_modules

# ---------------------------------------------------------------------------
# backend-dependencies-musl / backend-dependencies-glibc — production
# node_modules, one set per runtime libc
# ---------------------------------------------------------------------------
# Native optional dependencies ship one package per libc (sharp:
# @img/sharp-linuxmusl-* vs @img/sharp-linux-*) and bun installs only the
# builder's own. The Alpine `backend` image takes the musl set; the Debian
# `all-in-one` image needs the glibc one, or sharp fails to load at boot.
FROM backend-builder AS backend-dependencies-musl
RUN bun install --production --ignore-scripts --filter=./apps/backend \
    && rm -rf ~/.bun/install/cache

FROM backend-builder AS backend-dependencies-glibc
RUN bun install --production --ignore-scripts --libc=glibc --filter=./apps/backend \
    && rm -rf ~/.bun/install/cache

# ---------------------------------------------------------------------------
# app-builder — mirrors apps/studio/Dockerfile build logic
# ---------------------------------------------------------------------------
FROM oven/bun:1.5.0-alpine AS app-builder

RUN apk add --no-cache build-base zlib-dev autoconf automake

WORKDIR /workspace

# VITE_* vars are inlined at build time. Defaults target a stack reached on
# localhost (all-in-one image or the Compose file); override with --build-arg
# for a custom host/domain.
ARG VITE_BACKEND_URL=http://localhost:3100
ARG VITE_DOMAIN=localhost
ARG VITE_STUDIO_URL=http://localhost:3000
ARG VITE_IDE_URL=http://localhost:3000
# Self-hosted mode: disables cloud-only features (Stripe billing, pricing pages,
# reviewer marketplace, PostHog/Ahrefs analytics). Vite inlines it into the bundle.
ARG VITE_SELF_HOSTED=true
ENV VITE_BACKEND_URL=${VITE_BACKEND_URL}
ENV VITE_DOMAIN=${VITE_DOMAIN}
ENV VITE_STUDIO_URL=${VITE_STUDIO_URL}
ENV VITE_IDE_URL=${VITE_IDE_URL}
ENV VITE_SELF_HOSTED=${VITE_SELF_HOSTED}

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


RUN bun install

RUN bun x turbo run build:ci --filter=./apps/studio

WORKDIR /workspace/apps/studio

ENV NODE_ENV=production

# Build the SSR app + service worker.
RUN bun run build && bun scripts/generate-sw.ts

# ---------------------------------------------------------------------------
# backend — standalone API image (target for docker-compose / orchestrators)
# ---------------------------------------------------------------------------
FROM oven/bun:1.5.0-alpine AS backend

LABEL org.opencontainers.image.licenses="MIT AND Apache-2.0 AND LicenseRef-Commons-Clause-1.0"

# System deps for headless Chromium (Puppeteer screenshots)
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

# SELF_HOSTED disables the cloud-only API endpoints (billing, marketplace…).
ENV NODE_ENV=production \
    PORT=3100 \
    SELF_HOSTED=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser \
    PUPPETEER_SKIP_DOWNLOAD=true \
    PUPPETEER_CACHE_DIR=/home/app/.cache/puppeteer \
    TMPDIR=/workspace/apps/backend/tmp

RUN addgroup -S app && adduser -S app -G app \
    && mkdir -p /workspace/apps/backend/tmp /home/app/.cache/puppeteer \
    && chown -R app:app /workspace /home/app/.cache

COPY --from=backend-dependencies-musl --chown=app:app /workspace /workspace

WORKDIR /workspace/apps/backend

USER app

EXPOSE 3100

HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=5 \
  CMD bun -e "const r = await fetch('http://localhost:3100/health'); process.exit(r.ok ? 0 : 1)"

CMD ["bun", "dist/esm/index.mjs"]

# ---------------------------------------------------------------------------
# app — standalone dashboard image (target for docker-compose / orchestrators)
# ---------------------------------------------------------------------------
FROM oven/bun:1.5.0-alpine AS app

LABEL org.opencontainers.image.licenses="MIT AND Apache-2.0 AND LicenseRef-Commons-Clause-1.0"

ENV NODE_ENV=production \
    PORT=3000 \
    VITE_SELF_HOSTED=true

RUN addgroup -S app && adduser -S app -G app

WORKDIR /app

COPY --from=app-builder --chown=app:app /workspace/apps/studio/.output ./.output

USER app

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD bun -e "const r = await fetch('http://localhost:3000/healthz'); process.exit(r.ok ? 0 : 1)"

CMD ["bun", "run", ".output/server/index.mjs"]

# ---------------------------------------------------------------------------
# all-in-one — glibc base with mongo + redis + minio + bun + chromium + s6.
# Last stage, so it is what `docker build` produces without `--target`.
# ---------------------------------------------------------------------------
FROM debian:bookworm-slim AS all-in-one

LABEL org.opencontainers.image.licenses="MIT AND Apache-2.0 AND LicenseRef-Commons-Clause-1.0"

ENV DEBIAN_FRONTEND=noninteractive

ARG S6_OVERLAY_VERSION=3.2.1.0
ARG MINIO_RELEASE=RELEASE.2025-04-22T22-12-26Z
ARG MC_RELEASE=RELEASE.2025-04-16T18-13-26Z
# Bumping MAILPIT_VERSION requires updating both archive checksums below.
ARG MAILPIT_VERSION=v1.34.0
ARG MAILPIT_SHA256_AMD64=af236b42f171b1c74f0ac5ff444f44d36f2f2ecc0134f5a2f1d4e307e56a0d2c
ARG MAILPIT_SHA256_ARM64=179f3fe9642edb3a123edc613003e45641869c5b2728c2076c7bef1c3e09dd01

# Base OS deps + headless Chromium (for Puppeteer) + MongoDB + Redis. mongosh is
# left out (~280 MB): the replica set is initiated with the backend's driver.
RUN set -eux; \
    apt-get update; \
    apt-get install -y --no-install-recommends \
      ca-certificates curl gnupg xz-utils unzip bash procps tini \
      redis-server \
      chromium fonts-freefont-ttf fonts-noto-color-emoji fontconfig \
      libnss3 libfreetype6 libharfbuzz0b; \
    # MongoDB 8 apt repo, arch-aware (same major as the Compose stack). MongoDB
    # publishes arm64 packages only for Ubuntu, not Debian, so pick the matching
    # distro repo per architecture. The Ubuntu 22.04 (jammy) arm64 build runs
    # fine on Debian bookworm (glibc 2.36, libssl3). amd64 keeps the native
    # Debian bookworm repo.
    arch="$(dpkg --print-architecture)"; \
    case "$arch" in \
      amd64) mongo_repo="deb [ arch=amd64 signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/debian bookworm/mongodb-org/8.0 main" ;; \
      arm64) mongo_repo="deb [ arch=arm64 signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/8.0 multiverse" ;; \
      *) echo "unsupported arch: $arch"; exit 1 ;; \
    esac; \
    curl -fsSL https://pgp.mongodb.com/server-8.0.asc \
      | gpg --dearmor -o /usr/share/keyrings/mongodb-server-8.0.gpg; \
    echo "$mongo_repo" > /etc/apt/sources.list.d/mongodb-org-8.0.list; \
    apt-get update; \
    apt-get install -y --no-install-recommends mongodb-org-server; \
    rm -rf /var/lib/apt/lists/*

# Bun runtime (the app + backend are executed with bun)
RUN curl -fsSL https://bun.sh/install | BUN_INSTALL=/usr/local bash \
    && bun --version

# MinIO server + client (mc), arch-aware
RUN set -eux; \
    case "$(dpkg --print-architecture)" in \
      amd64) MINIO_ARCH=amd64 ;; \
      arm64) MINIO_ARCH=arm64 ;; \
      *) echo "unsupported arch"; exit 1 ;; \
    esac; \
    curl -fsSL "https://github.com/minio/minio/releases/download/${MINIO_RELEASE}/minio.linux-${MINIO_ARCH}.${MINIO_RELEASE}" -o /usr/local/bin/minio; \
    curl -fsSL "https://github.com/minio/mc/releases/download/${MC_RELEASE}/mc.linux-${MINIO_ARCH}.${MC_RELEASE}" -o /usr/local/bin/mc; \
    chmod +x /usr/local/bin/minio /usr/local/bin/mc

# Mailpit — opt-in mail catcher (MAIL_CATCHER=true), arch-aware, checksum-pinned
RUN set -eux; \
    case "$(dpkg --print-architecture)" in \
      amd64) MAILPIT_ARCH=amd64; MAILPIT_SHA256="${MAILPIT_SHA256_AMD64}" ;; \
      arm64) MAILPIT_ARCH=arm64; MAILPIT_SHA256="${MAILPIT_SHA256_ARM64}" ;; \
      *) echo "unsupported arch"; exit 1 ;; \
    esac; \
    curl -fsSL "https://github.com/axllent/mailpit/releases/download/${MAILPIT_VERSION}/mailpit-linux-${MAILPIT_ARCH}.tar.gz" -o /tmp/mailpit.tar.gz; \
    echo "${MAILPIT_SHA256}  /tmp/mailpit.tar.gz" | sha256sum -c -; \
    tar -C /usr/local/bin --no-same-owner -xzf /tmp/mailpit.tar.gz mailpit; \
    rm -f /tmp/mailpit.tar.gz

# s6-overlay (multi-process supervisor), arch-aware
RUN set -eux; \
    case "$(dpkg --print-architecture)" in \
      amd64) S6_ARCH=x86_64 ;; \
      arm64) S6_ARCH=aarch64 ;; \
      *) echo "unsupported arch"; exit 1 ;; \
    esac; \
    curl -fsSL "https://github.com/just-containers/s6-overlay/releases/download/v${S6_OVERLAY_VERSION}/s6-overlay-noarch.tar.xz" -o /tmp/s6-noarch.tar.xz; \
    curl -fsSL "https://github.com/just-containers/s6-overlay/releases/download/v${S6_OVERLAY_VERSION}/s6-overlay-${S6_ARCH}.tar.xz" -o /tmp/s6-arch.tar.xz; \
    tar -C / -Jxpf /tmp/s6-noarch.tar.xz; \
    tar -C / -Jxpf /tmp/s6-arch.tar.xz; \
    rm -f /tmp/s6-noarch.tar.xz /tmp/s6-arch.tar.xz

# Puppeteer → system Chromium
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV PUPPETEER_CACHE_DIR=/root/.cache/puppeteer

# ---- Runtime configuration (override at `docker run` with -e) ----------------
# Every datastore is the in-container one. MONGODB_URI points at the bundled
# single-node replica set; point it at an external cluster to leave that unused.
# The S3 credentials are not baked in: scripts/s3-credentials.sh defaults
# S3_ACCESS_KEY_ID and generates S3_SECRET_ACCESS_KEY into /data on first boot
# unless one is passed with -e / --env-file. S3_PUBLIC_URL is only the prefix of
# the stored file URLs: responses rename it to BACKEND_URL/s3/...
ENV NODE_ENV=production \
    VITE_SELF_HOSTED=true \
    SELF_HOSTED=true \
    DOMAIN=localhost \
    STUDIO_URL=http://localhost:3000 \
    BACKEND_URL=http://localhost:3100 \
    MONGODB_URI=mongodb://127.0.0.1:27017/intlayer?replicaSet=rs0 \
    REDIS_URL=redis://127.0.0.1:6379 \
    S3_ENDPOINT=http://127.0.0.1:9000 \
    S3_PUBLIC_URL=http://localhost:9000/intlayer \
    S3_BUCKET_NAME=intlayer \
    TMPDIR=/workspace/apps/backend/tmp

# Built artifacts
COPY --from=backend-dependencies-glibc /workspace /workspace
COPY --from=app-builder /workspace/apps/studio/.output /app/.output

# s6 service definitions (run scripts, oneshots, init scripts)
COPY docker/selfhost/rootfs /

# Data dirs, tmp dirs, mark scripts executable, and wire s6 service graph.
RUN set -eux; \
    mkdir -p /data/mongo /data/redis /data/minio /data/mailpit /workspace/apps/backend/tmp /root/.cache/puppeteer; \
    chmod +x \
      /etc/s6-overlay/s6-rc.d/mongod/run \
      /etc/s6-overlay/s6-rc.d/redis/run \
      /etc/s6-overlay/s6-rc.d/minio/run \
      /etc/s6-overlay/s6-rc.d/mailpit/run \
      /etc/s6-overlay/s6-rc.d/backend/run \
      /etc/s6-overlay/s6-rc.d/app/run \
      /etc/s6-overlay/scripts/init-mongo.sh \
      /etc/s6-overlay/scripts/init-minio.sh; \
    # init-mongo depends on mongod ; init-minio depends on minio
    mkdir -p /etc/s6-overlay/s6-rc.d/init-mongo/dependencies.d; \
    touch    /etc/s6-overlay/s6-rc.d/init-mongo/dependencies.d/mongod; \
    mkdir -p /etc/s6-overlay/s6-rc.d/init-minio/dependencies.d; \
    touch    /etc/s6-overlay/s6-rc.d/init-minio/dependencies.d/minio; \
    # backend depends on a ready replica set, redis and mailpit (idle unless
    # MAIL_CATCHER=true). Not on init-minio, which waits for MinIO forever: the
    # backend runs without storage and Studio reports it
    mkdir -p /etc/s6-overlay/s6-rc.d/backend/dependencies.d; \
    touch    /etc/s6-overlay/s6-rc.d/backend/dependencies.d/init-mongo \
             /etc/s6-overlay/s6-rc.d/backend/dependencies.d/redis \
             /etc/s6-overlay/s6-rc.d/backend/dependencies.d/mailpit; \
    # app starts after backend
    mkdir -p /etc/s6-overlay/s6-rc.d/app/dependencies.d; \
    touch    /etc/s6-overlay/s6-rc.d/app/dependencies.d/backend; \
    # register every service in the default "user" bundle
    mkdir -p /etc/s6-overlay/s6-rc.d/user/contents.d; \
    touch    /etc/s6-overlay/s6-rc.d/user/contents.d/mongod \
             /etc/s6-overlay/s6-rc.d/user/contents.d/redis \
             /etc/s6-overlay/s6-rc.d/user/contents.d/minio \
             /etc/s6-overlay/s6-rc.d/user/contents.d/mailpit \
             /etc/s6-overlay/s6-rc.d/user/contents.d/init-mongo \
             /etc/s6-overlay/s6-rc.d/user/contents.d/init-minio \
             /etc/s6-overlay/s6-rc.d/user/contents.d/backend \
             /etc/s6-overlay/s6-rc.d/user/contents.d/app

# Persist datastores across container recreation
VOLUME ["/data"]

# app (3000), api (3100), minio console (9001), mailpit web UI (8025, only
# with MAIL_CATCHER=true). The S3 API (9000) stays internal: the backend
# serves the uploaded files.
EXPOSE 3000 3100 9001 8025

# Wait longer than a normal service: first boot initiates the replica set,
# creates the bucket, then boots two bun servers.
HEALTHCHECK --interval=30s --timeout=10s --start-period=120s --retries=5 \
  CMD bash -c 'curl -sf http://localhost:3100/health >/dev/null && curl -sf http://localhost:3000/healthz >/dev/null'

ENV S6_KEEP_ENV=1 \
    S6_BEHAVIOUR_IF_STAGE2_FAILS=2 \
    S6_CMD_WAIT_FOR_SERVICES_MAXTIME=0

ENTRYPOINT ["/init"]
