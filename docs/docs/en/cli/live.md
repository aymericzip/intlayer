---
createdAt: 2024-08-11
updatedAt: 2026-12-24
priority: 5
title: "intlayer live: Sync Studio Content at Runtime"
description: "Use Intlayer Live Content to push content changes made in Studio to your running application without rebuilding or redeploying it."
keywords:
  - Live Content
  - Studio
  - Runtime
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Live Content commands

Live Content lets your app reflect Studio content changes at runtime. No rebuild or redeploy required. When enabled, updates are streamed to a Live Content server that refreshes the dictionaries your application reads. See [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md) for more details.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live start --with 'next dev --turbopack'"
}
```

`intlayer live` runs in front of your app (`npx intlayer live 3000:4143 --with 'next start'`) or on its own port (`npx intlayer live --with 'next start'`). See the [schemas of both setups](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md#two-ways-to-run-intlayer-live), and [how to check that it works](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md#checking-that-it-works).

## Arguments:

- **`[ports]`**: Public port and port of your app, such as `3000:4143`. `intlayer live` serves your app and the live routes on the first port. See [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md).

- **`--with`**: Command starting your app. `intlayer live` stops when it stops, with the same exit code.

  > Example: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: File keeping the Studio content between two runs. It is served at startup while Studio cannot be reached, and ignored when older than the build.

  > Example: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Configuration options:**

- **`--base-dir`**: Specify the base directory for the project. To retrieve the intlayer configuration, the command will look for the `intlayer.config.{ts,js,json,cjs,mjs}` file in the base directory.

- **`--no-cache`**: Disable the cache.

  > Example: `npx intlayer dictionary push --env-file .env.production.local`

- **`--ci`**: Run the command in every Intlayer project of the monorepo (or only the current one when run from a project directory). Per-project credentials can be injected via `INTLAYER_PROJECT_CREDENTIALS`, a JSON map of project path to `{ "clientId", "clientSecret" }`.

  > Example: `npx intlayer live --ci`

**Log options:**

- **`--verbose`**: Enable verbose logging for debugging. (default to true using CLI)
