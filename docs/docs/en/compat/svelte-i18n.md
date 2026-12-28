---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Rename the plugin to `svelteI18n()`"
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

This generates `intlayer.config.ts`. Then add `svelteI18n()` from `@intlayer/svelte-i18n/plugin` to your SvelteKit / Vite plugins: it aliases `svelte-i18n` to `@intlayer/svelte-i18n`. In the content rule, set `format: "icu"`: `init` currently writes `i18next`, which prints `{name}` as plain text.

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

With Astro, use the integration from `astro-intlayer/compat`. It replaces `intlayer()` and the Vite plugin, and your `svelte-i18n` imports stay as they are:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

## What it does under the hood

svelte-i18n is built on stores (`$_`, `$t`, `$format`, etc.) and ICU MessageFormat.

Under the hood:

- **Stores:** `@intlayer/svelte-i18n` re-implements them. `$_` is a store derived from the current locale that returns an Intlayer resolver.
- **Keys:** In a flat key such as `$_('home.title')`, the first segment names the Intlayer dictionary.
- **ICU Syntax:** The shared ICU resolver parses it, like `intl-messageformat`.
- **Formatters:** `$date`, `$time` and `$number` use cached `Intl.DateTimeFormat` / `Intl.NumberFormat` instances and honor your named formats.
- **Babel/SWC Analysis:** The Intlayer analyzer reads the store calls (`$_`) in your `.svelte` files at build time to know which dictionaries and fields you use.

For a step-by-step setup, read the [svelte-i18n migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_svelte-i18n_to_intlayer.md).

## Frequently Asked Questions

<FAQ>

<Question title="Can I keep my svelte-i18n JSON files with Intlayer?">

Yes. Declare a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) with `format: "icu"`, since svelte-i18n uses ICU MessageFormat. Intlayer reads the files at build time. With one file per namespace, `$_('home.title')` reads `title` from `home.json`.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

Files written in TypeScript or JavaScript work the same way: end the path with their extension, such as `./src/locales/${locale}/${key}.ts`. See [TypeScript message files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md#formats).

</Question>

<Question title="Do `addMessages`, `register` and `waitLocale` still work with Intlayer?">

Yes, for messages you keep outside Intlayer, such as catalogs fetched at runtime. `addMessages()` compiles their ICU syntax, `register()` loads them asynchronously and `waitLocale()` resolves once the loaders settle. Intlayer dictionaries need none of these calls, and `$isLoading` is always `false`.

</Question>

<Question title="What does `$_` show when a translation is missing?">

It follows the svelte-i18n order: the requested locale, then the `fallbackLocale` passed to `init()`, then your `handleMissingMessage` callback, then the `default` value of the call, and finally the id itself. Seeing `home.title` on screen usually means no `home` dictionary has a `title` field.

</Question>

</FAQ>

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)
