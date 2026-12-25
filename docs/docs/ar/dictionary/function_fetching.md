---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 8
title: "Function fetching: تحميل المحتوى من الدوال"
description: "عرّف محتوى Intlayer من دوال متزامنة أو غير متزامنة، مثلًا لجلب الترجمات من API أثناء البناء."
keywords:
  - جلب الدوال
  - التدويل
  - التوثيق
  - Intlayer
  - Next.js
  - جافاسكريبت
  - React
slugs:
  - doc
  - concept
  - content
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية السجل"
author: aymericzip
---

# جلب الدوال

يمكن أن يكون حقل المحتوى دالة متزامنة أو غير متزامنة. ينفذها Intlayer أثناء البناء ويخزن النتيجة، التي يجب أن تكون كائن JSON أو قيمة بسيطة كنص أو رقم.

> تحذير: جلب الدوال غير متاح حالياً في إعلان محتوى JSON وملفات إعلانات المحتوى البعيدة.

## إعلانات الدوال

دالة متزامنة:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "This is the content rendered by a function",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "هذا هو المحتوى الذي تم عرضه بواسطة دالة"
  }
}
```

تُرجع دالة `text` نصًا. اعرضه في React باستخدام حزمة مفسِّرة مثل `react-intlayer`.

## جلب الدالة غير المتزامنة

يمكن للدالة غير المتزامنة جلب البيانات من مصدر خارجي أو إرجاع بيانات وهمية.

تحاكي هذه الدالة جلبًا من الخادم:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // الانتظار لمدة 200 مللي ثانية لمحاكاة جلب البيانات من الخادم
  return await setTimeout(200).then(
    () => "هذا هو المحتوى الذي تم جلبه من الخادم"
  );
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
لا توجد طريقة لجلب المحتوى من ملف JSON، استخدم ملف .ts أو .js بدلاً من ذلك
```

تنتظر `fakeFetch` لمحاكاة زمن استجابة الخادم. ينفذها Intlayer ويستخدم النتيجة محتوى لـ `text`.

## جلب المحتوى عن بُعد

يمكنك أيضًا إسناد promise إلى حقل محتوى. ينتظره Intlayer أثناء بناء القواميس ويدرج القيمة الناتجة:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
لا توجد طريقة لجلب المحتوى من ملف JSON، استخدم ملف .ts أو .js بدلاً من ذلك
```

> يتم تنفيذ الطلب في وقت البناء، لذا فإن البيانات المجلوبة هي لقطة مضمّنة في القاموس. أعد بناء القواميس لتحديثها.

## استخدام المحتوى المعتمد على الدوال في مكونات React

في مكون React، استدعِ `useIntlayer` من `react-intlayer` مع معرّف المحتوى:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* المخرجات: هذا هو المحتوى الذي تم عرضه بواسطة دالة */}
      <p>{asyncFunctionContent.text}</p>
      {/* المخرجات: هذا هو المحتوى الذي تم جلبه من الخادم */}
    </div>
  );
};

export default MyComponent;
```
