---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "הגירה מ-next-i18next ל-Intlayer"
description: "הגרו אפליקציית Next.js מ-next-i18next ל-Intlayer שלב אחר שלב, החל ממתאם התאימות @intlayer/next-i18next כך ששום דבר לא יישבר."
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - הגירה
  - בינאום
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "קבצי הודעות נקראים באמצעות כלל תוכן במקום התוסף `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "אתחול היסטוריה"
author: aymericzip
---

# הגירה מ-next-i18next ל-Intlayer

## מדוע להגר מ-next-i18next ל-Intlayer?

<AccordionGroup>
<Accordion header="גודל החבילה (Bundle size)">

טענו רק את התוכן שכל עמוד צריך, לא קבצי JSON שלמים. ב-build סטטי של Next.js, הספרייה `next-intlayer` שוקלת **5.2 KiB** ב-gzip, לעומת 21.3 KiB של `next-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md)).

![גודל הספריות ב-gzip ב-build סטטי של Next.js: next-intlayer ‏5.2 KiB, lingui ‏12.2, next-intl ‏13.2, next-i18next ‏21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="תחזוקתיות (Maintainability)">

תוכן מתוחם **מקל על התחזוקה** באפליקציות גדולות: שכפלו או מחקו תיקיית פיצ'ר בלי לעבור על כל codebase התוכן. Intlayer גם **מוקלד במלואו**, כדי לשמור על דיוק התוכן.

ל-Intlayer יש גם את **הפיתוח הפעיל ביותר** באקוסיסטם ה-i18n: תיקונים מהירים, מתאמי framework חדשים באופן קבוע ו-core API שמשתפר לפי משוב מהפרודקשן.

</Accordion>
<Accordion header="סוכני AI">

תוכן שנמצא ליד הרכיב **מצמצם את ההקשר** ש-LLMs צריכים. **CLI** לבדיקת תרגומים חסרים, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)** ו-**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)** משפרים גם את חוויית הפיתוח עם סוכני AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)

</Accordion>
<Accordion header="אוטומציה">

השתמשו באוטומציה לתרגום בצינור ה-CI/CD שלכם באמצעות ה-LLM לבחירתכם בעלות ספק ה-AI שלכם. Intlayer מציעה גם **מהדר (compiler)** לאוטומציה של חילוץ תוכן, לצד [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) המסייעת **לתרגם ברקע**.

- [פלטפורמת ווב](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
<Accordion header="ביצועים">

חיבור קובצי JSON מסיביים לרכיבים עלול להוביל לבעיות ביצועים ותגובתיות. Intlayer מבצעת אופטימיזציה של טעינת התוכן בזמן ה-build.

</Accordion>
<Accordion header="הרחבה לעבודה עם אנשי צוות שאינם מפתחים">

**[עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) באירוח עצמי** ו-**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)** מאפשרים למתרגמים, קופירייטרים וחברי צוות לנהל תוכן רב-לשוני **בזמן אמת**. אפשר לאחסן תוכן מקומית, מרחוק או בשניהם.

- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## אסטרטגיות הגירה

מכיוון ש-`next-i18next` עוטפת את `react-i18next` ואת `i18next` מתחת למכסה המנוע, ישנן שתי אסטרטגיות משלימות להגירה ל-Intlayer:

1. **מתאם תאימות (מומלץ לאפליקציות קיימות)**: התקינו את `@intlayer/next-i18next`, `@intlayer/react-i18next` ואת `@intlayer/i18next`. חבילות אלו חושפות את **אותו ה-API בדיוק** כמו מקבילותיהן, אך מאצילות את כל עבודת התרגום ל-Intlayer מתחת למכסה המנוע. אתם שומרים על קריאות ה-`useTranslation`, `appWithTranslation`, `serverSideTranslations` הקיימות שלכם, ועל ניתוב ה-Pages ב-Next.js ללא שינוי, השינוי היחיד הוא האתחול.

2. **הגירה מלאה**: החלפה הדרגתית של ממשקי ה-API של `next-i18next` ב-hooks הטבעיים של Intlayer (`useIntlayer`) ומיקום משותף של תוכן בקובצי `.content.ts` לצד הרכיבים שלכם.

מדריך זה מכסה תחילה את **אסטרטגיה 1** (מתאם תאימות מיידי), ולאחר מכן עובר על ההגירה המלאה האופציונלית.

## תוכן עניינים

<TOC/>

## הגירה מהירה

השלבים הבאים הם המינימום הנדרש כדי להפעיל את אפליקציית ال-Pages Router הקיימת שלכם ב-Next.js על Intlayer ללא שינויי קוד בדפים וברכיבים שלכם.

<Steps>
<Step number={1} title="התקנה מהירה עם `intlayer init`">

הריצו את הפקודה `init` בתיקיית השורש של הפרויקט:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

היא מזהה את `next-i18next` ומחברת את Intlayer מאחוריה, בלי לשנות את הקומפוננטות שלכם:

- מתקינה את Intlayer ואת המתאמים `@intlayer/next-i18next`, `@intlayer/react-i18next` ו-`@intlayer/i18next`
- מעבירה את `next-i18next` ל-`devDependencies`, כי המתאם תופס את מקומה ב-bundle
- יוצרת את `intlayer.config.ts` עם [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) שמצביע על קבצי ההודעות הקיימים שלכם
- עוטפת את `next.config.ts` בפלאגין המתאם
- לא נוגעת ב-routes, ב-providers וב-layouts שלכם

עם `--interactive`, אפשר גם להוסיף כלים אופציונליים: תרגום באמצעות AI, workflows של GitHub Actions, skills לסוכנים, שרת MCP, תוסף VS Code ו-Studio.

> סוכני AI ו-jobs של CI לא יכולים לענות על שאלות בטרמינל: הריצו `npx intlayer init` בלי `--interactive`.

הפקודה מדלגת על מה שכבר מוגדר, כך שאפשר להריץ אותה שוב בבטחה. לכל האפשרויות ופקודות המשנה, ראו את [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md).

- [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)

אם הרצתם `init`, שלבים 2 עד 4 כבר בוצעו: בדקו את הקבצים שנוצרו כדי להשלים את המיגרציה המהירה.

</Step>
<Step number={2} title="התקנת חבילות Intlayer">

התקינו את חבילות הליבה של Intlayer ואת מתאמי התאימות:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> השאירו את `next-i18next`, את `react-i18next` ואת `i18next` מותקנות: המתאמים מצהירים עליהן כ-peer dependencies ומשתמשים בטיפוסים שלהן (`devDependencies` מספיק).

</Step>
<Step number={3} title="הגדרת Intlayer">

הפקודה `intlayer init` יוצרת קובץ `intlayer.config.ts` ראשוני. עדכנו אותו כך שיתאים לשפות הקיימות שלכם והפנו כלל תוכן לקבצי ההודעות של `next-i18next` (בדרך כלל ב-`public/locales`):

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // הוסיפו את כל השפות הקיימות שלכם כאן
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // תואם לתחביר ה-placeholders של i18next: {{name}}
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** ממפה שפה ו-namespace (`key`) לנתיב של קובץ ה-JSON שלהם משורש הפרויקט. Intlayer עוקב אחר הקבצים האלה בזמן הפיתוח. האפשרות `format: 'i18next'` מבטיחה שמצייני המקום של `next-i18next` יפוענחו נכון.

</Step>
<Step number={4} title="עדכון תצורת Next.js">

עטפו את קובץ `next.config.ts` (או `.js`) הקיים שלכם ב-`createNextI18nPlugin` מתוך `@intlayer/next-i18next/plugin`. עוטף זה משלב את `withIntlayer` **ומזריק** את הכינויים `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`, כך שקריאות ה-`import { useTranslation } from 'next-i18next'` הקיימות שלכם מנותבות מחדש באופן שקוף בזמן ה-build. אין צורך בשינויי קובצי מקור.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: השאירו את בלוק ה-i18n המובנה שמנתב את השפות
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **השאירו את `next-i18next.config.js` כל עוד `next.config.ts` מייבא ממנו את בלוק `i18n`**: ה-Pages Router מנתב איתו את השפות, והפלאגין קורא מהקובץ את `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` ו-`interpolation.escapeValue`. טעינת המילונים לא דורשת הגדרה: Intlayer מהדרת את כל המילונים ב**זמן build**.
>
> מעדיפים את `withIntlayer` הפשוט מ-`next-intlayer/server`? הוא מהדר את המילונים שלכם אך **אינו** מוסיף את הכינויים עבור `next-i18next` / `react-i18next` / `i18next`. במקרה כזה תצטרכו לשנות את שמות הייבואים ל-`@intlayer/*` ידנית (ראו שלב 5).

</Step>

</Steps>

זה הכל עבור ההגירה המהירה. אפליקציית ה-Next.js שלכם רצה כעת על Intlayer תוך שמירה על כל קריאות ה-`useTranslation`, `serverSideTranslations` ו-`appWithTranslation` שלמות.

> **מפתחות תרגום מוקלדים.** אחרי שהמילונים מקומפלים, ייבאו את `useTranslation` מ-`@intlayer/next-i18next` ואת מופע ה-i18next שלכם (עבור `getFixedT`) מ-`@intlayer/i18next` (ראו שלב 5) כדי שיוקלדו לפי התוכן שלכם: ה-IDE משלים מפתחות, ונתיבים לא תקינים הם שגיאות TypeScript בזמן ה-build. ייבואים מ-`next-i18next` / `react-i18next` / `i18next` שלא שונו שומרים על הטיפוסים של הספרייה המקורית. אין צורך בהגדרה נוספת.
>
> ```tsx
> // Pages Router, 'about' הוא מפתח מילון רשום
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ השלמה אוטומטית
> t("does.not.exist"); // ✗ שגיאת TypeScript
>
> // getStaticProps / getServerSideProps (מופע i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ עם בדיקת טיפוסים
> ```

## הגירה מלאה

השלבים הבאים הם אופציונליים וניתן לבצע אותם בהדרגה. הם פותחים את מלוא סט התכונות של Intlayer: עורך ויזואלי, Intlayer Studio, קובצי תוכן עם טיפוסים, תרגום מבוסס AI ועוד.

<Steps>
<Step number={5} title="שינוי שמות ייבוא מפורש (אופציונלי)" isOptional={true}>

תוסף Intlayer כבר מטפל בכינויים ברמת ה-bundler. אם אתם מעדיפים להפוך את התלות למפורשת בקובצי המקור שלכם, תוכלו לשנות את שמות הייבוא ידנית:

| לפני                                                                           | אחרי                                                              |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

אלו הם **תחליפים ישירים**, אין צורך בשינויים בחתימות הקריאה, בארגומנטים או בטיפוסי ההחזרה.

</Step>
<Step number={6} title="הפעלת אוטומציית תרגום מבוססת AI" isOptional={true}>

לאחר ש-Intlayer מחוברת, השתמשו ב-CLI שלה כדי להשלים תרגומים חסרים באופן אוטומטי:

```bash packageManager="npm"
# בדיקת תרגומים חסרים (הוסיפו ל-CI)
npx intlayer test

# השלמת תרגומים חסרים באמצעות AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

הוסיפו את תצורת ה-AI לקובץ `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> עיינו ב[תיעוד ה-CLI של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md) עבור כל האפשרויות הזמינות.

- [תיעוד ה-CLI של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)

</Step>

</Steps>

## מה ניתן למחוק לאחר ההגירה

לאחר שמתאם התאימות פועל, ניתן להסיר את קוד ה-boilerplate הבא של `next-i18next`:

| קובץ / דפוס                                 | מדוע אין בו צורך יותר                                                                                                      |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                    | טעינת המילונים עוברת ל-`intlayer.config.ts`. השאירו את הקובץ עבור בלוק הניתוב `i18n` או אפשרויות runtime כמו `fallbackNS`. |
| `next-i18next` מתוך `package.json`          | העבירו ל-`devDependencies`: `@intlayer/next-i18next` תופסת את מקומה ב-bundle, אבל עדיין מצהירה עליה כ-peer dependency.     |
| חבילות שפה ב-JSON (`public/locales/*.json`) | חבילות ה-JSON נחוצות רק כל עוד כלל התוכן קורא אותן. אחרי המעבר לקבצי `.content.ts`, אפשר למחוק את תיקיית ה-JSON.           |

מעבר לכך, Intlayer **מגלה כל קובץ `.content.ts` ו-`.content.json`** ב-codebase שלכם (בכל מקום בפרויקט, למעט `node_modules` ותוצרי build). שימו `my-component.content.ts` ליד `MyComponent.tsx` והוא ייקלט בזמן ה-build: בלי הגדרות, ייבוא, רישום או אינדקס מרכזי.

## הגדרת TypeScript

Intlayer משתמשת ב-module augmentation כדי לספק השלמה אוטומטית (intellisense) מלאה ב-TypeScript עבור מפתחות התרגום שלכם. ודאו שקובץ `tsconfig.json` שלכם כולל את הטיפוסים שנוצרו אוטומטית:

```json5 fileName="tsconfig.json"
{
  // ... תצורות ה-TypeScript הקיימות שלכם
  "include": [
    // ... תצורות ה-TypeScript הקיימות שלכם
    ".intlayer/**/*.ts", // הכללת הטיפוסים שנוצרו אוטומטית
  ],
}
```

## הגדרת Git

הוסיפו את התיקייה שנוצרה על ידי Intlayer לקובץ `.gitignore` שלכם:

```plaintext fileName=".gitignore"
# התעלמות מקבצים שנוצרו על ידי Intlayer
.intlayer
```

## שאלות נפוצות

<FAQ>

<Question title="האם אפשר לעבור מ-next-i18next בלי לעבור ל-App Router?">

כן. שמרו על ה-Pages Router, על `getStaticProps` ועל `appWithTranslation`, ועטפו את `next.config.ts` ב-`createNextI18nPlugin()`. כתובות ה-URL לפי locale נשארות זהות, כי בלוק ה-`i18n` המובנה של Next.js עדיין מנתב אותן. מעבר ל-App Router הוא פרויקט נפרד שאפשר לתכנן אחר כך.

</Question>

<Question title="האם עדיין צריך serverSideTranslations אחרי המעבר מ-next-i18next?">

אפשר להשאיר את הקריאות במקומן. גרסת ה-adapter כבר לא טוענת קובצי JSON: היא מחזירה את מבנה ה-props ש-`appWithTranslation` מצפה לו, ומחילה config override אם תעבירו אחד. בזמן פיתוח היא רושמת ב-log שהקריאה חסרת שימוש עם Intlayer. דפים חדשים לא צריכים אותה כדי לקבל את המילונים שלהם.

</Question>

<Question title="האם next-i18next.config.js עדיין עובד אחרי המעבר ל-Intlayer?">

חלקית. התוסף קורא ממנו את `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` ו-`interpolation.escapeValue`, וה-Pages Router עדיין משתמש בבלוק ה-`i18n` שלו. טעינת ההודעות עוברת ל-`intlayer.config.ts`, לכן הצהירו שם על אותם locales והפנו content rule אל `public/locales`.

</Question>

</FAQ>

## להעמקה נוספת

- [עורך ויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [הרחבת VS Code עבור Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [Intlayer עם Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_page_router.md)
