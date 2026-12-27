---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: توثيق دالة getTranslation | intlayer
description: "استخدم getTranslation لاختيار محتوى لغة معينة من خريطة ترجمات، مع لغة احتياطية اختيارية."
keywords:
  - getTranslation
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
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "إزالة التصديرات المهملة"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بدء التاريخ"
author: aymericzip
---

# التوثيق: دالة `getTranslation` في `intlayer`

## الوصف

تسترجع دالة `getTranslation` (المقابل وقت التشغيل لـ `t`) محتوى لغة معينة من مجموعة محتويات لغوية قابلة للتخصيص. إذا لم يتم العثور على اللغة، فإنها تعيد محتوى اللغة `fallback`، أو `undefined` إذا لم تُمرَّر.

للمزيد من التفاصيل حول كيفية إعلان الترجمات، راجع [وثائق الترجمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/translation.md).

- [وثائق الترجمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/translation.md)

## المعاملات

- `languageContent: CustomizableLanguageContent<Content>`
  - **الوصف**: كائن يحتوي على ترجمات لمختلف اللغات. كل مفتاح يمثل لغة، وقيمته هي المحتوى المقابل.
  - **النوع**: `CustomizableLanguageContent<Content>`
    - يمكن أن يكون `Content` أي نوع، والافتراضي هو `string`.

- `locale: Locales`
  - **الوصف**: اللغة التي سيتم استرجاع المحتوى الخاص بها.
  - **النوع**: `Locales`

- `fallback?: Locales`
  - **الوصف**: اللغة المستخدمة عندما لا يوجد محتوى لـ `locale`.
  - **النوع**: `Locales`

## القيم المرجعة

- **النوع**: `Content`
- **الوصف**: محتوى اللغة المحددة، وإلا محتوى اللغة `fallback`.

## مثال على الاستخدام

### الاستخدام الأساسي

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // الناتج: "Bonjour"
```

### اللغة غير موجودة:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // الناتج: "Hello" (محتوى اللغة الاحتياطية)
```

### استخدام أنواع المحتوى المخصصة:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // الناتج: "Bonjour"
```

## الحالات الخاصة

- **اللغة غير موجودة:**
  - عندما لا توجد `locale` (ولا لغتها الأساسية، `fr` بالنسبة لـ `fr-CA`) في `languageContent`، تُرجع الدالة محتوى اللغة `fallback`.
- **محتوى اللغة غير مكتمل:**
  - تُدمج الكائنات الجزئية بعمق مع اللغة الأساسية واللغة `fallback`.
- **فرض TypeScript:**
  - إذا لم تتطابق اللغات في `languageContent` مع تكوين المشروع، فإن TypeScript ستفرض تعريف جميع اللغات المطلوبة، مما يضمن أن المحتوى كامل وآمن من حيث النوع.
