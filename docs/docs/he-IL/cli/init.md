---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: הגדרת Intlayer בפרויקט שלך"
description: "הרץ את intlayer init כדי להוסיף את Intlayer לפרויקט קיים: הפקודה מזהה את הפריימוורק או את ספריית ה-i18n הנוכחית שלך, מתקינה את החבילות, כותבת את התצורה ומחברת את הבאנדלר."
keywords:
  - Initialize
  - אתחול
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci יוצרת pipelines של GitLab CI,‏ Bitbucket Pipelines ו-Codeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "כתיבת כללי תוכן במקום `compiler.output` ותוספי sync"
  - version: 9.12.1
    date: 2026-12-18
    changes: "הוספת init editor. הוספת init database. הוספת init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "תיעוד הגדרת ה-frameworks, זיהוי ספריות ה-i18n, השאלות האינטראקטיביות ו-init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init רושם גם את תוספי ה-lint / Prettier; נוסף init ai; קובצי .content מתעלמים מהם בנתיבי TanStack"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init מתקין כעת רק את החבילות ומגדיר את הפריימוורק, הוספת תת-פקודה ייעודית לכל שלב הגדרה, --interactive נכשל ללא טרמינל"
  - version: 9.5.6
    date: 2026-09-21
    changes: "הוספת תת-פקודת init infra"
  - version: 8.6.4
    date: 2026-03-31
    changes: "הוספת אפשרות --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "הוספת פקודת init"
author: aymericzip
---

# אתחול Intlayer

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` מוסיפה את Intlayer לפרויקט קיים. היא מזהה את הפריימוורק, את מנהל החבילות ואת ספריית ה-i18n שבה אתה כבר משתמש, ואז מתקינה את החבילות וכותבת עבורך את ההגדרות. בסיום, עקוב אחר המדריך של הפריימוורק שלך כדי להצהיר על התוכן.

כל השאר (תרגום עם AI, workflows של CI, skills לסוכנים, שרת MCP, כלים לעורך, Studio, עורך ויזואלי, אנליטיקס, מסד נתונים, תשתית) אופציונלי: בחר אותו [ברשימה של `--interactive`](#מצב-אינטראקטיבי), או הרץ את [פקודת המשנה הייעודית](#הגדרה-שלב-אחר-שלב).

## תוכן עניינים

<TOC/>

## מה הפקודה עושה

כשמריצים אותה משורש הפרויקט, `intlayer init`:

1. **מתקינה את החבילות** עבור ה-stack שלך (למשל `intlayer`, `react-intlayer`, `vite-intlayer`) ומעדכנת חבילות Intlayer מיושנות.
2. **יוצרת את קובץ התצורה**: `intlayer.config.ts`, או `intlayer.config.mjs` בפרויקט JavaScript. קובץ תצורה קיים לעולם אינו נדרס.
3. **מגדירה את TypeScript**: מוסיפה את הטיפוסים של Intlayer (`.intlayer/**/*.ts`) לכל `tsconfig.json`.
4. **מעדכנת את `.gitignore`**: מוסיפה את התיקייה הנוצרת `.intlayer` לקובץ קיים (דלג על כך עם `--no-gitignore`).
5. **מחברת את הפריימוורק שלך**, ראה את [הטבלה למטה](#הגדרת-הפריימוורק).
6. **רושמת את תוספי ה-lint והעיצוב**: אם הפרויקט משתמש ב-ESLint (9+) או ב-oxlint, או מעצב קוד עם Prettier, היא מתקינה את `eslint-plugin-intlayer` / `prettier-plugin-intlayer` ומוסיפה אותם לתצורה שלך. אם אי אפשר לערוך תצורה בבטחה, היא מציגה את ה-snippet להדבקה.

התצורה שנוצרת מצהירה על אנגלית בלבד, או על השפות (locales) של קובצי הודעות ה-JSON שהיא מוצאת. הוסף את שלך ב-`internationalization.locales` ([מדריך התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)).

### הגדרת הפריימוורק

| פריימוורק                                                                           | מה `init` משנה                                                                                                                                                                           |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                                  | עוטפת את `next.config.ts` ב-`withIntlayer()`, יוצרת את `proxy.ts` (`middleware.ts` לפני Next.js 16), מעבירה את הדפים שלך אל `app/[locale]` ועוטפת את ה-layout הראשי ב-`IntlayerProvider` |
| Next.js Pages Router                                                                | עוטפת את `next.config.ts` ב-`withIntlayer()`                                                                                                                                             |
| TanStack Start (React)                                                              | מוסיפה את `intlayer()` ל-`vite.config.ts`, מתעלמת מקבצי `.content` בתוך `routes/`, מעבירה את ה-routes שלך אל `{-$locale}` ועוטפת את מסמך השורש ב-`IntlayerProvider`                      |
| אפליקציות Vite (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | מוסיפה את הפלאגין `intlayer()` ל-`vite.config.ts`, ועם TanStack Router מתעלמת מקבצי `.content` בתוך `routes/`                                                                            |
| Nuxt                                                                                | מוסיפה את המודול `nuxt-intlayer` ל-`nuxt.config.ts`                                                                                                                                      |
| Astro                                                                               | מוסיפה את האינטגרציה `intlayer()` ל-`astro.config.mjs`                                                                                                                                   |
| React Native / Expo                                                                 | מוסיפה את פלאגין ה-Metro של Intlayer ל-`metro.config.js`, או יוצרת את הקובץ                                                                                                              |
| Express, Fastify, Hono, Elysia, NestJS (מעל Express)                                | רושמת את ה-middleware של Intlayer בקובץ הכניסה של השרת                                                                                                                                   |

- דפים ו-routes עוברים תחת מקטע שפה רק כשהשפה היא חלק מה-URL ([routing](#אפשרויות) `prefix-no-default` או `prefix-all`).
- קוד שלא ניתן להמיר בבטחה נשאר ללא שינוי: הפקודה מציגה מה להוסיף ידנית.
- `--no-framework-setup` מדלגת על הגדרת הפרויקט: קובץ התצורה, `tsconfig.json`, `.gitignore` וקובצי הפריימוורק.

### מעבר מספריית i18n אחרת

אם הפרויקט כבר משתמש בספריית i18n (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` מחברת את Intlayer מאחוריה במקום זאת:

