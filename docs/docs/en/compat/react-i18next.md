---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: Compat Adapter for react-i18next"
description: "Keep your react-i18next code and serve it from Intlayer: install @intlayer/react-i18next, alias the imports, and see what the adapter changes under the hood."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Rename the plugin to `reactI18next()`"
  - version: 9.9.5
    date: 2026-12-01
    changes: "Document Trans value escaping, nested tags, children defaults and instance language sync"
  - version: 9.9.3
    date: 2026-11-28
    changes: "Document fallbackNS support"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/react-i18next: Compat Adapter for react-i18next

For a complete and detailed step-by-step tutorial, please see our full [react-i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_react-i18next_to_intlayer.md).

- [react-i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_react-i18next_to_intlayer.md)

Using Intlayer's compat adapter allows you to migrate from `react-i18next` without any changes to your source code imports.

## What to do

To initialize the project, run:

```bash
npx intlayer init --interactive
```

During initialization, Intlayer will install `@intlayer/react-i18next` and create `intlayer.config.ts`. In your bundler (like Vite), apply the Intlayer plugin:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

With Astro, use the integration from `astro-intlayer/compat`. It replaces `intlayer()` and the Vite plugin, and your `react-i18next` imports stay as they are:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## What it does under the hood

The `reactI18next()` plugin wraps the core `vite-intlayer` plugin and injects resolve aliases for `react-i18next` and `i18next`, redirecting them to `@intlayer/react-i18next` and `@intlayer/i18next`.

- **`useTranslation` & `withTranslation`:** Rewritten on Intlayer's native hooks, with TypeScript completion for your dictionary keys. Supports namespaces (e.g. `t('namespace:key')`) and the `fallbackNS` set on the i18next instance registered with `initReactI18next`. Keys from the namespaces declared in i18next's `CustomTypeOptions['fallbackNS']` type-check too. Interpolated values are not HTML-escaped, since React escapes rendered text.
- **Plurals & Context:** Handles i18next's suffix-based pluralization (`key_one`, `key_other`) using native `Intl.PluralRules` and context suffixes (`key_male`).
- **`<Trans>` Component:** Re-implemented to support the `components` prop, object and array forms, and numbered tags `<1>...</1>` directly mapping to your React nodes, nested tags included (`<1>a <1>b</1></1>`). Without `defaults`, the children serve as the default message, and as the key when there is no `i18nKey`. Values passed in `values` render as text: markup in a value never becomes an element, as with react-i18next.
- **`i18n` instance:** Resolves keys directly from Intlayer without fetching large JSON files, resulting in significantly lower bundle sizes. The language of the instance registered with `initReactI18next` or passed to `I18nextProvider` drives the components: `init({ lng })` and `i18n.changeLanguage()` switch the locale, and the Intlayer provider's locale (routing, storage) is kept in sync with it.

## Frequently Asked Questions

<FAQ>

<Question title="Can I keep `initReactI18next` and `I18nextProvider` with Intlayer?">

Yes. The language of the instance registered with `initReactI18next`, or passed to `I18nextProvider`, drives your components, and `i18n.changeLanguage()` switches the locale. The Intlayer provider is kept in sync with it. Remove the `resources` option and its JSON imports: the adapter ignores them and reads the compiled dictionaries.

</Question>

<Question title="Why is my translated value not HTML-escaped with `useTranslation`?">

`useTranslation` and `<Trans>` leave interpolated values unescaped because React already escapes the text it renders, so escaping twice would show entities such as `&amp;` on screen. Values passed to `<Trans>` through `values` also render as text, so markup inside a user supplied value never becomes an element.

</Question>

<Question title="Do I need a custom Vite alias for `react-i18next` and `i18next`?">

No. `reactI18next()` from `@intlayer/react-i18next/plugin` adds both aliases and runs the Intlayer build, so your imports stay as they are. TypeScript does not follow a bundler alias: import from `@intlayer/react-i18next` where you want keys checked against your dictionaries.

</Question>

</FAQ>

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)
