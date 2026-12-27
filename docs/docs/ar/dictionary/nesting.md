---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "التداخل: إعادة استخدام المحتوى بين القواميس"
description: "أشر من قاموس إلى آخر باستخدام العقدة nest() في Intlayer لإعادة استخدام المحتوى المشترك دون تكرار الترجمات."
keywords:
  - Nesting
  - إعادة استخدام المحتوى
  - وثائق
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - nesting
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "تستخدم أمثلة JSON المفتاح `$nest` الذي يحل محل `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية السجل"
author: aymericzip
---

# التعشيش / الإشارة إلى المحتوى الفرعي

## كيف يعمل التعشيش

تشير الدالة `nest()` إلى محتوى قاموس آخر عبر مفتاحه، دون تكراره.

## إعداد التداخل

عرّف المحتوى المراد إعادة استخدامه، ثم استورده في ملف محتوى آخر باستخدام `nest()`.

### القاموس الأساسي

القاموس المراد إعادة استخدامه:

```typescript fileName="firstDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary } from "intlayer";

const firstDictionary = {
  key: "key-of-my-first-dictionary",
  content: {
    content: "content",
    subContent: {
      contentNumber: 0,
      contentString: "string",
    },
  },
} satisfies Dictionary;

export default firstDictionary;
```

```json fileName="firstDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-first-dictionary",
  "content": {
    "content": "content",
    "subContent": {
      "contentNumber": 0,
      "contentString": "string"
    }
  }
}
```

### الإشارة باستخدام Nest

أشر إليه من ملف محتوى آخر، إما كاملًا أو قيمة واحدة منه:

```typescript fileName="secondDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { nest, type Dictionary } from "intlayer";

const myNestingContent = {
  key: "key-of-my-second-dictionary",
  content: {
    // الإشارة إلى القاموس بالكامل:
    fullNestedContent: nest("key-of-my-first-dictionary"),
    // الإشارة إلى قيمة متداخلة محددة:
    partialNestedContent: nest(
      "key-of-my-first-dictionary",
      "subContent.contentNumber"
    ),
  },
} satisfies Dictionary;

export default myNestingContent;
```

```json fileName="secondDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-second-dictionary",
  "content": {
    "fullNestedContent": {
      "$nest": "key-of-my-first-dictionary"
    },
    "partialNestedContent": {
      "$nest": "key-of-my-first-dictionary",
      "$path": "subContent.contentNumber"
    }
  }
}
```

> في ملفات `.content.json` و`.content.yaml`، يحمل `$nest` مفتاح القاموس المُشار إليه، وتحمل السمة الاختيارية `$path` مسار القيمة. راجع [عقد المحتوى في JSON وYAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md#عقد-المحتوى-في-json-وyaml).

الوسيط الثاني مسار اختياري إلى قيمة داخل المحتوى المشار إليه. بدونه تحصل على محتوى القاموس بالكامل.

## إعداد التعشيش

<Tabs group="framework">
  <Tab label="React" value="react">

اقرأه باستخدام `useIntlayer` من `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

في Client Component، اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

اقرأه باستخدام `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { fullNestedContent, partialNestedContent } = useIntlayer(
  "key-of-my-second-dictionary"
);
</script>

<template>
  <div>
    <p>Full Nested Content: {{ JSON.stringify(fullNestedContent) }}</p>
    <p>Partial Nested Value: {{ partialNestedContent }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

اقرأه باستخدام `useIntlayer`، وادخل إلى الـ store باستخدام `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("key-of-my-second-dictionary");
</script>

<div>
  <p>Full Nested Content: {JSON.stringify($content.fullNestedContent)}</p>
  <p>Partial Nested Value: {$content.partialNestedContent}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const NestComponent: Component = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

اقرأه باستخدام `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-nest",
  template: `
    <div>
      <p>
        Full Nested Content: {{ JSON.stringify(content().fullNestedContent) }}
      </p>
      <p>Partial Nested Value: {{ content().partialNestedContent }}</p>
    </div>
  `,
})
export class NestComponent {
  content = useIntlayer("key-of-my-second-dictionary");
  JSON = JSON;
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

مع `vanilla-intlayer`، اقرأه باستخدام `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("key-of-my-second-dictionary").onChange(
  (newContent) => {
    document.getElementById("nested")!.textContent =
      newContent.partialNestedContent;
  }
);

// Initial render
document.getElementById("nested")!.textContent = content.partialNestedContent;
```

  </Tab>
</Tabs>

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أعيد استخدام الترجمة نفسها في عدة قواميس؟">

صرّح بها مرة واحدة في قاموس مشترك، مثل `common`، ثم أشر إليها بـ `nest("common", "buttons.save")` حيثما احتجتها. تعدّل سلسلة واحدة فيتبعها كل قاموس يدمجها. تعمل الإشارة أيضًا في ملفات JSON وYAML عبر `$nest`، لذا لا تعتمد على استيراد TypeScript.

</Question>

<Question title="هل تتبع الترجمة المتداخلة اللغة الحالية؟">

نعم. تُحل إشارة `nest()` عند قراءة القاموس الأب، باللغة نفسها. إذا صُرِّح بـ `common.buttons.save` عبر `t()`، فإن قراءة الأب بالفرنسية تعيد السلسلة الفرنسية، فلا تغلّف استدعاء `nest()` بـ `t()` آخر.

</Question>

<Question title="ماذا يحدث إذا كان المسار الممرَّر إلى `nest()` غير موجود؟">

يعيد Intlayer محتوى القاموس المشار إليه بالكامل بدلًا من القيمة المفقودة، لذا لا يرمي المسار القديم خطأً. إذا رأيت كائنًا أو `[object Object]` حيث توقعت سلسلة نصية، فقارن المعامل الثاني بمفاتيح القاموس الهدف، مع استخدام النقاط بين المستويات مثل `subContent.contentNumber`.

</Question>

</FAQ>

## موارد إضافية

- [وثائق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [وثائق React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_create_react_app.md)
- [وثائق Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_15.md)
