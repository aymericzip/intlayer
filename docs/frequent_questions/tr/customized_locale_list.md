---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 4
title: Dil listesi nasıl özelleştirilir?
description: "Intlayer'ın desteklediği locale listesini intlayer.config.ts'te özelleştirin; bölgesel varyantlar ve varsayılan locale dahil."
keywords:
  - diller
  - liste
  - intlayer
  - yapılandırma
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

# İngilizce gibi bir dil tipini engellemek mümkün mü? Sözlüklerime İngilizce ekliyorum ama henüz sitede İngilizceyi aktif etmek istemiyorum

Evet. İngilizceyi `internationalization.locales` dışında bırakın: sitede yalnızca listelenen locale'ler kullanılabilir. Varsayılan `strictMode` (`inclusive`) ile `en` çevirilerini içerik dosyalarınızda tutabilirsiniz.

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

veya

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

İngilizce hazır olduğunda `Locales.ENGLISH` değerini `locales` listesine geri ekleyin.

`useLocale` hook'u yapılandırılan bu locale'leri `availableLocales` olarak döndürür:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
