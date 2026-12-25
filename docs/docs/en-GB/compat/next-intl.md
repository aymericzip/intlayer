---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl: Compat Adapter for next-intl

For a complete and detailed step-by-step tutorial, please see our full [next-intl Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_next-intl_to_intlayer.md).

- [next-intl Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_next-intl_to_intlayer.md)

Moving from `next-intl` to Intlayer keeps your application's routing and syntax.

## What to do

Execute the following command in your repository:

```bash
npx intlayer init --interactive
```

This will create an `intlayer.config.ts`. In your `next.config.ts`, use the plugin wrapper to seamlessly inject the `next-intl` aliases towards `@intlayer/next-intl`.

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

## What it does under the hood

The bundler wrapper aliases `next-intl`, `/server`, `/routing`, `/navigation` and `/middleware` to `@intlayer/next-intl`, so `Link`, `redirect` and `usePathname` come from the adapter too. Imports left as `next-intl` keep its types: rename them to `@intlayer/next-intl` to type keys against your dictionaries.

- **ICU runtime:** Plurals (`=0`, `one`, `other`), select/selectordinal, `#` and formatted arguments (`{ts, date, long}`) work: the content rule converts them at build time and the adapter evaluates them.
- **`useTranslations()` & `getTranslations()`:** Without a namespace, the first key segment names the dictionary. A nested namespace (`about.counter`) splits into a dictionary and a key prefix.
- **Rich formatting:** `t.rich()` returns React nodes and `t.markup()` a string, both from `<tag>chunks</tag>` markup.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` and the other formatters use native `Intl`. Named formats are read from the `formats` passed to `createFormatter`, not from your next-intl configuration.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)
