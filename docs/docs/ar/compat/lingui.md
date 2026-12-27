---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "إضافة إعداد Astro"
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

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

مع Astro، استخدم التكامل من `astro-intlayer/compat`. فهو يحل محل `intlayer()` وإضافة Vite، وتبقى استيرادات `@lingui/*` كما هي:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## كيف يعمل تحت الغطاء

يستخدم Lingui macros (مثل `` t`Hello ${name}` `` و `<Trans>`) التي يتم ترجمتها إلى استدعاءات runtime مثل `i18n._(id, values)`.

تحت الغطاء:

- **Macros:** تُترجم كما كانت، لذا لا تتغير الشيفرة المصدرية.
- **الترجمة في وقت التشغيل:** يقرأ `i18n._()` المعاد توجيهه قواميس Intlayer التي تبنيها [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) من كتالوجاتك. استخدم معرفات رسائل صريحة: المعرفات المولدة من النص المصدر لا تُحل من الكتالوجات.
- **قدرات ICU:** يعالج محلل ICU في Intlayer صيغ plural و select وبقية متغيرات ICU، مع ناتج العرض نفسه.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

للإعداد خطوة بخطوة، اقرأ [دليل الترحيل من Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_lingui_to_intlayer.md).

## الأسئلة الشائعة

<FAQ>

<Question title="هل يمكنني الاحتفاظ بكتالوجات `.po` الخاصة بـ Lingui مع Intlayer؟">

نعم. صرّح بـ [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) مع `format: "lingui"`. يصبح ملف مثل `locales/en/messages.po` قاموس `messages`، وتعمل كتالوجات JSON من `@lingui/format-json` مع القاعدة نفسها.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="هل ما زالت `i18n.load()` تعمل بعد الانتقال إلى `@intlayer/lingui`؟">

نعم، كبديل احتياطي. تُستخدم الرسائل الممرَّرة إلى `i18n.load()` أو `loadAndActivate()` عندما يكون المعرّف مفقودًا من القواميس المصرَّفة، التي لها الأولوية. تظل تلك الكتالوجات ضمن حزمتك ويسجّل المحوّل تحذيرًا أثناء التطوير، فاحذف الاستيرادات بمجرد أن تغطيها قاعدة المحتوى.

</Question>

<Question title="لماذا يعرض تطبيقي الرسالة المصدرية بدلًا من الترجمة؟">

لم يُعثر على المعرّف، فيعود المحوّل إلى `message` المكتوبة في كودك، ثم إلى المعرّف. السبب المعتاد هو معرّف مولَّد من النص المصدري. امنح كل رسالة معرّفًا صريحًا يطابق كتالوجك، مثل `t({ id: "hero.title", message: "Welcome" })` أو `<Trans id="hero.title">`.

</Question>

</FAQ>
