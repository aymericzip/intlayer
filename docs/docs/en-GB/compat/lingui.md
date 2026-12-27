---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Added the Astro setup"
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

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

With Astro, use the integration from `astro-intlayer/compat`. It replaces `intlayer()` and the Vite plugin, and your `@lingui/*` imports stay as they are:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## What it does under the hood

Lingui utilises macros (like `` t`Hello ${name}` `` and `<Trans>`) which are compiled into runtime calls like `i18n._(id, values)`.

Under the hood:

- **Macros:** They compile as before, so your source code does not change.
- **Runtime translation:** The aliased `i18n._()` reads Intlayer dictionaries, built from your catalogs by a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md). Use explicit message ids: ids generated from the source text are not resolved against the catalogs.
- **ICU capabilities:** Intlayer's ICU parser handles plural, select and the other ICU variants, with the same rendered output.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)

For a step-by-step setup, read the [Lingui migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_lingui_to_intlayer.md).

## Frequently Asked Questions

<FAQ>

<Question title="Can I keep my Lingui `.po` catalogues with Intlayer?">

Yes. Declare a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) with `format: "lingui"`. A file such as `locales/en/messages.po` becomes the `messages` dictionary, and JSON catalogues from `@lingui/format-json` work with the same rule.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="Does `i18n.load()` still work after switching to `@intlayer/lingui`?">

Yes, as a fallback. Messages passed to `i18n.load()` or `loadAndActivate()` are used when an id is missing from the compiled dictionaries, which take precedence. Those catalogues still ship in your bundle and the adapter logs a warning in development, so drop the imports once your content rule covers them.

</Question>

<Question title="Why does my app show the source message instead of the translation?">

The id was not found, so the adapter falls back to the `message` written in your code, then to the id. The usual cause is an id generated from the source text. Give each message an explicit id that matches your catalogue, such as `t({ id: "hero.title", message: "Welcome" })` or `<Trans id="hero.title">`.

</Question>

</FAQ>
