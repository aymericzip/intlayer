---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: בדיקת תרגומים חסרים
description: למד כיצד לבדוק ולזהות תרגומים חסרים במילונים שלך.
keywords:
  - Test
  - בדיקה
  - Missing Translations
  - תרגומים חסרים
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# בדיקת תרגומים חסרים (Test missing translations)

```bash packageManager="npm"
npx intlayer test
```

```bash packageManager="yarn"
yarn intlayer test
```

```bash packageManager="pnpm"
pnpm intlayer test
```

```bash packageManager="bun"
bun x intlayer test
```

<iframe title="קובצי ה-JSON של i18n שלכם, נבדקים ומושלמים על ידי AI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## כינויים (Aliases):

- `npx intlayer content test`

מציג את התרגומים החסרים בכל locale מוגדר, לפי מפתח מילון. יוצא עם קוד 1 כאשר חסר locale נדרש.

## דוגמה לפלט:

```bash
npx intlayer content test

Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locales: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Required locales: en
Missing locales: pl, tr, es
Missing required locales: -
Total missing locales: 3
Total missing required locales: 0
```

## ארגומנטים:

**אפשרויות תצורה:**

- **`--env`**: ציון הסביבה (למשל, `development`, `production`).
- **`--env-file [envFile]`**: קובץ סביבה מותאם אישית לטעינת משתנים ממנו.
- **`--base-dir`**: ציון ספריית הבסיס של הפרויקט.

  > דוגמה: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: השבתת המטמון.

  > דוגמה: `npx intlayer test --no-cache`

- **`--ci`**: הרצת הפקודה בכל פרויקט Intlayer במונוריפו (או רק בנוכחי בהרצה מתוך תיקיית פרויקט). ניתן להזריק אישורים דרך `INTLAYER_PROJECT_CREDENTIALS`, מפת JSON של נתיב פרויקט ל-`{ "clientId", "clientSecret" }`.

  > דוגמה: `npx intlayer test --ci`

**אפשרויות הכנה (Preparation):**

- **`--build`**: בניית המילונים לפני הבדיקה כדי לוודא שהתוכן מעודכן. True יכפה בנייה, false ידלג על בנייה, undefined יאפשר שימוש במטמון של הבנייה.

**אפשרויות רישום (Log):**

- **`--verbose`**: הפעלת לוגים מפורטים לניפוי שגיאות (ברירת מחדל true בשימוש ב-CLI).

  > דוגמה: `npx intlayer content test --verbose`

## דוגמה:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
