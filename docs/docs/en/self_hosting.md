---
createdAt: 2026-06-30
updatedAt: 2026-12-27
priority: 8
title: "Self-Host Intlayer with Docker"
description: "Run Intlayer on your own infrastructure as a desktop app, an all-in-one Docker container or a Docker Compose stack, with no cloud account."
keywords:
  - Self-Hosting
  - Docker
  - Docker Compose
  - Desktop app
  - Intlayer
  - Studio
  - Installation
  - Infrastructure
slugs:
  - doc
  - self-hosting
author: aymericzip
---

# Self-Hosting Intlayer

Intlayer runs on your own infrastructure, without an Intlayer Cloud account. One installer (`install.sh`, `install.ps1` on Windows, or `npx intlayer init infra`) covers the three setups:

| Setup                 | What it is                                                                      | Pick it for                             |
| --------------------- | ------------------------------------------------------------------------------- | --------------------------------------- |
| **Desktop app**       | Native dashboard for macOS, Linux and Windows                                   | A local client, nothing to host         |
| **All-in-one Docker** | Dashboard, API, MongoDB, Redis and MinIO in a **single container**              | Trials and small single-box installs    |
| **Docker Compose**    | **One container per service**, each datastore replaceable by a managed offering | Production, scaling, managed datastores |

## Table of Contents

<TOC/>

## Published images and packages

