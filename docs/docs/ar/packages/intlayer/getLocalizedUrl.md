---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: توثيق دالة getLocalizedUrl | intlayer
description: "استخدم getLocalizedUrl لإضافة بادئة اللغة إلى عنوان URL نسبي أو مطلق، وفق وضع التوجيه واللغة الافتراضية لديك."
keywords:
  - getLocalizedUrl
  - الترجمة
  - Intlayer
  - intlayer
  - التدويل
  - التوثيق
  - Next.js
  - جافاسكريبت
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocalizedUrl
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "بدء التاريخ"
author: aymericzip
---

# التوثيق: دالة `getLocalizedUrl` في `intlayer`

## الوصف

تقوم دالة `getLocalizedUrl` بإنشاء عنوان URL محلي عن طريق إضافة بادئة اللغة المحددة إلى عنوان URL المعطى. تتعامل مع عناوين URL المطلقة والنسبية على حد سواء، مما يضمن تطبيق بادئة اللغة الصحيحة بناءً على التكوين.

**المميزات الرئيسية:**

- المعامل المطلوب الوحيد هو `url`؛ القيمة الافتراضية لـ `currentLocale` هي اللغة الافتراضية المُعدّة
- كائن `options` اختياري يحتوي على `locales` و `defaultLocale` و `mode`
- يستخدم تكوين التدويل في مشروعك كقيم افتراضية
- يمكن استخدامه بمعاملات بسيطة للحالات البسيطة أو تخصيصه بالكامل للسيناريوهات المعقدة
- يدعم أوضاع توجيه متعددة: `prefix-no-default` و `prefix-all` و `no-prefix` و `search-params`

## توقيع الدالة

```typescript
getLocalizedUrl(
  url: string,                   // مطلوب
  currentLocale?: Locales,        // Optional, defaults to defaultLocale
  options?: {                    // اختياري
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
  }
): string
```

## المعاملات

### المعاملات المطلوبة

- `url: string`
  - **Description**: سلسلة URL الأصلية التي سيتم بادئتها بلغة.
  - **Type**: `string`
  - **Required**: Yes

- `currentLocale: Locales`
  - **Description**: اللغة الحالية التي يتم تحديث URL لها.
  - **Type**: `Locales`
  - **Required**: لا

### المعاملات الاختيارية

- `options?: object`
  - **الوصف**: كائن التكوين لسلوك تحديد موقع عناوين URL.
  - **النوع**: `object`
  - **مطلوب**: لا (اختياري)

  - `options.locales?: Locales[]`
    - **الوصف**: مصفوفة اللغات المدعومة. إذا لم يتم توفيرها، فسيتم استخدام اللغات المكونة من تكوين مشروعك.
    - **النوع**: `Locales[]`
    - **القيمة الافتراضية**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md#middleware)

  - `options.defaultLocale?: Locales`
    - **الوصف**: اللغة الافتراضية للتطبيق. إذا لم يتم توفيرها، فسيتم استخدام اللغة الافتراضية المكونة من تكوين مشروعك.
    - **النوع**: `Locales`
    - **القيمة الافتراضية**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md#middleware)

  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **الوصف**: وضع التوجيه للعنوان لمعالجة اللغة. إذا لم يتم توفيره، فسيتم استخدام الوضع المكون من تكوين مشروعك.
    - **النوع**: `'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **القيمة الافتراضية**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md#middleware)
    - **الأوضاع**:
      - `prefix-no-default`: بدون بادئة للغة الافتراضية، بادئة لجميع اللغات الأخرى
      - `prefix-all`: بادئة لجميع اللغات بما في ذلك اللغة الافتراضية
      - `no-prefix`: بدون بادئة لغة في العنوان
      - `search-params`: استخدام معاملات الاستعلام للغة (مثل `?locale=fr`)

### الإرجاع

- **النوع**: `string`
- **الوصف**: عنوان URL المحلي للغة المحددة.

## مثال على الاستخدام

### الاستخدام الأساسي (المعاملات المطلوبة فقط)

عندما تكون قد قمت بتكوين مشروعك بإعدادات التدويل، يمكنك استخدام الدالة بالمعاملات المطلوبة فقط:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// يستخدم إعدادات مشروعك للمحليات و defaultLocale و mode
getLocalizedUrl("/about", Locales.FRENCH);
// Output: "/fr/about" (افترض أن الفرنسية مدعومة و mode هو 'prefix-no-default')

getLocalizedUrl("/about", Locales.ENGLISH);
// Output: "/about" أو "/en/about" (حسب إعداد mode لديك)
```

### الاستخدام المتقدم (مع معاملات اختيارية)