- מתקינה את מתאם התאימות `@intlayer/*` המתאים
- מעבירה את הספרייה המקורית ל-`devDependencies`, כי המתאם תופס את מקומה ב-bundle
- יוצרת את `intlayer.config.ts` עם השפות שנמצאו ו[כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) שמצביע על קבצי ההודעות שלכם, למשל `{ format: 'next-intl' }`
- מוסיפה את הפלאגין של המתאם ל-`vite.config.ts`, `astro.config.mjs`, `next.config.ts` או `nuxt.config.ts`
- משאירה את ה-routes, ה-providers וה-layouts שלך ללא שינוי

קריאות התרגום שלך ממשיכות לעבוד כמו שהן. ראה את [מדריך המעבר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration.md) לכל ספרייה.

## מצב אינטראקטיבי

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) מאפשרת לך לבחור מה להגדיר:

1. **רשימת סימון של שלבי ההגדרה**, כולם מסומנים מראש מלבד GitHub App, תוסף Chrome, העורך הוויזואלי, האנליטיקס, מסד הנתונים והתשתית (lint ו-Prettier רק אם הפרויקט כבר משתמש בהם):
   - **Codebase**: חבילות, הגדרת הפרויקט, תרגום עם AI, pipelines של CI, GitHub App
   - **DevTools**: תוסף VS Code, כללי lint, פלאגין Prettier, תוסף Chrome
   - **עוזר קוד**: skills של AI, שרת MCP, LSP לעורך
   - **Studio**: התחברות ל-Studio, עורך ויזואלי מקומי, אנליטיקס, מסד נתונים, מאגר git, תשתית (אפליקציית דסקטופ או אירוח עצמי)
2. **ניתוב לפי שפה (routing)** של אפליקציות web, כמו עם `--routing`.
3. **האופן שבו אתה מצהיר על התוכן**, כמו עם `--content`: המבנה, הפורמט שלו, ובקטלוגים של JSON, תחביר ההודעות.

השאלות על routing ותוכן מדולגות כשמזוהה ספריית i18n קיימת, כי היא שומרת על ה-routing והקטלוגים שלה.

