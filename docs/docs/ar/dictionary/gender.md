---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "المحتوى حسب الجنس في Intlayer"
description: "كيّف الرسائل حسب جنس القارئ باستخدام العقدة gender() في Intlayer: صيغ المذكر والمؤنث والافتراضي في مكان واحد."
keywords:
  - المحتوى القائم على النوع الاجتماعي
  - العرض الديناميكي
  - التوثيق
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "تستخدم أمثلة JSON المفتاح `$gender` الذي يحل محل `nodeType`"
  - version: 5.7.2
    date: 2025-07-27
    changes: "تقديم المحتوى المعتمد على الجنس"
author: aymericzip
---

# المحتوى القائم على النوع الاجتماعي / النوع في Intlayer

## كيف يعمل النوع الاجتماعي

تربط الدالة `gender()` قيم الجنس (`male`، `female`) بالمحتوى. مع React Intlayer أو Next Intlayer، يحدد الجنس الذي تمرره وقت التشغيل المحتوى المطابق.

## إعداد المحتوى القائم على النوع الاجتماعي

صرّح بمتغيرات الجنس في ملف محتوى:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "محتواي للمستخدمين الذكور",
      female: "محتواي للمستخدمين الإناث",
      fallback: "محتواي عندما لا يتم تحديد النوع", // اختياري
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "محتواي للمستخدمين الذكور",
        "female": "محتواي للمستخدمين الإناث",
        "fallback": "محتواي عندما لا يتم تحديد النوع", // اختياري
      },
    },
  },
}
```

> في ملفات `.content.json` و`.content.yaml`، يعرّف المفتاح `$gender` عقدة نوع (gender)، كما تفعل `gender()` في TypeScript. راجع [عقد المحتوى في JSON وYAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md#عقد-المحتوى-في-json-وyaml).

> بدون `fallback`، يُستخدم آخر مفتاح مصرّح به عندما يكون الجنس مفقودًا أو غير معروف.

## استخدام المحتوى المعتمد على النوع مع React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

استدعِ العقدة التي يعيدها `useIntlayer` (من `react-intlayer`) مع تمرير الجنس:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Output: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

في Client Component، اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

اقرأه باستخدام `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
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
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

اقرأه باستخدام `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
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
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// Initial render
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أتعامل مع جنس غير ثنائي أو غير معروف في Intlayer؟">

تعرف عقدة `gender()` القيم `male` و`female` و`fallback`. اكتب جملة محايدة جنسيًا في `fallback`، وتُستخدم عندما يكون الجنس مفقودًا أو غير معروف. وإذا كان منتجك يخزن قيمًا أكثر وتحتاج كل منها إلى نص خاص، فاستخدم [عقدة `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/select.md)، التي تقبل أي حالة نصية.

</Question>

<Question title="كيف أترجم الرسائل المرتبطة بالجنس إلى الفرنسية والإسبانية ولغات أخرى؟">

ضع `t()` داخل كل حالة جنس. اللغات التي لا تغيّر الجملة تكرر النص نفسه:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="هل يمكنني الجمع بين الجنس ومتغير مثل اسم المستخدم؟">

نعم. صرّح بكل حالة باستخدام [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)، مثل `female: insert("{{name}} updated her profile")`. في مكوّنك، اختر الجنس أولًا ثم مرّر القيم: `profileUpdate("female")({ name: "Alice" })`. يمكنك أيضًا تغليف `t()` داخل `insert()` لترجمة كل حالة.

</Question>

</FAQ>

## موارد إضافية

- [توثيق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [توثيق React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_create_react_app.md)
- [توثيق Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_15.md)
