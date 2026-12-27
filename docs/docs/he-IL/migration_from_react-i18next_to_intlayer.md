---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "הגירה מ-react-i18next ל-Intlayer"
description: "הגרו אפליקציית React או Next.js מ-react-i18next ל-Intlayer שלב אחר שלב, החל ממתאמי התאימות כך ששום דבר לא יישבר."
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "קבצי הודעות נקראים באמצעות כלל תוכן במקום התוסף `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "אתחול היסטוריה"
author: aymericzip
---

# הגירה מ-react-i18next / i18next ל-Intlayer

## מדוע להגר מ-react-i18next / i18next ל-Intlayer?

<AccordionGroup>
<Accordion header="גודל החבילה (Bundle size)">

טענו רק את התוכן שכל עמוד צריך, לא קבצי JSON שלמים. ב-build סטטי של TanStack Start (React), הספרייה `react-intlayer` שוקלת **4.8 KiB** ב-gzip, לעומת 20.0 KiB של `react-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)).

![גודל הספרייה ב-TanStack Start (React), ב-gzip: ‏4.8 KiB ל-react-intlayer, ‏3.7 ל-lingui, ‏13.0 ל-use-intl ו-20.0 ל-react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

קיימות שתי אסטרטגיות משלימות להגירה מ-`react-i18next` / `i18next` ל-Intlayer:

1. **מתאם תאימות (מומלץ לאפליקציות קיימות)**: התקינו את `@intlayer/react-i18next` (עבור רכיבי React) ו/או את `@intlayer/i18next` (עבור מופע ה-`i18n` המרכזי). חבילות אלו חושפות את **אותו ה-API בדיוק** כמו `react-i18next` / `i18next`, אך מאצילות את כל עבודת התרגום ל-Intlayer מתחת למכסה המנוע. אתם שומרים על קריאות ה-`useTranslation`, `Trans`, `withTranslation`, `i18next.t()` הקיימות שלכם, והשינוי היחיד הוא נתיב הייבוא.

2. **הגירה מלאה**: החלפה הדרגתית של ממשקי ה-API של `react-i18next` ב-hooks הטבעיים של Intlayer (`useIntlayer`, `IntlayerProvider`) ומיקום משותף של תוכן בקובצי `.content.ts` לצד הרכיבים שלכם.

מדריך זה מכסה תחילה את **אסטרטגיה 1** (מתאם תאימות מיידי), ולאחר מכן עובר על ההגירה המלאה האופציונלית.

## תוכן עניינים

<TOC/>

## הגירה מהירה

השלבים הבאים הם המינימום הנדרש כדי להפעיל את אפליקציית ה-`react-i18next` הקיימת שלכם על Intlayer ללא שינויי קוד.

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

היא מזהה את `react-i18next` ומחברת את Intlayer מאחוריה, בלי לשנות את הקומפוננטות שלכם:

- מתקינה את Intlayer ואת המתאמים `@intlayer/react-i18next` ו-`@intlayer/i18next`
- מעבירה את `react-i18next` ל-`devDependencies`, כי המתאם תופס את מקומה ב-bundle
- יוצרת את `intlayer.config.ts` עם [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) שמצביע על קבצי ההודעות הקיימים שלכם
- מוסיפה את פלאגין המתאם ל-`vite.config.ts` או ל-`next.config.ts`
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> השאירו את `react-i18next` ואת `i18next` מותקנות: המתאמים מצהירים עליהן כ-peer dependencies ומשתמשים בטיפוסים שלהן (`devDependencies` מספיק).

</Step>
<Step number={3} title="הגדרת Intlayer">

הפקודה `intlayer init` יוצרת קובץ `intlayer.config.ts` ראשוני. עדכנו אותו כך שיתאים לשפות הקיימות שלכם והפנו כלל תוכן לקבצי ההודעות:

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
      // מתאים לתחביר ה-placeholders של react-i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** ממפה שפה לנתיב של קובץ ה-JSON שלה משורש הפרויקט. Intlayer עוקב אחר הקבצים האלה בזמן הפיתוח. האפשרות `format: 'i18next'` מבטיחה שמצייני מקום כמו `{{name}}` יפוענחו נכון.

</Step>
<Step number={4} title="הוספת תוסף Intlayer ל-Bundler">

עטפו את תצורת ה-bundler הקיימת שלכם בתוסף התאימות. הוא משלב את תוסף הליבה של Intlayer, מחבר מעקב אחר תוכן, ובאופן קריטי, **מזריק כינויי מודולים** כך שקריאות ה-`import … from 'react-i18next'` (ו-`'i18next'`) הקיימות שלכם מנותבות מחדש באופן שקוף ל-`@intlayer/react-i18next` / `@intlayer/i18next` בזמן ה-build. אין צורך בשינויי קובצי מקור.

**עבור Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` עוטף את התוסף `intlayer()` של `vite-intlayer` ומוסיף את הכינויים `react-i18next` / `i18next`. שימוש בתוסף `intlayer()` הפשוט מ-`vite-intlayer` מהדר מילונים אך **אינו** מוסיף כינויים אלו. במקרה כזה תצטרכו לשנות את שמות הייבואים ל-`@intlayer/*` ידנית (ראו שלב 5).

**עבור Next.js:**

אם אתם משתמשים ב-`next-i18next` (שילוב עם Pages Router), התקינו את `@intlayer/next-i18next` ואת `next-intlayer`:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

