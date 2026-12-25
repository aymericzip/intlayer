---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

## كيف يعمل تحت الغطاء

يوجّه wrapper الخاص بالـ bundler كلاً من `next-intl` و `/server`, `/routing`, `/navigation` و `/middleware` إلى `@intlayer/next-intl`، لذا تأتي `Link`, `redirect` و `usePathname` من المحول أيضاً. تحتفظ عمليات الاستيراد التي تبقى `next-intl` بأنواعها: غيّرها إلى `@intlayer/next-intl` لضبط أنواع المفاتيح وفق قواميسك.

- **ICU runtime:** صيغ الجمع (`=0` و`one` و`other`) وselect/selectordinal و`#` والوسائط المنسّقة (`{ts, date, long}`) تعمل: قاعدة المحتوى تحوّلها أثناء البناء والمحوّل يقيّمها.
- **`useTranslations()` و `getTranslations()`:** بدون namespace، يحدد المقطع الأول من المفتاح القاموس. أما الـ namespace المتداخل (`about.counter`) فيُقسَّم إلى قاموس وبادئة مفتاح.
- **Rich formatting:** تُرجع `t.rich()` عقد React وتُرجع `t.markup()` سلسلة نصية، وكلاهما من ترميز `<tag>chunks</tag>`.
- **`useFormatter`:** تستخدم `relativeTime` و`list` و`dateTimeRange` وبقية المنسّقات `Intl` الأصلي. تُقرأ التنسيقات المسمّاة من `formats` الممرَّرة إلى `createFormatter`، لا من إعدادات next-intl.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)
