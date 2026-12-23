---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: vue-intlayer Package Documentation
description: Vue-specific integration for Intlayer, providing plugins and composables for Vue applications.
keywords:
  - vue-intlayer
  - vue
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - vue-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "The second argument of every read hook can be a function returning the locale or the selector"
  - version: 10.0.0
    date: 2026-06-23
    changes: "Add usePathname utility"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Unified documentation for all exports"
author: aymericzip
---

# vue-intlayer Package

The `vue-intlayer` package provides the necessary tools to integrate Intlayer into Vue applications. It includes a Vue plugin and composables for handling multilingual content.

## Installation

```bash
npm install vue-intlayer
```

## Exports

### Plugin

Import:

```tsx
import "vue-intlayer";
```

| Function          | Description                                         |
| ----------------- | --------------------------------------------------- |
| `installIntlayer` | Vue plugin to install Intlayer in your application. |

### Composables

Import:

```tsx
import "vue-intlayer";
```

| Composable             | Description                                                                                                      | Related documentation                                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `useIntlayer`          | Based on `useDictionary`, but injects an optimised version of the dictionary from the generated declaration.     | -                                                                                                                        |
| `useDictionary`        | Processes objects that resemble dictionaries (key, content). It processes `t()` translations, enumerations, etc. | -                                                                                                                        |
| `useDictionaryAsync`   | Same as `useDictionary`, but handles asynchronous dictionaries.                                                  | -                                                                                                                        |
| `useDictionaryDynamic` | Same as `useDictionary`, but handles dynamic dictionaries.                                                       | -                                                                                                                        |
| `useLocale`            | Returns the current locale and a function to set it.                                                             | -                                                                                                                        |
| `usePathname`          | Returns the current pathname as a `ComputedRef<string>` with the locale segment removed. Reactive to `popstate`. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/vue-intlayer/usePathname.md)     |
| `useRewriteURL`        | Client-side composable to manage URL rewrites. Automatically updates the URL if a localised rewrite rule exists. | [useRewriteURL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/vue-intlayer/useRewriteURL.md) |
| `useIntl`              | Returns the Intl object for the current locale.                                                                  | -                                                                                                                        |
| `useLoadDynamic`       | Composable to load dynamic dictionaries.                                                                         | -                                                                                                                        |

> The second argument of `useIntlayer` and `useDictionary` can be a function returning the locale or the selector: Vue calls it in its reactive scope. A ref is accepted too. See [Reactive selector](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md).

### Functions

Import:

```tsx
import "vue-intlayer";
```

| Function        | Description                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| `getDictionary` | Processes objects resembling dictionaries (key, content). Handles `t()` translations, enumerations, etc.     |
| `getIntlayer`   | Based on `getDictionary`, but injects an optimised version of the dictionary from the generated declaration. |

### Markdown

Import:

```tsx
import "vue-intlayer/markdown";
```

| Function                  | Description                                                  |
| ------------------------- | ------------------------------------------------------------ |
| `installIntlayerMarkdown` | Vue plugin to install Intlayer Markdown in your application. |
