---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: توثيق هوك useDictionary | next-intlayer
description: "استخدم useDictionary في Next.js لتفسير كائن قاموس تعرّفه بنفسك، مع حسم الترجمات للغة الحالية."
keywords:
  - useDictionary
  - dictionary
  - key
  - Intlayer
  - التدويل
  - التوثيق
  - Next.js
  - جافاسكريبت
  - React
slugs:
  - doc
  - packages
  - next-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية التاريخ"
author: aymericzip
---

# تكامل React: توثيق هوك `useDictionary`

يقرأ `useDictionary` المحتوى المترجم من كائن قاموس، في مكونات العميل والخادم.

## استيراد `useDictionary` في React

يمكن دمج هوك `useDictionary` في تطبيقات React عن طريق استيراده بناءً على السياق:

- **مكون العميل:**

  ```typescript codeFormat="typescript"
  import { useDictionary } from "next-intlayer"; // يستخدم في مكونات React على جانب العميل
  ```

  ```javascript codeFormat="esm"
  import { useDictionary } from "next-intlayer"; // يستخدم في مكونات React على جانب العميل
  ```

  ```javascript codeFormat="commonjs"
  const { useDictionary } = require("next-intlayer"); // يستخدم في مكونات React على جانب العميل
  ```

- **مكون الخادم:**

  ```typescript codeFormat="typescript"
  import { useDictionary } from "next-intlayer/server"; // يستخدم في مكونات React على جانب الخادم
  ```

  ```javascript codeFormat="esm"
  import { useDictionary } from "next-intlayer/server"; // يستخدم في مكونات React على جانب الخادم
  ```

  ```javascript codeFormat="commonjs"
  const { useDictionary } = require("next-intlayer/server"); // يستخدم في مكونات React على جانب الخادم
  ```

## المعاملات

تقبل الدالة (الهوك) معاملين:

1. **`dictionary`**: كائن قاموس معلن يحتوي على محتوى مترجم لمفاتيح محددة.
2. **`locale`** (اختياري): اللغة المطلوبة. يتم الافتراض أنها لغة السياق الحالي إذا لم يتم تحديدها.

## القاموس

يجب إعلان جميع كائنات القاموس في ملفات محتوى منظمة لضمان سلامة النوع ومنع أخطاء وقت التشغيل. يمكنك العثور على [تعليمات الإعداد هنا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md). إليك مثال على إعلان المحتوى:

```typescript fileName="component.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const exampleContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Client Component Example",
      fr: "Exemple de composant client",
      es: "Ejemplo de componente cliente",
    }),
    content: t({
      en: "This is the content of a client component example",
      fr: "Ceci est le contenu d'un exemple de composant client",
      es: "Este es el contenido de un ejemplo de componente cliente",
    }),
  },
} satisfies Dictionary;

export default exampleContent;
```

- [ملفات تعريف المحتوى (.content.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)

## مثال على الاستخدام في مكون عميل React

فيما يلي مثال على كيفية استخدام الخطاف `useDictionary` في مكون React:

```tsx fileName="ClientComponentExample.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useDictionary } from "next-intlayer";
import clientComponentExampleContent from "./component.content";

const ClientComponentExample: FC = () => {
  const { title, content } = useDictionary(clientComponentExampleContent);

  return (
    <div>
      <h1>{title}</h1>
      <p>{content}</p>
    </div>
  );
};
```

## مثال على الاستخدام في مكون خادم React

خارج `IntlayerProvider` (أو `IntlayerServerProvider` في Intlayer < 9.4)، يستخدم خطاف الخادم لغة الطلب. مرّر `locale` كوسيط ثانٍ لفرض لغة محددة:

```tsx fileName="ServerComponentExample.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useDictionary } from "next-intlayer/server";
import clientComponentExampleContent from "./component.content";

const ServerComponentExample: FC = () => {
  const { title, content } = useDictionary(clientComponentExampleContent);

  return (
    <div>
      <h1>{title}</h1>
      <p>{content}</p>
    </div>
  );
};
```

## ملاحظات حول السمات

كما في `useIntlayer`، أضف `.value` عندما تحتاج السمة إلى سلسلة نصية عادية:

```jsx
<button title={content.title.value}>{content.content}</button>
```

## نصائح إضافية

- **سلامة النوع**: استخدم دائمًا `Dictionary` لتعريف القواميس الخاصة بك لضمان سلامة النوع.
- **تحديثات الترجمة**: عند تحديث المحتوى، تأكد من اتساق جميع اللغات لتجنب فقدان الترجمات.
