---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: الترحيل من React Intl إلى Intlayer
description: تعرّف على كيفية ترحيل تطبيق React الخاص بك من react-intl إلى Intlayer باستخدام محول التوافق.
keywords:
  - react-intl
  - formatjs
  - intlayer
  - ترحيل
  - توافق
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# الترحيل من React Intl إلى Intlayer

يتعامل محوّل التوافق مع ICU MessageFormat وجميع مكونات `Formatted*` في `react-intl` (FormatJS)، فيمكنك نقل تطبيق React إلى Intlayer.

## ما يجب فعله

ابدأ بتشغيل أمر التهيئة في مشروعك:

```bash
npx intlayer init --interactive
```

مع Vite، أضف `reactIntlVitePlugin()`: يوجّه `react-intl` إلى `@intlayer/react-intl` أثناء البناء. مع bundler آخر، مثلاً مع Next.js، غيّر عمليات الاستيراد بنفسك وأضف إضافة Intlayer الخاصة بالـ bundler (`withIntlayer` من `next-intlayer/server`).

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactIntlVitePlugin from "@intlayer/react-intl/plugin";

export default defineConfig({
  plugins: [react(), reactIntlVitePlugin()],
});
```

## كيف يعمل تحت الغطاء

تحتفظ بـ `IntlProvider` دون خاصية `messages`: يستخرج البناء المفاتيح، وتأتي الرسائل من قواميس Intlayer وقت التشغيل. تحتفظ عمليات الاستيراد التي تبقى `react-intl` بأنواعها: استورد من `@intlayer/react-intl` لضبط أنواع معرّفات الرسائل.

- **ICU MessageFormat:** يستخدم Intlayer محلل `resolveMessage(..., 'icu')` الذي يدعم بشكل كامل جمع ICU والتحديد وتنسيق التاريخ/الرقم والعلامات النصية الغنية بشكل أصلي.
- **استدعاءات الطرق و JSX:** يتم تحديد `intl.formatMessage({ id: 'a.b' })` و `<FormattedMessage id="a.b">` بواسطة مكوّنات مترجم Intlayer (`@intlayer/babel` / `@intlayer/swc`)، وتحويل المفاتيح المنقوطة المسطحة بحيث يحل القسم الأول بشكل صحيح إلى مفتاح قاموس Intlayer.
- **المحولات:** `<FormattedNumber>` و `<FormattedDate>` وما إلى ذلك، تنتقل إلى مصدر `core/formatters` الأصلي باستخدام `Intl`.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

للإعداد خطوة بخطوة، اقرأ [دليل الترحيل من react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_react-intl_to_intlayer.md).
