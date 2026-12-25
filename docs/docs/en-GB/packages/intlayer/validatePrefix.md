---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: validatePrefix Function Documentation | intlayer
description: "Use validatePrefix to check whether a URL segment is a valid locale prefix according to your Intlayer configuration."
keywords:
  - validatePrefix
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Initial documentation"
author: aymericzip
---

# validatePrefix Function Documentation

The `validatePrefix` function checks whether a URL segment is a valid locale prefix according to the configuration.

## Usage

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Output: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Output: { isValid: false, localePrefix: undefined }
```

## Parameters

| Parameter | Type     | Description                                                                                                                  |
| --------- | -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `locale`  | `string` | The segment to check, without slashes (`'fr'`). An optional second argument overrides `locales`, `defaultLocale` and `mode`. |

## Returns

An object `{ isValid, localePrefix }`. `isValid` is always `true` in `no-prefix` and `search-params` modes, and for segments that do not look like a locale code.
