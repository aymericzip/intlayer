---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: lynx-intlayer Package Documentation
description: "The lynx-intlayer package integrates Intlayer into Lynx apps, with the polyfills and helpers needed for locale support on mobile."
keywords:
  - lynx-intlayer
  - lynx
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - lynx-intlayer
  - exports
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Unified documentation for all exports"
author: aymericzip
---

# lynx-intlayer Package

The `lynx-intlayer` package provides the necessary tools to integrate Intlayer into Lynx applications.

## Installation

```bash
npm install lynx-intlayer
```

## Exports

### Polyfill

Import:

```tsx
import "lynx-intlayer";
```

| Function           | Description                                                                  |
| ------------------ | ---------------------------------------------------------------------------- |
| `intlayerPolyfill` | Function which applies the necessary polyfills for Lynx to support Intlayer. |

### Rsbuild Plugin

The `lynx-intlayer` package provides an Rsbuild plugin to integrate Intlayer into the Lynx build process.

Import:

```tsx
import "lynx-intlayer/plugin";
```

| Function             | Description                                                           |
| -------------------- | --------------------------------------------------------------------- |
| `pluginIntlayerLynx` | Rsbuild plugin which integrates Intlayer into the Lynx build process. |