| Artifact             | Docker Hub                                                                | GHCR mirror                                | Contents                                                                         |
| -------------------- | ------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| All-in-one container | [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all)           | `ghcr.io/aymericzip/intlayer/cms-all`      | app + backend + MongoDB 8 + Redis + MinIO + Chromium                             |
| Dashboard (frontend) | [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend) | `ghcr.io/aymericzip/intlayer/cms-frontend` | TanStack Start dashboard on Bun                                                  |
| API (backend)        | [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend)   | `ghcr.io/aymericzip/intlayer/cms-backend`  | Fastify REST API on Bun + Chromium                                               |
| Desktop app          | [GitHub releases](https://github.com/aymericzip/intlayer/releases/latest) | n/a                                        | `.dmg` (macOS), `.deb` / `.rpm` / `.AppImage` (Linux), `.exe` / `.msi` (Windows) |

All three images are built from the same [`docker/selfhost/Dockerfile`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost) and published on every release. The Compose stack also pulls the official `mongo:8`, `redis:8-alpine` and `quay.io/minio/minio` images.

## Setup

The installer asks which setup you want, checks the prerequisites (and offers to install Docker), writes the environment file with generated secrets, and pulls the images.

```bash packageManager="npm"
npx intlayer init infra
```

```bash packageManager="yarn"
yarn dlx intlayer init infra
```

```bash packageManager="pnpm"
pnpm dlx intlayer init infra
```

```bash packageManager="bun"
bunx intlayer init infra
```

It never starts anything: the Docker modes need a mailer first, so it ends by printing the command to run. Re-running it is safe and is also how you upgrade, since an existing environment file is never overwritten.

<Tabs group="mode">
<Tab label="Desktop app" value="desktop">

Intlayer Studio as a native application, built with Tauri. It signs in to the Intlayer Cloud (`https://studio.intlayer.org`), so there is nothing to host. Pick it if you prefer a local client to a browser tab.

### Install

The installer downloads the package for your OS and CPU, then opens it (macOS), installs it (`dpkg` / `rpm` on Linux) or launches the setup wizard (Windows). You can also download it by hand from the [releases page](https://github.com/aymericzip/intlayer/releases/latest).

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode desktop
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "desktop"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode desktop
```

</Tab>
</Tabs>

### Requirements

- **Node.js**: the app embeds the dashboard's server and starts it with the machine's own `node` binary. Install it from [nodejs.org](https://nodejs.org) if the app does not start.

> The published desktop build talks to the Intlayer Cloud backend. Pointing it at a self-hosted backend requires rebuilding the app with `VITE_BACKEND_URL` set to your API, see [Limitations](#limitations).

</Tab>
<Tab label="All-in-one Docker" value="docker">

Everything runs in one `intlayer/cms-all` container, supervised by [s6-overlay](https://github.com/just-containers/s6-overlay). All datastores persist in a single volume.

```
                ┌─────────────────────────────┐
 browser ──────▶ │  app  (TanStack Start)  :3000│ ──┐
 (localhost)    └─────────────────────────────┘   │ VITE_BACKEND_URL (baked at build)
                ┌─────────────────────────────┐   │
                │  backend (Fastify/Bun)  :3100│ ◀─┘
                └──────────────┬──────────────┘
          ┌──────────┬─────────┼──────────────┐
          ▼          ▼         ▼               ▼
      mongo:27017  redis:6379  minio:9000   Chromium
      /data/mongo  /data/redis /data/minio  (in-image)
      (1-node RS)              minio:9001
```

| Service     | Host port(s)     | Purpose                                                                  |
| ----------- | ---------------- | ------------------------------------------------------------------------ |
| **app**     | `3000`           | Intlayer Studio                                                          |
| **backend** | `3100`           | REST API (`/health` endpoint), also serves the uploaded files at `/s3/…` |
| **mongo**   | internal         | MongoDB 8, single-node replica set `rs0`                                 |
| **redis**   | internal         | Job queues (BullMQ) and caching                                          |
| **minio**   | `9001` (console) | S3-compatible object storage for avatars, screenshots and assets         |
| **mailpit** | `8025`           | Mail catcher for trials, off unless `MAIL_CATCHER=true`                  |

s6 dependencies enforce the boot order (`mongod` → replica-set init, then `backend`, then `app`), and services restart on exit, so the first boot recovers on its own.

The browser never reaches MinIO: it loads avatars, screenshots and assets from the API (`BACKEND_URL/s3/…`).

### Prerequisites

- **Docker** ≥ 24: the installer offers to install it (via [get.docker.com](https://get.docker.com) on Linux, Homebrew on macOS). On Windows, install [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (WSL 2 backend) first.
- Ports `3000`, `3100` and `9001` free on the host.
- A mailer: a [Resend](https://resend.com) API key or an SMTP relay. For a trial, the [built-in mail catcher](#global-mailer) can replace it.

### 1. Install

Writes `./intlayer.env` with `BETTER_AUTH_SECRET` and `S3_SECRET_ACCESS_KEY` generated, asks a few questions to fill in the rest, and pulls `intlayer/cms-all:latest`.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode docker
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "docker"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode docker
```

</Tab>
</Tabs>

### 2. Answer the setup questions

The installer asks for (press Enter to accept a suggestion, every answer can be changed in the file later):

- **The domain** Intlayer is served on. Leave it empty to stay on `localhost`. With a domain such as `example.org`, it suggests `https://studio.example.org` for the dashboard and `https://back.example.org` for the API, and writes `DOMAIN`, `STUDIO_URL` and `BACKEND_URL`. See [Custom domain](#custom-domain) for what follows.
- **The mailer**: Resend (API key) or an SMTP relay (host, port, credentials), plus the sender address. This can be skipped and done by hand later.
- An optional **OpenAI API key** for the AI features.

Without a terminal (a CI run, for instance), the questions are skipped and only the secrets are generated. Open `intlayer.env` and fill in Resend **or** SMTP yourself (see [Global mailer](#global-mailer)).

### 3. Start

The installer prints this command. With a custom domain, a `docker build` that produces `intlayer/cms-all:custom` comes first (see [Custom domain](#custom-domain)):

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
docker run -d --name intlayer \
  --restart unless-stopped \
  -p 3000:3000 -p 3100:3100 -p 9001:9001 \
  -v intlayer-data:/data \
  --env-file ./intlayer.env \
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Windows" value="windows">

```powershell
docker run -d --name intlayer `
  --restart unless-stopped `
  -p 3000:3000 -p 3100:3100 -p 9001:9001 `
  -v intlayer-data:/data `
  --env-file ./intlayer.env `
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

The CLI runs the installer, which prints the `docker run …` command shown in the other tabs. Copy it into your terminal once the mailer is configured.

</Tab>
</Tabs>

Open **http://localhost:3000** (or your dashboard URL) and follow [First-run setup](#first-run-setup). The first boot initialises the replica set and the bucket, so give it a minute.

With `MAIL_CATCHER=true`, also add `-p 8025:8025` to reach the [mail catcher](#global-mailer).

### Backup and upgrade

All state lives in the `intlayer-data` volume (`/data/mongo`, `/data/redis`, `/data/minio`, `/data/mailpit`).

```sh
# Backup (stop the container first so MongoDB's files are consistent)
docker stop intlayer
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar czf /backup/intlayer-data.tar.gz /data
docker start intlayer

# Restore
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar xzf /backup/intlayer-data.tar.gz -C /
```

To upgrade, re-run the installer (it pulls the latest image and keeps `intlayer.env`), run `docker rm -f intlayer`, then the start command again.

To use a managed MongoDB instead of the bundled one, set `MONGODB_URI` in `intlayer.env`.

</Tab>
<Tab label="Docker Compose" value="compose">

One container per service on a private Compose network. The dashboard and the API use the published `intlayer/cms-frontend` and `intlayer/cms-backend` images; the datastores use the official `mongo`, `redis` and `minio` images.

```
                ┌───────────────────┐
 browser ──────▶ │  app        :3000 │ ── SSR ──▶ http://localhost:3100
 (localhost)    └───────────────────┘
                ┌───────────────────┐
 browser ──────▶ │  backend    :3100 │
 (localhost)    └─────────┬─────────┘
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
     mongo:27017     redis:6379      minio:9000
     (1-node RS)                     minio:9001
```

| Service      | Image                   | Role                                                                       |
| ------------ | ----------------------- | -------------------------------------------------------------------------- |
| `app`        | `intlayer/cms-frontend` | Dashboard on `:3000`; waits for the backend to be healthy                  |
| `backend`    | `intlayer/cms-backend`  | API on `:3100` with Chromium; waits for Mongo, Redis and the MinIO bucket  |
| `mongo`      | `mongo:8`               | Single-node replica set `rs0`, initiated by its own healthcheck            |
| `redis`      | `redis:8-alpine`        | Queues and caching, append-only persistence                                |
| `minio`      | `quay.io/minio/minio`   | S3 storage, internal (files are served by the backend); console on `:9001` |
| `minio-init` | `quay.io/minio/mc`      | One-shot: creates the private bucket                                       |

Data is kept in the `intlayer_mongo-data`, `intlayer_redis-data` and `intlayer_minio-data` volumes.

The compose file fixes the service wiring (`MONGODB_URI`, `REDIS_URL`, `S3_ENDPOINT`), which takes precedence over `.env`. `.env` carries the secrets, public URLs and optional integrations.

### Prerequisites

- **Docker** ≥ 24 with the Compose plugin: the installer offers to install it on Linux and macOS. On Windows, install [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (WSL 2 backend) first.
- Ports `3000`, `3100` and `9001` free on the host.
- A mailer: a [Resend](https://resend.com) API key or an SMTP relay.

### 1. Install

Writes `docker-compose.yml` and a `.env` with the secrets generated into `./intlayer/`, asks the same setup questions as the all-in-one mode (domain, mailer, OpenAI key), and pulls the images.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Or by hand:

```sh
mkdir intlayer && cd intlayer
curl -fsSLO https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml
curl -fsSL  https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -o .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY (openssl rand -hex 32)
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "compose"; irm https://intlayer.org/install.ps1 | iex
```

Or by hand:

```powershell
mkdir intlayer; cd intlayer
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml -OutFile docker-compose.yml
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -OutFile .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode compose
```

</Tab>
</Tabs>

### 2. Configure a mailer

If you skipped the mailer question, fill in Resend **or** SMTP in `intlayer/.env`, exactly as for the all-in-one container (see [Global mailer](#global-mailer)). The built-in mail catcher is only available in the all-in-one image.

### 3. Start

```sh
cd intlayer && docker compose up -d
```

With a custom domain, the installer also downloads `docker-compose.build.yml` and the start command becomes `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build` (see [Custom domain](#custom-domain)).

Open **http://localhost:3000** (or your dashboard URL) and follow [First-run setup](#first-run-setup).

### Managed datastores

Delete the service you are replacing from the compose file (and its `depends_on` entry on `backend`), then override the matching variable. To replace MinIO, also delete `minio-init`, which is the entry `backend` depends on:

```yaml fileName="docker-compose.yml"
services:
  backend:
    environment:
      MONGODB_URI: mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/intlayer
      REDIS_URL: rediss://default:password@redis.example.com:6380
      S3_ENDPOINT: https://s3.eu-west-1.amazonaws.com
```

`S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` / `S3_BUCKET_NAME` keep their meaning against any S3-compatible provider.

### Scaling

`app` and `backend` are stateless. Behind a load balancer, `docker compose up -d --scale backend=3` works once you remove the fixed host port mappings and the proxy addresses the services by name.

Backend replicas safely share background jobs, coordinated through Redis (BullMQ).

### Building from source

An override switches the two Intlayer services from `image:` to `build:`. From a checkout of the repository:

```sh
cd docker/selfhost
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

Without a checkout, set `INTLAYER_BUILD_CONTEXT=https://github.com/aymericzip/intlayer.git#main` in `.env` to build from the repository itself.

The dashboard's `VITE_*` build args follow `DOMAIN`, `STUDIO_URL` and `BACKEND_URL` from the same file. This is how a [custom domain](#custom-domain) is applied.

### Backup and upgrade

```sh
# Backup one volume (repeat for intlayer_redis-data and intlayer_minio-data)
docker compose stop
docker run --rm -v intlayer_mongo-data:/data -v "$(pwd)":/backup busybox tar czf /backup/mongo-data.tar.gz /data
docker compose start

# Upgrade, volumes are kept
docker compose pull && docker compose up -d
```

</Tab>
</Tabs>

### Installer settings

Without `--mode` (or `INTLAYER_MODE`), the installer shows a menu: `desktop`, `docker` (all-in-one) or `compose`.

It also reads the variables below. Since the script is piped into the shell, pass them to the shell, not to `curl`:

```sh
curl -fsSL https://intlayer.org/install.sh | INTLAYER_COMPOSE_DIR=./cms sh -s -- --mode compose
```

```powershell
$env:INTLAYER_MODE = "compose"; $env:INTLAYER_COMPOSE_DIR = ".\cms"; irm https://intlayer.org/install.ps1 | iex
```

| Variable                  | Default                   | Applies to | Description                                                |
| ------------------------- | ------------------------- | ---------- | ---------------------------------------------------------- |
| `INTLAYER_MODE`           | _(asked)_                 | all        | `desktop`, `docker` or `compose`, same as `--mode`         |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop    | Where the app installer is saved                           |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker     | All-in-one image to pull                                   |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker     | Where to write the environment file                        |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker     | Container name                                             |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker     | Named volume mounted at `/data`                            |
| `INTLAYER_APP_PORT`       | `3000`                    | docker     | Host port for the dashboard                                |
| `INTLAYER_API_PORT`       | `3100`                    | docker     | Host port for the API                                      |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker     | Host port for the MinIO console                            |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose    | Where `docker-compose.yml` and `.env` are written          |
| `INTLAYER_SELFHOST_REF`   | `main`                    | both       | Git ref the compose file and env template are fetched from |
| `INTLAYER_BUILD_CONTEXT`  | `…/intlayer.git#main`     | both       | Build context used when a custom domain requires a rebuild |
| `INTLAYER_CUSTOM_IMAGE`   | `intlayer/cms-all:custom` | docker     | Tag of the all-in-one image built for a custom domain      |

> The port variables only change the **host** side of the mapping. The published images have `http://localhost:3000` and `http://localhost:3100` compiled into the dashboard, so remapped ports leave the browser calling the old ones. Keep the defaults unless you build your own images, see [Limitations](#limitations).

## First-run setup

On a fresh instance (empty database), opening the dashboard redirects you to the **`/init`** page:

1. Create the first account. Because the users collection is empty, this account is automatically promoted to **super admin**.
2. Intlayer sends a verification email through Resend or your SMTP relay. Verification is **mandatory**, so configure a mailer before you start. The verification screen shows the address the email went to. Without a mailer, sign-up stops with an "Email delivery not configured" error.
3. Click the link in the email, then sign in.

Once an admin exists, `/init` redirects to the standard sign-in page.

## Environment variables

Both Docker modes read the same file (`intlayer.env` for the container, `.env` for Compose), generated from [`docker/selfhost/.env.template`](https://github.com/aymericzip/intlayer/blob/main/docker/selfhost/.env.template).

### Required

| Variable               | Example       | Description                                                                                                                                   |
| ---------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`   | _(generated)_ | 32-byte secret for session signing                                                                                                            |
| `S3_SECRET_ACCESS_KEY` | _(generated)_ | Secret for the bundled MinIO                                                                                                                  |
| `RESEND_API_KEY`       | _(your key)_  | Transactional email via Resend. Required for first-run setup unless an SMTP relay is configured instead (see [Global mailer](#global-mailer)) |

> The all-in-one image also accepts an empty `S3_SECRET_ACCESS_KEY`: it generates one on first boot and keeps it in `/data/.s3-secret-access-key`. Docker Compose still requires it.

### Fixed by the deployment

The image (all-in-one) or the compose file sets these. Override them only for a non-standard topology.

`DOMAIN`, `STUDIO_URL` and `BACKEND_URL` are the exception: set them in the env file and they take precedence in both modes (see [Custom domain](#custom-domain)).

| Variable           | All-in-one                                          | Docker Compose            | Description                                                                   |
| ------------------ | --------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------- |
| `PORT`             | `3100`                                              | `3100`                    | Backend listening port                                                        |
| `STUDIO_URL`       | `http://localhost:3000`                             | `http://localhost:3000`   | Public URL of the dashboard                                                   |
| `BACKEND_URL`      | `http://localhost:3100`                             | `http://localhost:3100`   | Public URL of the backend API                                                 |
| `DOMAIN`           | `localhost`                                         | `localhost`               | Cookie domain                                                                 |
| `SELF_HOSTED`      | `true`                                              | `true`                    | Disables the cloud-only API endpoints (billing, subscriptions, marketplace)   |
| `MONGODB_URI`      | `mongodb://127.0.0.1:27017/intlayer?replicaSet=rs0` | `mongodb://mongo:27017/…` | MongoDB connection string, any `mongodb://` or `mongodb+srv://` cluster works |
| `REDIS_URL`        | `redis://127.0.0.1:6379`                            | `redis://redis:6379`      | Redis                                                                         |
| `S3_ENDPOINT`      | `http://127.0.0.1:9000`                             | `http://minio:9000`       | MinIO (server-to-server)                                                      |
| `S3_BUCKET_NAME`   | `intlayer`                                          | `intlayer`                | Bucket name                                                                   |
| `S3_ACCESS_KEY_ID` | `intlayer`                                          | `intlayer`                | MinIO access key                                                              |

In Compose, `app` shares the network of `backend` (`network_mode: service:backend`), so server-side rendering reaches the API on `localhost:3100`, like the browser.

As a result, `backend` publishes the dashboard port, and `app` must be recreated whenever `backend` is (`docker compose up -d --force-recreate app`).

### Custom domain

The backend reads its public URLs at runtime, but the dashboard has them **compiled in**: the published `intlayer/cms-frontend` and `intlayer/cms-all` images only work on `http://localhost:3000`.

Your own domain therefore needs two things. The installer prepares both when you answer the domain question:

1. **Three variables in the env file**, read by the backend (cookies, email links, OAuth callbacks, uploaded file URLs) and used as build args by `docker-compose.build.yml`:

   ```sh fileName="intlayer.env"
   DOMAIN=example.org                          # cookie domain, parent of the hosts below
   STUDIO_URL=https://studio.example.org
   BACKEND_URL=https://back.example.org
   ```

2. **A dashboard image built with those URLs.** Docker builds it straight from the repository, no checkout needed:

   ```sh
   # Docker Compose: the override reads the build args from .env
   docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build

   # All-in-one
   docker build -f docker/selfhost/Dockerfile \
     --build-arg VITE_DOMAIN=example.org \
     --build-arg VITE_STUDIO_URL=https://studio.example.org \
     --build-arg VITE_IDE_URL=https://studio.example.org \
     --build-arg VITE_BACKEND_URL=https://back.example.org \
     -t intlayer/cms-all:custom \
     https://github.com/aymericzip/intlayer.git#main
   ```

Then put a reverse proxy with TLS in front of the container: `studio.example.org` → port `3000`, `back.example.org` → `3100`. The session cookie is scoped to `DOMAIN`, so both hosts must share that suffix.

[Access keys restricted to IP addresses](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/access_keys.md#restrict-the-ip-addresses) read the client address from the `X-Forwarded-For` header set by this proxy. If another public proxy or load balancer other than Cloudflare sits in front of it, its address is the one checked.

### Optional (features degrade gracefully when absent)

| Variable                                         | Feature                                   |
| ------------------------------------------------ | ----------------------------------------- |
| `OPENAI_API_KEY`                                 | AI-assisted translation and content audit |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`       | GitHub OAuth login                        |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`       | Google OAuth login                        |
| `GITLAB_CLIENT_ID`, `GITLAB_CLIENT_SECRET`       | GitLab OAuth login                        |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | Microsoft OAuth login                     |

### Running without Redis or S3

Only MongoDB is required. When Redis or the S3 storage is missing or refuses the connection, the backend still starts, and Studio shows an error message at the top of the dashboard for each of them.

| Missing service | Variables                                                                                    | What stops working                                                                                                                                                                                                          |
| --------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Redis**       | `REDIS_URL`                                                                                  | Live translations and auto-fill on push are disabled. Database jobs and commits of Studio edits run in the memory of the backend: they are lost if it restarts, so run a single replica. Scan results are no longer cached. |
| **S3 storage**  | `S3_ENDPOINT`, `S3_PUBLIC_URL`, `S3_BUCKET_NAME`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Project screenshots are not generated, assets and avatars cannot be uploaded, and the images already stored are not displayed.                                                                                              |

Fix the variables, then restart the backend: it connects to Redis at startup only. A hidden message comes back if the service fails in another way.

### Global mailer

Every transactional email, password resets and magic links included, goes through one global setup:

<Tabs group="mailer">
<Tab label="Resend" value="resend">

```sh fileName="intlayer.env"
RESEND_API_KEY=<your-resend-key>
MAIL_FROM=Intlayer <no-reply@example.com>
```

`MAIL_FROM` must use a domain verified in your Resend account, otherwise Resend refuses the email.

</Tab>
<Tab label="SMTP" value="smtp">

```sh fileName="intlayer.env"
MAIL_SMTP_HOST=smtp.example.com
MAIL_SMTP_PORT=587
MAIL_SMTP_USER=<user>
MAIL_SMTP_PASSWORD=<password>
MAIL_FROM=Intlayer <no-reply@example.com>
```

As soon as `MAIL_SMTP_HOST` is set, SMTP is used and `RESEND_API_KEY` is ignored. Set `MAIL_SMTP_SECURE=true` for port `465`.

</Tab>
<Tab label="Mail catcher (all-in-one)" value="mail-catcher">

The all-in-one image bundles [Mailpit](https://github.com/axllent/mailpit), off by default. It captures emails without delivering them, so you can try Intlayer or finish first-run setup without a mail provider.

```sh fileName="intlayer.env"
MAIL_CATCHER=true
# Optional: protect the web UI with basic auth
MP_UI_AUTH=admin:change-me
```

Add `-p 8025:8025` to the `docker run` command, then open **http://localhost:8025** to read every email (verification, magic links, password resets, invitations) and click its links.

- While it is on, it overrides `RESEND_API_KEY` and `MAIL_SMTP_*`. Messages are kept in `/data/mailpit`.
- Anyone who can reach port `8025` can read password-reset links: keep it off public hosts, or set `MP_UI_AUTH`.
- Other [Mailpit options](https://mailpit.axllent.org/docs/configuration/runtime-options/) (`MP_*`) are read from the same env file.

</Tab>
</Tabs>

`MAIL_PROVIDER` is only needed to force one transport when both are configured (for instance `MAIL_PROVIDER=resend` to keep Resend while an SMTP host is present).

| Variable             | Example                        | Description                                                                  |
| -------------------- | ------------------------------ | ---------------------------------------------------------------------------- |
| `MAIL_FROM`          | `Intlayer <no-reply@acme.com>` | Sender header for either transport. Accepts a bare address or `Name <email>` |
| `MAIL_SMTP_HOST`     | `smtp.acme.com`                | SMTP host. Setting it selects the SMTP transport                             |
| `MAIL_SMTP_PORT`     | `587`                          | SMTP port (defaults to `587`)                                                |
| `MAIL_SMTP_SECURE`   | `false`                        | Implicit TLS. Set `true` for port `465`                                      |
| `MAIL_SMTP_USER`     | _(your user)_                  | SMTP username (optional; omit for unauthenticated relays)                    |
| `MAIL_SMTP_PASSWORD` | _(your password)_              | SMTP password                                                                |
| `MAIL_PROVIDER`      | `resend`                       | Optional override: `smtp` or `resend`. Leave unset to auto-select            |

> Precedence: an organization's own mailer (configured from the **Organization** dashboard) takes priority over the global mailer, which in turn takes priority over the default Resend key.

## Connecting your Intlayer project

Once the stack is running, point your project at the self-hosted backend and dashboard instead of `intlayer.org`.

<StudioView page="projects#access-keys" highlight="create" />

### Project configuration

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    /**
     * URL of the self-hosted Studio.
     * Default: https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL, // e.g. http://localhost:3000

    /**
     * URL of the self-hosted backend API.
     * Default: https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL, // e.g. http://localhost:3100
  },
};

export default config;
```

Set the environment variables in your project's `.env`:

```sh
INTLAYER_CMS_URL=http://localhost:3000
INTLAYER_BACKEND_URL=http://localhost:3100
INTLAYER_CLIENT_ID=<your-client-id>
INTLAYER_CLIENT_SECRET=<your-client-secret>
```

Create access credentials in your self-hosted dashboard under **Projects → Access keys** at `http://localhost:3000/projects`.

### `@intlayer/api` SDK

When using the `@intlayer/api` SDK programmatically, pass `backendURL` explicitly:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cms = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    backendURL: process.env.INTLAYER_BACKEND_URL, // http://localhost:3100
  },
});

const { data: dictionaries } = await dictionaryEndpoint(cms).getDictionaries();
```

## Limitations

- **A custom domain means a rebuild.** Browser-facing `VITE_*` URLs are inlined into the dashboard at build time, and the published images (and desktop app) ship with `localhost` / Intlayer Cloud values. Out of the box the dashboard must be accessed at `http://localhost:3000` and the API at `:3100`; the same applies if you remap the host ports. Given a domain, the installer sets up a rebuild from the repository (see [Custom domain](#custom-domain)), which takes several minutes. Pointing the desktop app at a self-hosted backend is not supported.
- **Email requires a working mailer.** First-run setup enforces email verification, so configure `RESEND_API_KEY` or an [SMTP relay](#global-mailer) (`MAIL_SMTP_*`). After the first admin signs in, each organization can also configure its own SMTP or Resend mailer from the dashboard. For a trial, the all-in-one image can capture emails with its [built-in mail catcher](#global-mailer) instead.
- **The desktop app needs Node.js** on the machine to start its embedded server.
- **No documentation assistant.** The intlayer.org AI doc assistant (`/api/ai/ask`, `/api/search/doc`) needs ~130 MB of pre-computed documentation embeddings, which the self-host images don't ship, so self-hosted mode doesn't register those two routes. The dashboard's own AI features (translation, audit, autocomplete, chat) work and only need `OPENAI_API_KEY`.

## Frequently Asked Questions

<FAQ>

<Question title="Should I use the all-in-one Docker image or Docker Compose to self-host Intlayer?">

Use the all-in-one image `intlayer/cms-all` for a trial or a small single-server install: the dashboard, API, MongoDB, Redis and MinIO run in one container with one volume. Use Docker Compose for production. It runs one container per service, lets you scale the backend, and lets you swap any datastore for a managed offering.

</Question>

<Question title="Can I use MongoDB Atlas and AWS S3 with a self-hosted Intlayer instance?">

Yes. Any `mongodb://` or `mongodb+srv://` cluster works through `MONGODB_URI`, and any S3-compatible storage through `S3_ENDPOINT` and the `S3_*` credentials. With Docker Compose, remove the service you replace and its `depends_on` entry, then override the variable on `backend`. Redis can be external too, through `REDIS_URL`.

</Question>

<Question title="Why does my self-hosted Intlayer dashboard fail on a custom domain?">

The published dashboard images have `http://localhost:3000` and `http://localhost:3100` compiled in. A custom domain needs two changes: set `DOMAIN`, `STUDIO_URL` and `BACKEND_URL` in the env file, and rebuild the dashboard image with the matching `VITE_*` build arguments. The installer prepares both when you answer its domain question. Then add a reverse proxy with TLS.

</Question>

<Question title="Why do I get an Email delivery not configured error on sign-up?">

Email verification is mandatory, and your instance has no working mailer. Set `RESEND_API_KEY`, or `MAIL_SMTP_HOST` with its port and credentials, in the env file, plus a `MAIL_FROM` address. For a trial of the all-in-one image, set `MAIL_CATCHER=true`, publish port `8025`, and open the verification link from the built-in Mailpit inbox.

</Question>

</FAQ>

## Useful links

- [Intlayer Studio documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)
- [Configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md)
- [Studio SDK: `@intlayer/api`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md#programmatic-access-with-the-intlayerapi-sdk)
- [Desktop app releases](https://github.com/aymericzip/intlayer/releases/latest)
- Docker Hub: [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all), [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend), [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend), mirrored on GHCR under `ghcr.io/aymericzip/intlayer/`
- [`docker/selfhost/`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost): Dockerfile, `docker-compose.yml` and `.env.template`
