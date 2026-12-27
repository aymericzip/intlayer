---
createdAt: 2026-06-13
updatedAt: 2026-12-26
priority: 7
title: "@intlayer/i18next: محوّل توافق لـ i18next"
description: "احتفظ بشيفرة i18next وقدّمها عبر Intlayer: ثبّت @intlayer/i18next، واضبط أسماء بديلة للاستيرادات، واكتشف ما يغيّره المحوّل داخليًا."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - ترحيل
  - توافق
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "إضافة إعداد Astro"
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# @intlayer/i18next: محوّل توافق لـ i18next

للحصول على برنامج تعليمي مفصل خطوة بخطوة، يرجى مراجعة [دليل الترحيل الكامل من i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md).

- [دليل الترحيل الكامل من i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md)

يعيد `@intlayer/i18next` إنتاج سلوك التشغيل الأساسي لـ `i18next`: تحتفظ تطبيقات vanilla ووحداتك الداخلية بالصياغة نفسها.

## ما يجب فعله

للبدء، قم بتهيئة Intlayer في مشروعك:

```bash
npx intlayer init --interactive
```

إذا كنت تستخدم Vite، فضمّن مكوّن Intlayer لتوجيه الواردات إلى `@intlayer/i18next`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

يضيف `astro-intlayer` إضافة Vite الخاصة بـ Intlayer بالفعل ويكتشف `@intlayer/i18next` بمجرد تثبيته: لا تُضف `i18nextVitePlugin()`. يحافظ الاسم المستعار على استيرادات `i18next` في شيفرتك:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## كيف يعمل تحت الغطاء

يقوم `i18nextVitePlugin` بإنشاء اسم مستعار لواردات `i18next` إلى `@intlayer/i18next`، مما يتجنب انتفاخ bundle من استيراد الملفات JSON.

- **تكوين النموذج:** `createInstance` يحلل بشكل صحيح ويطبق namespace fallbacks أثناء الاستفادة من pipeline الترجمة في Intlayer لاسترجاع القاموس.
- **الاستيفاء:** دعم أصلي لاستبدالات `{{name}}` و `$t(key)` متداخلة بشكل متكرر.
- **Context والجمع:** يحدد ويحل صيغ اللاحقة مثل `key_male` و `key_one`/`key_other` تقييمًا ضد `Intl.PluralRules` المعياري.
- **إرجاع الكائنات:** يستخرج وضع `returnObjects: true` الأشجار بأمان من قواميس Intlayer.
- **الأنواع:** تأتي مفاتيح `getFixedT` وأنواع الإرجاع من قواميس Intlayer. كما تجتاز فحص الأنواع مفاتيح الـ namespaces المعلنة في `CustomTypeOptions['fallbackNS']` الخاص بـ i18next.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## الأسئلة الشائعة

<FAQ>

<Question title="لماذا تعيد `t()` المفتاح بعد الانتقال إلى `@intlayer/i18next`؟">

لم يعثر المحوّل على إدخال مطابق في قواميسك المصرَّفة. كل فضاء أسماء في i18next هو مفتاح قاموس، فتأكد من وجود قاموس بهذا الاسم يحتوي على المفتاح. بالنسبة لفضاء الأسماء الافتراضي `translation`، يعود المحوّل إلى قاموس `index`، المبني من ملف واحد لكل لغة. يتم تجاهل خيار `resources`، لذا لا تُقرأ الرسائل الممرَّرة إلى `init()` أبدًا.

</Question>

<Question title="هل تعمل إضافات backend وكاشف اللغة في i18next مع Intlayer؟">

لا يستخدمها المحوّل لتحميل أو اكتشاف أي شيء. تأتي الرسائل من القواميس المصرَّفة في وقت البناء، لذا ليس لدى `i18next-http-backend` ما يجلبه ويمكنك حذفه. لا تُستدعى `detect()` في كاشف اللغة أبدًا: اضبط اللغة عبر خيار `lng` أو `i18next.changeLanguage()`. أما إضافات logger المسجَّلة عبر `use()` فما زالت تعمل.

</Question>

<Question title="هل يمكنني الاحتفاظ بملفات ترجمة JSON الخاصة بـ i18next مع Intlayer؟">

نعم. وجّه [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) إليها مع `format: "i18next"`، حتى تُحلَّل العناصر النائبة `{{name}}`. يقرأ Intlayer الملفات في وقت البناء ويراقبها أثناء التطوير.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale, key }) => `./locales/${locale}/${key}.json`,
  },
],
```

</Question>

</FAQ>
