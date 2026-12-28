---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/nuxtjs-i18n: Compat Adapter for @nuxtjs/i18n"
description: "Keep your @nuxtjs/i18n code and serve it from Intlayer: install @intlayer/nuxtjs-i18n, alias the imports, and see what the adapter changes under the hood."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: Compat Adapter for @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` is a Nuxt module that replaces `@nuxtjs/i18n` to move your app to Intlayer.

## What to do

To initialize the project, run:

```bash
npx intlayer init --interactive
```

This creates `intlayer.config.ts`. Then replace `@nuxtjs/i18n` with `@intlayer/nuxtjs-i18n` in the `modules` array of `nuxt.config.ts`.

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## What it does under the hood

`@nuxtjs/i18n` wraps `vue-i18n` while providing Nuxt-specific routing composables (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Translations:** The `@intlayer/vue-i18n` composer handles them (`vue-i18n` formats, pipe plurals, reactivity). The module auto-imports `useI18n()` and aliases `#i18n`, but not `vue-i18n`: rename those imports to `@intlayer/vue-i18n`.
- **Routing:** Mirrors the routing composables using Intlayer's localized URL helpers.
- **Configuration:** Locales, default locale and routing come from `intlayer.config.ts`; a remaining `i18n` key in `nuxt.config.ts` is ignored.

## Frequently Asked Questions

<FAQ>

<Question title="How do `@nuxtjs/i18n` strategies map to Intlayer routing modes?">

Set `routing.mode` in `intlayer.config.ts` in place of `strategy`:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer also offers a `search-params` mode, which the adapter reports as `no_prefix`.

</Question>

<Question title="Does `defineI18nRoute` still work for localized page paths?">

The call compiles but does nothing, so existing pages do not break. Declare localized paths in the `routing.rewrite` setting of `intlayer.config.ts`, described in [custom URL rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/custom_url_rewrites.md). `useSetI18nParams()` is also a no-op, and message catalogs defined through `i18n.config.ts` are never loaded.

</Question>

<Question title="Can I keep my `locales/*.json` files in Nuxt with Intlayer?">

Yes. Declare a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) with `format: "vue-i18n"` and a path such as `./locales/${locale}.json`. Intlayer compiles the files into dictionaries at build time and watches them in development. Lazy loading entries in the `i18n` key of `nuxt.config.ts` are no longer read, so the rule replaces them.

Files written in TypeScript or JavaScript work the same way: end the path with their extension, such as `./locales/${locale}.ts`. See [TypeScript message files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md#formats). They must export a plain object: `defineI18nLocale()` is not supported.

</Question>

</FAQ>

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)
