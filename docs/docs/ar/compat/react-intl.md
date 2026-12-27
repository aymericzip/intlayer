---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "إعادة تسمية الإضافة إلى `reactIntl()`"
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

مع Vite، أضف `reactIntl()`: يوجّه `react-intl` إلى `@intlayer/react-intl` أثناء البناء. مع bundler آخر، مثلاً مع Next.js، غيّر عمليات الاستيراد بنفسك وأضف إضافة Intlayer الخاصة بالـ bundler (`withIntlayer` من `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

مع Astro، استخدم التكامل من `astro-intlayer/compat`. فهو يحل محل `intlayer()` وإضافة Vite، وتبقى استيرادات `react-intl` كما هي:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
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

## الأسئلة الشائعة

<FAQ>

<Question title="هل يمكنني الاحتفاظ بملفات `lang/en.json` الخاصة بـ react-intl؟">

نعم. صرّح بـ [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) مع `format: "react-intl"` تشير إلى ملفات مثل `./src/lang/${locale}.json`. يصبح الجزء الأول من كل معرّف قاموسًا في Intlayer، لذا يقع `home.title` في قاموس `home`. وعندما يعيد Intlayer كتابة الترجمات، يحتفظ الملف ببنيته المسطحة.

</Question>

<Question title="هل يعمل `createIntl` خارج مكونات React مع Intlayer؟">

نعم. يعيد `createIntl` من `@intlayer/react-intl` كائن `IntlShape` مدعومًا بالقواميس المصرَّفة، ويمكنك استخدامه في مسار على الخادم أو في أداة مساعدة. تُقبل المعاملات `messages` و`cache` لكنها لا تُستخدم.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="هل ما زالت `formats` و`defaultRichTextElements` و`onError` تعمل؟">

نعم. استمر في تمريرها إلى `IntlProvider` أو `createIntl`، مع `timeZone`: فهي تنطبق على كل رسالة ومنسّق. أما `messages` و`onWarn` فتُقبلان للتوافق مع الواجهة ولا تفعلان شيئًا، لأن Intlayer يحمّل الرسائل من قواميسه الخاصة. احذف استيرادات JSON التي كنت تغذي بها `messages`، حتى تبقى خارج الحزمة.

</Question>

</FAQ>
