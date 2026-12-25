---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: وثائق دالة validatePrefix | intlayer
description: "استخدم validatePrefix للتحقق مما إذا كان جزء من عنوان URL بادئة لغة صالحة وفق إعدادات Intlayer."
keywords:
  - validatePrefix
  - ترجمة
  - Intlayer
  - intlayer
  - Internationalization
  - توثيق
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# وثائق دالة validatePrefix

تتحقق الدالة `validatePrefix` مما إذا كان جزء من عنوان URL بادئة locale صالحة وفق الإعدادات.

## الاستخدام

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Output: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Output: { isValid: false, localePrefix: undefined }
```

## المعلمات

| المعلمة  | النوع    | الوصف                                                                                                                |
| -------- | -------- | -------------------------------------------------------------------------------------------------------------------- |
| `locale` | `string` | الجزء المراد التحقق منه، بدون شرطات مائلة (`'fr'`). يمكن لوسيط ثانٍ اختياري تجاوز `locales` و`defaultLocale` و`mode`. |

## الإرجاع

كائن `{ isValid, localePrefix }`. تكون `isValid` دائمًا `true` في وضعي `no-prefix` و`search-params`، وللأجزاء التي لا تشبه رمز locale.
