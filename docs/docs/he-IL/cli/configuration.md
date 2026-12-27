---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: קבלה והעלאה של תצורה"
description: "השתמש ב-Intlayer CLI כדי להדפיס את התצורה המפוענחת שלך ולהעלות אותה ל-Intlayer Studio, כך שלוח הבקרה והפרויקט שלך יישארו מסונכרנים."
keywords:
  - Configuration
  - תצורה
  - Config
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "תיעוד `system.dir`, שמחליף את תיקיות `system`. המרת `codeDir` ו-`excludedPath` ל-`code` ול-`exclude` של כללי התוכן ב-`configuration migrate`. המרת `content`, `compiler`, `dictionary.fill` ותוספי sync לכללי תוכן ב-`configuration migrate`, והוספת `configuration explain`. נוספה הפקודה `configuration migrate`"
author: aymericzip
---

# ניהול תצורה (Manage Configuration)

## קבלת תצורה (Get Configuration)

הפקודה `configuration get` מדפיסה את תצורת ה-Intlayer המפוענחת שלך, כולל הגדרות ה-locales. השתמשו בה כדי לאמת את ההגדרות.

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

הפקודה `configuration push` מעלה את התצורה שלך ל-Intlayer Studio ולעורך, יחד עם ה-feature flags וטבלאות מסד הנתונים, אם יש. היא נדרשת כדי להשתמש במילונים מרוחקים בעורך הוויזואלי של Intlayer (Visual Editor).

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

- **`--env`**: ציון הסביבה (למשל, `development`, `production`). עם `--env staging`, התצורה נשמרת רק ב[סביבה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/projects.md#use-environments) `staging`. כברירת מחדל מתעדכן הפרויקט עצמו.
- **`--env-file`**: סיפוק קובץ סביבה מותאם אישית לטעינת משתנים ממנו.
- **`--base-dir`**: ציון ספריית הבסיס של הפרויקט.
- **`--verbose`**: הפעלת רישום מפורט (verbose logging) לצורך ניפוי שגיאות (ברירת מחדל true בשימוש ב-CLI).
- **`--no-cache`**: השבתת המטמון (cache).
- **`--ci`**: הרצת הפקודה בכל פרויקט Intlayer במונוריפו (או רק בפרויקט הנוכחי כאשר מופעלת מתוך תיקיית פרויקט). ניתן להזריק אישורי גישה לכל פרויקט דרך `INTLAYER_PROJECT_CREDENTIALS`, מפת JSON של נתיב פרויקט ל-`{ "clientId", "clientSecret" }`.
- **`--dry-run`**: מדווח על השינויים בטבלאות מסד הנתונים בלי להחיל אותם. התצורה וה-feature flags לא מועלים.
- **`--force`**: מחיל שינויי טבלאות לא תואמים. רשומות שאינן עומדות בסכמה החדשה מסומנות כלא תקינות.

לאחר ההעלאה הפרויקט מחובר ל-Intlayer Studio, והצוותים שלכם יכולים לנהל את המילונים שלו.

## העברת תצורה (Migrate Configuration)

הפקודה `configuration migrate` מעבירה את מפתחות v9 של קובץ התצורה למקומם ב-v10. היא עורכת את הקובץ במקומו ושומרת כל ערך כפי שנכתב, כולל הפניות ל-`process.env` והערות. היא קוראת קבצי TypeScript, JavaScript ו-JSON (`.json`, `.jsonc`, `.json5`, `.intlayerrc`), ומעבירה גם את הקבצים של ה-workspaces שבתוך הפרויקט.

בשדרוג מ-v9, הריצו במקום זאת `npx intlayer@latest upgrade`: הפקודה משדרגת את החבילות ואז מריצה את המיגרציה הזו.

- המיגרציה משנה את השם של `cms` ל-`studio` ושל `liveSync` ל-`liveContent`. אם שני המקטעים קיימים, היא משאירה אותם כפי שהם כדי שתמזגו אותם ידנית.
- `build.outputFormat` עובר ל-`system`. ‏`codeDir` ו-`excludedPath`, ב-`content`, ב-`build` או ב-`system`, הופכים ל-`code` ול-`exclude` של כללי התוכן: רק תיקיות הקוד שמחוץ לפרויקט הופכות לכללים, והאחרות נמחקות כי הפרויקט תמיד נקרא.
- תיקיות `system` (`dictionariesDir`, `mainDir`, `cacheDir`…) הופכות ל-`system.dir` כשהן חולקות אותה תיקיית אב, ונמחקות כשהן נשארות בערך ברירת המחדל.
- מפתחות `editor` עוברים ל-`auth`, `studio` ו-`liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` ו-`dictionary.fill` הופכים ל[כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md). ‏`watch` ו-`formatCommand` עוברים ל-`build`.
- התוספים `syncJSON`, `syncPO`, `loadJSON` ו-`loadPO` הופכים לכללי תוכן, ה-imports שלהם נמחקים, והחבילות שיש להסיר מוצגות ברשימה. `format: 'icu'` הופך ל-`next-intl`, `react-intl` או `lingui` כשרק אחת מהן מותקנת.
- מה שלא ניתן להמיר, כמו `contentDir` שמחושב בזמן ריצה, נשאר במקומו ומדווח יחד עם הסיבה.

תצורה ללא `content` לא מקבלת אחד: כל קבצי `.content.*` נקראים כברירת מחדל. הרצה חוזרת של הפקודה לא משנה דבר.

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

- **`--file`**: קובץ התצורה להעברה, יחסית לתיקיית הבסיס, למשל preset (ברירת מחדל: קובץ התצורה של הפרויקט ושל ה-workspaces שלו).
- **`--dry-run`**: מציג את השינויים בלי לכתוב את הקובץ.
- **`--base-dir`**: ציון ספריית הבסיס של הפרויקט.

## הסבר על קובץ

הפקודה `configuration explain` מציגה איזה [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) חל על רכיב או על קובץ תוכן, אילו כללים נפסלו ומדוע, ולאן הולך התוכן שלו. הכללים נבחרים לפי דיוק, לא לפי סדר: השתמשו בה כששני כללים חופפים.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

עבור קובץ הודעות, היא מדפיסה את הכלל שלו, את תחביר ההודעות, והאם כל מפתח על הוא מילון.

## ארגומנטים:

- **`<file>`**: רכיב או קובץ תוכן, יחסית לתיקיית הבסיס.
- **`--base-dir`**: ציון ספריית הבסיס של הפרויקט.
