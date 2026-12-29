# Intlayer self-host images

Everything needed to run Intlayer on your own infrastructure, built from one
Dockerfile with three targets:

| Image          | Target       | Contents                                                         | Use it for                               |
| -------------- | ------------ | ---------------------------------------------------------------- | ---------------------------------------- |
| `cms-all`      | `all-in-one` | app + backend + **MongoDB 8** + **Redis** + **MinIO** + Chromium | quick trials, single-box installs        |
| `cms-frontend` | `app`        | dashboard (TanStack Start on Bun)                                | `docker-compose.yml`, Kubernetes, Swarm… |
| `cms-backend`  | `backend`    | API (Fastify on Bun) + Chromium                                  | `docker-compose.yml`, Kubernetes, Swarm… |

Published on every version bump to Docker Hub as `intlayer/<name>` (mirrored on
GHCR as `ghcr.io/aymericzip/intlayer/<name>`) by the
`selfhost-*` jobs of `.github/workflows/publish.yaml`.

Their Docker Hub pages are the files of [`docker-hub/`](docker-hub), uploaded
after each release by `scripts/update-docker-hub-pages.ts`. Edit them there: a
change made on Docker Hub is overwritten.

Users install either shape through `https://intlayer.org/install.sh` (macOS /
Linux), `install.ps1` (Windows) or `npx intlayer init infra`; both installers
fetch `docker-compose.yml` and `.env.template` from this directory on `main`.

