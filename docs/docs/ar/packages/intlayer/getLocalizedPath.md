---
createdAt: 2026-01-22
updatedAt: 2026-12-25
priority: 5
title: توثيق الدالة getLocalizedPath | intlayer
description: "استخدم getLocalizedPath لتحويل مسار داخلي إلى صيغته المترجمة، مع تطبيق قواعد إعادة الكتابة وبادئة اللغة."
keywords:
  - getLocalizedPath
  - الترجمة
  - Intlayer
  - intlayer
  - التدويل
  - توثيق
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocalizedPath
history:
  - version: 8.0.0
    date: 2026-01-22
    changes: "تنفيذ قواعد إعادة كتابة URL مخصصة"
author: aymericzip
---

# التوثيق: الدالة `getLocalizedPath` في `intlayer`

## الوصف

تقوم دالة `getLocalizedPath` بتحويل المسار القانوني (المسار الداخلي للتطبيق) إلى نظيره المحلي بناءً على الـ locale وقواعد إعادة الكتابة (rewrite rules) المقدمة. تكون هذه الدالة مفيدة بشكل خاص عند إنشاء عناوين URL صديقة لمحركات البحث تختلف بحسب اللغة.

إنها المقابل النسبي لـ [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getLocalizedUrl.md): بالنسبة لمدخل نسبي على نطاق واحد، تعيد الدالتان القيمة نفسها. على عكس `getLocalizedUrl`، لا تعيد أبدًا عنوان URL مطلقًا: اللغة المقدَّمة من نطاقها الخاص تعطي مسارًا بدون بادئة. يُقبل المدخل المطلق، لكن يُحذف أصله (origin)، ولا يُحتفظ إلا بالمسار وسلسلة الاستعلام والـ hash.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getLocalizedUrl.md)

**الميزات الرئيسية:**

- يدعم معلمات المسارات الديناميكية باستخدام صيغة `[param]`.
- يحوّل المسارات وفقًا لقواعد إعادة الكتابة المخصصة (rewrite rules) المعرفة في تكوين المشروع.
- تطبّق بادئة اللغة الخاصة بوضع التوجيه المُعدّ (`prefix-no-default`، `prefix-all`، …).
- يتعامل تلقائيًا مع الرجوع إلى المسار القانوني إذا لم يتم العثور على قاعدة إعادة كتابة للـ locale المحدد.
- تُضيّق نوع القيمة المُعادة: المسار الحرفي يُحلّ وقت الترجمة البرمجية إلى نص حرفي مترجم.

## Function Signature

```typescript
getLocalizedPath(
  canonicalPath: string,     // مطلوب
  locale?: Locales,          // اختياري
  options?: {                // اختياري
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
    rewrite?: RoutingConfig['rewrite'];
  }
): string
```

## Parameters

### المعلمات المطلوبة

- `canonicalPath: string`
  - **الوصف**: المسار الداخلي للتطبيق (على سبيل المثال، `/about`, `/product/[id]`).
  - **النوع**: `string`
  - **مطلوب**: نعم

### المعلمات الاختيارية

- `locale?: Locales`
  - **Description**: اللغة المستهدفة التي يجب تحويل المسار إليها.
  - **Type**: `Locales`
  - **Default**: اللغة الافتراضية لإعدادات مشروعك.

- `options?: object`
  - **Description**: تجاوزات التوجيه. كل قيمة تأخذ افتراضيًا إعدادات مشروعك.
  - **Type**: `object`

  - `options.locales?: Locales[]`: اللغات المدعومة. **Default**: `configuration.internationalization.locales`
  - `options.defaultLocale?: Locales`: اللغة الافتراضية. **Default**: `configuration.internationalization.defaultLocale`
  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`: كيفية ظهور اللغة في المسار. **Default**: `configuration.routing.mode`
  - `options.rewrite?: RoutingConfig['rewrite']`: قواعد إعادة الكتابة المخصصة. **Default**: `configuration.routing.rewrite`

## القيمة المرجعة

- **النوع**: `string`
- **الوصف**: المسار المعرب للمحلي المحدد.

النوع مضيق من قواعد إعادة الكتابة المعلنة في التكوين الخاص بك، لذلك يعرض المحرر المسار المحلول بدلاً من `string` مجرد:

```typescript codeFormat="typescript"
// التكوين: الوضع 'prefix-no-default'، defaultLocale 'en'،
//                { '/about': { fr: '/a-propos' }, '/product/[id]': { fr: '/produit/[id]' } }
const about = getLocalizedPath("/about", Locales.FRENCH);
//    ^? '/fr/a-propos'
const product = getLocalizedPath("/product/123", Locales.FRENCH);
//    ^? '/fr/produit/123'
const contact = getLocalizedPath("/contact", Locales.FRENCH);
//    ^? '/fr/contact'  (لا توجد قاعدة إعادة كتابة مطابقة، يتم تطبيق البادئة فقط)
const home = getLocalizedPath("/", Locales.FRENCH);
//    ^? '/fr'
```

يتدفق التضييق نفسه إلى [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getLocalizedUrl.md)، الذي يطبق قواعد إعادة الكتابة قبل إضافة بادئة اللغة.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getLocalizedUrl.md)

حالتان تبقى موسعة إلى `string`، لأنه لا يمكن حلهما في وقت الترجمة:

- مسار ليس حرفيًا (مثلاً، مسار تم إنشاؤه من متغير);
- مسار يطابق قاعدة تستخدم معامل متعدد القطاعات أو اختياري (`[...slug]`, `[[...slug]]`, `:param?`).

## مثال على الاستخدام

### الاستخدام الأساسي (مع التكوين)

إذا قمت بتكوين إعادة كتابة مخصصة في `intlayer.config.ts`:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// التكوين: { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about", Locales.FRENCH);
// الإخراج: "/a-propos"

getLocalizedPath("/about", Locales.ENGLISH);
// الإخراج: "/about"
```

### الاستخدام مع المسارات الديناميكية

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// التكوين: { '/product/[id]': { en: '/product/[id]', fr: '/produit/[id]' } }
getLocalizedPath("/product/123", Locales.FRENCH);
// الإخراج: "/produit/123"
```

### قواعد إعادة الكتابة اليدوية

يمكنك أيضًا تمرير قواعد إعادة كتابة يدوية إلى الدالة:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

const manualRules = {
  "/contact": {
    en: "/contact-us",
    fr: "/contactez-nous",
  },
};

getLocalizedPath("/contact", Locales.FRENCH, { rewrite: manualRules });
// المخرج: "/fr/contactez-nous"
```

### حذف الإعدادات الإقليمية

عندما لا يتم تحديد أي إعدادات إقليمية، يتم تحديد المسار للإعدادات الإقليمية الافتراضية المكونة:

```typescript codeFormat="typescript"
import { getLocalizedPath } from "intlayer";

// التكوين: defaultLocale = Locales.ENGLISH, { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about");
// النتيجة: "/about"
```

## الدوال ذات الصلة

- [`getCanonicalPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getCanonicalPath.md)
- [`getPathWithoutLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getPathWithoutLocale.md)
- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/getLocalizedUrl.md)
