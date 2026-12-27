---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: getLocaleName Function Documentation | intlayer
description: "Use getLocaleName to get the name of a locale in another language, for example 'French' or 'Français', to label a locale switcher."
keywords:
  - getLocaleName
  - translation
  - Intlayer
  - intlayer
  - Internationalisation
  - Documentation
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "Always start the name with an upper-case letter so server and browser render the same text"
  - version: 7.5.0
    date: 2025-12-18
    changes: "Add polyfills for React Native and older environments"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initial history"
author: aymericzip
---

# Documentation: `getLocaleName` Function in `intlayer`

## Description

The `getLocaleName` function returns the name of a locale (`displayLocale`) written in the language of `targetLocale`. If no `targetLocale` is provided, the name is written in the language of `displayLocale` itself.

## Parameters

- `displayLocale: Locales`
  - **Description**: The locale whose name you want.
  - **Type**: Enum or string representing valid locales.

- `targetLocale?: Locales`
  - **Description**: The locale in whose language the name is written.
  - **Type**: Optional. Enum or string representing valid locales.

## Returns

- **Type**: `string`
- **Description**: The name of `displayLocale` written in the language of `targetLocale`, or in its own language if `targetLocale` is not provided. It returns `"Unknown locale"` only if the engine returns no name.

## Example Usage

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Output: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Output: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.SPANISH); // Output: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Output: "English"

getLocaleName(Locales.FRENCH); // Output: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Output: "Français"
getLocaleName(Locales.FRENCH, Locales.SPANISH); // Output: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Output: "French"

getLocaleName(Locales.CHINESE); // Output: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Output: "Chinois"
getLocaleName(Locales.CHINESE, Locales.SPANISH); // Output: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Output: "Chinese"

getLocaleName("unknown-locale"); // Output: "unknown-locale" (Bun, Safari), "Unknown (LOCALE)" (Node.js, Chrome)
```

## Edge Cases

- **No `targetLocale` provided:**
  - The function defaults to returning the `displayLocale`'s own name.
- **Casing:**
  - The name always starts with an upper-case letter (`"Русский"`, `"Español"`), using the casing rules of the locale it is written in. JavaScript engines disagree here: V8 (Node.js, Chrome) returns `"русский"` while JavaScriptCore (Bun, Safari) returns `"Русский"`. A server and a browser on different engines would render different text and cause a hydration error.
- **Missing translations:**
  - The names come from the engine's `Intl.DisplayNames` data. When it has no name for a code, the engine echoes the code back.

## Polyfills for React Native and Older Environments

The `getLocaleName` function relies on the `Intl.DisplayNames` API, which is not available in React Native or older JavaScript environments. If you're using `getLocaleName` in these environments, you need to add polyfills.

Import the polyfills early in your application, ideally in your entry point file (e.g., `index.js`, `App.tsx`, or `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

For more details, see the [FormatJS polyfills documentation](https://formatjs.io/docs/polyfills/intl-displaynames/).
