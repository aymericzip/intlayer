---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI, שדרוג חבילות Intlayer
description: למד כיצד להשתמש בפקודת upgrade של Intlayer CLI כדי לשדרג את כל חבילות Intlayer בפרויקט או במונוריפו שלך, ולהעביר את התצורה ואת קבצי התוכן שלו.
keywords:
  - CLI
  - Upgrade
  - שדרוג
  - Update
  - עדכון
  - Packages
  - חבילות
  - Monorepo
  - מונוריפו
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "הסרת חבילות Intlayer שהוצאו משימוש. המרת קבצי הצהרת התוכן לתחביר `$`. העברת קבצי תצורה ל-v10. הסרת תוספי ה-sync שהומרו לכללי תוכן. רענון ה-skills המותקנים של Intlayer"
  - version: 9.8.1
    date: 2026-11-13
    changes: "התקנה ורישום של תוספי lint / Prettier, רענון רשומות שרת ה-MCP"
  - version: 9.5.8
    date: 2026-09-23
    changes: "הוספת פקודת upgrade"
author: aymericzip
---

# שדרוג חבילות Intlayer (Upgrade Intlayer Packages)

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

הפקודה `upgrade` מציגה את חבילות Intlayer המוצהרות בכל `package.json` בפרויקט שלכם, כולל workspaces של monorepo, ומשדרגת אותן לגרסה האחרונה שפורסמה: אינטגרציות framework, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` וכל שאר חבילות `@intlayer/*`. לאחר מכן היא מעבירה את קבצי התצורה ואת קבצי הצהרת התוכן, ומעדכנת את הכלים שסביבם.

> **משדרגים מ-v9 ל-v10?** הריצו `npx intlayer@latest upgrade`. ללא `@latest` רץ ה-CLI של v9 המותקן, והוא לא מעביר את התצורה ולא את קבצי התוכן. ראו את [הערות המיגרציה ל-v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/releases/v10.md#מיגרציה-בפקודה-אחת).

## ארגומנטים:

- `--project-root [projectRoot]` - אופציונלי. ספריית השורש של הפרויקט. כברירת מחדל, הפקודה מתחילה מה-`package.json` הקרוב ביותר מעל ספריית העבודה הנוכחית.
- `--dry-run` - אופציונלי. מציג את החבילות עם גרסת היעד שלהן, את מפתחות התצורה ואת קבצי התוכן להעברה, ואת ה-skills הלא מעודכנים של Intlayer, בלי לשנות אף קובץ.
- `--tag <tag>` - אופציונלי. תגית ה-dist-tag של npm לשדרוג אליה (למשל `canary`). ברירת המחדל היא `latest`.
- `--no-eslint` - אופציונלי. לא מתקין ולא רושם את כללי ה-lint של Intlayer.
- `--no-prettier` - אופציונלי. לא מתקין ולא רושם את תוסף ה-Prettier של Intlayer.

## מה הפקודה עושה:

1. **מציגה את חבילות Intlayer** - סורקת כל `package.json` בפרויקט (מדלגת על `node_modules` ותוצרי בנייה) עבור תלויות ותלויות פיתוח מסוג `intlayer`, `@intlayer/*`, `*-intlayer` ו-`intlayer-*`.
2. **מאחזרת את גרסת היעד** - קוראת ממאגר npm את הגרסה של תגית ה-dist-tag שנבחרה (`latest` כברירת מחדל) עבור כל חבילה.
3. **משכתבת את טווחי הגרסאות** - מעדכנת כל טווח גרסאות מיושן ישירות בקובץ, תוך שמירה על האופרטור שלו (`^`, `~` או ללא) ועל ההזחה (indentation) של הקובץ. dist-tag‏ (`latest`, `canary`) מוחלף בטווח עם `^`: עבור תג, npm שומר כל גרסה שכבר מותקנת או שמורה במטמון, כך שהחבילות הקודמות עלולות להישאר ב-CI שלכם. חבילות שכבר אינן חלק מ-Intlayer, כמו `@intlayer/dictionaries-entry`, `@intlayer/chokidar` או `intlayer-cli`, מוסרות מ-`package.json`: `intlayer` כבר כולל את מה שהן סיפקו.
4. **מתקינה בפעם אחת** - מריצה התקנה יחידה משורש סביבת העבודה (הספרייה הקרובה ביותר עם קובץ נעילה lockfile), באמצעות מנהל החבילות שמחזיק בקובץ הנעילה:

| קובץ נעילה                       | פקודה          |
| -------------------------------- | -------------- |
| `bun.lock` / `bun.lockb`         | `bun install`  |
| `pnpm-lock.yaml`                 | `pnpm install` |
| `yarn.lock`                      | `yarn install` |
| `package-lock.json` או ללא מנעול | `npm install`  |

אם אין קובץ נעילה, שדה `packageManager` ב-`package.json` (למשל `"bun@1.2.0"`) ייבדק לפני נסיגה ל-npm.

טווחים שאינם מצביעים על ה-registry, כגון `workspace:*`, `file:`, `link:`, `catalog:` או כתובות URL של git, לעולם אינם משתנים.

5. **קבצי תצורה** - מעבירה את קובץ ה-`intlayer.config.*` או ה-`.intlayerrc` של הפרויקט ושל כל workspace למפתחות הנוכחיים, כמו [`intlayer config migrate`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/configuration.md#העברת-תצורה-(migrate-configuration)>). כשכל התוספים `syncJSON`, `loadJSON`, `syncPO` או `loadPO` מומרים לכללי תוכן, `@intlayer/sync-json-plugin` או `@intlayer/sync-po-plugin` מוסרת מ-`package.json` וההתקנה רצה שוב. החבילה נשארת אם קובץ אחר בפרויקט עדיין מזכיר אותה.
6. **הצהרות תוכן** - ממירה את צומתי התוכן של כל קובץ `.json`, `.jsonc`, `.json5`, `.yaml` ו-`.yml` בפרויקט (הן הצהרות `.content.*` והן מקורות של כללי תוכן), מצורת ה-`nodeType` של v9 ל[תחביר `$`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/releases/v10.md#צמתי-התוכן-משתמשים-בתחביר-הדולר): `{ "nodeType": "translation", "translation": { … } }` הופך ל-`{ "$t": { … } }`. ההערות וסדר המפתחות נשמרים. קובץ שבו הדבר אינו אפשרי מודפס מחדש מהנתונים שלו, עם אזהרה. אובייקטים שנכתבו ידנית עם `nodeType` בקובץ `.content.ts` או `.content.js` מוצגים ברשימה עם הקובץ והשורה שלהם, ולא נכתבים מחדש: החליפו אותם בפונקציה המתאימה (`t()`, `enu()`…). קבצים שכבר כתובים בתחביר `$` נשארים ללא שינוי.
7. **תוספי lint ו-Prettier** - כשהפרויקט משתמש ב-ESLint / oxlint ל-lint או ב-Prettier לעיצוב, מתקינה את `eslint-plugin-intlayer` / `prettier-plugin-intlayer` אם חסרים ורושמת אותם: `...intlayer.configs.recommended` ב-flat config של ESLint, הכללים ב-`.oxlintrc.json` והתוסף בתצורת Prettier (JSON, YAML, JavaScript או TypeScript). עבור תצורה שאת מבנה שלה אי אפשר לערוך בבטחה, מוצג snippet להדבקה.
8. **שרת MCP** - מפנה את רשומות Intlayer MCP מסוג stdio בפרויקט (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) אל `@intlayer/mcp@<tag>`, כדי ש-`npx` יפעיל את השרת המשודרג ולא עותק שמור במטמון.
9. **Skills** - מחפש את ה-skills של Intlayer (`intlayer-usage`, `intlayer-react`…) שהותקנו על ידי [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md) בתיקייה של כל כלי AI (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), כולל סביבות עבודה. קבצים ששונים מהגרסה הנוכחית, כולל הפניות התיעוד, נכתבים מחדש, ולכן שינויים שביצעת בהם מוחלפים. לא נוסף אף skill חדש, וה-skills האחרים שלך נשארים ללא שינוי.

## דוגמאות:

### הצגת השדרוגים הזמינים ללא החלתם:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### שדרוג לגרסת canary:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## דוגמה לפלט:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## הערות:

- הרץ את הפקודה משורש המאגר שלך כדי לשדרג כל סביבת עבודה. הרץ אותה מתוך סביבת עבודה כדי לשדרג את אותה סביבה בלבד.
- אם הקוד שלך מייבא ישירות חבילה שהוצאה משימוש, עדכן את ה-import הזה: החבילה מוסרת בלי לבדוק את קבצי המקור שלך.
- חבילות שלא ניתן לאחזר את גרסתן (חבילה פרטית או שטרם פורסמה) יירשמו ויישארו ללא שינוי. אם לא ניתן לאחזר אף גרסה (מצב לא מקוון, proxy, ‏dist-tag לא מוכר), הפקודה נעצרת לפני כתיבת קובץ כלשהו.
- ה-skills מגיעים מגרסת ה-CLI שאתה מריץ. השתמש ב-`npx intlayer@latest upgrade` כדי לקבל את העדכניים ביותר.
- אם ההתקנה נכשלת, טווחי הגרסאות המשודרגים נשמרים ב-`package.json`. הרץ את פקודת ההתקנה של מנהל החבילות שלך באופן ידני.
