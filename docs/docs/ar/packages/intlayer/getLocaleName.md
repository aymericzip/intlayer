---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: توثيق دالة getLocaleName | intlayer
description: 'استخدم getLocaleName للحصول على اسم لغة بلغة أخرى، مثل "French" أو "Français"، لتسمية خيارات مبدّل اللغة.'
keywords:
  - getLocaleName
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
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "يبدأ الاسم دائمًا بحرف كبير حتى يعرض الخادم والمتصفح النص نفسه"
  - version: 7.5.0
    date: 2025-12-18
    changes: "إضافة polyfills لـ React Native والبيئات الأقدم"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية التاريخ"
author: aymericzip
---

# التوثيق: دالة `getLocaleName` في `intlayer`

## الوصف

تعيد دالة `getLocaleName` اسم لغة (`displayLocale`) مكتوبًا بلغة `targetLocale`. بدون `targetLocale`، يُكتب الاسم بلغة `displayLocale` نفسها.

## المعاملات

- `displayLocale: Locales`
  - **الوصف**: اللغة التي تريد اسمها.
  - **النوع**: تعداد أو سلسلة تمثل اللغات الصالحة.

- `targetLocale?: Locales`
  - **الوصف**: اللغة التي يُكتب الاسم بها.
  - **النوع**: اختياري. تعداد أو سلسلة تمثل اللغات الصالحة.

## القيم المرجعة

- **النوع**: `string`
- **الوصف**: اسم `displayLocale` مكتوبًا بلغة `targetLocale`، أو بلغتها الخاصة إذا لم يتم توفير `targetLocale`. تعيد `"Unknown locale"` فقط إذا لم يُرجع المحرك أي اسم.

## مثال على الاستخدام

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // الناتج: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // الناتج: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.SPANISH); // الناتج: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // الناتج: "English"

getLocaleName(Locales.FRENCH); // الناتج: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // الناتج: "Français"
getLocaleName(Locales.FRENCH, Locales.SPANISH); // الناتج: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // الناتج: "French"

getLocaleName(Locales.CHINESE); // الناتج: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // الناتج: "Chinois"
getLocaleName(Locales.CHINESE, Locales.SPANISH); // الناتج: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // الناتج: "Chinese"

getLocaleName("unknown-locale"); // الناتج: "unknown-locale" (Bun, Safari), "Unknown (LOCALE)" (Node.js, Chrome)
```

## الحالات الخاصة

- **عدم توفير `targetLocale`:**
- تقوم الدالة بشكل افتراضي بإرجاع اسم `displayLocale` الخاص به.
- **حالة الأحرف:**
  - يبدأ الاسم دائمًا بحرف كبير (`"Русский"`، `"Español"`) وفق قواعد حالة الأحرف الخاصة باللغة المكتوب بها. تختلف محركات JavaScript هنا: يعيد V8 (Node.js وChrome) القيمة `"русский"` بينما يعيد JavaScriptCore (Bun وSafari) القيمة `"Русский"`. إذا عمل الخادم والمتصفح على محركين مختلفين فسيعرضان نصًا مختلفًا ويتسبب ذلك في خطأ hydration.
- **الترجمات المفقودة:**
  - تأتي الأسماء من بيانات `Intl.DisplayNames` في المحرك. عندما لا يملك اسمًا لرمز ما، يعيد الرمز نفسه.

## Polyfills لـ React Native والبيئات الأقدم

تعتمد دالة `getLocaleName` على واجهة برمجة التطبيقات `Intl.DisplayNames`، والتي غير متاحة في React Native أو بيئات JavaScript الأقدم. إذا كنت تستخدم `getLocaleName` في هذه البيئات، فأنت بحاجة إلى إضافة polyfills.

قم باستيراد polyfills في وقت مبكر في تطبيقك، ويفضل في ملف نقطة الدخول الخاص بك (على سبيل المثال، `index.js`، `App.tsx`، أو `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

لمزيد من التفاصيل، راجع [توثيق polyfills الخاص بـ FormatJS](https://formatjs.io/docs/polyfills/intl-displaynames/).
