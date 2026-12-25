---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: الترحيل من Svelte I18n إلى Intlayer
description: تعرّف على كيفية ترحيل تطبيق Svelte الخاص بك من svelte-i18n إلى Intlayer باستخدام محول التوافق.
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - ترحيل
  - توافق
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# الترحيل من Svelte I18n إلى Intlayer

نقل تطبيق Svelte الخاص بك من `svelte-i18n` إلى Intlayer يستغرق لحظة فقط باستخدام محول التوافق.

## ما يجب فعله

شغّل أمر init في مشروعك:

```bash
npx intlayer init --interactive
```

يولّد هذا `intlayer.config.ts`. بعد ذلك أضف `svelteI18nVitePlugin()` من `@intlayer/svelte-i18n/plugin` إلى إضافات SvelteKit / Vite: فهي توجه `svelte-i18n` إلى `@intlayer/svelte-i18n` عبر alias. في قاعدة المحتوى، اضبط `format: "icu"`: يكتب `init` حاليًا `i18next`، ما يطبع `{name}` كنص عادي.

## كيف يعمل تحت الغطاء

يعتمد svelte-i18n على stores (`$_` و `$t` و `$format` وغيرها) وعلى ICU MessageFormat.

تحت الغطاء:

- **المتاجر:** يعيد `@intlayer/svelte-i18n` تنفيذها. `$_` هو store مشتق من اللغة الحالية يُرجع resolver من Intlayer.
- **المفاتيح:** في مفتاح مسطح مثل `$_('home.title')`، يحدد الجزء الأول اسم قاموس Intlayer.
- **صيغة ICU:** يحللها resolver الخاص بـ ICU المشترك، مثل `intl-messageformat`.
- **المحولات:** تستخدم `$date` و `$time` و `$number` نسخًا مخزنة مؤقتًا من `Intl.DateTimeFormat` / `Intl.NumberFormat` وتراعي التنسيقات المسماة.
- **تحليل Babel/SWC:** يقرأ محلل Intlayer استدعاءات store (`$_`) في ملفات `.svelte` وقت البناء ليعرف القواميس والحقول التي تستخدمها.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

للإعداد خطوة بخطوة، اقرأ [دليل الترحيل من svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_svelte-i18n_to_intlayer.md).
