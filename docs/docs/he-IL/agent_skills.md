---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "כישורי סוכן Intlayer עבור סוכני קידוד AI (Agent Skills)"
description: "העניקו לסוכן הקידוד שלכם מבוסס AI כישורי Intlayer: מדריכי הגדרה לתוכן, מטא-דאטה, מפות אתר ו-server actions שהוא יכול לבצע בפרויקט שלכם."
keywords:
  - Intlayer
  - כישורי סוכן
  - סוכן AI
  - בינאום
  - תיעוד
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "היסטוריית גרסאות ראשונית"
author: aymericzip
---

# כישורי סוכן (Agent Skills)

## הגדרה

### שימוש ב-CLI

`intlayer init skills` היא הדרך הקלה ביותר להגדיר agent skills. הפקודה מזהה את הסביבה שלכם ומתקינה את קובצי התצורה שהפלטפורמות שלכם צריכות.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### שימוש ב-SDK של Vercel Skill

```bash
npx skills add aymericzip/intlayer-skills
```

### שימוש בתוסף VS Code של Intlayer

1. פתחו את לוח הפקודות (Command Palette) באמצעות Ctrl+Shift+P או Cmd+Shift+P.
2. הקלידו `Intlayer: Setup AI Agent Skills`.
3. בחרו את הפלטפורמה שבה אתם משתמשים (לדוגמה: `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` ועוד).
4. בחרו את הכישורים (Skills) שברצונכם להתקין (לדוגמה: `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. לחצו על Enter.

## רשימת כישורים (Skills List)

**intlayer-config**

- מלמד את הסוכן את הגדרות ה-i18n של הפרויקט שלכם, כדי שיגדיר במדויק שפות (locales), דפוסי ניתוב ואסטרטגיות fallback.

**intlayer-cli**

- מאפשר לסוכן לנהל תרגומים בעצמו משורת הפקודה: בדיקת תרגומים חסרים, בניית מילונים וסנכרון תוכן.

**intlayer-angular**

- מלמד את הסוכן ליישם דפוסי i18n ריאקטיביים ו-signals לפי שיטות העבודה המומלצות של Angular.

**intlayer-astro**

- מכסה תרגומים בצד השרת ודפוסי ניתוב מקומי ייחודיים ל-Astro.

**intlayer-content**

- מלמד את הסוכן לבנות מילונים עשירים, דינמיים ומתורגמים עם צמתי תוכן כמו ריבוי, תנאים ו-markdown.

**intlayer-next-js**

- מכסה i18n ברכיבי Server ו-Client של Next.js, עם אופטימיזציית SEO וניתוב מקומי.

**intlayer-react**

- מכסה רכיבים ו-hooks דקלרטיביים של i18n בכל סביבה מבוססת React.

**intlayer-preact**

- מלמד את הסוכן לכתוב רכיבי Preact קלים ומתורגמים עם ה-hook `useIntlayer`.

**intlayer-solid**

- מנצל את הריאקטיביות המדויקת של SolidJS לתוכן מקומי בביצועים גבוהים.

**intlayer-svelte**

- מלמד את הסוכן להשתמש ב-Svelte stores ובתחביר אידיומטי לתוכן מקומי ריאקטיבי ובטוח-טיפוסים ביישומי Svelte ו-SvelteKit.

**intlayer-remote-content**

- מאפשר לסוכן לשלב ולנהל תוכן מרוחק, כולל סנכרון חי ותרגום מרוחק דרך Intlayer Studio.

**intlayer-usage**

- מלמד את הסוכן את מבנה הפרויקט ותהליכי הצהרת התוכן היעילים ביותר ל-i18n.

**intlayer-vue**

- מכסה דפוסים של Vue, כולל Composables ותמיכה ב-Nuxt, ליישומי רשת מתורגמים.

**intlayer-compiler**

- הסוכן כותב מחרוזות לתרגום ישירות בקוד שלכם: התוכן מחולץ אוטומטית, בלי קובצי מילון ידניים.

**intlayer-bundle-optimization**

- מלמד את הסוכן להקטין את גודל הבאנדל על ידי הסרת שדות שאינם בשימוש מהמילונים באמצעות `build.purge`, קיצור המפתחות באמצעות `build.minify` ובחירת אופן טעינת המילונים באמצעות `importMode`.

**intlayer-dynamic-dictionaries**

- מלמד את הסוכן לקבץ כמה קובצי תוכן תחת מפתח מילון אחד ולהשתמש ב־`useIntlayer` כדי לבחור פריט מאוסף באמצעות `item` או וריאנט של התוכן באמצעות `variant`.

**intlayer-lit**

- מלמד את הסוכן לתרגם רכיבי אינטרנט של Lit באמצעות ה-ReactiveControllers מסוג `useIntlayer` ו-`useLocale`.

**intlayer-vanilla**

- מאפשר לסוכן לבצע לוקליזציה של דפי JavaScript / TypeScript רגילים באמצעות `vanilla-intlayer`, עם או בלי bundler.

**intlayer-remix**

- מעניק לסוכן את ה-middleware של נתב Remix 3 ואת ה-hooks מסוג `useIntlayer` / `useLocale` ברמת ה-request.

**intlayer-backend**

- מצייד את הסוכן ביכולת לתרגם תגובות שרת ב-Express, Fastify, Hono, NestJS, AdonisJS ו-Elysia באמצעות דפוס משותף אחד של middleware בתוספת `t` / `getIntlayer`.

**intlayer-dev-tools**

- מאפשר לסוכן להגדיר את כלי הפיתוח של Intlayer סביב הקוד שלכם: כללי ESLint עבור מחרוזות מקודדות (hardcoded strings), שרת השפה (Language Server), תוספי VS Code ו-Chrome, שרת ה-MCP ובדיקות תרגום ב-CI/CD.

**intlayer-markdown**

- מלמד את הסוכן להצהיר על תוכן Markdown (`md()`, קובצי `.content.md`, קבצים חיצוניים) ולרנדר אותו באמצעות רכיבי MDX, `MarkdownProvider` גלובלי, Suspense ופענוח בצד השרת.

**intlayer-compat**

- מנחה את הסוכן בתהליך הגירה מ-i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n או Lingui באמצעות מתאמי תאימות (compat adapters) ששומרים על ה-API המקורי, כך שאין צורך לשכתב קריאות תרגום.

**intlayer-database**

- מלמד את הסוכן להגדיר טבלאות רב־לשוניות באמצעות Zod, לקרוא ולכתוב נתונים באמצעות `@intlayer/db`, לתרגם אותם בעזרת Auto Fill ולאפשר למשתמשים לערוך את הרשומות שלהם בדפדפן.

**intlayer-analytics**

- מלמד את הסוכן לעקוב אחר צפיות בדפים והתוכן המוצג באמצעות `@intlayer/analytics`, לעקוב אחר יעדים עם `useTracker` ולקרוא את תוצאות מבחני A/B לכל וריאנט.

**intlayer-feature-flags**

- מלמד את הסוכן להגדיר דגלי תכונות עם טיפוסים ב־`intlayer.config.ts`, לקרוא את הערכים שלהם בכל פריימוורק באמצעות `useFlag` או `getFlag` ולשנות אותם מה־Studio דרך Live Content בלי להריץ שוב את ה־build.

**intlayer-ab-testing**

- מלמד את הסוכן להריץ בדיקת A/B על תוכן או קוד: להגדיר את הניסוי, לכתוב וריאנט לכל קבוצה, למקד מבקרים, למדוד יעדים ולסיים את הבדיקה.

**intlayer-live-content**

- מלמד את הסוכן להגדיר את `intlayer live`, לפרוס אותו ולאתר בו תקלות, כך ששינויים ב־Studio יגיעו לאפליקציה פעילה בלי להריץ שוב את ה־build.

## שאלות נפוצות

<FAQ>

<Question title="אילו סוכני AI לכתיבת קוד יכולים להשתמש ב-Intlayer Agent Skills?">

`intlayer init skills` תומך ב-Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro ועוד. הוא מזהה את הפלטפורמה שלכם כשאפשר. אחרת, ציינו אותה בעצמכם:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="היכן מותקנים ה-skills של Intlayer בפרויקט שלי?">

כל skill הוא תיקייה עם קובץ `SKILL.md`, שממוקמת בתיקיית ה-skills של הסוכן שלכם: `.claude/skills` עבור Claude Code, `.cursor/skills` עבור Cursor, `.windsurf/skills` עבור Windsurf, `.github/skills` עבור GitHub Copilot. בצעו להם commit אם אתם רוצים שהסוכנים של הצוות יפעלו לפי אותן הוראות.

</Question>

<Question title="איך מעדכנים את Intlayer Agent Skills אחרי שדרוג Intlayer?">

הריצו `npx intlayer upgrade`. לצד הגירת החבילות והתצורה, הפקודה מרעננת את ה-skills של Intlayer שכבר מותקנים בפרויקט שלכם וב-workspaces שלו. אפשר גם להריץ שוב `npx intlayer init skills` כדי להוסיף skills שלא בחרתם בפעם הראשונה. ראו את [פקודת upgrade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/upgrade.md).

</Question>

</FAQ>
