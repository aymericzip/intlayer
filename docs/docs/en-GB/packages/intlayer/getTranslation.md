---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: getTranslation Function Documentation | intlayer
description: "Use getTranslation to pick the content of a given locale from a translation map, with an optional fallback locale."
keywords:
  - getTranslation
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Remove the deprecated exports"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initial history"
author: aymericzip
---

# Documentation: `getTranslation` Function in `intlayer`

## Description

The `getTranslation` function (the runtime counterpart of `t`) retrieves the content of a specific locale from a set of customisable language content. If that locale is not found, it returns the content of the `fallback` locale, or `undefined` when none is passed.

For more details on how to declare translations, see the [Translation documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/translation.md).

- [Translation documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/translation.md)

## Parameters

- `languageContent: CustomizableLanguageContent<Content>`
  - **Description**: An object containing translations for various locales. Each key represents a locale, and its value is the corresponding content.
  - **Type**: `CustomizableLanguageContent<Content>`
    - `Content` can be any type, defaulting to `string`.

- `locale: Locales`
  - **Description**: The locale for which content is to be retrieved.
  - **Type**: `Locales`

- `fallback?: Locales`
  - **Description**: The locale to use when `locale` has no content.
  - **Type**: `Locales`

## Returns

- **Type**: `Content`
- **Description**: The content of the specified locale, else of the `fallback` locale.

## Example Usage

### Basic Usage

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // Output: "Bonjour"
```

### Missing Locale:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // Output: "Hello" (fallback locale content)
```

### Using Custom Content Types:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Output: "Bonjour"
```

## Edge Cases

- **Locale Not Found:**
  - When the `locale` is not found in `languageContent` (nor its base language, `fr` for `fr-CA`), the function returns the content of the `fallback` locale.
- **Incomplete Language Content:**
  - Partial objects are deep-merged with the base language and the `fallback` locale.
- **TypeScript Enforcement:**
  - If the locales in `languageContent` do not match the project configuration, TypeScript will enforce all required locales to be defined, ensuring the content is complete and type-safe.
