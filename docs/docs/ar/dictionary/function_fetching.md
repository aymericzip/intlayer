---
createdAt: 2024-08-11
updatedAt: 2026-12-26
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

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أحدّث الترجمات المجلوبة من API؟">

أعد بناء القواميس، مثلًا عبر `npx intlayer build`، أو أعد النشر. تعمل الدالة أثناء البناء ونتيجتها لقطة ثابتة، لذا لا يصل أي تغيير في API إلى تطبيق قيد التشغيل. إذا كان المحررون بحاجة إلى نشر التغييرات دون نشر جديد، فاستخدم [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md) مع Intlayer Studio.

</Question>

<Question title="هل تستطيع دالة المحتوى استقبال اللغة الحالية؟">

لا. يستدعيها Intlayer دون معاملات، مرة واحدة للقاموس. أعد عقدة `t()` تضم كل اللغات، ويختار المكوّن القارئ اللغة الصحيحة.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="هل يمكنني استخدام مفتاح API داخل دالة محتوى؟">

نعم، اقرأه من `process.env`. تعمل الدالة في Node.js على الجهاز الذي يبني القواميس، ولا تُخزَّن إلا قيمتها المُعادة، لذا لا يصل المفتاح إلى حزمة العميل ما لم تُعده. تأكد من تعريف المتغير أيضًا في بيئة البناء لدى CI أو الاستضافة.

</Question>

<Question title="ماذا يحدث إذا فشل طلب API أثناء البناء؟">

إذا رمت الدالة خطأً أو رُفض الـ promise، يسجّل Intlayer الخطأ ويستبعد ذلك القاموس، بما في ذلك حقوله الثابتة. التقط الأخطاء داخل الدالة وأعد نصًا احتياطيًا عندما يجب أن يوجد المحتوى دائمًا. تحقق أيضًا من حالة HTTP، لأن `fetch` لا يرفض عند 404 أو 500.

</Question>

</FAQ>
