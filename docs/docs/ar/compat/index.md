---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "محوّلات التوافق من Intlayer لمكتبات i18n"
description: ارحل حل i18n الحالي الخاص بك إلى Intlayer دون احتكاك باستخدام محولات التوافق.
keywords:
  - توافق
  - ترحيل
  - تدويل
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# محولات التوافق في Intlayer

يوفّر Intlayer **محوّلات توافق** لأشهر مكتبات i18n، بحيث يمكنك ترحيل تطبيق كبير دون إعادة كتابته.

تعرّض حزم المحول **نفس واجهة برمجية عامة تماماً** مثل مكتبات i18n الحالية الخاصة بك، لكنها تفوّض جميع عمل الترجمة إلى Intlayer في وقت التشغيل.

## كيف يعمل

عند استخدام محول توافق، لا تحتاج إلى إعادة كتابة واردات التطبيق الخاص بك أو تغيير طريقة استخدام خطافات الترجمة والمكونات الخاصة بك. بدلاً من ذلك، تقوم مكوّنات bundler في Intlayer تلقائياً بإنشاء اسم مستعار للواردات الحالية الخاصة بك إلى حزم التوافق في Intlayer.

على سبيل المثال، يستبدل المطور `import { useTranslation } from 'react-i18next'` بـ `import { useTranslation } from '@intlayer/react-i18next'` (يتم ذلك تلقائياً عبر مكوّن bundler)، والتطبيق يستمر في العمل مع الترجمات التي يتم تقديمها الآن من قواميس Intlayer. تُضبط أنواع المفاتيح أيضاً وفق قواميس Intlayer عند الاستيراد من حزمة `@intlayer/*`: فـ TypeScript لا يتبع الاسم المستعار (alias) الخاص بالـ bundler.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## محولات التوافق المتاحة

اختر مكتبتك الحالية أدناه لترى كيفية الترحيل بسلاسة:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/lingui.md)

الأدلة خطوة بخطوة مدرجة في [نظرة عامة على الترحيل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration.md).

## الأسئلة الشائعة

<FAQ>

<Question title="هل تعمل محوّلات التوافق في Intlayer مع Vite فقط؟">

لا. يأتي `next-intl` و`next-i18next` مع plugin لـ Next.js، ويُستبدل `@nuxtjs/i18n` بوحدة Nuxt، ويملك `ngx-translate` plugin لـ esbuild لـ Angular CLI إلى جانب plugin الخاص بـ Vite. وفي غير ذلك، يمكنك إعادة تسمية الاستيرادات إلى حزمة `@intlayer/*` وإضافة plugin الخاص بـ Intlayer لأداة الحزم لديك، كما هو موضح في [أدلة الترحيل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration.md). مع Astro، يصدّر `astro-intlayer/compat` تكاملًا واحدًا لكل محوّل.

</Question>

<Question title="ما الفرق بين محوّل التوافق والترحيل الكامل إلى Intlayer؟">

يحافظ محوّل التوافق على استدعاءاتك الحالية، مثل `t()` أو `<FormattedMessage>`، ويخدمها من قواميس Intlayer. أما الترحيل الكامل فيستبدل تلك الاستدعاءات بـ `useIntlayer` وينقل المحتوى إلى ملفات `.content.ts` بجوار مكوناتك. يمكنك البدء بالمحوّل وتحويل مكوّن تلو الآخر.

</Question>

<Question title="هل أحتاج إلى تحويل ملفات ترجمة JSON لاستخدام محوّل التوافق؟">

لا. توجّه [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) Intlayer إلى ملفات رسائلك الحالية وتصرّح بـ `format` الخاص بها: `i18next` أو `icu` أو `vue-i18n` أو `next-intl` أو `react-intl` أو `lingui` أو `po`. يصرّفها Intlayer إلى قواميس في وقت البناء، فيستمر مترجموك في العمل على الملفات نفسها.

</Question>

</FAQ>
