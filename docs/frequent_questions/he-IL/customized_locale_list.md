---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: כיצד להתאים אישית את רשימת השפות?
description: "התאם אישית את רשימת השפות ש-Intlayer תומכת בהן ב-intlayer.config.ts, כולל וריאנטים אזוריים ושפת ברירת המחדל."
keywords:
  - locales
  - שפות
  - list
  - רשימה
  - intlayer
  - configuration
  - הגדרות
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - locale
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# האם אפשר לחסום סוג שפה, למשל אנגלית? אני מוסיף אנגלית למילונים שלי אך עדיין לא רוצה שאנגלית תהיה זמינה באתר

כן. אל תכללו אנגלית ב-`internationalization.locales`: באתר זמינות רק השפות שברשימה. עם `strictMode` ברירת המחדל (`inclusive`) אפשר להשאיר את תרגומי `en` בקובצי התוכן.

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

או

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

כשהאנגלית מוכנה, החזירו את `Locales.ENGLISH` אל `locales`.

ה-hook `useLocale` מחזיר את השפות המוגדרות האלה בתור `availableLocales`:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
