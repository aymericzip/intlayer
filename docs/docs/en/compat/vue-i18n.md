---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n: Compat Adapter for vue-i18n"
description: "Keep your vue-i18n code and serve it from Intlayer: install @intlayer/vue-i18n, alias the imports, and see what the adapter changes under the hood."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Rename the plugin to `vueI18n()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/vue-i18n: Compat Adapter for vue-i18n

If your app uses `vue-i18n`, the compat adapter mirrors its API, so you can move to Intlayer without rewriting your components or translation hooks.

## What to do

To get started, simply run the initialization command in your project:

```bash
npx intlayer init --interactive
```

This creates `intlayer.config.ts`. Then add the Intlayer plugin to your Vite config to alias the `vue-i18n` imports, and keep `createI18n()` and `app.use(i18n)`: they register `$t`, `<i18n-t>` and `v-t`.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

With Astro, use the integration from `astro-intlayer/compat`. It replaces `intlayer()` and the Vite plugin, and your `vue-i18n` imports stay as they are:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## What it does under the hood

The `vueI18n()` plugin injects a module alias into your bundler. Any import of `vue-i18n` in your codebase will be transparently redirected to `@intlayer/vue-i18n`.

**Under the hood, the adapter handles the complex `vue-i18n` syntax natively:**

- **Interpolation & Plurals:** Resolves `{name}` and list `{0}` interpolations. Pipe plurals (`"car | cars"`) are converted into Intlayer enumeration/plural nodes based on positional semantics.
- **Formats:** Functions like `d()` and `n()` wrap `Intl` under the hood, honoring the `datetimeFormats` and `numberFormats` defined in your options.
- **Global & Local State:** `global.locale` is mapped to a `WritableComputedRef` backed by the Intlayer client, so reactivity behaves exactly as expected (e.g. `locale.value = 'fr'`).
- **Directives:** The `v-t` directive is registered and functions normally.

Your app renders as before, with content from your Intlayer dictionaries, better bundle optimization and Studio integration. Keys are type-checked once you import `useI18n` from `@intlayer/vue-i18n` and pass a `namespace`.

## Frequently Asked Questions

<FAQ>

<Question title="Can I keep my vue-i18n JSON locale files with Intlayer?">

Yes. Declare a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) with `format: "vue-i18n"`, which parses `{name}` placeholders and pipe plurals. Intlayer reads the files at build time and watches them in development.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

Files written in TypeScript or JavaScript work the same way: end the path with their extension, such as `./src/locales/${locale}.ts`. See [TypeScript message files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md#formats). Message functions are not supported.

</Question>

<Question title="What happens to the `messages` option of `createI18n()`?">

The adapter still reads it as a lookup fallback, so a partly migrated app keeps rendering. Those JSON imports stay in your bundle, so remove them once your dictionaries cover the same keys. Runtime setters such as `setLocaleMessage()` and `mergeLocaleMessage()` only log a warning, because dictionaries are compiled at build time.

</Question>

<Question title="Does the Legacy API (`$t`, `this.$i18n`) work with `@intlayer/vue-i18n`?">

Yes. `app.use(i18n)` registers `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` and `$i18n` on the app, plus the `<i18n-t>`, `<i18n-n>` and `<i18n-d>` components and the `v-t` directive. Setting `this.$i18n.locale` changes the locale through the Intlayer client, so both APIs share one active language.

</Question>

</FAQ>

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)
