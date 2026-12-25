---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: توثيق دالة getLocale | intlayer
description: "استخدم getLocale لاكتشاف لغة الطلب من ملف تعريف الارتباط أو الترويسات، مع الرجوع إلى اللغة الافتراضية."
keywords:
  - getLocale
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "تهيئة المستند"
author: aymericzip
---

# توثيق دالة getLocale

تكتشف الدالة `getLocale` الـ locale الخاص بالطلب. تقرأ الـ locale المخزَّن (cookie أو header)، ثم `Accept-Language`، ثم ترجع إلى الـ locale الافتراضي. لقراءة الـ locale من عنوان URL أو مسار، استخدم [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/intlayer/exports.md).

## الاستخدام

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Output: 'fr'
```

## المعلمات

| المعامل     | النوع                                           | الوصف                                   |
| ----------- | ----------------------------------------------- | --------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | يقرأ header من الطلب حسب الاسم. اختياري. |
| `getCookie` | `(name: string) => string \| null \| undefined` | يقرأ cookie من الطلب حسب الاسم. اختياري. |

## القيمة المرجعة

`Promise` يُرجع الـ locale المُكتشَف أو الافتراضي.
