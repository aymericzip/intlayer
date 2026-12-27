---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: توثيق دالة getLocaleLang | intlayer
description: "استخدم getLocaleLang لاستخراج رمز اللغة من سلسلة لغة مثل en-US، مع رمز الدولة أو بدونه."
keywords:
  - getLocaleLang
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
  - getLocaleLang
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية التاريخ"
author: aymericzip
---

# التوثيق: دالة `getLocaleLang` في `intlayer`

## الوصف

تقوم دالة `getLocaleLang` باستخراج رمز اللغة من سلسلة الموقع locale. تدعم المواقع التي تحتوي على رموز دولية أو بدونها. إذا لم يتم توفير موقع، فإنها تعيد قيمة فارغة بشكل افتراضي.

## المعاملات

- `locale?: Locales`
  - **الوصف**: سلسلة الموقع (مثل `Locales.ENGLISH_UNITED_STATES`، `Locales.FRENCH_CANADA`) التي يتم استخراج رمز اللغة منها.
  - **النوع**: `Locales` (اختياري)

## القيم المرجعة

- **النوع**: `string`
- **الوصف**: رمز اللغة المستخرج من الموقع. إذا لم يتم توفير الموقع، تعيد قيمة فارغة (`''`).

## مثال على الاستخدام

### استخراج رموز اللغة:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocaleLang, Locales } from "intlayer";

getLocaleLang(Locales.ENGLISH_UNITED_STATES); // Output: "en"
getLocaleLang(Locales.ENGLISH); // الناتج: "en"
getLocaleLang(Locales.FRENCH_CANADA); // الناتج: "fr"
getLocaleLang(Locales.FRENCH); // الناتج: "fr"
```

## الحالات الخاصة

- **عدم توفير الموقع:**
  - تُعيد الدالة سلسلة فارغة عندما تكون قيمة `locale` هي `undefined`.

- **سلاسل الموقع المشوهة:**
  - إذا لم يتبع `locale` تنسيق `language-country` (مثلًا، `'en_US'`)، فإن الدالة تُعيد بأمان الجزء الذي يسبق `'-'` أو السلسلة كاملة إذا لم يكن هناك `'-'`.
