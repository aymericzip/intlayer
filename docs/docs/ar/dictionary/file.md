---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "محتوى الملفات: تضمين ملفات خارجية"
description: "ضمّن ملفات خارجية مثل markdown أو النصوص في قواميس Intlayer باستخدام الدالة file()، متزامنة مع الملف المصدر."
keywords:
  - ملف
  - التدويل
  - التوثيق
  - Intlayer
  - Next.js
  - جافا سكريبت
  - React
slugs:
  - doc
  - concept
  - content
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "تستخدم أمثلة JSON المفتاح `$file` الذي يحل محل `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية التاريخ"
author: aymericzip
---

# محتوى الملفات / دمج الملفات في Intlayer

تضمّن الدالة `file()` ملفًا خارجيًا في قاموس. يعرف Intlayer الملف المصدر، لذا تعمل مع المحرر المرئي و Studio الخاصين بـ Intlayer.

## كيف يعمل تضمين الملفات

على عكس `import` أو `require` أو `fs`، تربط `file` الملف بالقاموس. يتتبعه Intlayer ويحدّث المحتوى عند تعديل الملف، مما يحقق تكاملًا أفضل مع المحرر المرئي و Studio.

## إعداد محتوى الملف

استدعِ `file()` في ملف محتوى:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> في ملفات `.content.json` و`.content.yaml`، يحمل المفتاح `$file` مسار الملف، كما تفعل `file()` في TypeScript. راجع [عقد المحتوى في JSON وYAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md#عقد-المحتوى-في-json-وyaml).

## استخدام محتوى الملف في React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

اقرأه باستخدام `useIntlayer` من `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

في Client Component، اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

اقرأه باستخدام `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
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
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

اقرأه باستخدام `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

اقرأه باستخدام `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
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
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Initial render
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## مثال على ملفات Markdown متعددة اللغات

ادمج `file` مع `t()` و `md()` للتصريح بملف Markdown قابل للتعديل لكل لغة:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        ar: file("src/components/test.ar.md"),
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

يتبع المحتوى لغة المستخدم. يتعرف المحرر المرئي و Studio على أنه يأتي من ملفات Markdown هذه ويبقيانها قابلة للتعديل.

## أنواع المسارات المختلفة

تقبل `file` ثلاثة أنواع من المسارات:

- `file("./path/to/file.txt")` - مسار نسبي إلى الملف الحالي
- `file("path/to/file.txt")` - مسار نسبي إلى دليل جذر المشروع
- `file("/users/username/path/to/file.txt")` - مسار مطلق

## كيف يتعامل Intlayer مع محتوى الملفات

تقرأ `file` الملف باستخدام وحدة `fs` في Node.js وتدرجه في القاموس. مع المحرر المرئي أو Studio، يتتبع Intlayer الرابط بينهما، وبذلك يمكنه:

- التعرف على أن المحتوى أصله من ملف محدد.
- تحديث محتوى القاموس تلقائيًا عند تعديل الملف المرتبط.
- ضمان التزامن بين الملف والقاموس، مع الحفاظ على سلامة المحتوى.

## الأسئلة الشائعة

<FAQ>

<Question title="هل تعمل دالة `file()` في Intlayer داخل المتصفح؟">

نعم، لأن المتصفح لا يقرأ الملف أبدًا. تعمل `file()` في Node.js عندما يبني Intlayer قواميسك: تقرأ الملف كنص UTF-8 وتخزن ذلك النص في القاموس. يستقبل مكوّن React أو Vue أو Svelte سلسلة نصية، دون وحدة `fs` أو loader لأداة الحزم على العميل.

</Question>

<Question title="ماذا يحدث إذا كان الملف الممرَّر إلى `file()` غير موجود؟">

يفشل تحميل تصريح المحتوى بخطأ `File not found` في مخرجات البناء، ولا يُبنى قاموسه من ذلك الملف. تحقق من طريقة كتابة المسار: يُحل `./` و`../` انطلاقًا من ملف المحتوى، والمسار الخالي منهما يُحل من جذر المشروع، أما المسار المطلق فلا يعمل إلا على الأجهزة التي لها تخطيط المجلدات نفسه.

</Question>

<Question title="هل تزيد الملفات الكبيرة المحمَّلة بـ `file()` من حجم الحزمة؟">

نعم، يصبح نص الملف جزءًا من القاموس، لذا يزن المقال الطويل كما لو كتبته مباشرة، مرة لكل لغة. للمستندات الطويلة، اضبط `importMode: 'dynamic'` على القاموس لتحميله عند الطلب وللغة الحالية فقط. راجع [تحسين الحزمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md).

</Question>

</FAQ>

## موارد إضافية

- [توثيق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [توثيق React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_create_react_app.md)
- [توثيق Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_15.md)
- [توثيق محتوى Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)
- [توثيق محتوى الترجمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/translation.md)
