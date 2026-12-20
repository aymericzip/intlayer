---
createdAt: 2024-08-11
updatedAt: 2026-12-20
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

Live Content allows your app to reflect Studio content changes at runtime. No rebuild or redeploy is required. When enabled, updates are streamed to a Live Content server that refreshes the dictionaries your application reads. See [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md) for more details.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live start --with 'next dev --turbopack'"
}
```

## Arguments:

**Configuration options:**

- **`--base-dir`**: Specify the base directory for the project. To retrieve the intlayer configuration, the command will look for the `intlayer.config.{ts,js,json,cjs,mjs}` file in the base directory.

- **`--no-cache`**: Disable the cache.

  > Example: `npx intlayer dictionary push --env-file .env.production.local`

- **`--ci`**: Run the command in every Intlayer project of the monorepo (or only the current one when run from a project directory). Per-project credentials can be injected via `INTLAYER_PROJECT_CREDENTIALS`, a JSON map of project path to `{ "clientId", "clientSecret" }`.

  > Example: `npx intlayer live --ci`

**Log options:**

- **`--verbose`**: Enable verbose logging for debugging. (defaults to true when using the CLI)
