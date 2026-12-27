---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "المحتوى الشرطي في Intlayer"
description: "اعرض محتوى مختلفًا حسب شرط منطقي باستخدام العقدة cond() في Intlayer، يُعرَّف مرة واحدة ويُحسم عند العرض."
keywords:
  - محتوى شرطي
  - التصيير الديناميكي
  - وثائق
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "تستخدم أمثلة JSON المفتاح `$cond` الذي يحل محل `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية السجل"
author: aymericzip
---

# المحتوى الشرطي / الشرط في Intlayer

## كيف يعمل الشرط

تربط الدالة `cond()` شرطًا (قيمة منطقية عادةً) بالمحتوى. مع React Intlayer أو Next Intlayer، تحدد القيمة التي تمررها وقت التشغيل المحتوى المطابق.

## إعداد المحتوى الشرطي

صرّح بالشروط في ملف محتوى:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "المحتوى الخاص بي عندما يكون الشرط صحيحًا",
      false: "المحتوى الخاص بي عندما يكون الشرط خاطئًا",
      fallback: "المحتوى الخاص بي عندما يفشل الشرط", // اختياري
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "المحتوى الخاص بي عندما يكون الشرط صحيحًا",
        "false": "المحتوى الخاص بي عندما يكون الشرط خاطئًا",
        "fallback": "المحتوى الخاص بي عندما يفشل الشرط", // اختياري
      },
    },
  },
}
```

> في ملفات `.content.json` و`.content.yaml`، يعرّف المفتاح `$cond` شرطًا، كما تفعل `cond()` في TypeScript. راجع [عقد المحتوى في JSON وYAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md#عقد-المحتوى-في-json-وyaml).

> بدون `fallback`، يُستخدم آخر مفتاح مصرّح به عندما لا يتطابق الشرط.

## استخدام المحتوى الشرطي مع React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

استدعِ العقدة التي يعيدها `useIntlayer` (من `react-intlayer`) مع تمرير شرط:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content when it's true */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* Output: my content when it's false */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition("")
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

في Client Component، اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

اقرأه باستخدام `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

اقرأه باستخدام `useIntlayer`، وادخل إلى الـ store باستخدام `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

اقرأه باستخدام `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

مع `vanilla-intlayer`، اقرأه باستخدام `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// Initial render
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أترجم رسالة شرطية، مثل مسجّل الدخول أو مسجّل الخروج، في React؟">

استخدم `t()` داخل كل فرع من `cond()`، ثم مرّر القيمة المنطقية من مكوّنك:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

يعيد `status(isLoggedIn)` النص المطابق باللغة الحالية.

</Question>

<Question title="ما الفرق بين `cond()` و`enu()` و`select()` في Intlayer؟">

الفرق في القيمة التي تمررها. يأخذ `cond()` قيمة منطقية، ويأخذ `enu()` عددًا ويطابق قيمًا دقيقة أو نطاقات، ويأخذ `select()` سلسلة نصية مثل الحالة أو الدور. وللصيغ المذكرة والمؤنثة هناك أيضًا `gender()`. راجع [التعداد](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/enumeration.md) و[select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/select.md).

</Question>

<Question title="هل يمكنني تمرير كائن أو متغير مستخدم إلى `cond()`؟">

يتوقع `cond()` قيمة منطقية، لذا حوّل القيمة أولًا: `myCondition(Boolean(user))` أو `myCondition(items.length > 0)`. يبقي هذا الاختبار في كود التطبيق والنصّين في ملف المحتوى. وعندما توجد أكثر من حالتين، مثل التحميل والفراغ والجاهزية، يكون `select()` أنسب من الشروط المتداخلة.

</Question>

</FAQ>

## موارد إضافية

- [وثائق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [وثائق React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_create_react_app.md)
- [وثائق Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_15.md)
