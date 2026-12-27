---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: IntlayerProvider Component Documentation | solid-intlayer
description: See how to use the IntlayerProvider component for the solid-intlayer package
keywords:
  - IntlayerProvider
  - provider
  - Intlayer
  - intlayer
  - Internationalisation
  - Documentation
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - IntlayerProvider
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Unified documentation for all exports"
author: aymericzip
---

# IntlayerProvider Component Documentation

The `IntlayerProvider` is the root component that provides the internationalisation context to your Solid application. It manages the current locale state and ensures that all child components can access translations.

## Usage

```tsx
import { IntlayerProvider } from "solid-intlayer";

const App = () => (
  <IntlayerProvider>
    <MyComponent />
  </IntlayerProvider>
);
```

## Description

The `IntlayerProvider` performs the following roles:

1. **State Management**: It initialises and stores the current locale, using signals for reactivity.
2. **Locale Resolution**: It takes the `locale` prop, then the cookies or local storage, then `defaultLocale`.
3. **Context Injection**: It makes the locale and the `setLocale` function available to any component via hooks such as `useIntlayer` or `useLocale`.
4. **Persistence**: It automatically synchronises locale changes with cookies or local storage to maintain the user's preference across sessions.

## Props

- **locale** (optional): Manually set the current locale.
- **defaultLocale** (optional): Override the default locale from the configuration.
- **setLocale** (optional): Provide a custom locale setter function.
- **variant** (optional): Variant applied to every `useIntlayer` / `useDictionary` below the provider.
- **isCookieEnabled** (optional): Enable or disable cookie persistence.
