---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper: localeMap وlocaleFlatMap وlocaleRecord"
description: "حوّل بيانات اللغات باستخدام localeMap وlocaleFlatMap وlocaleRecord لتوليد المسارات والمعاملات الثابتة والكائنات لكل لغة."
keywords:
  - موجه اللغة
  - البدء
  - Intlayer
  - التطبيق
  - الحزم
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "إضافة توثيق موجه اللغات"
author: aymericzip
---

# موجه اللغة

ينشئ موجه اللغة بيانات لكل لغة من لغاتك عبر ثلاث دوال: `localeMap` و`localeFlatMap` و`localeRecord`.

## كيف يعمل موجه اللغة

يعمل موجه اللغة على كائن `LocaleData` يحتوي على جميع المعلومات اللازمة حول اللغة:

```typescript
type LocaleData = {
  locale: LocalesValues; // رمز اللغة الحالي (مثل 'en'، 'fr')
  defaultLocale: LocalesValues; // رمز اللغة الافتراضية
  isDefault: boolean; // هل هذه هي اللغة الافتراضية
  locales: LocalesValues[]; // مصفوفة بجميع اللغات المتاحة
  urlPrefix: string; // بادئة URL لهذه اللغة (مثل '/fr' أو '')
};
```

تقوم دوال الموجه بإنشاء هذه البيانات تلقائيًا لكل لغة في تكوينك، مع مراعاة:

- قائمة اللغات التي قمت بتكوينها
- إعداد اللغة الافتراضية
- ما إذا كان يجب إضافة بادئة اللغة الافتراضية في عناوين URL

## الوظائف الأساسية

### `localeMap`

تحول كل لغة إلى كائن واحد باستخدام دالة موجهة.

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**مثال: إنشاء كائنات المسارات**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// النتيجة:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

مشابه لـ `localeMap`، ولكن دالة التحويل تُرجع مصفوفة من الكائنات التي يتم تسويتها إلى مصفوفة واحدة.

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**مثال: إنشاء مسارات متعددة لكل لغة**

```typescript
import { localeFlatMap } from "intlayer";

const routes = localeFlatMap((localizedData) => [
  {
    path: localizedData.urlPrefix,
    name: localizedData.locale,
    isDefault: localizedData.isDefault,
  },
  {
    path: `${localizedData.urlPrefix}/about`,
    name: `${localizedData.locale}-about`,
    isDefault: localizedData.isDefault,
  },
]);

// النتيجة:
// [
//   { path: '', name: 'en', isDefault: true },
//   { path: '/about', name: 'en-about', isDefault: true },
//   { path: '/fr', name: 'fr', isDefault: false },
//   { path: '/fr/about', name: 'fr-about', isDefault: false },
//   { path: '/es', name: 'es', isDefault: false },
//   { path: '/es/about', name: 'es-about', isDefault: false }
// ]
```

### `localeRecord`

ينشئ كائن سجل حيث تكون كل لغة مفتاحًا يشير إلى قيمة تم تحويلها بواسطة دالة الماب.

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**مثال: تحميل ملفات الترجمة**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

// النتيجة:
// {
//   en: { welcome: 'Welcome', hello: 'Hello' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## إعداد ماب اللغة

يستخدم ماب اللغة تلقائيًا تكوين Intlayer الخاص بك، ولكن يمكنك تجاوز الإعدادات الافتراضية بتمرير معلمات:

### استخدام التكوين الافتراضي

```typescript
import { localeMap } from "intlayer";

// يستخدم التكوين من intlayer.config.ts
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### تجاوز التكوين

```typescript
import { localeMap } from "intlayer";

// تجاوز اللغات واللغة الافتراضية
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  ["en", "fr", "de"], // اللغات المخصصة
  "en", // اللغة الافتراضية المخصصة
  "prefix-all" // وضع التوجيه: إضافة بادئة لكل اللغات، بما فيها الافتراضية
);
```

## أمثلة على الاستخدام المتقدم

### إنشاء قوائم التنقل

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`,
}));
```

### توليد بيانات خريطة الموقع

```typescript
import { localeFlatMap } from "intlayer";

const sitemapUrls = localeFlatMap((data) => [
  {
    url: `${data.urlPrefix}/`,
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: data.isDefault ? 1.0 : 0.8,
  },
  {
    url: `${data.urlPrefix}/about`,
    lastmod: new Date().toISOString(),
    changefreq: "شهريًا",
    priority: data.isDefault ? 0.8 : 0.6,
  },
]);
```

### تحميل الترجمة الديناميكي

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`),
  validation: import(`./locales/${locale}/validation.json`),
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale)
      ? "من اليمين إلى اليسار"
      : "من اليسار إلى اليمين",
  },
}));
```

## تكامل التهيئة

يقرأ موجه اللغة تهيئة Intlayer الخاصة بك:

- **اللغات**: يستخدم تلقائيًا `configuration.internationalization.locales`
- **اللغة الافتراضية**: يستخدم `configuration.internationalization.defaultLocale`
- **بادئة عنوان URL**: يحترم `configuration.routing.mode`

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أولّد static params لكل لغة في Next.js App Router؟">

أعد تصدير الدالة الجاهزة من `next-intlayer` في layout أو page ضمن `[locale]`:

```ts
export { generateStaticParams } from "next-intlayer";
```

تعيد كائن `{ locale }` لكل لغة مُعدّة. استخدم `localeMap(({ locale }) => ({ locale }))` من `intlayer` عندما تحتاج إلى تصفية القائمة أو دمجها مع معاملات مسار أخرى.

</Question>

<Question title="كيف أعرض جميع لغات تطبيقي بأسمائها الأصلية؟">

اجمع `localeMap` مع `getLocaleName`، التي تعيد اسم اللغة مكتوبًا بتلك اللغة نفسها عندما تمرر معاملًا واحدًا:

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="هل أستخدم localeFlatMap أم generateSitemap لخريطة موقع متعددة اللغات؟">

استخدم `generateSitemap` من `intlayer` لخريطة موقع XML. تأخذ مساراتك الأساسية و`siteUrl`، ثم تكتب بدائل `hreflang` وإدخال `x-default` وفق وضع التوجيه وإعادة الكتابة والنطاقات لديك. أما `localeFlatMap` فيناسب البنى المخصصة، مثل جدول مسارات أو كائن خريطة موقع بصيغة إطار عملك. راجع [دليل Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md).

</Question>

<Question title="لماذا يكون urlPrefix فارغًا للغتي الافتراضية؟">

يقدّم وضع التوجيه الافتراضي `prefix-no-default` اللغة الافتراضية دون بادئة، لذا يكون `urlPrefix` هو `''`. اضبط `routing.mode` على `prefix-all`، أو مرّره كمعامل رابع لدالة الـ mapper، للحصول على `/en`. في وضعي `no-prefix` و`search-params`، يكون `urlPrefix` فارغًا لكل اللغات.

</Question>

</FAQ>
