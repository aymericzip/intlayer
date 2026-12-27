---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/nuxtjs-i18n: محوّل توافق لـ @nuxtjs/i18n"
description: "احتفظ بشيفرة @nuxtjs/i18n وقدّمها عبر Intlayer: ثبّت @intlayer/nuxtjs-i18n، واضبط أسماء بديلة للاستيرادات، واكتشف ما يغيّره المحوّل داخليًا."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - ترحيل
  - توافق
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: محوّل توافق لـ @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` وحدة Nuxt تحل محل `@nuxtjs/i18n` لنقل تطبيقك إلى Intlayer.

## ما يجب فعله

لتهيئة المشروع، قم بتشغيل:

```bash
npx intlayer init --interactive
```

ينشئ هذا `intlayer.config.ts`. ثم استبدل `@nuxtjs/i18n` بـ `@intlayer/nuxtjs-i18n` في مصفوفة `modules` داخل `nuxt.config.ts`.

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## كيف يعمل تحت الغطاء

يغلّف `@nuxtjs/i18n` `vue-i18n` مع توفير composables محددة لـ Nuxt (`useLocalePath` و `useSwitchLocalePath` و `<NuxtLinkLocale>`).

- **الترجمات:** يتولاها composer الخاص بـ `@intlayer/vue-i18n` (تنسيقات `vue-i18n`، صيغ الجمع بالرمز pipe، التفاعلية). تستورد الوحدة `useI18n()` تلقائياً وتنشئ اسماً مستعاراً لـ `#i18n` وليس لـ `vue-i18n`: غيّر تلك العمليات إلى `@intlayer/vue-i18n`.
- **التوجيه:** يعكس composables التوجيه باستخدام مساعدات URL المحلاة في Intlayer.
- **التكوين:** تأتي اللغات واللغة الافتراضية والتوجيه من `intlayer.config.ts`؛ ويتم تجاهل أي مفتاح `i18n` متبقٍّ في `nuxt.config.ts`.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## الأسئلة الشائعة

<FAQ>

<Question title="كيف تقابل استراتيجيات `@nuxtjs/i18n` أوضاع التوجيه في Intlayer؟">

اضبط `routing.mode` في `intlayer.config.ts` بدلًا من `strategy`:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

يوفر Intlayer أيضًا وضع `search-params`، ويُبلّغ عنه المحوّل على أنه `no_prefix`.

</Question>

<Question title="هل ما زال `defineI18nRoute` يعمل لمسارات الصفحات المترجمة؟">

يُصرَّف الاستدعاء لكنه لا يفعل شيئًا، لذا لا تتعطل الصفحات الموجودة. صرّح بالمسارات المترجمة في إعداد `routing.rewrite` في `intlayer.config.ts`، كما هو موضح في [إعادة كتابة URL المخصصة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/custom_url_rewrites.md). كما أن `useSetI18nParams()` لا يقوم بأي عملية، ولا تُحمَّل أبدًا كتالوجات الرسائل المعرَّفة عبر `i18n.config.ts`.

</Question>

<Question title="هل يمكنني الاحتفاظ بملفات `locales/*.json` في Nuxt مع Intlayer؟">

نعم. صرّح بـ [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) مع `format: "vue-i18n"` ومسار مثل `./locales/${locale}.json`. يصرّف Intlayer الملفات إلى قواميس في وقت البناء ويراقبها أثناء التطوير. ولم تعد تُقرأ إدخالات التحميل الكسول في مفتاح `i18n` داخل `nuxt.config.ts`، فتحلّ القاعدة محلها.

</Question>

</FAQ>