- **All-in-one** — one container, one volume, supervised by
  [s6-overlay](https://github.com/just-containers/s6-overlay). Nothing external
  to provision.
- **Compose** — one process per container. Each service can be sized, scaled or
  swapped for a managed offering (Atlas, ElastiCache, S3…) independently.

User-facing guide: [`docs/docs/en/self_hosting.md`](../../docs/docs/en/self_hosting.md).

## Build

The build context must be the **monorepo root**:

```sh
docker build -f docker/selfhost/Dockerfile                    -t intlayer/cms-all .
docker build -f docker/selfhost/Dockerfile --target app       -t intlayer/cms-frontend .
docker build -f docker/selfhost/Dockerfile --target backend   -t intlayer/cms-backend .
```

The `app-builder` / `backend-builder` stages are shared, so the three builds hit
the same BuildKit cache and compile each app once.

> The browser-facing `VITE_*` values are inlined at **build time** and default to
> `localhost`. Pass `--build-arg VITE_BACKEND_URL=… VITE_STUDIO_URL=… VITE_DOMAIN=…`
> to target another host. `docker-compose.build.yml` does it from `DOMAIN` /
> `STUDIO_URL` / `BACKEND_URL` in `.env`, and accepts the repository URL as build
> context (`INTLAYER_BUILD_CONTEXT`) so no checkout is needed — see
> [Limitations](#limitations).

## Run — all-in-one

```sh
cp .env.template intlayer.env      # fill in the secrets and a mailer
docker run -d --name intlayer \
  --restart unless-stopped \
  -p 3000:3000 -p 3100:3100 -p 9001:9001 \
  -v intlayer-data:/data \
  --env-file ./intlayer.env \
  intlayer/cms-all
```

Open **http://localhost:3000**. A fresh instance redirects to `/init` to create the
first account, which is promoted to super admin.

`/data` holds every datastore (`/data/mongo`, `/data/redis`, `/data/minio`,
`/data/mailpit`) — mount a volume there to persist across container recreation.

Boot order is enforced through s6 dependencies:

```
mongod ─▶ init-mongo (rs.initiate) ─┐
redis ──────────────────────────────┼─▶ backend ─▶ app
minio ──▶ init-minio (bucket) ──────┘
```

Long-running services auto-restart on exit, so the backend recovers if a
datastore is briefly unavailable on first boot.

### Built-in mail catcher (Mailpit)

To try the instance without a mail provider, set `MAIL_CATCHER=true` in
`intlayer.env` and publish the Mailpit web UI:

```sh
docker run -d --name intlayer \
  --restart unless-stopped \
  -p 3000:3000 -p 3100:3100 -p 9001:9001 -p 8025:8025 \
  -v intlayer-data:/data \
  --env-file ./intlayer.env \
  intlayer/cms-all
```

Every email the backend sends (verification, magic links, password resets,
invitations) lands in **http://localhost:8025** instead of a real inbox. It
overrides `RESEND_API_KEY` / `MAIL_SMTP_*`. Mailpit's SMTP port stays internal
(`127.0.0.1:1025`) and its messages persist in `/data/mailpit`.

Whoever can reach port `8025` can read password-reset links, so do not expose it
on a public host, or protect it with `MP_UI_AUTH=user:password`. Other `MP_*`
[Mailpit options](https://mailpit.axllent.org/docs/configuration/runtime-options/)
passed in the env file are honoured. Docker Compose does not bundle it.

## Run — Docker Compose

```sh
cd docker/selfhost
cp .env.template .env      # fill in the values marked TODO
docker compose up -d
```

Services: `app`, `backend`, `mongo` (single-node replica set, initiated by its own
healthcheck), `redis`, `minio` + `minio-init` (creates the private bucket).
Data lives in the `mongo-data`, `redis-data` and `minio-data` volumes.

The service wiring (`MONGODB_URI`, `REDIS_URL`, `S3_ENDPOINT`…) is fixed in the
compose file and takes precedence over `.env`; `.env` carries the secrets, the
mailer and the optional integrations. The same `.env.template` serves the
all-in-one container (`docker run --env-file`).

`app` shares the network of `backend` (`network_mode: service:backend`): the
browser reaches the API on `localhost:3100` (compiled into the bundle), and so
does server-side rendering, since `localhost` is the same network namespace.
The dashboard port is therefore published by `backend`, and `app` must be
recreated whenever `backend` is (`docker compose up -d --force-recreate app`).

To build the images from a checkout instead of pulling them:

```sh
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

## Ports

| Port | Service                                               |
| ---- | ----------------------------------------------------- |
| 3000 | Dashboard (app)                                       |
| 3100 | API (backend)                                         |
| 9001 | MinIO console                                         |
| 8025 | Mailpit web UI (all-in-one, `MAIL_CATCHER=true` only) |

The MinIO S3 API (`9000`) stays internal: the backend serves the uploaded files
(avatars, screenshots, assets) at `BACKEND_URL/s3/…`, so the browser only
needs to reach the API.

## Configuration

- **Required:** `BETTER_AUTH_SECRET`, `S3_SECRET_ACCESS_KEY`, and a mailer
  (`RESEND_API_KEY`, or `MAIL_SMTP_*` which takes over as soon as
  `MAIL_SMTP_HOST` is set) — first-run setup
  enforces email verification. The all-in-one image tolerates an empty
  `S3_SECRET_ACCESS_KEY`: it generates one on first boot and keeps it in
  `/data/.s3-secret-access-key`. For a trial, the all-in-one image can capture
  emails instead of sending them: see
  [Built-in mail catcher](#built-in-mail-catcher-mailpit).
- **External datastores:** `MONGODB_URI` (any `mongodb://` or `mongodb+srv://`
  string), `REDIS_URL`, `S3_ENDPOINT` / `S3_BUCKET_NAME` / `S3_ACCESS_KEY_ID`.
- **Optional features (blank ⇒ disabled):** `OPENAI_API_KEY`, OAuth
  (`GITHUB_*`, `GOOGLE_*`, …).

`SELF_HOSTED=true` (API) and `VITE_SELF_HOSTED=true` (dashboard) are baked into the
images and disable the cloud-only features (billing, marketplace, analytics).

## Limitations

- **No custom domain from the published images.** `VITE_*` browser URLs are
  inlined at build time with `localhost` values, so the dashboard must be reached
  at `http://localhost:3000`. Serving it on a public domain requires rebuilding
  the images with the target URLs as build args. The backend side is runtime:
  `DOMAIN`, `STUDIO_URL` and `BACKEND_URL` in the env file
  override the localhost defaults in both modes, and the installer writes them
  (plus the build wiring) when asked for a domain.
- **Email delivery must work** before the first admin can sign in, or the
  all-in-one mail catcher (`MAIL_CATCHER=true`) must be on.
