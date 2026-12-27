---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: توثيق دالة getMultilingualUrls | intlayer
description: "استخدم getMultilingualUrls لتوليد النسخة المترجمة من عنوان URL لكل لغة مدعومة، لوسوم hreflang وخرائط الموقع."
keywords:
  - getMultilingualUrls
  - الترجمة
  - Intlayer
  - intlayer
  - التدويل
  - التوثيق
  - Next.js
  - جافا سكريبت
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getMultilingualUrls
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية التاريخ"
author: aymericzip
---

# التوثيق: دالة `getMultilingualUrls` في `intlayer`

## الوصف

تقوم دالة `getMultilingualUrls` بإنشاء خريطة من عناوين URL متعددة اللغات عن طريق إضافة بادئة للعنوان المحدد بكل لغة مدعومة. يمكنها التعامل مع عناوين URL المطلقة والنسبية، وتطبيق بادئة اللغة المناسبة بناءً على الإعدادات المقدمة أو الإعدادات الافتراضية.

**الميزات الرئيسية:**

- مطلوب معامل واحد فقط: `url`
- كائن `options` اختياري يحتوي على `locales` و`defaultLocale` و`mode`
- يستخدم إعدادات الدولية في مشروعك كإعدادات افتراضية
- يدعم أوضاع التوجيه المتعددة: `prefix-no-default` و`prefix-all` و`no-prefix` و`search-params`
- يعيد كائن خريطة مع جميع اللغات كمفاتيح وعناوين URL المقابلة لها كقيم

## توقيع الدالة

```typescript
getMultilingualUrls(
  url: string,                   // مطلوب
  options?: {                    // اختياري
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
  }
): StrictModeLocaleMap<string>
```

## المعاملات

### المعاملات المطلوبة

- `url: string`
  - **Description**: سلسلة URL الأصلية التي سيتم إضافة البادئة لها باستخدام اللغات.
  - **Type**: `string`
  - **Required**: نعم

### المعاملات الاختيارية

- `options?: object`
  - **الوصف**: كائن الإعدادات لسلوك تحديد موقع عنوان URL.
  - **النوع**: `object`
  - **مطلوب**: لا (اختياري)

  - `options.locales?: Locales[]`
    - **الوصف**: مصفوفة اللغات المدعومة. إذا لم يتم توفيرها، يتم استخدام اللغات المكونة من إعدادات المشروع الخاص بك.
    - **النوع**: `Locales[]`
    - **القيمة الافتراضية**: [`إعدادات المشروع`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md#middleware)

  - `options.defaultLocale?: Locales`
    - **الوصف**: اللغة الافتراضية للتطبيق. إذا لم يتم توفيرها، يتم استخدام اللغة الافتراضية المكونة من إعدادات المشروع الخاص بك.
    - **النوع**: `Locales`
    - **القيمة الافتراضية**: [`إعدادات المشروع`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md#middleware)

  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **الوصف**: وضع توجيه عنوان URL لمعالجة اللغة. إذا لم يتم توفيره، يتم استخدام الوضع المكون من إعدادات المشروع الخاص بك.
    - **النوع**: `'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **القيمة الافتراضية**: [`إعدادات المشروع`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md#middleware)
    - **الأوضاع**:
      - `prefix-no-default`: لا توجد بادئة للغة الافتراضية، بادئة لجميع الأخرى
      - `prefix-all`: بادئة لجميع اللغات بما فيها الافتراضية
      - `no-prefix`: لا توجد بادئة لغة في عنوان URL
      - `search-params`: استخدام معاملات الاستعلام للغة (على سبيل المثال، `?locale=fr`)

### القيم المرجعة

- **النوع**: `StrictModeLocaleMap<string>`
- **الوصف**: كائن يربط كل لغة بعنوان URL متعدد اللغات المقابل لها.

## مثال على الاستخدام

### الاستخدام الأساسي (استخدام إعدادات المشروع)

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getMultilingualUrls, Locales } from "intlayer";

// يستخدم إعدادات مشروعك للغات وdefaultLocale والوضع mode
getMultilingualUrls("/dashboard");
// الإخراج (بافتراض أن إعدادات المشروع تحتوي على en و fr مع وضع 'prefix-no-default'):
// {
//   en: "/dashboard",
//   fr: "/fr/dashboard"
// }
```

### عناوين URL النسبية

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getMultilingualUrls, Locales } from "intlayer";

getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// المخرج: {
//   en: "/dashboard",
//   fr: "/fr/dashboard"
// }
```

### عناوين URL المطلقة

```typescript
getMultilingualUrls("https://example.com/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// المخرج: {
//   en: "https://example.com/en/dashboard",
//   fr: "https://example.com/fr/dashboard"
// }
```

### أنماط التوجيه المختلفة

```typescript
// prefix-no-default: بدون بادئة للغة الافتراضية
getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// الإخراج: {
//   en: "/dashboard",
//   fr: "/fr/dashboard",
//   es: "/es/dashboard"
// }

// prefix-all: بادئة لجميع اللغات
getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// الإخراج: {
//   en: "/en/dashboard",
//   fr: "/fr/dashboard",
//   es: "/es/dashboard"
// }

// no-prefix: بدون بادئة اللغة في العناوين
getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "no-prefix",
});
// الإخراج: {
//   en: "/dashboard",
//   fr: "/dashboard",
//   es: "/dashboard"
// }

