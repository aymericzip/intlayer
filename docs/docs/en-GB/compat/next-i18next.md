---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: Compat Adapter for next-i18next"
description: "Keep your next-i18next code and serve it from Intlayer: install @intlayer/next-i18next, alias the imports, and see what the adapter changes under the hood."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Rename the plugin to `createNextI18n()`"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Document the language detection of `getT` on Next.js 14 and 15, and the build callers of `getT`, `useT` and `<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-i18next: Compat Adapter for next-i18next

For a complete and detailed step-by-step tutorial, please see our full [next-i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_next-i18next_to_intlayer.md).

- [next-i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_next-i18next_to_intlayer.md)

The adapter covers both the Pages Router and the App Router, and your `next-i18next` code stays as it is.

## What to do

To begin, run:

```bash
npx intlayer init --interactive
```

This creates the required Intlayer setup file. To swap to Intlayer behind the scenes, update your `next.config.ts`:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## What it does under the hood

`createNextI18n()` composes Next.js's native behaviour alongside the core `next-intlayer` plugin, injecting all required Webpack/Turbopack aliases for `next-i18next`, `react-i18next`, and `i18next`.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation` wraps your `App` in `IntlayerProvider`. `serverSideTranslations` loads no JSON into the page props, since dictionaries are compiled at build time: it only returns the `_nextI18Next` shape your pages expect.
- **Client hooks:** Delegates immediately to `@intlayer/react-i18next` retaining all formatting, plurals, and nested namespace features.
- **`getT` (App Router):** the language comes from the `lng` option, then the `localeParamName` root param, the `headerName` header, the `cookieName` cookie, the locale `next-intlayer` resolves (`x-intlayer-locale` header, locale cookie, `Accept-Language`) and finally `fallbackLng`. The plugin turns root params on only where Next.js provides `next/root-params`: Next.js 16, or Next.js 15 with `experimental.rootParams` (or `cacheComponents`). On Next.js 14, and on 15 without the flag, `getT` never imports that module, so the build needs no workaround: pass `lng`, or let the proxy set the locale header.
- **Build optimisation:** `getT`, `useT` and `<Trans>` of `next-i18next/server` and `next-i18next/client` are known to the build, which keeps and prunes their dictionaries as it does for `useIntlayer`.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)

## Frequently Asked Questions

<FAQ>

<Question title="Do I still need `public/locales` and `next-i18next.config.js` with Intlayer?">

You can keep both. A [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) with `format: "i18next"` reads the JSON files in `public/locales` at build time. The plugin reads `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` and `interpolation.escapeValue` from `next-i18next.config.js` and inlines them, so your pages keep those settings.

</Question>

<Question title="How do I change the language in the App Router with `@intlayer/next-i18next`?">

Use `useChangeLanguage` from `next-i18next/client`, as before. It writes the language cookie (`i18next` by default), switches the client language and calls `router.refresh()` so Server Components render again. The URL does not change.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="Does the `next-i18next` adapter work with Turbopack and webpack?">

Yes. `createNextI18n()` writes the aliases for `next-i18next`, `react-i18next` and `i18next` into both `turbopack.resolveAlias` and the webpack `resolve.alias`, and adds these packages to `transpilePackages`. The Pages Router needs that last step, or Node would load the original library on the server. Your existing `webpack` function still runs.

</Question>

</FAQ>
