---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: "תיעוד הפונקציה validatePrefix | intlayer"
description: "השתמשו ב-validatePrefix כדי לבדוק אם מקטע URL הוא קידומת locale תקינה לפי תצורת Intlayer."
keywords:
  - validatePrefix
  - תרגום
  - Intlayer
  - intlayer
  - בינאום
  - תיעוד
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "תיעוד ראשוני"
author: aymericzip
---

# תיעוד הפונקציה validatePrefix

הפונקציה `validatePrefix` בודקת אם מקטע URL הוא קידומת locale תקינה לפי התצורה.

## שימוש

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// פלט: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// פלט: { isValid: false, localePrefix: undefined }
```

## פרמטרים

| פרמטר    | טיפוס    | תיאור                                                                                                  |
| -------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `locale` | `string` | המקטע לבדיקה, ללא לוכסנים (`'fr'`). ארגומנט שני אופציונלי דורס את `locales`, `defaultLocale` ו-`mode`. |

## ערך מוחזר

אובייקט `{ isValid, localePrefix }`. `isValid` תמיד `true` במצבים `no-prefix` ו-`search-params`, ועבור מקטעים שאינם נראים כמו קוד locale.
