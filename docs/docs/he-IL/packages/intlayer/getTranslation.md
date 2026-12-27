---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: "תיעוד הפונקציה getTranslation | intlayer"
description: "השתמשו ב-getTranslation כדי לבחור את התוכן של שפה מסוימת ממפת תרגומים, עם שפת גיבוי אופציונלית."
keywords:
  - getTranslation
  - תרגום
  - Intlayer
  - intlayer
  - בינאום
  - תיעוד
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "הסרת ה-exports שהוצאו משימוש"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# תיעוד: הפונקציה `getTranslation` ב-`intlayer`

## תיאור

הפונקציה `getTranslation` (המקבילה בזמן ריצה ל-`t`) מאחזרת את התוכן של שפה מסוימת מתוך קבוצת תכנים מותאמת לשפות. אם השפה אינה נמצאת, היא מחזירה את התוכן של שפת ה-`fallback`, או `undefined` אם לא הועברה.

לפרטים נוספים על אופן הגדרת תרגומים, עיין ב-[תיעוד Translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/translation.md).

- [תיעוד Translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/translation.md)

## פרמטרים

- `languageContent: CustomizableLanguageContent<Content>`
  - **תיאור**: אובייקט המכיל תרגומים עבור שפות שונות. כל מפתח מייצג שפה, וערכו הוא התוכן התואם.
  - **סוג**: `CustomizableLanguageContent<Content>`
    - `Content` יכול להיות מכל סוג, ברירת המחדל היא `string`.

- `locale: Locales`
  - **תיאור**: השפה שעבורה יש לאחזר את התוכן.
  - **סוג**: `Locales`

- `fallback?: Locales`
  - **תיאור**: השפה שבה משתמשים כאשר ל-`locale` אין תוכן.
  - **סוג**: `Locales`

## ערך מוחזר

- **סוג**: `Content`
- **תיאור**: התוכן של השפה שצוינה, ואחרת של שפת ה-`fallback`.

## דוגמאות שימוש

### שימוש בסיסי

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    he: "שלום",
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.ENGLISH
);

console.log(content); // פלט: "Hello"
```

### שפה חסרה:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    he: "שלום",
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // פלט: "Hello" (תוכן שפת הגיבוי)
```

### שימוש בטיפוסי תוכן מותאמים אישית:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    he: { greeting: "שלום" },
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // פלט: "Bonjour"
```

## מקרי קצה

- **שפה לא נמצאה:**
  - כאשר `locale` (וגם שפת הבסיס שלה, `fr` עבור `fr-CA`) אינה ב-`languageContent`, הפונקציה מחזירה את התוכן של שפת ה-`fallback`.
- **תוכן שפה חלקי:**
  - אובייקטים חלקיים ממוזגים לעומק עם שפת הבסיס ושפת ה-`fallback`.
- **אכיפת TypeScript:**
  - אם השפות ב-`languageContent` אינן תואמות את תצורת הפרויקט, TypeScript יאכוף הגדרה של כל שפות החובה, מה שמבטיח שהתוכן שלם ובטוח מבחינת טיפוסים.
