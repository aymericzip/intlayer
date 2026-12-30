<p align="center">
  <a href="https://intlayer.org">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="Intlayer" />
  </a>
</p>

# Intlayer Studio, API

The REST API of a self-hosted [Intlayer Studio](https://intlayer.org/doc/concept/studio). Its dashboard is [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend).

[Self-hosting guide](https://intlayer.org/doc/self-hosting) • [Intlayer Studio](https://intlayer.org/doc/concept/studio) • [GitHub](https://github.com/aymericzip/intlayer) • [Discord](https://discord.gg/7uxamYVeCk)

![Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp?raw=true)

## Quick start

The installer writes `docker-compose.yml` and a `.env` with generated secrets into `./intlayer`, then pulls the images:

```sh
npx intlayer init infra --mode compose
```

Set up a mailer in `intlayer/.env` (Resend or SMTP), then start the stack:

```sh
cd intlayer && docker compose up -d
```

Open http://localhost:3000 and create the first account, which becomes the super admin.

To try Intlayer in a single container, use [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all).

## Configuration

The API listens on port `3100`. Its health check is `/health`.

| Variable                                                                                     | Description                                               |
| -------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `BETTER_AUTH_SECRET`                                                                         | **Required.** Signs the sessions                          |
| `MONGODB_URI`                                                                                | **Required.** MongoDB connection string                   |
| `REDIS_URL`                                                                                  | Redis, for job queues and caching                         |
| `S3_ENDPOINT`, `S3_PUBLIC_URL`, `S3_BUCKET_NAME`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | S3-compatible storage for avatars, screenshots and assets |
| `RESEND_API_KEY`                                                                             | Sends emails through Resend                               |
| `MAIL_SMTP_HOST`, `MAIL_SMTP_PORT`, `MAIL_SMTP_USER`, `MAIL_SMTP_PASSWORD`                   | Sends emails through an SMTP relay                        |
| `MAIL_FROM`                                                                                  | Sender address, on a domain your mail provider accepts    |
| `DOMAIN`, `STUDIO_URL`, `BACKEND_URL`                                                        | Cookie domain and public URLs                             |
| `OPENAI_API_KEY`                                                                             | Enables the AI features                                   |

Without Redis or S3, the API still starts and the dashboard shows [what stops working](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md#running-without-redis-or-s3). Every other variable is in the [env template](https://github.com/aymericzip/intlayer/blob/main/docker/selfhost/.env.template).

## Tags

- `latest`: the most recent build
- `X.Y.Z` (also `vX.Y.Z`): a given Intlayer version

Images are built for `linux/amd64` and `linux/arm64`, and mirrored on GHCR as `ghcr.io/aymericzip/intlayer/cms-backend`.

## Images

| Image                                                                     | Contents                                 | Use it for                              |
| ------------------------------------------------------------------------- | ---------------------------------------- | --------------------------------------- |
| [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all)           | Dashboard, API, MongoDB, Redis and MinIO | Trials and small single-server installs |
| [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend) | Dashboard only                           | Docker Compose, Kubernetes              |
| [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend)   | API only                                 | Docker Compose, Kubernetes              |

## Links

- [Self-hosting guide](https://intlayer.org/doc/self-hosting): environment variables, custom domain, backups
- [Dockerfile and Compose files](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost)
- [Report an issue](https://github.com/aymericzip/intlayer/issues)
- [License (Apache 2.0 with Commons Clause)](https://github.com/aymericzip/intlayer/blob/main/apps/backend/LICENSE.md): free to self-host, selling it needs a commercial license (contact@intlayer.org)
