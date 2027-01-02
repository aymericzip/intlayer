---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: getOgLocale फ़ंक्शन दस्तावेज़ीकरण | intlayer
description: "en-GB या fr जैसे locale को Open Graph के लिए ज़रूरी og:locale फ़ॉर्मेट में बदलने के लिए getOgLocale का उपयोग करें: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - अंतरराष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# दस्तावेज़ीकरण: `intlayer` में `getOgLocale` फ़ंक्शन

## विवरण

`getOgLocale` फ़ंक्शन किसी locale को `og:locale` meta tag की वैल्यू में बदलता है। Open Graph को `language_TERRITORY` फ़ॉर्मेट चाहिए: `en_GB` मान्य है, `en-GB` और `en` मान्य नहीं हैं।

जब locale में देश नहीं होता, तो फ़ंक्शन उस भाषा का सबसे संभावित देश जोड़ देता है।

## पैरामीटर

- `locale?: LocalesValues`
  - **विवरण**: बदला जाने वाला locale (जैसे, `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`)।
  - **प्रकार**: `LocalesValues` (वैकल्पिक)

## रिटर्न

- **प्रकार**: `string`
- **विवरण**: Open Graph locale। यदि locale नहीं दिया गया है या अमान्य है, तो यह Open Graph का डिफ़ॉल्ट `en_US` लौटाता है।

## उदाहरण उपयोग

### Locale बदलना

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### वैकल्पिक locale जोड़ना

`og:locale:alternate` पेज की अन्य भाषाओं को उसी फ़ॉर्मेट में सूचीबद्ध करता है:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, locales, type LocalesValues } from "intlayer";

const getOgLocaleTags = (currentLocale: LocalesValues) => [
  { property: "og:locale", content: getOgLocale(currentLocale) },
  ...locales
    .filter((locale) => locale !== currentLocale)
    .map((locale) => ({
      property: "og:locale:alternate",
      content: getOgLocale(locale),
    })),
];
```

### Next.js Metadata

```typescript fileName="app/[locale]/layout.tsx" codeFormat="typescript"
import { getOgLocale, locales } from "intlayer";
import type { Metadata } from "next";
import type { LocalPromiseParams } from "next-intlayer";

export const generateMetadata = async ({
  params,
}: LocalPromiseParams): Promise<Metadata> => {
  const { locale } = await params;

  return {
    openGraph: {
      locale: getOgLocale(locale),
      alternateLocale: locales
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) => getOgLocale(alternateLocale)),
    },
  };
};
```

## किनारे के मामले

- **कई देशों में बोली जाने वाली भाषाएँ:**
  - बिना देश वाली भाषा को केवल एक देश मिलता है: `pt` से `pt_BR` और `zh` से `zh_CN` मिलता है। किसी दूसरे देश के लिए पूरा locale दें, जैसे `pt-PT`।

- **Open Graph के विशेष कोड:**
  - `ar` से `ar_AR` और `es-419` से `es_LA` मिलता है।

- **लिपि वाले locale:**
  - परिणाम से लिपि हटा दी जाती है: `zh-Hant` से `zh_TW` मिलता है।
