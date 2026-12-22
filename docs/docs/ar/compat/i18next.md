---
createdAt: 2026-06-13
updatedAt: 2026-12-22
priority: 7
title: "@intlayer/i18next: محوّل توافق لـ i18next"
description: "احتفظ بشيفرة i18next وقدّمها عبر Intlayer: ثبّت @intlayer/i18next، واضبط أسماء بديلة للاستيرادات، واكتشف ما يغيّره المحوّل داخليًا."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - ترحيل
  - توافق
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "إضافة إعداد Astro"
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# @intlayer/i18next: محوّل توافق لـ i18next

للحصول على برنامج تعليمي مفصل خطوة بخطوة، يرجى مراجعة [دليل الترحيل الكامل من i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md).

- [دليل الترحيل الكامل من i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md)

يكرّر Intlayer بشكل مثالي خصائص runtime الأساسية لـ `i18next`. باستخدام حزمة التوافق، يمكن لتطبيقاتك Vanilla أو الوحدات الداخلية الاستمرار في الاستفادة من الصيغة المألوفة.

## ما يجب فعله

للبدء، قم بتهيئة Intlayer في مشروعك:

```bash
npx intlayer init --interactive
```

إذا كنت تستخدم Vite، فضمّن مكوّن Intlayer لتوجيه الواردات إلى `@intlayer/i18next`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

يضيف `astro-intlayer` إضافة Vite الخاصة بـ Intlayer بالفعل ويكتشف `@intlayer/i18next` بمجرد تثبيته: لا تُضف `i18nextVitePlugin()`. يحافظ الاسم المستعار على استيرادات `i18next` في شيفرتك:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## كيف يعمل تحت الغطاء

يقوم `i18nextVitePlugin` بإنشاء اسم مستعار لواردات `i18next` إلى `@intlayer/i18next`، مما يتجنب انتفاخ bundle من استيراد الملفات JSON.

تحت الغطاء:

- **تكوين النموذج:** `createInstance` يحلل بشكل صحيح ويطبق namespace fallbacks أثناء الاستفادة من pipeline الترجمة في Intlayer لاسترجاع القاموس.
- **الاستيفاء:** دعم أصلي لاستبدالات `{{name}}` و `$t(key)` متداخلة بشكل متكرر.
- **Context والجمع:** يحدد ويحل صيغ اللاحقة مثل `key_male` و `key_one`/`key_other` تقييمًا ضد `Intl.PluralRules` المعياري.
- **إرجاع الكائنات:** يستخرج وضع `returnObjects: true` الأشجار بأمان من قواميس Intlayer.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)
