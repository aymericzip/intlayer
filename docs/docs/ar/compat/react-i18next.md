---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: محوّل توافق لـ react-i18next"
description: "احتفظ بشيفرة react-i18next وقدّمها عبر Intlayer: ثبّت @intlayer/react-i18next، واضبط أسماء بديلة للاستيرادات، واكتشف ما يغيّره المحوّل داخليًا."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - ترحيل
  - توافق
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "إعادة تسمية الإضافة إلى `reactI18next()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "بدء السجل"
author: aymericzip
---

# @intlayer/react-i18next: محوّل توافق لـ react-i18next

للحصول على برنامج تعليمي مفصل وكامل خطوة بخطوة، يرجى مراجعة [دليل الترحيل الكامل من react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_react-i18next_to_intlayer.md).

- [دليل الترحيل الكامل من react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_react-i18next_to_intlayer.md)

يسمح استخدام محول التوافق في Intlayer بترحيل من `react-i18next` دون أي تغييرات على واردات الكود المصدري الخاص بك.

## ما يجب فعله

لتهيئة المشروع، قم بتشغيل:

```bash
npx intlayer init --interactive
```

أثناء التهيئة، سيقوم Intlayer بتثبيت `@intlayer/react-i18next` وإنشاء `intlayer.config.ts`. في bundler الخاص بك (مثل Vite)، طبّق مكوّن Intlayer:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

مع Astro، استخدم التكامل من `astro-intlayer/compat`. فهو يحل محل `intlayer()` وإضافة Vite، وتبقى استيرادات `react-i18next` كما هي:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## كيف يعمل تحت الغطاء

يغلّف `reactI18next()` مكوّن `vite-intlayer` الأساسي ويحقن اسم مستعار resolve لـ `react-i18next` و `i18next`، مما يعيد توجيهها إلى `@intlayer/react-i18next` و `@intlayer/i18next`.

- **`useTranslation` و `withTranslation`:** أُعيدت كتابتهما فوق خطافات Intlayer الأصلية، مع إكمال TypeScript لمفاتيح القاموس. يدعمان مساحات الأسماء (مثل `t('namespace:key')`) و `fallbackNS` المضبوط على مثيل i18next المسجل عبر `initReactI18next`. كما تجتاز فحص الأنواع مفاتيح الـ namespaces المعلنة في `CustomTypeOptions['fallbackNS']` الخاص بـ i18next. لا تُهرَّب القيم المُدرجة بصيغة HTML، لأن React يهرّب النص المعروض.
- **الجمع والسياق:** يتعامل مع جمع i18next المبني على اللاحقات (`key_one` و `key_other`) باستخدام `Intl.PluralRules` الأصلي ولواحق السياق (`key_male`).
- **مكون `<Trans>`:** أُعيد تنفيذه لدعم خاصية `components`، وصيغتي الكائن والمصفوفة، والعلامات المرقمة `<1>...</1>` المعيَّنة مباشرة إلى عقد React، بما فيها العلامات المتداخلة (`<1>a <1>b</1></1>`). بدون `defaults`، تعمل العناصر الأبناء كرسالة افتراضية، وكمفتاح عند غياب `i18nKey`. تُعرض القيم الممررة في `values` كنص: لا يتحول الترميز داخل القيمة إلى عنصر أبداً، كما في react-i18next.
- **مثيل `i18n`:** يحل المفاتيح مباشرة من Intlayer دون جلب ملفات JSON كبيرة، مما يقلل حجم الحزمة بشكل ملحوظ. لغة المثيل المسجل عبر `initReactI18next` أو الممرر إلى `I18nextProvider` هي التي تقود المكونات: يبدّل `init({ lng })` و `i18n.changeLanguage()` الـ locale، وتبقى locale مزوّد Intlayer (التوجيه، التخزين) متزامنة معها.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## الأسئلة الشائعة

<FAQ>

<Question title="هل يمكنني الاحتفاظ بـ `initReactI18next` و`I18nextProvider` مع Intlayer؟">

نعم. لغة المثيل المسجَّل عبر `initReactI18next`، أو الممرَّر إلى `I18nextProvider`، هي التي تقود مكوناتك، و`i18n.changeLanguage()` يبدّل اللغة. ويبقى Intlayer provider متزامنًا معه. احذف خيار `resources` واستيرادات JSON الخاصة به: يتجاهلها المحوّل ويقرأ القواميس المصرَّفة.

</Question>

<Question title="لماذا لا تُجرى عملية HTML escaping على القيمة المترجمة مع `useTranslation`؟">

يترك `useTranslation` و`<Trans>` القيم المُدرجة دون escaping لأن React يقوم أصلًا بذلك للنص الذي يصيّره، ولو تم الأمر مرتين لظهرت كيانات مثل `&amp;` على الشاشة. كما تُصيَّر القيم الممرَّرة إلى `<Trans>` عبر `values` كنص، لذا لا يتحول الترميز داخل قيمة أدخلها المستخدم إلى عنصر أبدًا.

</Question>

<Question title="هل أحتاج إلى alias مخصص في Vite لـ `react-i18next` و`i18next`؟">

لا. يضيف `reactI18next()` من `@intlayer/react-i18next/plugin` كلا الـ aliasين ويشغّل build الخاص بـ Intlayer، فتبقى استيراداتك كما هي. لا يتبع TypeScript الـ alias الخاص بأداة الحزم: استورد من `@intlayer/react-i18next` حيث تريد التحقق من المفاتيح مقابل قواميسك.

</Question>

</FAQ>
