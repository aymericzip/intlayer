---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration: קבלה והעלאה של תצורה"
description: "השתמש ב-Intlayer CLI כדי להדפיס את התצורה המפוענחת שלך ולהעלות אותה ל-Intlayer CMS, כך שלוח הבקרה והפרויקט שלך יישארו מסונכרנים."
keywords:
  - Configuration
  - תצורה
  - Config
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "נוספה הפקודה `configuration migrate`"
author: aymericzip
---

# ניהול תצורה (Manage Configuration)

## קבלת תצורה (Get Configuration)

הפקודה `configuration get` מאחזרת את התצורה הנוכחית של Intlayer, במיוחד את הגדרות האזורים והשפות (locales). פקודה זו שימושית לאימות ההגדרות שלך.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## כינויים (Aliases):

- `npx intlayer config get`
- `npx intlayer conf get`

## ארגומנטים:

- **`--env`**: ציון הסביבה (למשל, `development`, `production`).
- **`--env-file`**: סיפוק קובץ סביבה מותאם אישית לטעינת משתנים ממנו.
- **`--base-dir`**: ציון ספריית הבסיס של הפרויקט.
- **`--verbose`**: הפעלת רישום מפורט (verbose logging) לצורך ניפוי שגיאות (ברירת מחדל true בשימוש ב-CLI).
- **`--no-cache`**: השבתת המטמון (cache).
- **`--ci`**: הרצת הפקודה בכל פרויקט Intlayer במונוריפו (או רק בפרויקט הנוכחי כאשר מופעלת מתוך תיקיית פרויקט). ניתן להזריק אישורי גישה לכל פרויקט דרך `INTLAYER_PROJECT_CREDENTIALS`, מפת JSON של נתיב פרויקט ל-`{ "clientId", "clientSecret" }`.

## העלאת תצורה (Push Configuration)

הפקודה `configuration push` מעלה את התצורה שלך ל-Intlayer CMS ולעורך. שלב זה נחוץ כדי לאפשר שימוש במילונים מרוחקים בעורך הוויזואלי של Intlayer (Visual Editor).

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## כינויים (Aliases):

- `npx intlayer config push`
- `npx intlayer conf push`

## ארגומנטים:

- **`--env`**: ציון הסביבה (למשל, `development`, `production`).
- **`--env-file`**: סיפוק קובץ סביבה מותאם אישית לטעינת משתנים ממנו.
- **`--base-dir`**: ציון ספריית הבסיס של הפרויקט.
- **`--verbose`**: הפעלת רישום מפורט (verbose logging) לצורך ניפוי שגיאות (ברירת מחדל true בשימוש ב-CLI).
- **`--no-cache`**: השבתת המטמון (cache).
- **`--ci`**: הרצת הפקודה בכל פרויקט Intlayer במונוריפו (או רק בפרויקט הנוכחי כאשר מופעלת מתוך תיקיית פרויקט). ניתן להזריק אישורי גישה לכל פרויקט דרך `INTLAYER_PROJECT_CREDENTIALS`, מפת JSON של נתיב פרויקט ל-`{ "clientId", "clientSecret" }`.

על ידי העלאת התצורה, הפרויקט שלך משולב באופן מלא עם ה-Intlayer CMS, מה שמאפשר ניהול מילונים חלק בין צוותים.

## העברת תצורה (Migrate Configuration)

הפקודה `configuration migrate` מעבירה את מפתחות v9 בקובץ התצורה למקומם ב-v10: מ-`editor` ל-`auth`, `cms` ו-`liveSync`. היא עורכת את הקובץ במקום ושומרת כל ערך כפי שנכתב, כולל הפניות ל-`process.env`. `npx intlayer upgrade` מריץ אותה עבורכם.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## כינויים (Aliases):

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## ארגומנטים:

- **`--file`**: קובץ התצורה להעברה, יחסית לתיקיית הבסיס, למשל preset (ברירת מחדל: `intlayer.config.*`).
- **`--dry-run`**: מציג את המפתחות שיועברו בלי לכתוב את הקובץ.
- **`--base-dir`**: ציון ספריית הבסיס של הפרויקט.
