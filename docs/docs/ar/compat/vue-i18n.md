---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n: محوّل توافق لـ vue-i18n"
description: "احتفظ بشيفرة vue-i18n وقدّمها عبر Intlayer: ثبّت @intlayer/vue-i18n، واضبط أسماء بديلة للاستيرادات، واكتشف ما يغيّره المحوّل داخليًا."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - ترحيل
  - توافق
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "إعادة تسمية الإضافة إلى `vueI18n()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# @intlayer/vue-i18n: محوّل توافق لـ vue-i18n

إذا كان تطبيقك يستخدم `vue-i18n`، فإن محوّل التوافق يحاكي واجهته البرمجية، فيمكنك الانتقال إلى Intlayer دون إعادة كتابة المكونات أو hooks الترجمة.

## ما يجب فعله

للبدء، ما عليك سوى تشغيل أمر التهيئة في مشروعك:

```bash
npx intlayer init --interactive
```

ينشئ هذا `intlayer.config.ts`. ثم أضف إضافة Intlayer إلى إعدادات Vite لتوجيه عمليات استيراد `vue-i18n`، وأبقِ على `createI18n()` و`app.use(i18n)`: فهما يسجّلان `$t` و`<i18n-t>` و`v-t`.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

مع Astro، استخدم التكامل من `astro-intlayer/compat`. فهو يحل محل `intlayer()` وإضافة Vite، وتبقى استيرادات `vue-i18n` كما هي:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## كيف يعمل تحت الغطاء

يحقن `vueI18n()` اسم مستعار module في bundler الخاص بك. أي استيراد لـ `vue-i18n` في codebase الخاص بك سيتم إعادة توجيهه بشكل شفاف إلى `@intlayer/vue-i18n`.

**تحت الغطاء، يتعامل المحول مع صيغة `vue-i18n` المعقدة بشكل أصلي:**

- **الاستيفاء والجمع:** يحل استيفاءات `{name}` و list `{0}`. يتم تحويل جمع pipe (`"car | cars"`) إلى عقد enumeration/plural في Intlayer بناءً على semantics موضعي.
- **الصيغ:** تقوم وظائف مثل `d()` و `n()` بتغليف `Intl` تحت الغطاء، احترام `datetimeFormats` و `numberFormats` المحددة في خياراتك.
- **الحالة العامة والمحلية:** `global.locale` معيّن إلى `WritableComputedRef` مدعوم بـ client Intlayer، لذا تتصرف reactivity بالضبط كما هو متوقع (مثل `locale.value = 'fr'`).
- **التوجيهات:** يتم تسجيل directive `v-t` وتعمل بشكل طبيعي.

يُعرض تطبيقك كما كان، بمحتوى من قواميس Intlayer، مع تحسين أفضل للحزمة وتكامل مع Studio. تُفحص أنواع المفاتيح عند استيراد `useI18n` من `@intlayer/vue-i18n` وتمرير `namespace`.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## الأسئلة الشائعة

<FAQ>

<Question title="هل يمكنني الاحتفاظ بملفات اللغة JSON الخاصة بـ vue-i18n مع Intlayer؟">

نعم. صرّح بـ [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) مع `format: "vue-i18n"`، التي تحلل العناصر النائبة `{name}` وصيغ الجمع المفصولة بالرمز `|`. يقرأ Intlayer الملفات في وقت البناء ويراقبها أثناء التطوير.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="ماذا يحدث لخيار `messages` في `createI18n()`؟">

ما زال المحوّل يقرؤه كبديل احتياطي للبحث، لذا يستمر التطبيق المُرحَّل جزئيًا في العرض. تبقى استيرادات JSON هذه في حزمتك، فاحذفها بمجرد أن تغطي قواميسك المفاتيح نفسها. أما دوال الضبط أثناء التشغيل مثل `setLocaleMessage()` و`mergeLocaleMessage()` فتكتفي بتسجيل تحذير، لأن القواميس تُصرَّف في وقت البناء.

</Question>

<Question title="هل تعمل Legacy API (`$t`، `this.$i18n`) مع `@intlayer/vue-i18n`؟">

نعم. يسجّل `app.use(i18n)` كلًا من `$t` و`$tc` و`$te` و`$tm` و`$rt` و`$d` و`$n` و`$i18n` على التطبيق، إضافة إلى المكونات `<i18n-t>` و`<i18n-n>` و`<i18n-d>` والتوجيه `v-t`. يؤدي ضبط `this.$i18n.locale` إلى تغيير اللغة عبر Intlayer client، لذا تتشارك الواجهتان لغة نشطة واحدة.

</Question>

</FAQ>
