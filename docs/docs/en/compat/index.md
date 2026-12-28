---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Intlayer Compat Adapters for Existing i18n Libraries"
description: "Migrate your existing i18n solution to Intlayer with zero friction using compat adapters."
keywords:
  - compat
  - migration
  - internationalization
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Intlayer Compat Adapters

Intlayer provides **compat adapters** for the most popular i18n libraries, so you can migrate a large application without rewriting it.

These adapter packages expose the **exact same public API** as your existing i18n libraries, but delegate all translation work to Intlayer at runtime.

## How it works

When you use a compat adapter, you do not need to rewrite your application's imports or change how you use your translation hooks and components. Instead, Intlayer's bundler plugins automatically alias your existing imports to the Intlayer compat packages.

For example, a developer replaces `import { useTranslation } from 'react-i18next'` with `import { useTranslation } from '@intlayer/react-i18next'` (done automatically via the bundler plugin), and the app keeps working with translations now served from Intlayer dictionaries. Keys are also typed against your Intlayer dictionaries when you import from the `@intlayer/*` package: TypeScript does not follow the bundler alias.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)

## Available Compat Adapters

Choose your existing library below to see how to migrate seamlessly. Step-by-step guides are listed in the [migration overview](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration.md).

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/lingui.md)

## Frequently Asked Questions

<FAQ>

<Question title="Do the Intlayer compat adapters only work with Vite?">

No. `next-intl` and `next-i18next` ship a Next.js plugin, `@nuxtjs/i18n` is replaced by a Nuxt module, and `ngx-translate` has an esbuild plugin for the Angular CLI next to its Vite one. Elsewhere, you can rename the imports to the `@intlayer/*` package and add the Intlayer plugin of your bundler, as described in the [migration guides](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration.md). With Astro, `astro-intlayer/compat` exports one integration per adapter.

</Question>

<Question title="What is the difference between a compat adapter and a full migration to Intlayer?">

A compat adapter keeps your current calls, such as `t()` or `<FormattedMessage>`, and serves them from Intlayer dictionaries. A full migration replaces those calls with `useIntlayer` and moves content into `.content.ts` files next to your components. You can start with the adapter and convert one component at a time.

</Question>

<Question title="Do I need to convert my JSON translation files to use a compat adapter?">

No. A [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) points Intlayer at your existing message files and declares their `format`: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` or `po`. Intlayer compiles them into dictionaries at build time, so your translators can keep working in the same files. They can be JSON, PO, TypeScript or JavaScript files.

</Question>

</FAQ>
