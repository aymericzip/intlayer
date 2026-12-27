---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: كيفية تخصيص قائمة اللغات؟
description: "خصّص قائمة اللغات التي يدعمها Intlayer في intlayer.config.ts، بما في ذلك المتغيرات الإقليمية واللغة الافتراضية."
keywords:
  - اللغات
  - القائمة
  - intlayer
  - التهيئة
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - اللغة
  - القائمة
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# هل من الممكن حظر نوع لغة، مثل الإنجليزية؟ أنا أضيف الإنجليزية في قواميسي لكن لا أريد أن تكون الإنجليزية متاحة على الموقع بعد

نعم. لا تضع الإنجليزية في `internationalization.locales`: لا تتوفر في الموقع إلا اللغات المدرجة. مع `strictMode` الافتراضي (`inclusive`) يمكنك إبقاء ترجمات `en` في ملفات المحتوى.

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

أو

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

عندما تصبح الإنجليزية جاهزة، أعد إضافة `Locales.ENGLISH` إلى `locales`.

يعيد الخطاف `useLocale` هذه اللغات المكوّنة باسم `availableLocales`:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
