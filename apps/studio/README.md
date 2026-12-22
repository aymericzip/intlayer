# Intlayer Studio

[Open Intlayer Studio](https://studio.intlayer.org) to manage projects, translations, databases, feature flags and experiments, and to explore audience analytics.

Studio uses TanStack Start, React and the Intlayer backend. The same workspace builds the web interface and the Tauri desktop client.

## Local development

From the repository root, install dependencies and build the workspace dependencies.

```sh
bun install
bun run turbo build --filter='studio^...'
```

Copy `apps/studio/.env.template` to `apps/studio/.env` if you do not already have local settings. Set `VITE_SITE_URL` and `VITE_CMS_URL` to `http://localhost:3000` and point `VITE_BACKEND_URL` at your backend.

```sh
cd apps/studio
bun run dev
```

Open [localhost:3000](http://localhost:3000). Use `bun run test` to run the tests or `bun run build` to build the web application.

For Docker deployment, see the [self-hosting guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md).
