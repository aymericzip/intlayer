---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: محوّل توافق لـ next-intl"
description: "احتفظ بشيفرة next-intl وقدّمها عبر Intlayer: ثبّت @intlayer/next-intl، واضبط أسماء بديلة للاستيرادات، واكتشف ما يغيّره المحوّل داخليًا."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - ترحيل
  - توافق
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "إعادة تسمية الإضافة إلى `createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# @intlayer/next-intl: محوّل توافق لـ next-intl

للحصول على برنامج تعليمي مفصل وكامل خطوة بخطوة، يرجى مراجعة [دليل الترحيل الكامل من next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-intl_to_intlayer.md).

- [دليل الترحيل الكامل من next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-intl_to_intlayer.md)

الانتقال من `next-intl` إلى Intlayer يحافظ على التوجيه وصياغة تطبيقك.

## ما يجب فعله

قم بتنفيذ الأمر التالي في المستودع الخاص بك:

```bash
npx intlayer init --interactive
```

سيؤدي هذا إلى إنشاء ملف `intlayer.config.ts`. في `next.config.ts`، استخدم wrapper المكوّن للحقن السلس لأسماء مستعارة `next-intl` نحو `@intlayer/next-intl`.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## كيف يعمل تحت الغطاء

يوجّه wrapper الخاص بالـ bundler كلاً من `next-intl` و `/server`, `/routing`, `/navigation` و `/middleware` إلى `@intlayer/next-intl`، لذا تأتي `Link`, `redirect` و `usePathname` من المحول أيضاً. تحتفظ عمليات الاستيراد التي تبقى `next-intl` بأنواعها: غيّرها إلى `@intlayer/next-intl` لضبط أنواع المفاتيح وفق قواميسك.

- **ICU runtime:** صيغ الجمع (`=0` و`one` و`other`) وselect/selectordinal و`#` والوسائط المنسّقة (`{ts, date, long}`) تعمل: قاعدة المحتوى تحوّلها أثناء البناء والمحوّل يقيّمها.
- **`useTranslations()` و `getTranslations()`:** بدون namespace، يحدد المقطع الأول من المفتاح القاموس. أما الـ namespace المتداخل (`about.counter`) فيُقسَّم إلى قاموس وبادئة مفتاح.
- **Rich formatting:** تُرجع `t.rich()` عقد React وتُرجع `t.markup()` سلسلة نصية، وكلاهما من ترميز `<tag>chunks</tag>`.
- **`useFormatter`:** تستخدم `relativeTime` و`list` و`dateTimeRange` وبقية المنسّقات `Intl` الأصلي. تُقرأ التنسيقات المسمّاة من `formats` الممرَّرة إلى `createFormatter`، لا من إعدادات next-intl.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## الأسئلة الشائعة

<FAQ>

<Question title="هل ما زالت middleware الخاصة بـ next-intl تعمل مع Intlayer؟">

نعم. تشغّل `createMiddleware` من المحوّل proxy الخاص بـ Intlayer وتكتب أيضًا ملف تعريف الارتباط `NEXT_LOCALE`. يُقبل معامل `routing` لكن يُتجاهل: تأتي اللغات واللغة الافتراضية ووضع URL من `intlayer.config.ts`، فصرّح بها هناك. وإذا ضبطت `routing.storage` خاصًا بك، فإنه يحل محل القيمة الافتراضية `NEXT_LOCALE` في الـ plugin.

</Question>

<Question title="هل يمكنني الاحتفاظ بملفات `messages/en.json` من next-intl؟">

نعم. صرّح بـ [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) مع `format: "next-intl"`، التي تحلل العناصر النائبة بصيغة ICU مثل `{count, plural, one {# item} other {# items}}`. مع ملف واحد لكل لغة، يصبح كل مفتاح في المستوى الأعلى فضاء أسماء.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="لماذا لا تُفحص أنواع مفاتيح `useTranslations` بعد الترحيل من next-intl؟">

ينشئ الـ plugin alias من `next-intl` إلى `@intlayer/next-intl` في وقت البناء فقط، ولا يتبع TypeScript الـ aliases الخاصة بأداة الحزم. يحتفظ الملف الذي ما زال يستورد من `next-intl` بالأنواع الأصلية. غيّر الاستيراد إلى `@intlayer/next-intl` (أو `@intlayer/next-intl/server`) للتحقق من فضاءات الأسماء والمفاتيح مقابل قواميس Intlayer.

</Question>

</FAQ>
