---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: Compat Adapter for next-intl"
description: "Keep your next-intl code and serve it from Intlayer: install @intlayer/next-intl, alias the imports, and see what the adapter changes under the hood."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Read and write TypeScript message files. Rename the plugin to `createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl: Compat Adapter for next-intl

For a complete and detailed step-by-step tutorial, please see our full [next-intl Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_next-intl_to_intlayer.md).

- [next-intl Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_next-intl_to_intlayer.md)

Moving from `next-intl` to Intlayer keeps your application's routing and syntax.

## What to do

Execute the following command in your repository:

```bash
npx intlayer init --interactive
```

This will create an `intlayer.config.ts`. In your `next.config.ts`, use the plugin wrapper to seamlessly inject the `next-intl` aliases towards `@intlayer/next-intl`.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import createNextIntl from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## What it does under the hood

The bundler wrapper aliases `next-intl`, `/server`, `/routing`, `/navigation` and `/middleware` to `@intlayer/next-intl`, so `Link`, `redirect` and `usePathname` come from the adapter too. Imports left as `next-intl` keep its types: rename them to `@intlayer/next-intl` to type keys against your dictionaries.

- **ICU runtime:** Plurals (`=0`, `one`, `other`), select/selectordinal, `#` and formatted arguments (`{ts, date, long}`) work: the content rule converts them at build time and the adapter evaluates them.
- **`useTranslations()` & `getTranslations()`:** Without a namespace, the first key segment names the dictionary. A nested namespace (`about.counter`) splits into a dictionary and a key prefix.
- **Rich formatting:** `t.rich()` returns React nodes and `t.markup()` a string, both from `<tag>chunks</tag>` markup.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` and the other formatters use native `Intl`. Named formats are read from the `formats` passed to `createFormatter`, not from your next-intl configuration.

## Frequently Asked Questions

<FAQ>

<Question title="Does the next-intl middleware still work with Intlayer?">

Yes. `createMiddleware` from the adapter runs Intlayer's proxy and also writes the `NEXT_LOCALE` cookie. The `routing` argument is accepted but ignored: locales, default locale and URL mode come from `intlayer.config.ts`, so declare them there. If you set your own `routing.storage`, it replaces the `NEXT_LOCALE` default of the plugin.

</Question>

<Question title="Can I keep my `messages/en.json` files from next-intl?">

Yes. Declare a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) with `format: "next-intl"`, which parses ICU placeholders such as `{count, plural, one {# item} other {# items}}`. With one file per locale, each top level key is a namespace.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="Does Intlayer support next-intl messages written in TypeScript?">

Yes. Point the content rule at the `.ts` files, with a default export or a single exported object. `npx intlayer init` detects them from `i18n/request.ts`.

```ts fileName="messages/en.ts"
const messages = {
  hero: { title: "Welcome {name}" },
} as const;

export default messages;
```

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.ts`,
  },
],
```

Translations written by Intlayer keep the rest of the file: types, imports, `as const` and comments. If `messages/en/index.ts` only gathers one file per namespace, use `` `./messages/${locale}/${key}.ts` ``: the file name is then the namespace.

</Question>

<Question title="Why are my `useTranslations` keys not type checked after migrating from next-intl?">

The plugin aliases `next-intl` to `@intlayer/next-intl` at build time only, and TypeScript does not follow bundler aliases. A file that still imports from `next-intl` keeps the original types. Change the import to `@intlayer/next-intl` (or `@intlayer/next-intl/server`) to check namespaces and keys against your Intlayer dictionaries.

</Question>

</FAQ>

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)
