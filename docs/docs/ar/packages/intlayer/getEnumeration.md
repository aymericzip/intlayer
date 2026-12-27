---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: توثيق دالة getEnumeration | intlayer
description: "استخدم getEnumeration (الاسم البديل enu) لاختيار المحتوى المطابق لكمية من كائن تعداد وفق شروطه."
keywords:
  - getEnumeration
  - ترجمة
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
  - getEnumeration
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية التاريخ"
author: aymericzip
---

# التوثيق: دالة `getEnumeration` في `intlayer`

## الوصف

تقوم دالة `getEnumeration` باسترجاع محتوى يتوافق مع كمية معينة بناءً على شروط محددة مسبقًا في كائن تعداد. يتم تعريف الشروط كمفاتيح، ويتم تحديد أولويتها بناءً على ترتيبها في الكائن.

للمزيد من التفاصيل حول كيفية إعلان التعدادات، راجع [وثائق التعداد](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/enumeration.md).

- [وثائق التعداد](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/enumeration.md)

## المعاملات

- `enumerationContent: QuantityContent<Content>`
  - **الوصف**: كائن حيث تمثل المفاتيح الشروط (مثل `<=`، `<`، `>=`، `=`) وتمثل القيم المحتوى المقابل. يحدد ترتيب المفاتيح أولوية المطابقة.
  - **النوع**: `QuantityContent<Content>`
    - يمكن أن يكون `Content` من أي نوع.

- `quantity: number`
  - **الوصف**: القيمة الرقمية المستخدمة للمطابقة مع الشروط في `enumerationContent`.
  - **النوع**: `number`

## القيم المرجعة

- **النوع**: `Content`
- **الوصف**: المحتوى المقابل لأول شرط يطابق في `enumerationContent`. إذا لم يتم العثور على تطابق، يتم التعامل مع الحالة بناءً على التنفيذ (مثل الخطأ أو محتوى بديل).

## مثال على الاستخدام

### الاستخدام الأساسي

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getEnumeration } from "intlayer";

const content = getEnumeration(
  {
    "<=-2.3": "لديك أقل من -2.3",
    "<1": "لديك أقل من واحد",
    "2": "لديك اثنان",
    ">=3": "لديك ثلاثة أو أكثر",
  },
  2
);

console.log(content); // الناتج: "لديك اثنان"
```

### أولوية الشروط

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getEnumeration } from "intlayer";

const content = getEnumeration(
  {
    "<4": "لديك أقل من أربعة",
    "=2": "لديك اثنان",
  },
  2
);

console.log(content); // الناتج: "لديك أقل من أربعة"
```

## الحالات الخاصة

- **عدم وجود شرط مطابق:**
  - إذا لم يتطابق أي شرط، تُرجع الدالة محتوى المفتاح `fallback`، أو `undefined` إذا لم يوجد.

- **الشروط الغامضة:**
  - إذا تداخلت الشروط، فإن أول شرط مطابق (بناءً على ترتيب الكائن) يأخذ الأولوية. تُقيَّم المفاتيح الصحيحة مثل `"2"` أولاً (ترتيب المفاتيح في JavaScript): اكتب `"=2"` للحفاظ على ترتيبك.

- **المفاتيح غير الصالحة:**
  - تفترض الدالة أن جميع المفاتيح في `enumerationContent` صالحة وقابلة للتحليل كالشروط. قد تؤدي المفاتيح غير الصالحة أو ذات التنسيق غير الصحيح إلى سلوك غير متوقع.

- **تطبيق TypeScript:**
  - تضمن الدالة أن نوع `Content` متسق عبر جميع المفاتيح، مما يسمح بسلامة النوع في المحتوى المسترجع.

## ملاحظات

- تُستخدم أداة `findMatchingCondition` لتحديد الشرط المناسب بناءً على الكمية المعطاة.
