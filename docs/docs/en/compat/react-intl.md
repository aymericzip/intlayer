---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrate from React Intl to Intlayer"
description: "Learn how to migrate your React application from react-intl to Intlayer using the compat adapter."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Rename the plugin to `reactIntl()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrate from React Intl to Intlayer

The compat adapter handles ICU MessageFormat and all existing `Formatted*` components of `react-intl` (FormatJS), so you can move your React app to Intlayer.

## What to do

Start by running the initialization command in your project:

```bash
npx intlayer init --interactive
```

With Vite, add `reactIntl()`: it aliases `react-intl` to `@intlayer/react-intl` at build time. With another bundler, such as Next.js, rename the imports yourself and add the Intlayer plugin of your bundler (`withIntlayer` from `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

With Astro, use the integration from `astro-intlayer/compat`. It replaces `intlayer()` and the Vite plugin, and your `react-intl` imports stay as they are:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## What it does under the hood

You keep your `IntlProvider`, without its `messages` prop: the build extracts the keys, and messages come from Intlayer dictionaries at runtime. Imports left as `react-intl` keep its types: import from `@intlayer/react-intl` to type message ids.

- **ICU MessageFormat:** Intlayer uses the `resolveMessage(..., 'icu')` resolver which fully supports the ICU pluralization, selection, date/number formatting, and rich text tags natively.
- **Method & JSX callers:** `intl.formatMessage({ id: 'a.b' })` and `<FormattedMessage id="a.b">` are identified by the Intlayer compiler plugins (`@intlayer/babel` / `@intlayer/swc`), converting flat dotted keys so that the first segment correctly resolves to the Intlayer dictionary key.
- **Formatters:** `<FormattedNumber>`, `<FormattedDate>`, etc., bridge over to the native `core/formatters` using `Intl`.

For a step-by-step setup, read the [react-intl migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_react-intl_to_intlayer.md).

## Frequently Asked Questions

<FAQ>

<Question title="Can I keep my `lang/en.json` files from react-intl?">

Yes. Declare a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) with `format: "react-intl"`, pointing at files such as `./src/lang/${locale}.json`. The first segment of each id becomes an Intlayer dictionary, so `home.title` lives in the `home` dictionary. When Intlayer writes translations back, the file keeps its flat shape.

Files written in TypeScript or JavaScript work the same way: end the path with their extension, such as `./src/lang/${locale}.ts`. See [TypeScript message files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md#formats).

</Question>

<Question title="Does `createIntl` work outside React components with Intlayer?">

Yes. `createIntl` from `@intlayer/react-intl` returns an `IntlShape` backed by the compiled dictionaries, which you can use in a server route or a utility. The `messages` and `cache` arguments are accepted but unused.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="Do `formats`, `defaultRichTextElements` and `onError` still apply?">

Yes. Keep passing them to `IntlProvider` or `createIntl`, along with `timeZone`: they apply to every message and formatter. `messages` and `onWarn` are accepted for API compatibility and do nothing, since Intlayer loads messages from its own dictionaries. Remove the JSON imports you used to feed `messages`, so they stay out of the bundle.

</Question>

</FAQ>

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)
