<p align="center">
  <a href="https://intlayer.org">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="Intlayer" />
  </a>
</p>

# Intlayer Studio, all-in-one

Self-host [Intlayer Studio](https://intlayer.org/doc/concept/studio) to manage the multilingual content of your apps. This image runs the dashboard, the API, MongoDB, Redis and MinIO in one container, with all data in one volume.

[Self-hosting guide](https://intlayer.org/doc/self-hosting) • [Intlayer Studio](https://intlayer.org/doc/concept/studio) • [GitHub](https://github.com/aymericzip/intlayer) • [Discord](https://discord.gg/7uxamYVeCk)

![Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp?raw=true)

## Quick start

### With the installer

It generates the secrets, asks for your mailer, writes `intlayer.env` and prints the command to run:

```sh
npx intlayer init infra --mode docker
```

### By hand

This trial setup captures emails in the container, so you don't need a mail provider:

```sh
cat > intlayer.env <<EOF
BETTER_AUTH_SECRET=$(openssl rand -hex 32)
S3_SECRET_ACCESS_KEY=$(openssl rand -hex 32)
MAIL_CATCHER=true
EOF

docker run -d --name intlayer \
  --restart unless-stopped \
  -p 3000:3000 -p 3100:3100 -p 127.0.0.1:8025:8025 \
  -v intlayer-data:/data \
  --env-file ./intlayer.env \
  intlayer/cms-all:latest
```

1. Open http://localhost:3000 and create the first account. It becomes the super admin.
2. Open the verification email at http://localhost:8025 and click its link.
3. Sign in.

Keep `intlayer.env`: a new `BETTER_AUTH_SECRET` signs everyone out, and a new `S3_SECRET_ACCESS_KEY` makes the stored files unreadable.

## Ports

| Port   | Service                                        |
| ------ | ---------------------------------------------- |
| `3000` | Dashboard                                      |
| `3100` | API, also serves the uploaded files            |
| `9001` | MinIO console (optional)                       |
| `8025` | Captured emails, with `MAIL_CATCHER=true` only |

Anyone who can reach port `8025` can read password-reset links. Keep it off public hosts, or set `MP_UI_AUTH=user:password`.

## Configuration

| Variable                                                                   | Description                                                  |
| -------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `BETTER_AUTH_SECRET`                                                       | **Required.** Signs the sessions                             |
| `S3_SECRET_ACCESS_KEY`                                                     | Secret of the bundled MinIO. Generated in `/data` when empty |
| `RESEND_API_KEY`                                                           | Sends emails through Resend                                  |
| `MAIL_SMTP_HOST`, `MAIL_SMTP_PORT`, `MAIL_SMTP_USER`, `MAIL_SMTP_PASSWORD` | Sends emails through an SMTP relay                           |
| `MAIL_FROM`                                                                | Sender address, on a domain your mail provider accepts       |
| `MAIL_CATCHER`                                                             | `true` captures emails instead of sending them               |
| `MONGODB_URI`                                                              | Uses an external MongoDB instead of the bundled one          |
| `OPENAI_API_KEY`                                                           | Enables the AI features                                      |

Sign-up requires a verified email, so set Resend, SMTP or `MAIL_CATCHER`. Every other variable is in the [env template](https://github.com/aymericzip/intlayer/blob/main/docker/selfhost/.env.template).

## Custom domain

The published image only works on `http://localhost:3000` and `http://localhost:3100`, because these URLs are compiled into the dashboard. To use your own domain, [rebuild the image](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md#custom-domain). The installer prepares it when you enter a domain.

## Connect your project

Create an access key in the dashboard, then point your app at your instance:

```ts
// intlayer.config.ts
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    backendURL: "http://localhost:3100",
  },
  studio: {
    url: "http://localhost:3000",
  },
};

export default config;
```

## Upgrade

Your data stays in the `intlayer-data` volume. [Back it up](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md#backup-and-upgrade) first.

```sh
docker pull intlayer/cms-all:latest
docker rm -f intlayer
```

Then run the `docker run` command again.

## Tags

- `latest`: the most recent build
- `X.Y.Z` (also `vX.Y.Z`): a given Intlayer version

Images are built for `linux/amd64` and `linux/arm64`, and mirrored on GHCR as `ghcr.io/aymericzip/intlayer/cms-all`.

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