`--interactive` דורשת טרמינל. בלעדיו (סוכן AI, job של CI) הפקודה נכשלת ומציגה את [פקודות המשנה](#הגדרה-שלב-אחר-שלב) להרצה במקומה.

## אפשרויות

- `--project-root [projectRoot]`: שורש הפרויקט. כברירת מחדל, התיקייה הקרובה ביותר שמכילה `package.json`, החל מתיקיית העבודה.
- `-i, --interactive`: בחירת שלבי ההגדרה מרשימת סימון, ראה [מצב אינטראקטיבי](#מצב-אינטראקטיבי).
- `--routing <routing>`: איך השפה מופיעה ב-URL שלך:
  - `prefix-no-default` (ברירת מחדל): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, השפה מגיעה מ-cookie או מ-header
  - `search-params`: `/about?locale=fr`
  - `none`: בלי proxy ובלי מקטע שפה, אתה מנהל את השפה בעצמך
- `--content <layout>`: איך אתה מצהיר על התוכן:
  - `multilingual`: `{fileName}.content.{ts,json}` ליד הרכיב, כל השפות בקובץ אחד (ברירת המחדל עבור `ts`, כלל תוכן עבור `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` ליד הרכיב (מוסיף כלל תוכן)
  - `centralized`: קובץ `/locales/{locale}.{json,po}` אחד לכל שפה (מוסיף כלל תוכן)
  - `namespaces`: קבצי `/locales/{locale}/{namespace}.{json,po}` (מוסיף כלל תוכן)
- `--content-format <format>`: עם `--content`. `ts` או `json` עבור `multilingual` / `per-locale`, `json` או `po` עבור `centralized` / `namespaces`. ברירת המחדל היא הראשון.
- `--message-format <format>`: עם `--content centralized` או `namespaces` ב-JSON. תחביר ההודעות של הקבצים, נכתב ב-`format` של הכלל: `icu` (ברירת מחדל), `i18next`, `vue-i18n` או `intlayer`.
- `--no-gitignore`: לא להוסיף את `.intlayer` ל-`.gitignore`.
- `--no-framework-setup`: לדלג על הגדרת הפרויקט.
- `--no-eslint`: לא להפעיל את כללי ה-lint של Intlayer.
- `--no-prettier`: לא להוסיף את פלאגין ה-Prettier של Intlayer.
- `--no-github-actions`: עם `--interactive`, לעולם לא ליצור את ה-pipelines של CI, גם אם הם מסומנים.

## הגדרה שלב אחר שלב

לכל שלב ברשימה של `--interactive` יש פקודת משנה משלו. הן לא שואלות דבר כשהערכים מועברים כ-flags, כך שאפשר להריץ אותן מסוכן AI או מ-job של CI (`studio` ו-`repository` עדיין ממתינות לדפדפן).

| פקודה                                                                          | מה היא מגדירה                                                                                                                                                                    |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | מתקינה חבילות Intlayer חסרות ומעדכנת חבילות מיושנות                                                                                                                              |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | קובץ התצורה, TypeScript, `.gitignore` ו[הגדרת הפריימוורק](#הגדרת-הפריימוורק)                                                                                                     |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | מתקינה את ה-SDK של ספק ה-AI, מציגה את המודלים שלו ושומרת את מפתח ה-API ב-`.env`                                                                                                  |
| `intlayer init ci [--provider <provider>]`                                     | ה-pipelines `fill` ו-`test`, עבור `github`,‏ `gitlab`,‏ `bitbucket` או `codeberg`. ברירת המחדל היא המארח של ה-remote `origin`                                                      |
| `intlayer init github-app`                                                     | פותחת את דף ההתקנה של [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/github_app.md), שמוסיפה את אותם pipelines ב-pull request. למאגרי GitHub בלבד |
| `intlayer init vscode-extension`                                               | ממליצה על תוסף Intlayer ב-`.vscode/extensions.json`                                                                                                                              |
| `intlayer init lsp`                                                            | שרת השפה של Intlayer ב-`.vscode/settings.json`                                                                                                                                   |
| `intlayer init eslint`                                                         | כללי ה-lint של Intlayer (ESLint / oxlint), אם הפרויקט כבר משתמש ב-linter                                                                                                         |
| `intlayer init prettier`                                                       | פלאגין ה-Prettier של Intlayer, אם הפרויקט כבר מעצב קוד עם Prettier                                                                                                               |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | התיעוד של Intlayer כ-skills לסוכני AI                                                                                                                                            |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | שרת ה-MCP של Intlayer                                                                                                                                                            |
| `intlayer init extension [--browser <chrome/firefox>]`                         | פותחת את דף החנות של תוסף הדפדפן של Intlayer                                                                                                                                     |
| `intlayer init studio`                                                         | מחברת אותך ל-Studio של Intlayer דרך הדפדפן ושומרת את פרטי ההתחברות ב-`.env`                                                                                                      |
| `intlayer init editor`                                                         | מתקינה את `intlayer-editor` כתלות פיתוח ומפעילה את העורך בתצורה                                                                                                                  |
| `intlayer init analytics`                                                      | מתקינה את `@intlayer/analytics` כדי לעקוב אחרי התוכן שמוצג ולהריץ עליו בדיקות A/B                                                                                                |
| `intlayer init database`                                                       | מתקינה את `@intlayer/db` ואת `zod` כדי לשמור את נתוני האפליקציה בטבלאות רב־לשוניות                                                                                               |
| `intlayer init repository`                                                     | מחברת את מאגר ה-git שלך לפרויקט ה-Studio ומגדירה את הגדרות ה-build שלו, דרך הדפדפן                                                                                               |
| `intlayer init infra --mode <desktop/docker/compose>`                          | אפליקציית הדסקטופ או stack באירוח עצמי                                                                                                                                           |

### מסוכן AI או מ-job של CI

ל-shell של סוכן AI אין טרמינל, ולכן הוא לא יכול לענות על שאלות. השתמש בפקודת ברירת המחדל, ואחריה בפקודות המשנה שאתה צריך:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

בלי טרמינל:

- `init skills` מתקינה את ה-skills שמתאימים ל-stack שלך, אלא אם הוגדר `--skills` (למשל `--skills Usage Content React`).
- `init skills` ו-`init mcp` משתמשות בפלטפורמת ה-AI שזוהתה (Claude Code, Cursor, VS Code, Windsurf, …), אלא אם הוגדר `--platform`, ונכשלות עם רשימת הפלטפורמות אם לא זוהתה אף אחת.
- `init mcp` משתמשת ב-transport `stdio`, אלא אם הוגדר `--transport`.
- `init infra` דורשת `--mode`, ו-`init extension` רק מציגה את הקישורים לחנויות, אלא אם הוגדר `--browser`.

שרת ה-MCP מוגדר תמיד בתוך הפרויקט (עבור Claude Code, ב-`.mcp.json`).

## דוגמאות

```bash
# הוספת השפה כקידומת לכל URL
npx intlayer init --routing prefix-all

# קובץ .content.ts אחד לכל קומפוננטה, עם כל השפות
npx intlayer init --content multilingual --content-format ts

# קטלוגי JSON מרכזיים שנכתבו בתחביר של i18next
npx intlayer init --content centralized --message-format i18next

# חבילה בתוך monorepo
npx intlayer init --project-root ./apps/web

# להשאיר את .gitignore כמו שהוא
npx intlayer init --no-gitignore
```

### הגדרת התשתית (אפליקציית דסקטופ או אירוח עצמי)

```bash
npx intlayer init infra
```

שואלת איך ברצונך להריץ את Intlayer, ואז מורידה ומריצה את המתקין המתארח (`https://intlayer.org/install.sh`, או `install.ps1` ב-Windows):

- **אפליקציית דסקטופ**: מתקינה את ה-dashboard הנייטיב במחשב שלך, מחובר ל-Intlayer Cloud.
- **Docker הכול-באחד**: dashboard + API + MongoDB + Redis + MinIO בקונטיינר אחד.
- **Docker Compose**: קונטיינר לכל שירות, לאירוח עצמי שניתן להרחבה.

דלג על התפריט עם `--mode`:

```bash
npx intlayer init infra --mode compose
```

ראה את [המדריך של `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/infra.md) להגדרות המתקין, ואת [מדריך האירוח העצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md) כדי לדעת מה כל מצב מגדיר.

## פלט לדוגמה

בפרויקט Vite + React:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## שאלות נפוצות

<FAQ>

<Question title="איך מוסיפים i18n לפרויקט Next.js, Vite או Nuxt קיים?">

הריצו `npx intlayer init` משורש הפרויקט. הפקודה מזהה את ה-framework ואת מנהל החבילות, מתקינה את החבילות, יוצרת את `intlayer.config.ts`, מעדכנת את `tsconfig.json` ו-`.gitignore`, ומחברת את ה-bundler או את המודול. לאחר מכן הוסיפו את השפות שלכם ל-`internationalization.locales` והצהירו על התוכן. קוד שהיא לא יכולה לשנות בבטחה נשאר כפי שהוא, ומודפסות עבורכם הוראות.

</Question>

<Question title="האם בטוח להריץ את intlayer init פעמיים?">

כן. הפקודה אידמפוטנטית: ריצה שנייה מדלגת על מה שכבר הוגדר, ולעולם לא דורסת קובץ תצורה קיים. היא כן משדרגת חבילות Intlayer מיושנות. אם אתם רוצים את התקנת החבילות בלי שינויים בקובצי התצורה, ב-`tsconfig.json`, ב-`.gitignore` או בקובצי ה-framework, העבירו `--no-framework-setup`.

</Question>

<Question title="למה intlayer init --interactive נכשל ב-CI או בסוכן AI?">

רשימת הבחירה של `--interactive` צריכה terminal כדי לקרוא את התשובות שלכם, ול-jobs של CI ול-shells של סוכנים אין כזה. הריצו `npx intlayer init` ללא ה-flag, ואז הוסיפו את השלבים שאתם רוצים עם תתי-הפקודות שלהם, כמו `intlayer init ci` או `intlayer init mcp --platform Claude`. על ערכים שמועברים כ-flags אף פעם לא תישאלו.

</Question>

</FAQ>

## הערות

- הפקודה אידמפוטנטית: אפשר להריץ אותה שוב בבטחה, היא מדלגת על מה שכבר מוגדר.
- קובץ תצורה קיים לעולם אינו נדרס.
- קבצי `tsconfig.json` ללא מערך `include` (תצורות מסוג solution עם references) מדולגים.
- הפקודה נכשלת עם שגיאה אם לא נמצא `package.json` בשורש הפרויקט.
