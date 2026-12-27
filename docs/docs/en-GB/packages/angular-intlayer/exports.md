---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: angular-intlayer Package Documentation
description: Angular-specific integration for Intlayer, providing providers and services for Angular applications.
keywords:
  - angular-intlayer
  - angular
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents. Add usePathname utility"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Unified documentation for all exports"
author: aymericzip
---

# angular-intlayer Package

The `angular-intlayer` package provides the necessary tools to integrate Intlayer into Angular applications. It includes providers and services for handling multilingual content.

## Installation

```bash
npm install angular-intlayer
```

## Exports

Import:

```tsx
import "angular-intlayer";
```

### Setup

| Function          | Description                                               |
| ----------------- | --------------------------------------------------------- |
| `provideIntlayer` | Function to provide Intlayer in your Angular application. |

### Hooks

| Hook                   | Description                                                                                                                  | Related Doc                                                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `useIntlayer`          | Based on `useDictionary`, but injects an optimised version of the dictionary from the generated declaration.                 | -                                                                                                                        |
| `useDictionary`        | Processes objects that look like dictionaries (key, content). It processes `t()` translations, enumerations, etc.            | -                                                                                                                        |
| `useDictionaryAsync`   | Same as `useDictionary`, but handles asynchronous dictionaries.                                                              | -                                                                                                                        |
| `useDictionaryDynamic` | Same as `useDictionary`, but handles dynamic dictionaries.                                                                   | -                                                                                                                        |
| `useLocale`            | Returns the current locale and a function to set it.                                                                         | -                                                                                                                        |
| `usePathname`          | Returns the current pathname as a `Signal<string>` with the locale segment removed. Reactive to `popstate` via `DestroyRef`. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | Returns the Intl object for the current locale (`angular-intlayer/format`).                                                  | -                                                                                                                        |
| `useLoadDynamic`       | Hook to load dynamic dictionaries.                                                                                           | -                                                                                                                        |

### HTML and Markdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| Function                            | Description                                                                                                           | Related Doc                                                                                                                    |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `useTrustedHTML`                    | Returns a function that renders an `html()` or `md()` node for `[innerHTML]`. Any other value comes back as a string. | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | Registers the components of the custom tags of `html()` nodes.                                                        | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | Registers the components of the custom tags of `md()` nodes.                                                          | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/angular-intlayer/useTrustedHTML.md) |

### Components

| Component                                   | Description                                                       |
| ------------------------------------------- | ----------------------------------------------------------------- |
| `IntlayerNodeComponent` (`<intlayer-node>`) | Renders a content node; `html()` and `md()` nodes render as HTML. |
