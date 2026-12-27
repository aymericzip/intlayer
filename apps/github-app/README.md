# Intlayer GitHub App

Connects GitHub repositories to Intlayer. User documentation: [github_app.md](../../docs/docs/en/github_app.md). See [AGENTS.md](./AGENTS.md) for the architecture.

## Create the GitHub App

In GitHub, open **Settings → Developer settings → GitHub Apps → New GitHub App**:

| Setting                                 | Value                                               |
| --------------------------------------- | --------------------------------------------------- |
| Webhook URL                             | `https://<address of this service>/webhooks/github` |
| Webhook secret                          | A random value, `GITHUB_APP_WEBHOOK_SECRET`         |
| Setup URL                               | Address of the Studio (optional)                    |
| Where can this GitHub App be installed? | **Any account**                                     |

Repository permissions:

| Permission    | Access         | Used to                                         |
| ------------- | -------------- | ----------------------------------------------- |
| Contents      | Read and write | Read the configuration, commit the translations |
| Pull requests | Read and write | Propose the changes                             |
| Workflows     | Read and write | Add the workflow files                          |
| Metadata      | Read-only      | Required by GitHub                              |

Subscribe to the **Push** event. GitHub always sends the installation events.

Then generate a private key at the bottom of the page of the app.

## Run it

1. Copy `.env.template` to `.env` and fill it in.
2. Set the same `GITHUB_APP_SERVICE_SECRET` on the backend, with `GITHUB_APP_URL` pointing to this service. Without them, the backend keeps using the GitHub accounts of the members.
3. Run `bun run dev`. GitHub needs a public address to deliver webhooks: use a tunnel during development.

Docker image, from the root of the monorepo:

```sh
docker build -t intlayer-github-app -f ./apps/github-app/Dockerfile .
```

## Link a project

Install the app on the repository, then connect the repository in the Studio. For a repository connected before, install the CI file from the Studio or connect it again. The user needs push access to the repository.
