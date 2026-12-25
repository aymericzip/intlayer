---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migrate from Lingui to Intlayer"
description: "Learn how to migrate your application from Lingui to Intlayer using the compat adapter."
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrate from Lingui to Intlayer

Moving from Lingui to Intlayer keeps your macro workflow: the macros stay, and Intlayer's JSON compilation serves the messages.

## What to do

To begin, initialise Intlayer in your project:

```bash
npx intlayer init --interactive
```

This creates your `intlayer.config.ts`. Keep `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` in your build, running _before_ the Intlayer compiler. Then add `lingui()` from `@intlayer/lingui/plugin` to your Vite config: it aliases `@lingui/core` and `@lingui/react` to `@intlayer/lingui`.

## What it does under the hood

Lingui utilises macros (like `` t`Hello ${name}` `` and `<Trans>`) which are compiled into runtime calls like `i18n._(id, values)`.

Under the hood:

- **Macros:** They compile as before, so your source code does not change.
- **Runtime translation:** The aliased `i18n._()` reads Intlayer dictionaries, built from your catalogs by a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md). Use explicit message ids: ids generated from the source text are not resolved against the catalogs.
- **ICU capabilities:** Intlayer's ICU parser handles plural, select and the other ICU variants, with the same rendered output.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)

For a step-by-step setup, read the [Lingui migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_lingui_to_intlayer.md).
