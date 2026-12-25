---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: סנכרון תוכן Studio בזמן ריצה"
description: "השתמש ב-Intlayer Live Content כדי להעביר שינויי תוכן שבוצעו ב-Studio ישירות לאפליקציה הרצה שלך ללא צורך בבנייה מחדש או פריסה מחדש."
keywords:
  - Live Content
  - סנכרון חי
  - Studio
  - Runtime
  - זמן ריצה
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# פקודות Live Content

Live Content מחיל שינויי תוכן מ-Studio על היישום בזמן ריצה, ללא בנייה או פריסה מחדש. העדכונים מוזרמים לשרת Live Content, שמרענן את המילונים שהיישום קורא. ראו [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` רץ לפני היישום (`npx intlayer live 3000:4143 --with 'next start'`) או על פורט משלו (`npx intlayer live --with 'next start'`). ראו את [תרשימי שתי התצורות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md) ו[איך בודקים שזה עובד](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md).

## ארגומנטים:

- **`[ports]`**: פורט ציבורי ופורט היישום, למשל `3000:4143`. `intlayer live` מגיש את היישום ואת נתיבי ה-live בפורט הראשון. ראו [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md).

- **`--with`**: הפקודה שמפעילה את היישום. `intlayer live` נעצר כשהוא נעצר, עם אותו קוד יציאה.

  > דוגמה: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: קובץ ששומר את תוכן Studio בין שתי הרצות. הוא מוגש בעלייה כאשר אין גישה ל-Studio, ומתעלמים ממנו אם הוא ישן מה-build.

  > דוגמה: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**אפשרויות תצורה:**

- **`--base-dir`**: ציון ספריית הבסיס של הפרויקט. כדי לאחזר את תצורת Intlayer, הפקודה תחפש את הקובץ `intlayer.config.{ts,js,json,cjs,mjs}` בספריית הבסיס.

- **`--no-cache`**: השבתת המטמון (cache).

  > דוגמה: `npx intlayer live --no-cache`

- **`--ci`**: הרצת הפקודה בכל פרויקט Intlayer במונוריפו (או רק בנוכחי בהרצה מתוך תיקיית פרויקט). ניתן להזריק אישורים דרך `INTLAYER_PROJECT_CREDENTIALS`, מפת JSON של נתיב פרויקט ל-`{ "clientId", "clientSecret" }`.

  > דוגמה: `npx intlayer live --ci`

**אפשרויות רישום (Log):**

- **`--verbose`**: הפעלת לוגים מפורטים לניפוי שגיאות (ברירת מחדל true בשימוש ב-CLI).