// search-params: اللغة كمعامل استعلام
getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "search-params",
});
// الإخراج: {
//   en: "/dashboard?locale=en",
//   fr: "/dashboard?locale=fr",
//   es: "/dashboard?locale=es"
// }
```

## الحالات الخاصة

- **عدم وجود جزء اللغة:**
  - تقوم الدالة بإزالة أي جزء لغة موجود في عنوان URL قبل إنشاء الخرائط متعددة اللغات.

- **اللغة الافتراضية:**
  - عندما يكون `mode` هو `'prefix-no-default'`، لا تضيف الدالة بادئة إلى عنوان اللغة الافتراضية.
  - عندما يكون `mode` هو `'prefix-all'`، تضيف الدالة البادئة إلى جميع اللغات بما فيها الافتراضية.

- **اللغات غير المدعومة:**
  - يتم اعتبار اللغات الموجودة فقط في مصفوفة `locales` عند إنشاء عناوين URL.

- **أنماط التوجيه:**
  - `'prefix-no-default'`: اللغة الافتراضية بدون بادئة، والبقية لها بادئات (مثال: `/dashboard`, `/fr/dashboard`)
  - `'prefix-all'`: جميع اللغات لها بادئات (مثال: `/en/dashboard`, `/fr/dashboard`)
  - `'no-prefix'`: بدون بادئات لغة في عناوين URL (جميع اللغات تُرجع نفس عنوان URL)
  - `'search-params'`: تحديد اللغة عبر معامل الاستعلام (مثال: `/dashboard?locale=fr`)

## الاستخدام في التطبيقات

في تطبيق متعدد اللغات، يعد تكوين إعدادات التدويل باستخدام `locales` و `defaultLocale` أمرًا حيويًا لضمان عرض اللغة الصحيحة. فيما يلي مثال على كيفية استخدام `getMultilingualUrls` في إعداد التطبيق:

```tsx codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

// تكوين اللغات المدعومة واللغة الافتراضية
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
} satisfies IntlayerConfig;

export default config;
```

تضمن التهيئة أعلاه أن يتعرف التطبيق على اللغات المدعومة وهي `ENGLISH` و `FRENCH` و `SPANISH` ويستخدم `ENGLISH` كلغة احتياطية.

باستخدام هذه التهيئة، يمكن للدالة `getMultilingualUrls` إنشاء خرائط عناوين URL متعددة اللغات بشكل ديناميكي بناءً على اللغات المدعومة في التطبيق:

```typescript
// باستخدام إعدادات المشروع (لا حاجة لخيارات)
getMultilingualUrls("/dashboard");
// Output:
// {
//   en: "/dashboard",
//   fr: "/fr/dashboard",
//   es: "/es/dashboard"
// }

// مع خيارات صريحة
getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Output:
// {
//   en: "/dashboard",
//   fr: "/fr/dashboard",
//   es: "/es/dashboard"
// }

// عناوين URL مطلقة مع وضع prefix-all
getMultilingualUrls("https://example.com/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// Output:
// {
//   en: "https://example.com/en/dashboard",
//   fr: "https://example.com/fr/dashboard",
//   es: "https://example.com/es/dashboard"
// }
```

من خلال دمج `getMultilingualUrls`، يمكن للمطورين الحفاظ على هياكل عناوين URL متسقة عبر لغات متعددة، مما يعزز تجربة المستخدم وتحسين محركات البحث (SEO).
