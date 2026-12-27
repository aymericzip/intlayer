---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Як налаштувати список локалей?
description: "Налаштуйте список локалей, які підтримує Intlayer, у intlayer.config.ts, зокрема регіональні варіанти та локаль за замовчуванням."
keywords:
  - локалі
  - список
  - intlayer
  - конфігурація
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - локаль
  - список
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# Чи можна заблокувати певну мову, наприклад англійську? Я додаю англійську у свої словники, але поки не хочу, щоб англійська була доступна на сайті

Так. Не додавайте англійську до `internationalization.locales`: на сайті доступні лише перелічені локалі. Зі значенням `strictMode` за замовчуванням (`inclusive`) переклади `en` можна залишити у файлах контенту.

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

або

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

Коли англійська версія буде готова, поверніть `Locales.ENGLISH` до `locales`.

Хук `useLocale` повертає ці налаштовані локалі як `availableLocales`:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
