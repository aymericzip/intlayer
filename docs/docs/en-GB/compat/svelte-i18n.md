---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migrate from Svelte I18n to Intlayer"
description: "Learn how to migrate your Svelte application from svelte-i18n to Intlayer using the compat adapter."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrate from Svelte I18n to Intlayer

Moving your Svelte application from `svelte-i18n` to Intlayer takes just a moment using the compat adapter.

## What to do

Run the init command in your project:

```bash
npx intlayer init --interactive
```

This generates `intlayer.config.ts`. Then add `svelteI18nVitePlugin()` from `@intlayer/svelte-i18n/plugin` to your SvelteKit / Vite plugins: it aliases `svelte-i18n` to `@intlayer/svelte-i18n`. In the content rule, set `format: "icu"`: `init` currently writes `i18next`, which prints `{name}` as plain text.

## What it does under the hood

svelte-i18n is built on stores (`$_`, `$t`, `$format`, etc.) and ICU MessageFormat.

Under the hood:

- **Stores:** `@intlayer/svelte-i18n` re-implements them. `$_` is a store derived from the current locale that returns an Intlayer resolver.
- **Keys:** In a flat key such as `$_('home.title')`, the first segment names the Intlayer dictionary.
- **ICU Syntax:** The shared ICU resolver parses it, like `intl-messageformat`.
- **Formatters:** `$date`, `$time` and `$number` use cached `Intl.DateTimeFormat` / `Intl.NumberFormat` instances and honour your named formats.
- **Babel/SWC Analysis:** The Intlayer analyser reads the store calls (`$_`) in your `.svelte` files at build time to know which dictionaries and fields you use.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)

For a step-by-step setup, read the [svelte-i18n migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_svelte-i18n_to_intlayer.md).
