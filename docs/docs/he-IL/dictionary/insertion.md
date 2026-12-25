---
createdAt: 2025-03-13
updatedAt: 2026-12-25
priority: 8
title: "הטמעה (Insertion): משתנים בתוכן מתורגם"
description: "הכנס ערכים דינמיים למחרוזות מתורגמות באמצעות צומת insert() של Intlayer ו-{{placeholders}}, עם בדיקת טיפוסים מהצהרת התוכן שלך."
keywords:
  - הטמעה
  - תוכן דינמי
  - מצייני מקום
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "דוגמאות ה-JSON משתמשות במפתח `$insert`, שמחליף את `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "עיטור אוטומטי של תוכן הטמעה"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# תוכן הטמעה / Insertion ב-Intlayer

## כיצד Insertion עובד

הפונקציה `insert` מסמנת placeholders בתוך מחרוזת, כמו `{{name}}` או `{{age}}`, שהאפליקציה שלך ממלאת בזמן ריצה.

עם React Intlayer או Next Intlayer, העבר אובייקט עם ערך לכל placeholder. Intlayer מציג את המחרוזת לאחר ההחלפה.

## הגדרת תוכן הטמעה

הצהר על הכנסות במודול תוכן.

<Tabs>
  <Tab label="עטיפה ידנית" value="manual-wrapping">
    הצהר על ההכנסה באמצעות הפונקציה `insert`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert(
          "Hello, my name is {{name}} and I am {{age}} years old!"
        ),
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
          "$insert": "Hello, my name is {{name}} and I am {{age}} years old!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="זיהוי אוטומטי" value="automatic-detection">
    Intlayer ממיר אוטומטית מחרוזות שמכילות סימוני הכנסה כמו `{{name}}`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Hello, my name is {{name}} and I am {{age}} years old!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Hello, my name is {{name}} and I am {{age}} years old!",
      },
    }
    ```

  </Tab>
</Tabs>

> בקבצי `.content.json` ו-`.content.yaml`, המפתח `$insert` מצהיר על הטמעה, כפי ש-`insert()` עושה ב-TypeScript. הערך שלו הוא מחרוזת או צומת שמפיק מחרוזת, כמו `{ "$insert": { "$t": { … } } }`. ראה [צומתי תוכן ב-JSON וב-YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md#צומתי-תוכן-ב-json-וב-yaml).

## שימוש בתוכן הטמעה עם React Intlayer

ברכיב React, קרא את המפתח עם `useIntlayer` מתוך `react-intlayer`, וקרא להכנסה עם אובייקט שממפה כל placeholder לערך שלו.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* פלט: "Hello, my name is John and I am 30 years old!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* ניתן לעשות שימוש חוזר באותה הטמעה עם ערכים שונים */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## משאבים נוספים

תיעוד קשור:

- [תיעוד Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [תיעוד React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_create_react_app.md)
- [תיעוד Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_15.md)
