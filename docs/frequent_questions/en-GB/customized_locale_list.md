---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: How to customise the locale list?
description: "Customise the list of locales Intlayer supports in intlayer.config.ts, including regional variants and the default locale."
keywords:
  - locales
  - list
  - intlayer
  - configuration
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - locale
  - list
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# Is it possible to block a language type, like English? I am adding English in my dictionaries but I don't want English available on the website just yet

Yes. Leave English out of `internationalization.locales`: only the listed locales are available on the website. With the default `strictMode` (`inclusive`), you can keep the `en` translations in your content files.

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

or

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const allLocales = [Locales.FRENCH, Locales.SPANISH, Locales.ENGLISH];

const config: IntlayerConfig = {
  internationalization: {
    locales: allLocales.filter((locale) => locale !== Locales.ENGLISH),
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

Once English is ready, add `Locales.ENGLISH` back to `locales`.

The `useLocale` hook returns these configured locales as `availableLocales`:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
