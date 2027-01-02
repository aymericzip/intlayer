---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: توثيق دالة getOgLocale | intlayer
description: "استخدم getOgLocale لتحويل locale مثل en-GB أو fr إلى تنسيق og:locale الذي يتطلبه Open Graph: en_GB و fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - التدويل
  - التوثيق
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "بداية التاريخ"
author: aymericzip
---

# التوثيق: دالة `getOgLocale` في `intlayer`

## الوصف

تحوّل الدالة `getOgLocale` الـ locale إلى قيمة وسم meta ‏`og:locale`. يتطلب Open Graph التنسيق `language_TERRITORY`: القيمة `en_GB` صالحة، أما `en-GB` و`en` فغير صالحتين.

عندما لا يتضمن الـ locale بلدًا، تضيف الدالة البلد الأكثر احتمالًا للغة.

## المعاملات

- `locale?: LocalesValues`
  - **الوصف**: الـ locale المراد تحويله (مثل `Locales.ENGLISH_UNITED_KINGDOM`، `"fr"`).
  - **النوع**: `LocalesValues` (اختياري)

## القيم المرجعة

- **النوع**: `string`
- **الوصف**: الـ locale الخاص بـ Open Graph. إذا كان الـ locale غير موجود أو غير صالح، تعيد الدالة `en_US`، وهي القيمة الافتراضية في Open Graph.

## مثال على الاستخدام

### تحويل الـ locales

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### إضافة الـ locales البديلة

يسرد `og:locale:alternate` اللغات الأخرى للصفحة بالتنسيق نفسه:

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

### Metadata في Next.js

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

## الحالات الخاصة

- **اللغات المستخدمة في عدة بلدان:**
  - تحصل اللغة بدون بلد على بلد واحد فقط: `pt` تعيد `pt_BR` و`zh` تعيد `zh_CN`. لاستهداف بلد آخر، مرّر الـ locale الكامل، مثل `pt-PT`.

- **الرموز الخاصة بـ Open Graph:**
  - `ar` تعيد `ar_AR` و`es-419` تعيد `es_LA`.

- **الـ locales التي تتضمن نظام كتابة:**
  - يُحذف نظام الكتابة من النتيجة: `zh-Hant` تعيد `zh_TW`.
