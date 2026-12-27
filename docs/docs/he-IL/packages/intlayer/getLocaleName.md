---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: "תיעוד הפונקציה getLocaleName | intlayer"
description: "השתמש ב-getLocaleName כדי לקבל את שמה של שפה בשפה אחרת, למשל 'French' או 'Français', כדי לתייג בורר שפות."
keywords:
  - getLocaleName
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
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "השם תמיד מתחיל באות רישית כדי שהשרת והדפדפן ירנדרו את אותו הטקסט"
  - version: 7.5.0
    date: 2025-12-18
    changes: "הוספת פוליפילים (polyfills) עבור React Native וסביבות ישנות יותר"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# תיעוד: הפונקציה `getLocaleName` ב-`intlayer`

## תיאור

הפונקציה `getLocaleName` מחזירה את שמה של שפה (`displayLocale`) כתוב בשפה של `targetLocale`. ללא `targetLocale`, השם נכתב בשפה של `displayLocale` עצמה.

## פרמטרים

- `displayLocale: Locales`
  - **תיאור**: השפה שאת שמה רוצים לקבל.
  - **סוג**: Enum או מחרוזת המייצגים שפות תקינות.

- `targetLocale?: Locales`
  - **תיאור**: השפה שבה נכתב השם.
  - **סוג**: אופציונלי. Enum או מחרוזת המייצגים שפות תקינות.

## ערך מוחזר

- **סוג**: `string`
- **תיאור**: השם של `displayLocale` כתוב בשפה של `targetLocale`, או בשפה שלה עצמה אם `targetLocale` לא סופקה. היא מחזירה `"Unknown locale"` רק אם המנוע אינו מחזיר שם.

## דוגמאות שימוש

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // פלט: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // פלט: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.SPANISH); // פלט: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // פלט: "English"

getLocaleName(Locales.FRENCH); // פלט: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // פלט: "Français"
getLocaleName(Locales.FRENCH, Locales.SPANISH); // פלט: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // פלט: "French"

getLocaleName(Locales.CHINESE); // פלט: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // פלט: "Chinois"
getLocaleName(Locales.CHINESE, Locales.SPANISH); // פלט: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // פלט: "Chinese"

getLocaleName("unknown-locale"); // פלט: "unknown-locale" (Bun, Safari), "Unknown (LOCALE)" (Node.js, Chrome)
```

## מקרי קצה

- **לא סופק `targetLocale`:**
  - הפונקציה מחזירה כברירת מחדל את שמה של `displayLocale` בשפתה שלה.
- **אותיות רישיות:**
  - השם תמיד מתחיל באות רישית (`"Русский"`, `"Español"`), לפי כללי האותיות הרישיות של הלוקאל שבו הוא כתוב. מנועי JavaScript חלוקים כאן: V8 (Node.js, Chrome) מחזיר `"русский"`, ואילו JavaScriptCore (Bun, Safari) מחזיר `"Русский"`. שרת ודפדפן שרצים על מנועים שונים היו מרנדרים טקסט שונה וגורמים לשגיאת hydration.
- **תרגומים חסרים:**
  - השמות מגיעים מנתוני `Intl.DisplayNames` של המנוע. כאשר אין לו שם לקוד, הוא מחזיר את הקוד עצמו.

## פוליפילים עבור React Native וסביבות ישנות יותר

הפונקציה `getLocaleName` מסתמכת על ה-API של `Intl.DisplayNames`, אשר אינו זמין ב-React Native או בסביבות JavaScript ישנות יותר. אם אתה משתמש ב-`getLocaleName` בסביבות אלו, עליך להוסיף פוליפילים (polyfills).

ייבא את הפוליפילים בשלב מוקדם באפליקציה שלך, רצוי בקובץ נקודת הכניסה (למשל, `index.js`, `App.tsx` או `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

לפרטים נוספים, עיין ב-[תיעוד הפוליפילים של FormatJS](https://formatjs.io/docs/polyfills/intl-displaynames/).
