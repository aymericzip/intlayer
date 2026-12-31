---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "اختبارات A/B: تجارب على المحتوى باستخدام feature flags"
description: "شغّل اختبارات A/B على محتواك مع Intlayer: عرّف تجربة في intlayer.config.ts وقدّم متغيّر قاموس لكل فرع في React وNext.js وVue وSvelte وSolid وPreact وAngular وLit أو vanilla JS، دون وميض أو عدم تطابق في hydration."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "يأخذ `experiment` في القاعدة افتراضيًا مفتاح تجربتها؛ تحسب النتائج كل زائر مرة واحدة"
author: aymericzip
---

# اختبارات A/B مع Intlayer

في Intlayer، التجربة هي قاعدة من قواعد [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/feature_flags.md): يوزّع الـ flag زوارك على فروع، ويمكن لكل فرع أن يقدّم متغيّره الخاص من القاموس. تواصل مكوّناتك قراءة محتواها كالمعتاد.

> اختبارات A/B في مرحلة المعاينة: قد تتغيّر واجهتها البرمجية.

## جدول المحتويات

<TOC />

## كيف تعمل

<AccordionGroup>
<Accordion header="يُحدَّد الفرع في المتصفح دون أي طلب">

يحصل كل زائر على معرّف مجهول يُخزَّن في cookie باسم `INTLAYER_VISITOR`. يُحسب الفرع من هذا المعرّف ومن اسم التجربة: لا استدعاء للخادم، ولا تخزين لكل تجربة، والفرع نفسه في كل زيارة. يرسل Analytics هذا المعرّف مع مرات الظهور والأهداف، فيُحتسب كل زائر مرة واحدة. لا يخزّن الـ backend إلا تجزئة SHA-256 الخاصة به.

</Accordion>
<Accordion header="محدّد الأنواع ومترجم">

الفروع هي قيم flag محدّد النوع، لذا يفشل الفرع المكتوب خطأً في فحص الأنواع (type check) في الكود، ويبلّغ فحص الإعدادات عن أي قيمة قاعدة غير موجودة في `values`. يمكن لكل فرع أن يكون متغيّر قاموس مترجمًا إلى كل اللغات مثل بقية محتواك.

</Accordion>
<Accordion header="بلا تكلفة عند عدم الاستخدام">

المشروع الذي لا يحتوي على تجارب لا يضمّ أي جزء من هذا الكود في الـ bundle. تضيف التجربة الواحدة نحو 2 KB gzip.

</Accordion>
</AccordionGroup>

## الإعداد

<Steps>
<Step number={1} title="عرّف التجربة">

عرّف flag من نوع string تكون قيمه هي فروعك، ثم عرّف تجربة عليه. يسرد `dictionaries` و`database` القواميس والجداول التي يتبع متغيّرها الـ flag.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... إعدادات أخرى
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // القواميس التي تتبع الـ flag
      database: ["blog"], // جداول قاعدة البيانات التي تتبع الـ flag
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

الفرع الأول هو فرع المقارنة. دون `weight`، تتقاسم الفروع الزوار بالتساوي.

تُسجَّل النتائج تحت مفتاح التجربة (`cta-copy`). اضبط `experiment` في القاعدة لاستخدام اسم آخر، مثلًا لمشاركة التقسيم نفسه بين عدة flags.

</Step>
<Step number={2} title="اكتب متغيّرًا لكل فرع">

يقدّم الإدخال الافتراضي الفرع `"default"`. ويقرأ كل فرع آخر المتغيّر الذي يحمل اسم قيمته.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      ar: "ابدأ تجربتك المجانية",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      ar: "بقيت 3 أماكن فقط، ابدأ الآن",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

راجع [المتغيّرات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md) لمعرفة كيفية تعريفها.

