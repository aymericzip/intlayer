---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "محتوى الجمع: قواعد الجمع في CLDR"
description: "عرّف صيغ الجمع حسب اللغة في Intlayer باستخدام فئات CLDR (zero وone وtwo وfew وmany وother) التي تُحسم من رقم."
keywords:
  - الجمع
  - الجمع والتثنية
  - CLDR
  - تدويل
  - توثيق
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "تستخدم أمثلة JSON المفتاح `$plural` الذي يحل محل `nodeType`"
  - version: 8.8.0
    date: 2026-05-04
    changes: "بداية السجل"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# محتوى الجمع / الجمع في Intlayer

<iframe title="كل شيء عن i18n: الدليل الكامل لتدويل الويب" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## كيف يعمل الجمع

تربط الدالة `plural` فئات CLDR (`zero`, `one`, `two`, `few`, `many`, `other`) بمحتواها. يختار Intlayer الفئة حسب اللغة النشطة والعدد، باستخدام [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

على عكس [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/enumeration.md)، الذي يختار المحتوى بناءً على نطاقات رقمية تحددها بنفسك، تفوض وظيفة `plural` الاختيار لقواعد CLDR. وهذا ما يجعلها قابلة للتوسع للغات ذات قواعد الجمع المعقدة, مثل الروسية أو البولندية أو العربية أو الويلزية, دون الحاجة إلى كتابة منطق الحساب يدويًا.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/enumeration.md)

## متى تستخدم `plural` مقابل `enu`

| حالة الاستخدام                                                         | الأداة المساعدة |
| --------------------------------------------------------------------- | -------------- |
| صيغ الجمع النحوية الخاصة باللغة (تفاحة واحدة / تفاحتان / 5 تفاحات)    | `plural`       |
| النطاقات العددية المخصصة (`<5`، `>=10`) أو الفئات غير التابعة لـ CLDR | `enu`          |

إذا كنت تستهدف اللغة الإنجليزية فقط (التي تحتوي على `one` / `other` فقط)، فكلاهما يعمل. لأي لغة بها تمييز `few` / `many` / `two`، يُفضل استخدام `plural`.

## إعداد محتوى الجمع

صرّح بالفئات باستخدام `plural`. الفئة `other` إلزامية، وهي البديل لأي فئة تحذفها.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      ar: plural({
        zero: "لا توجد وظائف شاغرة",
        one: "وظيفة شاغرة واحدة",
        two: "وظيفتان شاغرتان",
        few: "{{count}} وظائف شاغرة",
        many: "{{count}} وظيفة شاغرة",
        other: "{{count}} وظيفة شاغرة",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "ar": {
          "$plural": {
            "zero": "لا توجد وظائف شاغرة",
            "one": "وظيفة شاغرة واحدة",
            "two": "وظيفتان شاغرتان",
            "few": "{{count}} وظائف شاغرة",
            "many": "{{count}} وظيفة شاغرة",
            "other": "{{count}} وظيفة شاغرة"
          }
        }
      }
    }
  }
}
```

> في ملفات `.content.json` و`.content.yaml`، يعرّف المفتاح `$plural` عقدة جمع، كما تفعل `plural()` في TypeScript. راجع [عقد المحتوى في JSON وYAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md#عقد-المحتوى-في-json-وyaml).

> الفئات المدعومة هي `zero` و `one` و `two` و `few` و `many` و `other`. تحتاج فقط إلى التصريح عن الفئات التي تستخدمها لغتك المستهدفة, يعود Intlayer إلى `other` عندما لا تتطابق أي فئة محددة.
>
> يتم استبدال العنصر النائب `{{count}}` تلقائيًا بالعدد الذي تمرره في وقت التشغيل. يمكنك تضمين عناصر نائبة أخرى أيضًا (انظر [العناصر النائبة المخصصة](#custom-placeholders) أدناه).

## استخدام محتوى الجمع مع React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

استدعِ العقدة التي يُرجعها `useIntlayer` مع عدد:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

استدعِ العقدة التي يُرجعها `useIntlayer` مع عدد:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

استدعِ العقدة التي يُرجعها `useIntlayer` مع عدد:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

يُوصَل إلى المخزن (store) باستخدام `$`. استدعِ العقدة التي يُرجعها `useIntlayer` مع عدد:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

استدعِ العقدة التي يُرجعها `useIntlayer` مع عدد:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* باللغة الإنجليزية:                                 */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

استدعِ العقدة التي يُرجعها `useIntlayer` مع عدد:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  // احصل على إجمالي الفتحات من intlayer
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

استدعِ العقدة التي يُرجعها `useIntlayer` مع عدد:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

استدعِ العقدة التي يُرجعها `useIntlayer` مع عدد:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

يمكنك استدعاء الوظيفة المرجعة بطريقتين متكافئتين:

```tsx
totalOpenings(21); // اختصار: العدد فقط
totalOpenings({ count: 21 }); // النموذج الصريح
```

  </Tab>
</Tabs>

## العناصر النائبة المخصصة

يمكن أن تتضمن سلاسل الجمع عناصر نائبة أخرى غير `{{count}}`. قم بتمريرها في شكل كائن بجانب `count`:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      one: "{{name}}، لديك رسالة جديدة واحدة",
      other: "{{name}}، لديك {{count}} رسائل جديدة",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice، لديك رسالة جديدة واحدة"

summary({ count: 7, name: "Alice" });
// → "Alice، لديك 7 رسائل جديدة"
```

