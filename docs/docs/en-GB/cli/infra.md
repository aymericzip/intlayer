---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: Self-Host Intlayer Studio"
description: "Install the Intlayer desktop app or self-host Intlayer Studio with Docker, as an all-in-one container or a Docker Compose stack."
keywords:
  - CLI
  - Infrastructure
  - Self-hosting
  - Desktop app
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "Add init infra command"
author: aymericzip
---

# Intlayer CLI Init Infra Command

## Description

`init infra` sets up Intlayer on your machine: the desktop app or a self-hosted Studio. It downloads the hosted installer (`https://intlayer.org/install.sh` on macOS / Linux, `https://intlayer.org/install.ps1` on Windows) and runs it in your terminal, so its prompts and progress reach you unchanged.

The command asks how you want to run Intlayer, or lets you skip the step:

- **Desktop app**: downloads the native dashboard for your OS and CPU, then opens or installs it. It talks to the Intlayer Cloud backend.
- **All-in-one Docker**: dashboard + API + MongoDB + Redis + MinIO in one container with one volume. Writes the generated secrets to `./intlayer.env` and pulls `intlayer/cms-all`.
- **Docker Compose**: one container per service, for scalable self-hosting. Writes `docker-compose.yml` and `.env` into `./intlayer/` and pulls the images.

The CLI runs the hosted installer instead of re-implementing its steps, so `npx intlayer init infra` and `curl -fsSL https://intlayer.org/install.sh | sh` run the same setup.

## Usage

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

The same step is offered from the checklist of `npx intlayer init --interactive`, under **Infrastructure (desktop app / self-hosting)**.

## Options

- `-m, --mode <mode>` - Optional, but required without a terminal. Skips the menu: `desktop`, `docker` (all-in-one) or `compose`. Any other value exits with an error listing these modes.

## Examples

### Pick the mode interactively

```bash
npx intlayer init infra
```

### Install the desktop app

```bash
npx intlayer init infra --mode desktop
```

### Self-host with the all-in-one container

```bash
npx intlayer init infra --mode docker
```

### Self-host with Docker Compose

```bash
npx intlayer init infra --mode compose
```

## Example output

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

Given a domain (e.g. `example.org`), the installer suggests `https://studio.example.org` for the dashboard and `https://back.example.org` for the API, and writes them to the environment file. The published dashboard image only works on `localhost`, so it then has you build from the repository.

- [Custom domain](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md#custom-domain)

## Installer settings

The CLI passes these environment variables on to the installer. Set them before running the command:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Variable                  | Default                   | Applies to | Description                                                                  |
| ------------------------- | ------------------------- | ---------- | ---------------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(asked)_                 | all        | `desktop`, `docker` or `compose`, for a direct installer run (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop    | Where the app installer is saved                                             |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker     | All-in-one image to pull                                                     |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker     | Where to write the environment file                                          |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker     | Container name                                                               |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker     | Named volume mounted at `/data`                                              |
| `INTLAYER_APP_PORT`       | `3000`                    | docker     | Host port for the dashboard                                                  |
| `INTLAYER_API_PORT`       | `3100`                    | docker     | Host port for the API                                                        |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker     | Host port for the MinIO console                                              |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose    | Where `docker-compose.yml` and `.env` are written                            |
| `INTLAYER_SELFHOST_REF`   | `main`                    | both       | Git ref the compose file and env template are fetched from                   |

> The port variables only change the **host** side of the mapping. The published images have `http://localhost:3000` and `http://localhost:3100` compiled into the dashboard bundle, so keep the defaults unless you build your own images.

- [self-hosting guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md#limitations)

## Requirements

- **Desktop app** needs [Node.js](https://nodejs.org): the app embeds the dashboard's server and starts it with the machine's own `node` binary.
- **Docker modes** need [Docker](https://docs.docker.com/get-docker/) (Docker Desktop with the WSL 2 backend on Windows). The Compose mode also needs the `docker compose` plugin.

## Notes

- Re-running is safe and doubles as the upgrade path: the installer never overwrites an existing environment file, so it pulls the latest images and keeps your secrets.
- The installer is downloaded to a temporary directory and deleted when it exits, whatever the outcome.
- The command exits with the installer's code. If the download fails, the CLI prints the `curl … | sh` (or `irm … | iex`) command to run the installer directly.
- The Docker modes need a mailer to send sign-in emails. The installer asks for one. If you skip the question, or run without a terminal (which skips every question), configure Resend or SMTP in the generated environment file: see [Global mailer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md#global-mailer).

## Related

- [Self-hosting guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md)
- [Initialize Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)
