---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: محوّل توافق لـ next-i18next"
description: "احتفظ بشيفرة next-i18next وقدّمها عبر Intlayer: ثبّت @intlayer/next-i18next، واضبط أسماء بديلة للاستيرادات، واكتشف ما يغيّره المحوّل داخليًا."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - ترحيل
  - توافق
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "إعادة تسمية الإضافة إلى `createNextI18n()`"
  - version: 9.13.0
    date: 2026-12-22
    changes: "توثيق اكتشاف اللغة في `getT` على Next.js 14 و15، و build callers الخاصة بـ `getT` و`useT` و`<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# @intlayer/next-i18next: محوّل توافق لـ next-i18next

للحصول على برنامج تعليمي مفصل وكامل خطوة بخطوة، يرجى مراجعة [دليل الترحيل الكامل من next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-i18next_to_intlayer.md).

- [دليل الترحيل الكامل من next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-i18next_to_intlayer.md)

يغطي المحوّل كلاً من Pages Router و App Router، وتبقى شيفرة `next-i18next` كما هي.

## ما يجب فعله

للبدء، قم بتشغيل:

```bash
npx intlayer init --interactive
```

هذا ينشئ ملف الإعداد المطلوب في Intlayer. لللتبديل إلى Intlayer خلف الكواليس، قم بتحديث `next.config.ts`:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## كيف يعمل تحت الغطاء

يقوم `createNextI18n` بتكوين السلوك الأصلي لـ Next.js جنباً إلى جنب مع مكوّن `next-intlayer` الأساسي، بحقن جميع أسماء مستعارة Webpack/Turbopack المطلوبة لـ `next-i18next` و `react-i18next` و `i18next`.

- **`serverSideTranslations` و `appWithTranslation`:** يغلّف `appWithTranslation` مكوّن `App` داخل `IntlayerProvider`. لا يحمّل `serverSideTranslations` أي JSON في props الصفحة، لأن القواميس تُترجم وقت البناء: فهو يُرجع فقط بنية `_nextI18Next` التي تتوقعها صفحاتك.
- **خطافات العميل:** تفوّض فوراً إلى `@intlayer/react-i18next` مع الحفاظ على جميع ميزات التنسيق والجمع والـ namespace المتداخلة.
- **`getT` (App Router):** تأتي اللغة من الخيار `lng`، ثم من root param `localeParamName`، ثم من header `headerName`، ثم من cookie `cookieName`، ثم من الـ locale التي يحددها `next-intlayer` (header `x-intlayer-locale`، وcookie الـ locale، و`Accept-Language`)، وأخيراً من `fallbackLng`. لا يفعّل الـ plugin الـ root params إلا حيث يوفّر Next.js الوحدة `next/root-params`: في Next.js 16، أو في Next.js 15 مع `experimental.rootParams` / `cacheComponents`. على Next.js 14، وعلى 15 بدون هذا الـ flag، لا يستورد `getT` هذه الوحدة أبداً، لذا لا يحتاج الـ build إلى أي حل التفافي: مرّر `lng`، أو اترك الـ proxy يضبط header الـ locale.
- **تحسين الـ build:** يعرف الـ build الدوال `getT` و`useT` و`<Trans>` من `next-i18next/server` و`next-i18next/client`، فيحتفظ بقواميسها ويقلّمها كما يفعل مع `useIntlayer`.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## الأسئلة الشائعة

<FAQ>

<Question title="هل ما زلت بحاجة إلى `public/locales` و`next-i18next.config.js` مع Intlayer؟">

يمكنك الاحتفاظ بكليهما. تقرأ [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) مع `format: "i18next"` ملفات JSON في `public/locales` في وقت البناء. ويقرأ الـ plugin القيم `defaultNS` و`fallbackNS` و`keySeparator` و`nsSeparator` و`interpolation.escapeValue` من `next-i18next.config.js` ويضمّنها، لذا تحتفظ صفحاتك بتلك الإعدادات.

</Question>

<Question title="كيف أغيّر اللغة في App Router مع `@intlayer/next-i18next`؟">

استخدم `useChangeLanguage` من `next-i18next/client` كما في السابق. يكتب ملف تعريف الارتباط للغة (`i18next` افتراضيًا)، ويبدّل لغة العميل، ويستدعي `router.refresh()` حتى تُصيَّر Server Components من جديد. لا يتغير عنوان URL.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="هل يعمل محوّل `next-i18next` مع Turbopack وwebpack؟">

نعم. تكتب `createNextI18n()` الـ aliases الخاصة بـ `next-i18next` و`react-i18next` و`i18next` في كل من `turbopack.resolveAlias` و`resolve.alias` في webpack، وتضيف هذه الحزم إلى `transpilePackages`. يحتاج Pages Router إلى الخطوة الأخيرة، وإلا سيحمّل Node المكتبة الأصلية على الخادم. وما زالت دالة `webpack` الحالية لديك تعمل.

</Question>

</FAQ>
