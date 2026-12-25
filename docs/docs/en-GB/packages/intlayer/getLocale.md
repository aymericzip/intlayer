---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: getLocale function documentation | intlayer
description: "Use getLocale to detect the locale of a request from its cookie or headers, with a fallback to your default locale."
keywords:
  - getLocale
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# getLocale function documentation

The `getLocale` function detects the locale of a request. It reads the stored locale (cookie or header), then `Accept-Language`, then falls back to the default locale. To read the locale from a URL or a path, use [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/exports.md).

## Usage

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Output: 'fr'
```

## Parameters

| Parameter   | Type                                            | Description                               |
| ----------- | ----------------------------------------------- | ----------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | Reads a request header by name. Optional. |
| `getCookie` | `(name: string) => string \| null \| undefined` | Reads a request cookie by name. Optional. |

## Returns

A `Promise` resolving to the detected locale, or the default locale.
