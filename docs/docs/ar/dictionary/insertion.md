---
createdAt: 2025-03-13
updatedAt: 2026-12-22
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

في Intlayer، يتم تحقيق محتوى الإدراج من خلال دالة `insertion`، التي تحدد حقول العناصر النائبة في النص (مثل `{{name}}` أو `{{age}}`) والتي يمكن استبدالها ديناميكيًا أثناء وقت التشغيل. تتيح لك هذه الطريقة إنشاء سلاسل نصية مرنة تشبه القوالب حيث يتم تحديد أجزاء معينة من المحتوى بواسطة البيانات التي يتم تمريرها من تطبيقك.

عند التكامل مع React Intlayer أو Next Intlayer، يمكنك ببساطة توفير كائن البيانات الذي يحتوي على القيم لكل عنصر نائب، وسيقوم Intlayer تلقائيًا بعرض المحتوى مع استبدال العناصر النائبة.

## إعداد محتوى الإدراج

لإعداد محتوى الإدراج في مشروع Intlayer الخاص بك، أنشئ وحدة محتوى تتضمن تعريفات الإدراج الخاصة بك.

<Tabs>
  <Tab label="التغليف اليدوي" value="manual-wrapping">
    استخدم دالة `insert` لإعلان محتوى الإدراج بشكل صريح.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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
    إذا كان النص يحتوي على مؤشرات إدراج شائعة (مثل `{{name}}`)، سيقوم Intlayer بتحويله تلقائيًا.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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

لاستخدام محتوى الإدراج داخل مكون React، قم باستيراد واستخدام الخطاف `useIntlayer` من حزمة `react-intlayer`. يقوم هذا الخطاف باسترجاع المحتوى للمفتاح المحدد ويسمح لك بتمرير كائن يربط كل عنصر نائب في المحتوى بالقيمة التي ترغب في عرضها.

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

## الموارد الإضافية

لمزيد من المعلومات التفصيلية حول التكوين والاستخدام، يرجى الرجوع إلى الموارد التالية:

- [توثيق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [توثيق React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_create_react_app.md)
- [توثيق Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_15.md)

تقدم هذه الموارد رؤى إضافية حول إعداد واستخدام Intlayer عبر بيئات وأُطُر عمل مختلفة.