## فئات CLDR في لمحة

تستخدم اللغات المختلفة مجموعات فرعية مختلفة من فئات CLDR. بعض الحالات الشائعة:

| اللغة               | الفئات المستخدمة                                  |
| ------------------- | ------------------------------------------------- |
| الإنجليزية (`en`)    | `one` ، `other`                                   |
| الفرنسية (`fr`)     | `one` ، `many` ، `other`                          |
| الروسية (`ru`)      | `one` ، `few` ، `many` ، `other`                  |
| البولندية (`pl`)    | `one` ، `few` ، `many` ، `other`                  |
| العربية (`ar`)      | `zero` ، `one` ، `two` ، `few` ، `many` ، `other` |
| اليابانية / الصينية | `other` فقط                                       |

لا تحتاج إلى حفظ هذا, صرح عن الفئات التي لديك ترجمات لها، وسيعود Intlayer إلى `other` عند الحاجة.

## قيود

لا يمكن لـ `plural` حتى الآن أن يغلّف عقدًا أخرى: ضع `t()` حول `plural()` لا داخلها.

صالح:

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

غير صالح:

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أعرض رسالة «لا توجد عناصر» عندما يكون العدد صفرًا مع `plural()`؟">

أضف مفتاح العدد الدقيق `'=0'`. يتحقق Intlayer من الأعداد الدقيقة قبل فئة CLDR، لذا يعمل ذلك في كل اللغات:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

أما فئة `zero` فمختلفة: لا تنطبق إلا في اللغات التي تعرّفها قواعد CLDR، مثل العربية. في الإنجليزية، يقع 0 ضمن `other`.

</Question>

<Question title="هل يتعامل `plural()` في Intlayer مع الأعداد الترتيبية مثل 1st و2nd و3rd؟">

لا. يستخدم `plural()` قواعد الأعداد الأصلية، التي تجيب عن سؤال "كم". للأعداد الترتيبية، احصل على الفئة من `new Intl.PluralRules(locale, { type: "ordinal" })` في JavaScript ومرّرها إلى [عقدة `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/select.md) بالحالات `one` و`two` و`few` و`other`. في الإنجليزية، يعالج هذا أيضًا 11th و12th و13th بشكل صحيح.

</Question>

<Question title="هل يجب أن أصرّح بكل فئات الجمع في CLDR لكل لغة؟">

لا. نوع `plural()` لا يشترط إلا `other`. أضف الفئات التي تستخدمها قواعد كل لغة، مثل `one` و`other` في الإنجليزية، أو `one` و`few` و`many` و`other` في البولندية. تعود الفئة المفقودة إلى `other`، لذا تحقق من اللغات ذات الصيغ المتعددة: فقد يكون النص الاحتياطي خاطئًا نحويًا فيها.

</Question>

</FAQ>

## موارد إضافية

- [توثيق التعداد (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/enumeration.md)
- [توثيق الإدراج (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)
- [توثيق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [توثيق React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_create_react_app.md)
- [توثيق Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_15.md)
