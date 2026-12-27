---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "הגירה מ-next-intl ל-Intlayer"
description: "הגרו אפליקציית Next.js מ-next-intl ל-Intlayer שלב אחר שלב, החל ממתאם התאימות @intlayer/next-intl כך ששום דבר לא יישבר."
keywords:
  - next-intl
  - intlayer
  - הגירה
  - בינאום
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "קבצי הודעות נקראים באמצעות כלל תוכן במקום התוסף `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "אתחול היסטוריה"
author: aymericzip
---

# הגירה מ-next-intl ל-Intlayer

## מדוע להגר מ-next-intl ל-Intlayer?

<AccordionGroup>
<Accordion header="גודל החבילה (Bundle size)">

טענו רק את התוכן שכל עמוד צריך, לא קבצי JSON שלמים. ב-build סטטי של Next.js, הספרייה `next-intlayer` שוקלת **5.2 KiB** ב-gzip, לעומת 13.2 KiB של `next-intl` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md)).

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

## אסטרטגיית הגירה

באפליקציה קיימת, השתמשו ב**מתאם התאימות**. `@intlayer/next-intl` חושף **בדיוק את אותו API** כמו `next-intl`, ו-Intlayer מבצע את עבודת התרגום מאחורי הקלעים.

השאירו את `useTranslations`, `getTranslations`, `NextIntlClientProvider` והשאר: **רק נתיב הייבוא משתנה**, לא חתימות הקריאה, ה-props או מבנה הרכיבים.

בהמשך אפשר להעביר קבצים אחד-אחד לפורמט `.content.ts` העשיר יותר, כדי לקבל את העורך הוויזואלי, Intlayer Studio ותוכן ברמת הרכיב. זה אופציונלי.

## תוכן עניינים

<TOC/>

## הגירה מהירה

השלבים הבאים הם המינימום הנדרש כדי להפעיל את אפליקציית ה-`next-intl` הקיימת שלכם על Intlayer ללא שינויי קוד.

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

היא מזהה את `next-intl` ומחברת את Intlayer מאחוריה, בלי לשנות את הקומפוננטות שלכם:

- מתקינה את Intlayer ואת המתאם `@intlayer/next-intl`
- מעבירה את `next-intl` ל-`devDependencies`, כי המתאם תופס את מקומה ב-bundle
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

התקינו את חבילות הליבה של Intlayer ואת מתאם התאימות `@intlayer/next-intl`:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> השאירו את `next-intl` מותקן: המתאם מצהיר עליו כ-peer dependency ומשתמש בטיפוסים שלו (`devDependencies` מספיק). המתאם מטפל גם ב**ניתוב URL** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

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
      // 'icu' מתאים לתחביר ה-placeholders של ICU ב-next-intl: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** ממפה locale לקובץ ה-JSON שלו, משורש הפרויקט. בפיתוח Intlayer עוקב אחר הקבצים האלה. `format: 'next-intl'` מפענח placeholders של ICU כמו `{name}` ו-`{count, plural, one {# item} other {# items}}`.

