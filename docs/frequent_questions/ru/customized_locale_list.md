---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Как настроить список локалей?
description: "Настройте список поддерживаемых Intlayer локалей в intlayer.config.ts, включая региональные варианты и локаль по умолчанию."
keywords:
  - локали
  - список
  - intlayer
  - конфигурация
  - availableLocales
  - defaultLocale
  - useLocale
  - хук
  - локаль
  - список
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# Можно ли заблокировать определённый язык, например английский? Я добавляю английский в свои словари, но пока не хочу, чтобы английский был доступен на сайте

Да. Не включайте английский в `internationalization.locales`: на сайте доступны только перечисленные локали. При значении `strictMode` по умолчанию (`inclusive`) переводы `en` можно оставить в файлах контента.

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

или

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

Когда английская версия будет готова, верните `Locales.ENGLISH` в `locales`.

Хук `useLocale` возвращает эти настроенные локали как `availableLocales`:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
