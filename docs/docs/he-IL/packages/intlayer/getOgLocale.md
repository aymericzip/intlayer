---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: "תיעוד הפונקציה getOgLocale | intlayer"
description: "השתמשו ב-getOgLocale כדי להמיר locale כמו en-GB או fr לפורמט og:locale ש-Open Graph דורש: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - בינאום
  - תיעוד
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# תיעוד: הפונקציה `getOgLocale` ב-`intlayer`

## תיאור

הפונקציה `getOgLocale` ממירה locale לערך של תגית ה-meta ‏`og:locale`. ‏Open Graph דורש את הפורמט `language_TERRITORY`: הערך `en_GB` תקין, ואילו `en-GB` ו-`en` אינם תקינים.

כאשר ה-locale אינו כולל מדינה, הפונקציה מוסיפה את המדינה הסבירה ביותר עבור השפה.

## פרמטרים

- `locale?: LocalesValues`
  - **תיאור**: ה-locale להמרה (למשל, `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **סוג**: `LocalesValues` (אופציונלי)

## ערך מוחזר

- **סוג**: `string`
- **תיאור**: ה-locale של Open Graph. אם ה-locale חסר או אינו תקין, מוחזר `en_US`, ברירת המחדל של Open Graph.

## דוגמאות שימוש

### המרת locales

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### הוספת ה-locales החלופיים

`og:locale:alternate` מפרט את שאר השפות של הדף, באותו פורמט:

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

### Metadata ב-Next.js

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

## מקרי קצה

- **שפות המדוברות בכמה מדינות:**
  - שפה ללא מדינה מקבלת מדינה אחת בלבד: `pt` מחזיר `pt_BR` ו-`zh` מחזיר `zh_CN`. כדי לפנות למדינה אחרת, העבירו את ה-locale המלא, כמו `pt-PT`.

- **קודים ייחודיים ל-Open Graph:**
  - `ar` מחזיר `ar_AR` ו-`es-419` מחזיר `es_LA`.

- **Locales עם מערכת כתב:**
  - מערכת הכתב מוסרת מהתוצאה: `zh-Hant` מחזיר `zh_TW`.