تعمل الجداول المدرجة في `database` بالطريقة نفسها: يعيد `db.<table>.get()` و`list()` متغيّر السجل الذي يحمل اسم الفرع، أو السجل الأساسي عند `"default"`. والأولوية دائمًا لـ `variant` الممرَّر في الاستدعاء.

</Step>
<Step number={3} title="اقرأ المحتوى">

لا يتغيّر شيء في مكوّناتك: يحصل كل زائر على متغيّر فرعه.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

ينطبق الأمر نفسه على جميع حزم أطر العمل، بما فيها Next.js وSolid وPreact وAngular وLit وvanilla JS.

</Step>
</Steps>

## اختبار الكود بدلًا من المحتوى

عندما تغيّر الفروع السلوك لا النص، احذف `dictionaries` واقرأ الـ flag:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

راجع [قراءة الـ flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/feature_flags.md#قراءة-الـ-flags) لكل إطار عمل.

## اختيار المشاركين

| الحقل        | التأثير                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| `allocation` | نسبة الزوار المشاركين (100 افتراضيًا). ويحصل الآخرون على قيمة البيئة.                                                |
| `arms`       | القيم المراد مقارنتها، ولكل منها `weight` اختياري. يوزّع `[{ weight: 1 }, { weight: 3 }]` الزوار بنسبة 25 % / 75 %. |
| `when`       | يقصر التجربة على بعض `locales` أو `countries` أو `urlPatterns` أو `devices`.                                       |

تنتمي هذه الحقول إلى قاعدة من نوع `experiment` ضمن `rules` الخاصة بالتجربة:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % من زوار الهاتف المحمول في فرنسا
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

تُطبَّق القواعد بالترتيب: قاعدة `target` أو `rollout` الموضوعة قبلها تُخرج زوارها من الاختبار. راجع [الاستهداف والتجارب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/feature_flags.md#الاستهداف-والتجارب) للاطلاع على كل القواعد.

## التحقق من كل فرع

افرض فرعًا عبر الـ URL. ويبقى مفروضًا حتى نهاية الزيارة:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

افصل بين عدة flags بفاصلة: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

تعرض [إضافة Intlayer للمتصفح](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/chrome_extension.md#اختبارات-a/b) فروع تجاربك وتفرض أحدها بنقرة واحدة.

## قياس النتائج

مع [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md) تسجّل كل مشاهدة صفحة الفرع الذي قُدِّم للزائر. استدعِ `track()` حيث يحقّق الزائر الهدف:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

تحسب النتائج الزوار، لا مشاهدات الصفحات: الزائر الذي يرى خمس صفحات أو ينقر مرتين يُحتسب مرة واحدة. يُحتسب الهدف لكل تجربة دخلها الزائر قبل بلوغه، في أي صفحة. وتُستبعد الفروع المفروضة والزوار خارج التجربة. تظهر النتائج في صفحة التجربة في لوحة التحكم.

<StudioView page="experiments" />

لاستخدام أداة تحليلات أخرى، اقرأ الفرع باستخدام `getFlagDecision` وأرسله مع أحداثك:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

الزائر خارج التجربة لا يملك حقل `experiment`، والفرع المفروض يحمل `isForced: true`: استبعد كليهما من نتائجك.

## تعديل تجربة جارية

يحتفظ الزائر بفرعه ما دامت التجربة محتفظة باسمها وفروعها وأوزانها.

- **رفع `allocation`** يُبقي الزوار الموجودين في التجربة ويضيف زوارًا جددًا.
- **تغيير الأوزان** ينقل بعض الزوار إلى فرع آخر.
- **إعادة تسمية `experiment`** تعيد توزيع كل الفروع: لا تفعل ذلك إلا للبدء من الصفر.
- **استخدام اسم `experiment` نفسه في اثنين من الـ flags** مع الفروع نفسها يضع الزائر في الفرع نفسه لكليهما. استخدم ذلك لاختبار تغيير يشمل عدة flags.

تتغيّر التجارب المعرّفة في `intlayer.config.ts` مع rebuild. أما التجارب التي تُشغَّل من لوحة التحكم فتصل إلى تطبيقك عبر [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md) دون rebuild، ويتضمنها `intlayer build` التالي الذي يملك مفتاح وصول.

لبدء العد من الصفر، يمكن لمدير المشروع النقر على **حذف البيانات** أسفل تبويب **الإعداد**. يحذف ذلك المشاركين والتحويلات في كل بيئة يُستخدم فيها مفتاح التجربة، ولا يمكن التراجع عنه.

## إنهاء تجربة

1. اضبط `default` في الـ flag على القيمة الفائزة (أي قيمة مضبوطة في Studio أو `flags.json` تتجاوزها: حدّثها هناك أيضًا). ويحصل عليها كل زائر خارج الاختبار.
2. أزل التجربة من `experiments`. يحصل الآن كل الزوار على القيمة الفائزة.
3. بعد النشر، انقل المحتوى الفائز إلى الإدخال الافتراضي للقاموس، واحذف المتغيّرات الأخرى، ثم أزل الـ flag.

## العرض من جانب الخادم

لا يعرف الخادم الزائر بعد. فهو يعرض قيمة البيئة، وينفّذ المتصفح الـ hydration بالمخرجات نفسها، ثم يُطبَّق فرع الزائر مباشرةً بعدها. يعرض تطبيق الصفحة الواحدة الفرع الصحيح منذ العرض الأول.

لقراءة فرع الزائر على الخادم (`getFlag` وserver components)، أخبر Intlayer بمن أرسل الطلب. تظل client components تعرض قيمة البيئة حتى اكتمال الـ hydration. راجع [العرض من جانب الخادم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/feature_flags.md#العرض-من-جانب-الخادم).

## FAQ

<FAQ>

<Question title="هل يرى الزائر نسخة المقارنة قبل فرعه؟">

في تطبيق الصفحة الواحدة لا: الفرع معروف قبل العرض الأول. ومع العرض من جانب الخادم، تعرض client components قيمة البيئة حتى اكتمال الـ hydration. تحصل القراءات على الخادم على فرع الزائر بمجرد تحديد الزائر باستخدام `setFlagContextResolver`.

</Question>
<Question title="ماذا يحدث عند مسح ملفات cookies؟">

يحصل الزائر على معرّف جديد، وقد ينتقل إلى فرع آخر. وينطبق الأمر نفسه عبر المتصفحات والأجهزة المختلفة.

</Question>
<Question title="هل يمكنني تشغيل عدة تجارب في الوقت نفسه؟">

نعم. توزّع كل تجربة الزوار بشكل مستقل، لذا لا يدلّ فرع الزائر في تجربة على فرعه في تجربة أخرى.

</Question>
<Question title="هل يمكنني بدء تجربة أو إيقافها من الـ Studio؟">

نعم، من صفحة **اختبارات A/B** في لوحة التحكم. يستقبل تطبيقك التغيير عبر [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md) (`intlayer live`)، دون rebuild. وتُطبَّق تجربة لوحة التحكم قبل قواعد `intlayer.config.ts`. من دون `intlayer live`، يطبّق التغيير `intlayer build` التالي الذي يملك مفتاح وصول.

</Question>
<Question title="هل يمكن أن يكون الهدف صفحةً بدلًا من نقرة؟">

نعم. في لوحة التحكم، اختر هدفًا من نوع **page** وحدّد مساره، مثل `/thank-you` أو `/checkout/*`. تُحتسب كل مشاهدة لصفحة مطابقة لفرع الزائر، دون استدعاء `track()`.

</Question>
<Question title="كيف أقيس هدفًا؟">

استدعِ `track("goal")` من `useTracker()`. يحتسبه Intlayer لفرع كل تجربة جارية يشارك فيها الزائر. راجع [تتبّع الأهداف](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md#تتبّع-الأهداف).

</Question>

</FAQ>