לאחר מכן הוסיפו את תוסף התאימות לקובץ `next.config.ts` שלכם (הוא מזריק את הכינויים עבור `next-i18next` / `react-i18next` / `i18next`):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* האפשרויות שלכם */};

export default withIntlayer(nextConfig);
```

> **אינכם זקוקים יותר ל-`i18next.init()` או לאתחול ידני של provider.** Intlayer מהדרת את כל המילונים ב**זמן ה-build**, כך שאין שלב טעינה בזמן ריצה. ה-provider בעל הכינוי מטפל באתחול עבורכם.

</Step>

</Steps>

זה הכל עבור ההגירה המהירה. האפליקציה שלכם רצה כעת על Intlayer תוך שמירה על כל ייבוא וממשק API של `react-i18next` שלמים.

> **מפתחות תרגום מוקלדים.** אחרי שהמילונים מקומפלים, ייבאו את `useTranslation` מ-`@intlayer/react-i18next` ואת מופע ה-i18next שלכם (עבור `getFixedT`) מ-`@intlayer/i18next` (ראו שלב 5) כדי שיוקלדו לפי התוכן שלכם: ה-IDE משלים מפתחות, ונתיבים לא תקינים הם שגיאות TypeScript בזמן ה-build. ייבואים מ-`react-i18next` / `i18next` שלא שונו שומרים על הטיפוסים של הספרייה המקורית. אין צורך בהגדרה נוספת.
>
> ```tsx
> // 'about' הוא מפתח מילון רשום ← t() מקבלת רק נתיבי נקודה תקינים
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ השלמה אוטומטית
> t("does.not.exist"); // ✗ שגיאת TypeScript
>
> // בצד השרת (מופע i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ עם בדיקת טיפוסים
> ```

## הגירה מלאה

השלבים הבאים הם אופציונליים וניתן לבצע אותם בהדרגה. הם פותחים את מלוא סט התכונות של Intlayer: עורך ויזואלי, Intlayer Studio, קובצי תוכן עם טיפוסים, תרגום מבוסס AI ועוד.

<Steps>
<Step number={5} title="שינוי שמות ייבוא מפורש (אופציונלי)" isOptional={true}>

תוספי Intlayer כבר מטפלים בכינויים ברמת ה-bundler. אם אתם מעדיפים להפוך את התלות למפורשת בקובצי המקור שלכם, תוכלו לשנות שמות ייבוא ידנית:

| לפני                                               | אחרי                                                         |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

עבור Next.js (`next-i18next`):

| לפני                                                                           | אחרי                                                              |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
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

לאחר שמתאמי התאימות פועלים, ניתן להסיר את קוד ה-boilerplate הבא של `react-i18next` / `i18next`:

| קובץ / דפוס                            | מדוע אין בו צורך יותר                                                                                            |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| קריאות `i18next.init()`                | ה-provider של Intlayer מאתחל הכל אוטומטית; אין שלב טעינה בזמן ריצה.                                              |
| `I18nextProvider` / `initReactI18next` | תוסף Intlayer מטפל בהזרקה ובאתחול מתחת למכסה המנוע.                                                              |
| חבילות שפה ב-JSON (`locales/*.json`)   | חבילות ה-JSON נחוצות רק כל עוד כלל התוכן קורא אותן. אחרי המעבר לקבצי `.content.ts`, אפשר למחוק את תיקיית ה-JSON. |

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

<Question title="איך טוענים תרגומים בטעינה עצלה אחרי המעבר מ-react-i18next?">

כבר אין צורך ב-`i18next-http-backend`, ו-`loadNamespaces()` לא עושה דבר ב-adapter. Intlayer מפצל את התוכן לפי מילון בזמן ה-build. כדי לטעון כל locale לפי דרישה, הגדירו את `dictionary.importMode` ל-`'dynamic'` ב-`intlayer.config.ts`. המצב הדינמי נשען על Suspense, לכן השאירו גבול `<Suspense>` סביב קומפוננטות מתורגמות.

</Question>

<Question title="האם אפשר להשתמש ב-useIntlayer וב-useTranslation של react-i18next באותה אפליקציה?">

כן. אחרי שה-adapter במקומו, שני ה-hooks קוראים מילוני Intlayer, כך שאפשר להעביר קומפוננטה אחת בכל פעם. קומפוננטות קיימות שומרות על `useTranslation`, וחדשות מצהירות על קובץ `.content.ts` וקוראות ל-`useIntlayer` מתוך `react-intlayer`. כשאתם מעבירים namespace, הסירו את רשומות ה-JSON שלו כדי שמקור אחד יצהיר על כל מפתח.

</Question>

<Question title="האם תרגום AI ידרוס את קובצי ה-JSON הקיימים של react-i18next?">

`intlayer fill` רץ במצב `complete` כברירת מחדל: הוא מוסיף את מה שחסר ומשאיר תרגומים קיימים כפי שהם. הוא כותב לקובצי ה-JSON ושומר על סדר המפתחות, הקינון וההזחה. `--mode review` חוזר גם על מפתחות קיימים. ראו את [פקודת `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md).

</Question>

</FAQ>

## להעמקה נוספת

- [עורך ויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [הרחבת VS Code עבור Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [Intlayer עם React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md)
- [Intlayer עם Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)
