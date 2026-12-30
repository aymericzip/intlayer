<p align="center">
  <a href="https://intlayer.org">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="Intlayer" />
  </a>
</p>

# Intlayer Studio, dashboard

The dashboard of a self-hosted [Intlayer Studio](https://intlayer.org/doc/concept/studio). It needs the API image, [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend).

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

The dashboard listens on port `3000`. Its health check is `/healthz`.

The published image calls the API at `http://localhost:3100`, a URL compiled into the dashboard. To use your own domain, [rebuild the image](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md#custom-domain). The installer prepares it when you enter a domain.

## Tags

- `latest`: the most recent build
- `X.Y.Z` (also `vX.Y.Z`): a given Intlayer version

Images are built for `linux/amd64` and `linux/arm64`, and mirrored on GHCR as `ghcr.io/aymericzip/intlayer/cms-frontend`.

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
- [License (Apache 2.0 with Commons Clause)](https://github.com/aymericzip/intlayer/blob/main/apps/studio/LICENSE.md): free to self-host, selling it needs a commercial license (contact@intlayer.org)
