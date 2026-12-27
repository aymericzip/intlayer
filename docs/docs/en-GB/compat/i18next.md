---
createdAt: 2026-06-13
updatedAt: 2026-12-26
priority: 7
title: "@intlayer/i18next: Compat Adapter for i18next"
description: "Keep your i18next code and serve it from Intlayer: install @intlayer/i18next, alias the imports, and see what the adapter changes under the hood."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Added the Astro setup"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/i18next: Compat Adapter for i18next

For a detailed step-by-step tutorial, please see our full [i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_i18next_to_intlayer.md).

- [i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next` reproduces the core runtime behaviour of `i18next`: your vanilla apps and internal modules keep the same syntax.

## What to do

To begin, initialise Intlayer in your project:

```bash
npx intlayer init --interactive
```

If you are using Vite, include the Intlayer plugin to route imports to `@intlayer/i18next`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` already adds the Intlayer Vite plugin and detects `@intlayer/i18next` once installed: do not add `i18nextVitePlugin()`. The alias keeps the `i18next` imports of your code:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## What it does under the hood

The `i18nextVitePlugin` aliases `i18next` imports to `@intlayer/i18next`, avoiding bundle bloat from JSON file inclusions.

- **Instance configuration:** `createInstance` correctly parses and applies namespace fallbacks while leveraging Intlayer's compilation pipeline for dictionary retrieval.
- **Interpolation:** Native support for `{{name}}` replacements and `$t(key)` nesting recursively.
- **Context & Plurals:** Identifies and resolves suffix formats like `key_male` and `key_one`/`key_other` evaluating against standard `Intl.PluralRules`.
- **Return objects:** The `returnObjects: true` mode safely extracts trees from Intlayer dictionaries.
- **Typing:** `getFixedT` keys and return types come from your Intlayer dictionaries. Keys from the namespaces declared in i18next's `CustomTypeOptions['fallbackNS']` type-check too.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)

## Frequently Asked Questions

<FAQ>

<Question title="Why does `t()` return the key after switching to `@intlayer/i18next`?">

The adapter found no matching entry in your compiled dictionaries. Each i18next namespace is a dictionary key, so check that a dictionary with that name exists and contains the key. For the default `translation` namespace, the adapter falls back to the `index` dictionary, built from a single file per locale. The `resources` option is ignored, so messages passed to `init()` are never read.

</Question>

<Question title="Do i18next backend and language detector plugins work with Intlayer?">

The adapter does not use them to load or detect anything. Messages come from dictionaries compiled at build time, so `i18next-http-backend` has nothing to fetch and you can remove it. A language detector's `detect()` is never called: set the language with the `lng` option or `i18next.changeLanguage()`. Logger plugins registered with `use()` still apply.

</Question>

<Question title="Can I keep my i18next JSON translation files with Intlayer?">

Yes. Point a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) at them with `format: "i18next"`, so `{{name}}` placeholders are parsed. Intlayer reads the files at build time and watches them in development.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale, key }) => `./locales/${locale}/${key}.json`,
  },
],
```

</Question>

</FAQ>
