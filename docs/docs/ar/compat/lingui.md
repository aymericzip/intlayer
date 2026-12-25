---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: الترحيل من Lingui إلى Intlayer
description: تعرّف على كيفية ترحيل تطبيقك من Lingui إلى Intlayer باستخدام محول التوافق.
keywords:
  - lingui
  - intlayer
  - ترحيل
  - توافق
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# الترحيل من Lingui إلى Intlayer

عند الانتقال من Lingui إلى Intlayer تحتفظ بسير عمل macros: تبقى الـ macros كما هي، وتقدم ترجمة JSON في Intlayer الرسائل.

## ما يجب فعله

للبدء، قم بتهيئة Intlayer في مشروعك:

```bash
npx intlayer init --interactive
```

يُنشئ هذا الملف `intlayer.config.ts`. احتفظ بـ `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` في البناء ليعمل _قبل_ مترجم Intlayer. بعد ذلك أضف `lingui()` من `@intlayer/lingui/plugin` إلى إعدادات Vite: فهو يعيّن `@lingui/core` و `@lingui/react` إلى `@intlayer/lingui` عبر alias.

## كيف يعمل تحت الغطاء

يستخدم Lingui macros (مثل `` t`Hello ${name}` `` و `<Trans>`) التي يتم ترجمتها إلى استدعاءات runtime مثل `i18n._(id, values)`.

تحت الغطاء:

- **Macros:** تُترجم كما كانت، لذا لا تتغير الشيفرة المصدرية.
- **الترجمة في وقت التشغيل:** يقرأ `i18n._()` المعاد توجيهه قواميس Intlayer التي تبنيها [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) من كتالوجاتك. استخدم معرفات رسائل صريحة: المعرفات المولدة من النص المصدر لا تُحل من الكتالوجات.
- **قدرات ICU:** يعالج محلل ICU في Intlayer صيغ plural و select وبقية متغيرات ICU، مع ناتج العرض نفسه.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

للإعداد خطوة بخطوة، اقرأ [دليل الترحيل من Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_lingui_to_intlayer.md).
