---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "קובצי הצהרת תוכן לפי שפה (Per-Locale Content Declaration Files)"
description: "גלו כיצד להצהיר על תוכן לפי שפה ב-Intlayer. עקבו אחר התיעוד כדי להבין את הפורמטים השונים ותרחישי השימוש."
keywords:
  - בינאום
  - תיעוד
  - Intlayer
  - לפי שפה
  - Per-Locale
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 7.3.1
    date: 2025-11-29
    changes: "הוספת הגדרה גלובלית עבור קבצים לפי שפה"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריית גרסאות ראשונית"
author: aymericzip
---

# הצהרת תוכן לפי שפה (`Per-Locale`) ב-Intlayer

Intlayer תומך בשתי דרכים להצהרת תוכן רב-לשוני:

- קובץ יחיד עם כל התרגומים
- קובץ אחד לכל שפה (פורמט לפי שפה, per-locale)

זה מאפשר:

- הגירה קלה מכלי i18n אחרים
- תמיכה בתהליכי עבודה אוטומטיים של תרגום
- ארגון ברור של תרגומים לקבצים נפרדים וייעודיים לכל שפה

## פורמט לפי שפה (Per-Locale Format)

השתמשו בפורמט זה כאשר:

- אתם מעוניינים לנהל גרסאות או לדרוס תרגומים באופן עצמאי.
- אתם משלבים תהליכי עבודה של תרגום מכונה או תרגום אנושי.

הגדירו את השדה `locale` כדי לכתוב קובץ לכל שפה:

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // חשוב
  content: { multilingualContent: "Title of my component" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // חשוב
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.en.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "en", // חשוב
  "content": {
    "multilingualContent": "Title of my component",
  },
}
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // חשוב
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> חשוב: השדה `locale` אומר ל-Intlayer איזו שפה הקובץ מייצג.

> הערה: בשני הפורמטים שם הקובץ חייב להתאים ל-`*.content.{ts,tsx,js,jsx,mjs,cjs,json}`. הסיומת `.[locale]` היא רק מוסכמת שמות אופציונלית.

### הגדרה גלובלית עבור קבצים לפי שפה

הגדירו את שפת ברירת המחדל של קובצי השפה ב-`intlayer.config.ts`:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

כך קבצים אלה יהיו באנגלית כברירת מחדל, כולל קובצי `.content` שנוצרים על ידי הפקודה `extract` והמהדר. (ראו [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md).)

- [מהדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

## קובץ יחיד עם מספר תרגומים

אידיאלי עבור:

- איטרציה מהירה בקוד.
- שילוב חלק עם ה-Studio.

מומלץ לרוב המקרים: כל התרגומים נמצאים במקום אחד.

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      he: "כותרת הרכיב שלי",
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      he: "כותרת הרכיב שלי",
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "he": "כותרת הרכיב שלי",
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> מתאים במיוחד לעורך החזותי של Intlayer, או לניהול תרגומים בקוד.

## שילוב פורמטים (Mixing Formats)

אפשר לשלב את שני הפורמטים עבור אותו מפתח תוכן. לדוגמה:

- להצהיר על תוכן הבסיס שלכם סטטית בקובץ כמו `index.content.ts`.
- להוסיף או לדרוס תרגומים ספציפיים בקבצים נפרדים כגון `index.fr.content.ts` או `index.content.json`.

שימושי כאשר:

- אתם מעוניינים להגדיר את מבנה התוכן הראשוני בקוד.
- אתם מתכננים להעשיר או להשלים תרגומים בהמשך באמצעות ה-Studio או כלים אוטומטיים.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### דוגמה

קובץ לשפה אחת וקובץ רב-לשוני עם אותו מפתח:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Title of my component",
    projectName: "My project",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

‏Intlayer ממזג קבצים רב-לשוניים וקבצים לפי שפה באופן אוטומטי.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // שפת ברירת המחדל היא ENGLISH, ולכן יוחזר התוכן באנגלית

console.log(JSON.stringify(intlayer, null, 2));
// תוצאה:
// {
//  "multilingualContent": "Title of my component",
//  "projectName": "My project"
// }

const intlayerEs = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(intlayerEs, null, 2));
// תוצאה:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "My project"
// }

const intlayerFr = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(intlayerFr, null, 2));
// תוצאה:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "My project"
// }
```

### יצירת תרגום אוטומטית

השתמשו ב-[intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md) כדי להשלים תרגומים חסרים בשירות שתבחרו.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)

## שאלות נפוצות

<FAQ>

<Question title="מה קורה אם חסר תרגום באחד מקובצי השפה ב-Intlayer?">

השדה החסר נקרא מה-`defaultLocale` שלכם. עבור locale אזורי כמו `fr-CA`, Intlayer מנסה קודם `fr`. כדי לייצר את הערכים החסרים במקום ליפול חזרה, הריצו `npx intlayer fill`. ראו את [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md).

</Question>

<Question title="איזה קובץ מנצח כששני קובצי תוכן מצהירים על אותו key ושדה?">

Intlayer ממזג את כל המילונים שחולקים key, כך ששדות שונים משולבים. עבור אותו שדה, המילון עם ה-`priority` הגבוה יותר מנצח, ומילונים שנכתבו ידנית דורסים מילונים שמולאו אוטומטית. כברירת מחדל, קבצים מקומיים גם דורסים תוכן מרוחק. ראו [מיזוג מילונים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md).

</Question>

</FAQ>