> לרשימה המלאה של אפשרויות התצורה, ראו את [תיעוד התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

- [תיעוד תצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

</Step>
<Step number={4} title="הוספת תוסף Intlayer ל-Next.js">

עטפו את תצורת ה-Next.js הקיימת שלכם ב-`createNextIntlPlugin` מתוך `@intlayer/next-intl/plugin`. עוטף זה משלב את `withIntlayer` **ורושם** את הכינויים `next-intl` → `@intlayer/next-intl` עבורכם:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* אפשרויות התצורה הקיימות שלכם */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` עוטף את `withIntlayer`: הוא מזהה **Webpack** או **Turbopack**, עוקב אחר התוכן, מקמפל מילונים ו**מזריק aliases** שמפנים בזמן ה-build את קריאות `import … from 'next-intl'`, כולל `/server`, `/routing`, `/navigation` ו-`/middleware`, אל `@intlayer/next-intl`. אין צורך בשינויי קוד.
>
> עם `withIntlayer` הרגיל מ-`next-intlayer/server` המילונים מתקמפלים, אבל ה-aliases של `next-intl` **לא** נוספים: שנו את הייבואים בעצמכם (שלב 5).

> **אין יותר צורך ב-`getRequestConfig` או `loadMessages`.** Intlayer מקמפל את כל המילונים **בזמן ה-build**, כך שאפשר למחוק את `src/i18n.ts` שטען חבילות JSON בכל בקשה (השאירו רק את חלקי הניתוב אם אתם עדיין משתמשים ב-`createNavigation`).

</Step>

</Steps>

זה הכל עבור ההגירה המהירה. האפליקציה שלכם רצה כעת על Intlayer תוך שמירה על כל ייבוא וממשק API של `next-intl` ללא שינוי.

> **מפתחות תרגום מוקלדים.** אחרי שהמילונים מקומפלים, ייבאו את `useTranslations` מ-`@intlayer/next-intl` ואת `getTranslations` מ-`@intlayer/next-intl/server` (ראו שלב 5) כדי שיוקלדו לפי התוכן שלכם: ה-IDE משלים מפתחות, ונתיבים לא תקינים הם שגיאות TypeScript בזמן ה-build. ייבואים מ-`next-intl` שלא שונו שומרים על הטיפוסים של הספרייה המקורית. אין צורך בהגדרה נוספת.
>
> ```tsx
> // רכיב Client, 'about' הוא מפתח מילון רשום
> const t = useTranslations("about");
> t("counter.label"); // ✓ השלמה אוטומטית
> t("does.not.exist"); // ✗ שגיאת TypeScript
>
> // רכיב Server
> const t = await getTranslations("about");
> t("counter.label"); // ✓ עם בדיקת טיפוסים
> ```

## הגירה מלאה

השלבים הבאים הם אופציונליים וניתן לבצע אותם בהדרגה. הם פותחים את מלוא סט התכונות של Intlayer: עורך ויזואלי, Intlayer Studio, קובצי תוכן עם טיפוסים, תרגום מבוסס AI ועוד.

<Steps>
<Step number={5} title="שינוי שמות ייבוא מפורש (אופציונלי)" isOptional={true}>

`createNextIntlPlugin()` כבר יוצר ב-bundler את ה-alias `next-intl` → `@intlayer/next-intl`. כדי שהתלות תהיה מפורשת בקוד (ולהשתמש בתוסף `withIntlayer` הרגיל), שנו את הייבואים:

| לפני                                                  | אחרי                                                            |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> גם לייבואי הניתוב יש גרסאות במתאם, שנו אותם באותה דרך. `createMiddleware` קורא את ה-locales מ-`intlayer.config.ts` ומתעלם מהארגומנט שלו:
>
> ```ts
> // גרסאות המתאם לייבואי הניתוב של next-intl
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `defineRouting` מתוך `@intlayer/next-intl/routing` ממזג אוטומטית את הגדרות ה-locales מ-`intlayer.config.ts` שלכם.

</Step>
<Step number={6} title="הפעלת אוטומציית תרגום מבוססת AI" isOptional={true}>

לאחר ש-Intlayer מחוברת, תוכלו להשתמש ב-CLI שלה כדי להשלים תרגומים חסרים באופן אוטומטי באמצעות ה-LLM לבחירתכם:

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

הוסיפו `OPENAI_API_KEY` (או את מפתח הספק המועדף עליכם) לקובץ ה-`.env` שלכם, ולאחר מכן הרחיבו את `intlayer.config.ts`:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

לאחר ש-`@intlayer/next-intl` פועלת, ניתן להסיר את קוד ה-boilerplate הבא של `next-intl`:

| קובץ / דפוס                                       | מדוע אין בו צורך יותר                                                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `src/i18n.ts` → ייצוא `getRequestConfig`          | Intlayer מהדרת מילונים בזמן build; אין טעינת הודעות לכל בקשה. שמרו את הקובץ רק אם הוא מייצא גם פונקציות ניתוב של `createNavigation`. |
| קריאת `loadMessages()` / `getMessages()` ב-layout | ה-`NextIntlClientProvider` מ-`@intlayer/next-intl` קורא מהפלט המהודר; אין צורך ב-prop של `messages`.                                 |
| ייבואי `locales/{locale}/*.json` ב-layout         | חבילות ה-JSON נחוצות רק כל עוד כלל התוכן קורא אותן. אחרי המעבר לקבצי `.content.ts`, אפשר למחוק את תיקיית ה-JSON.                     |

מעבר לכך, Intlayer **מגלה כל קובץ `.content.ts` ו-`.content.json`** ב-codebase שלכם (בכל מקום בפרויקט, למעט `node_modules` ותוצרי build). שימו `about.content.ts` ליד `about/page.tsx` והוא ייקלט בזמן ה-build: בלי הגדרות, ייבוא, רישום או אינדקס מרכזי.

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

<Question title="האם כתובות ה-URL שלי ישתנו כשאעבור מ-next-intl ל-Intlayer?">

ייתכן. ה-middleware ו-APIs הניווט של ה-adapter פועלים לפי `routing.mode` ב-`intlayer.config.ts`. ברירת המחדל שלו, `'prefix-no-default'`, תואמת ל-`localePrefix: 'as-needed'`. ב-next-intl ברירת המחדל היא `'always'`, לכן הגדירו `mode: 'prefix-all'` כדי לשמור על `/en/about`. השתמשו ב-`'no-prefix'` עבור `'never'`.

</Question>

<Question title="למה הפניות ה-locale של next-intl הפסיקו לעבוד אחרי הרצת intlayer init?">

בתצורה חדשה לאפליקציה שכבר יש בה ספריית i18n, `intlayer init` כותב `routing.enableProxy: false`. ה-`createMiddleware` של ה-adapter משתמש ב-proxy של Intlayer, שמעביר אז כל בקשה הלאה. הסירו את השורה, או הגדירו אותה כ-`true`:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="איך מעבירים pathnames מתורגמים מ-next-intl?">

העבירו אותם ל-`routing.rewrite`. ה-adapter מקבל `pathnames` לתאימות API אבל לא מחיל אותם. הצהירו על כל נתיב מתורגם עם `nextjsRewrite` מתוך `intlayer/routing`, תוך שימוש במקטע `[locale]` בדפוסים שלכם. ראו [שכתוב URL מותאם אישית](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/custom_url_rewrites.md).

</Question>

<Question title="האם המבקרים שומרים על השפה ששמרו אחרי מעבר מ-next-intl?">

לא כברירת מחדל. next-intl שומר את הבחירה ב-cookie `NEXT_LOCALE`, ואילו Intlayer קורא את `INTLAYER_LOCALE`. ה-middleware של ה-adapter עדיין כותב את `NEXT_LOCALE`, אבל כדי לקרוא cookies קיימים, ציינו אותו בתצורת האחסון: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## להעמקה נוספת

- [עורך ויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [הרחבת VS Code עבור Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [Intlayer עם Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)
