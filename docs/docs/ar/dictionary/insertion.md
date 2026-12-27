---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "الإدراج: متغيرات داخل المحتوى المترجم"
description: "أدرج قيمًا ديناميكية في النصوص المترجمة باستخدام العقدة insert() في Intlayer و{{العناصر النائبة}}، مع أنواع مستمدة من تعريف المحتوى."
keywords:
  - الإدراج
  - المحتوى الديناميكي
  - العناصر النائبة
  - Intlayer
  - Next.js
  - جافا سكريبت
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "تستخدم أمثلة JSON المفتاح `$insert` الذي يحل محل `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "التزيين التلقائي لمحتوى الإدراج"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية التاريخ"
author: aymericzip
---

# محتوى الإدراج / الإدراج في Intlayer

## كيف يعمل الإدراج

تحدد دالة `insert` العناصر النائبة في النص، مثل `{{name}}` أو `{{age}}`، التي يملؤها تطبيقك أثناء التشغيل.

مع React Intlayer أو Next Intlayer، مرّر كائنًا يحتوي على قيمة لكل عنصر نائب، وسيعرض Intlayer النص بعد استبدالها.

## إعداد محتوى الإدراج

أعلن الإدراجات في وحدة محتوى.

<Tabs>
  <Tab label="التغليف اليدوي" value="manual-wrapping">
    أعلن الإدراج باستخدام دالة `insert`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert("مرحبًا، اسمي {{name}} وعمري {{age}} سنة!"),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "مرحبًا، اسمي {{name}} وعمري {{age}} سنة!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="الكشف التلقائي" value="automatic-detection">
    يحوّل Intlayer تلقائيًا النصوص التي تحتوي على مؤشرات إدراج مثل `{{name}}`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "مرحبًا، اسمي {{name}} وعمري {{age}} سنة!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "مرحبًا، اسمي {{name}} وعمري {{age}} سنة!",
      },
    }
    ```

  </Tab>
</Tabs>

> في ملفات `.content.json` و`.content.yaml`، يعرّف المفتاح `$insert` إدراجًا، كما تفعل `insert()` في TypeScript. قيمته string أو عقدة تُنتج string، مثل `{ "$insert": { "$t": { … } } }`. راجع [عقد المحتوى في JSON وYAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md#عقد-المحتوى-في-json-وyaml).

## استخدام محتوى الإدراج مع React Intlayer

في مكون React، اقرأ المفتاح باستخدام `useIntlayer` من `react-intlayer`، ثم استدعِ الإدراج مع كائن يربط كل عنصر نائب بقيمته.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* الإخراج: "مرحبًا، اسمي جون وعمري 30 سنة!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* يمكنك إعادة استخدام نفس الإدراج بقيم مختلفة */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أضيف متغيرًا إلى سلسلة مترجمة في Intlayer؟">

غلّف `t()` بـ `insert()`. تضع كل لغة العنصر النائب حيث تقتضي قواعدها:

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

في مكوّنك، استدعِ `greeting({ name: "Alice" })`. عندها يعرف TypeScript أسماء العناصر النائبة التي تتوقعها العقدة.

</Question>

<Question title="ماذا يحدث إذا كانت قيمة العنصر النائب مفقودة؟">

يستبدل Intlayer العنصر النائب بسلسلة فارغة، فلا تظهر الأقواس على الشاشة لكن قد تبدو الجملة غريبة. مع TypeScript، تسرد الأنواع المولَّدة أسماء العناصر النائبة المتوقعة وتُبلّغ عن أي استدعاء يُغفل أحدها. قد تظل القيم القادمة من API `undefined` أثناء التشغيل، فأعطها قيمة افتراضية قبل تمريرها.

</Question>

</FAQ>

## الموارد الإضافية

وثائق ذات صلة:

- [توثيق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [توثيق React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_create_react_app.md)
- [توثيق Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_15.md)
