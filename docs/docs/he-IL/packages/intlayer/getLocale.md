---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: "תיעוד הפונקציה getLocale | intlayer"
description: "השתמשו ב-getLocale כדי לזהות את שפת הבקשה מה-cookie או מה-headers שלה, עם חזרה לשפת ברירת המחדל."
keywords:
  - getLocale
  - תרגום
  - Intlayer
  - intlayer
  - בינאום
  - תיעוד
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "תיעוד ראשוני"
author: aymericzip
---

# תיעוד הפונקציה getLocale

הפונקציה `getLocale` מזהה את ה-locale של בקשה. היא קוראת את ה-locale השמור (cookie או header), אחר כך את `Accept-Language`, ולבסוף חוזרת ל-locale ברירת המחדל. כדי לקרוא את ה-locale מתוך URL או נתיב, השתמשו ב-[`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/intlayer/exports.md).

## שימוש

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// פלט: 'fr'
```

## פרמטרים

| פרמטר       | טיפוס                                           | תיאור                                    |
| ----------- | ----------------------------------------------- | ---------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | קוראת header של הבקשה לפי שם. אופציונלי. |
| `getCookie` | `(name: string) => string \| null \| undefined` | קוראת cookie של הבקשה לפי שם. אופציונלי. |

## ערך מוחזר

`Promise` שמחזיר את ה-locale שזוהה, או את ברירת המחדל.
