---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "שליפת תוכן באמצעות פונקציות: טעינת תוכן מפונקציות"
description: "הגדר תוכן Intlayer מפונקציות סינכרוניות או אסינכרוניות, למשל כדי לשלוף תרגומים מ-API בזמן בנייה."
keywords:
  - שליפת פונקציה
  - בינאום
  - תיעוד
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# שליפת תוכן באמצעות פונקציות (Function Fetching)

שדה תוכן יכול להיות פונקציה סינכרונית או אסינכרונית. Intlayer מריץ אותה בזמן ה-build ושומר את התוצאה, שחייבת להיות אובייקט JSON או ערך פשוט כמו מחרוזת או מספר.

> אזהרה: שליפת תוכן באמצעות פונקציה אינה זמינה כרגע בקובצי הגדרת תוכן מסוג JSON ובקובצי הגדרת תוכן מרוחקים.

## הצהרות פונקציה

פונקציה סינכרונית:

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
    "text": "This is the content rendered by a function"
  }
}
```

הפונקציה `text` מחזירה מחרוזת. הציגו אותה ב-React עם חבילת מפרש כמו `react-intlayer`.

## שליפת תוכן באמצעות פונקציה אסינכרונית

פונקציה אסינכרונית יכולה לשלוף נתונים ממקור חיצוני או להחזיר נתוני דמה.

זו מדמה שליפה משרת:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // המתנה של 200ms כדי לדמות שליפה מהשרת
  return await setTimeout(200).then(
    () => "This is the content fetched from the server"
  );
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
אין אפשרות לשלוף תוכן מקובץ JSON, השתמש בקובץ .ts או .js במקום זאת
```

`fakeFetch` ממתינה כדי לדמות זמן תגובה של שרת. Intlayer מריץ אותה ומשתמש בתוצאה כתוכן של `text`.

## שליפת תוכן מרוחק

אפשר גם להקצות promise לשדה תוכן. Intlayer ממתין לו בזמן בניית המילונים ומטמיע את הערך שהתקבל:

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
אין אפשרות לשלוף תוכן מקובץ JSON, השתמש בקובץ .ts או .js במקום זאת
```

> הבקשה רצה בזמן הבנייה (build time), כך שהנתונים שנשלפו הם תמונת מצב (snapshot) המוטמעת במילון. בנה מחדש את המילונים שלך כדי לרענן אותם.

## שימוש בתוכן מבוסס פונקציה ברכיבי React

ברכיב React, קראו ל-`useIntlayer` מתוך `react-intlayer` עם מזהה התוכן:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* פלט: This is the content rendered by a function */}
      <p>{asyncFunctionContent.text}</p>
      {/* פלט: This is the content fetched from the server */}
    </div>
  );
};

export default MyComponent;
```

## שאלות נפוצות

<FAQ>

<Question title="איך מרעננים תרגומים שמובאים מ-API?">

בנו מחדש את המילונים, למשל עם `npx intlayer build`, או בצעו redeploy. הפונקציה רצה בזמן ה-build והתוצאה שלה היא snapshot, ולכן שינוי ב-API שלכם לא מגיע לאפליקציה שכבר רצה. אם עורכי תוכן צריכים לפרסם שינויים בלי deploy, השתמשו ב-[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md) עם Intlayer Studio.

</Question>

<Question title="האם פונקציית תוכן יכולה לקבל את ה-locale הנוכחי?">

לא. Intlayer קורא לה בלי ארגומנטים, פעם אחת עבור המילון. החזירו node של `t()` שמחזיק את כל השפות, והקומפוננטה שקוראת אותו תבחר את הנכונה.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="האם אפשר להשתמש במפתח API בתוך פונקציית תוכן?">

כן, קראו אותו מ-`process.env`. הפונקציה רצה ב-Node.js במחשב שבונה את המילונים, ורק ערך ההחזרה שלה נשמר, כך שהמפתח לא מגיע ל-bundle של ה-client אלא אם תחזירו אותו. ודאו שהמשתנה מוגדר גם בסביבת ה-build של ה-CI או האחסון.

</Question>

<Question title="מה קורה אם בקשת ה-API נכשלת בזמן ה-build?">

אם הפונקציה זורקת שגיאה או שה-promise נדחה, Intlayer רושם את השגיאה ומשמיט את המילון הזה, כולל השדות הסטטיים שלו. תפסו שגיאות בתוך הפונקציה והחזירו טקסט fallback כשהתוכן חייב להתקיים תמיד. בדקו גם את סטטוס ה-HTTP, כי `fetch` לא נדחה על 404 או 500.

</Question>

</FAQ>
