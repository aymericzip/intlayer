---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: "תיעוד חבילת express-intlayer"
description: "תוכנת ביניים (middleware) של Express עבור Intlayer, המספקת פונקציות תרגום וזיהוי שפה."
keywords:
  - express-intlayer
  - express
  - תוכנת ביניים
  - middleware
  - בינאום
  - i18n
slugs:
  - doc
  - packages
  - express-intlayer
  - exports
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "תיעוד מאוחד עבור כל הייצואים (exports)"
author: aymericzip
---

# חבילת express-intlayer

חבילת `express-intlayer` מספקת תוכנת ביניים (middleware) עבור אפליקציות Express לניהול בינאום. היא מזהה את שפת המשתמש ומספקת פונקציות תרגום.

## התקנה

```bash
npm install express-intlayer
```

## ייצואים (Exports)

### תוכנת ביניים (Middleware)

ייבוא:

```tsx
import { intlayer } from "express-intlayer";
```

| פונקציה    | תיאור                                                                                                                                                                                                                                                             | תיעוד קשור                                                                                                         |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `intlayer` | תוכנת ביניים של Express המזהה את שפת המשתמש ומאכלסת את `res.locals` בנתוני Intlayer. מבצעת זיהוי שפה מתוך עוגיות/כותרות, מזריקה את `t`, `getIntlayer` ו-`getDictionary` לתוך `res.locals`, ומגדירה מרחב שמות `AsyncLocalStorage` עבור גישה לאורך מחזור חיי הבקשה. | [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/express-intlayer/intlayer.md) |

### פונקציות

ייבוא:

```tsx
import { t, getIntlayer, getDictionary } from "express-intlayer";
```

| פונקציה         | תיאור                                                                                                                                                                | תיעוד קשור                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `t`             | פונקציית תרגום המאחזרת תוכן עבור השפה הנוכחית. פועלת בתוך מחזור חיי הבקשה המנוהל על ידי תוכנת הביניים `intlayer`. משתמשת ב-`AsyncLocalStorage` כדי לגשת להקשר הבקשה. | [translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/translation.md) |
| `getIntlayer`   | מאחזרת מילון לפי המפתח שלו מתוך ההצהרה שנוצרה ומחזירה את התוכן שלו עבור השפה שצוינה. גרסה מותאמת של `getDictionary`. משתמשת ב-`AsyncLocalStorage` לגישה להקשר הבקשה. | -                                                                                                         |
| `getDictionary` | מעבדת אובייקטי מילון ומחזירה תוכן עבור השפה שצוינה. מעבדת תרגומי `t()`, ריבוי, markdown, HTML וכו'. משתמשת ב-`AsyncLocalStorage` לגישה להקשר הבקשה.                  | -                                                                                                         |