يمكنك تجاوز التكوين الافتراضي بتوفير معامل `options` الاختياري:

### عناوين URL النسبية

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// تمرير جميع المعاملات الاختيارية صراحةً
getLocalizedUrl("/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// المخرج: "/fr/about" للغة الفرنسية

getLocalizedUrl("/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// المخرج: "/about" للغة الافتراضية (الإنجليزية)
```

### تجاوز الإعدادات الجزئية

يمكنك أيضًا توفير بعض المعاملات الاختيارية فقط. ستستخدم الدالة إعدادات مشروعك لأي معاملات لم تحددها:

```typescript codeFormat="typescript"
import { getLocalizedUrl, Locales } from "intlayer";

// تجاوز اللغات فقط، استخدم إعدادات المشروع لـ defaultLocale و mode
getLocalizedUrl("/about", Locales.SPANISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
});

// تجاوز mode فقط، استخدم إعدادات المشروع لـ locales و defaultLocale
getLocalizedUrl("/about", Locales.ENGLISH, {
  mode: "prefix-all", // فرض البادئة لجميع اللغات بما في ذلك اللغة الافتراضية
});

// تجاوز خيارات متعددة
getLocalizedUrl("/about", Locales.FRENCH, {
  defaultLocale: Locales.ENGLISH,
  mode: "search-params", // استخدم معاملات الاستعلام: /about?locale=fr
});
```

### عناوين URL المطلقة

```typescript
getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// المخرج: "https://example.com/fr/about" للفرنسية

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// المخرج: "https://example.com/about" للإنجليزية (بدون بادئة للغة الافتراضية)

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// المخرج: "https://example.com/en/about" للإنجليزية (بادئة للجميع)

getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "search-params",
});
// المخرج: "https://example.com/about?locale=fr" (باستخدام معاملات الاستعلام)
```

### لغة غير مدعومة

```typescript
getLocalizedUrl("/about", Locales.ITALIAN, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// المخرج: "/about" (لا تُطبَّق بادئة على لغة غير مدعومة)
```

## الحالات الخاصة

- **عدم وجود جزء اللغة:**
  - إذا لم يحتوي عنوان URL على جزء اللغة، تقوم الدالة بإضافة بادئة اللغة المناسبة بأمان.

- **اللغة الافتراضية:**
  - عندما يكون `mode` هو `'prefix-no-default'`، لا تضيف الدالة بادئة إلى عنوان اللغة الافتراضية.
  - عندما يكون `mode` هو `'prefix-all'`، تضيف الدالة البادئة إلى جميع اللغات بما فيها الافتراضية.

- **اللغات غير المدعومة:**
  - بالنسبة للغات غير المدرجة في `locales`، لا تطبق الدالة أي بادئة.

- **أنماط التوجيه:**
  - `'prefix-no-default'`: اللغة الافتراضية بدون بادئة، والبقية لها بادئات (على سبيل المثال، `/about`, `/fr/about`)
  - `'prefix-all'`: جميع اللغات لها بادئات (على سبيل المثال، `/en/about`, `/fr/about`)
  - `'no-prefix'`: لا توجد بادئات لغة في عناوين URL (يتم التعامل مع اللغة في مكان آخر)
  - `'search-params'`: يتم تحديد اللغة عبر معامل الاستعلام (على سبيل المثال، `/about?locale=fr`)

## الاستخدام في التطبيقات

في تطبيق متعدد اللغات، يعد تكوين إعدادات التدويل باستخدام `locales` و `defaultLocale` أمرًا حيويًا لضمان عرض اللغة الصحيحة. فيما يلي مثال على كيفية استخدام `getLocalizedUrl` في إعداد التطبيق:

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

يضمن التكوين أعلاه أن يتعرف التطبيق على اللغات `ENGLISH` و `FRENCH` و `SPANISH` كلغات مدعومة ويستخدم `ENGLISH` كلغة احتياطية.

باستخدام هذا التكوين، يمكن لدالة `getLocalizedUrl` إنشاء روابط URL محلية ديناميكيًا بناءً على تفضيل لغة المستخدم:

```typescript
getLocalizedUrl("/about", Locales.FRENCH); // الناتج: "/fr/about"
getLocalizedUrl("/about", Locales.SPANISH); // الناتج: "/es/about"
getLocalizedUrl("/about", Locales.ENGLISH); // الناتج: "/about"
```

من خلال دمج دالة `getLocalizedUrl`، يمكن للمطورين الحفاظ على هياكل روابط URL متسقة عبر لغات متعددة، مما يعزز تجربة المستخدم وتحسين محركات البحث (SEO).
