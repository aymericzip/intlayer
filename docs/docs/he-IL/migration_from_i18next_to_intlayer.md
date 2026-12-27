---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "הגירה מ-i18next ל-Intlayer"
description: "הגרו אפליקציית JavaScript או TypeScript מ-i18next ל-Intlayer שלב אחר שלב, החל ממתאם התאימות @intlayer/i18next כך ששום דבר לא יישבר."
keywords:
  - i18next
  - intlayer
  - הגירה
  - בינאום
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "קבצי הודעות נקראים באמצעות כלל תוכן במקום התוסף `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "אתחול היסטוריה"
author: aymericzip
---

# הגירה מ-i18next ל-Intlayer

## מדוע להגר מ-i18next ל-Intlayer?

<AccordionGroup>
<Accordion header="גודל החבילה (Bundle size)">

טענו רק את התוכן שכל עמוד צריך, לא קבצי JSON שלמים. Intlayer מסייעת **להפחית את גודל ה-bundle והדפים שלכם בעד 50%**.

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

קיימות שתי אסטרטגיות משלימות להגירה מ-`i18next` ל-Intlayer:

1. **מתאם תאימות (מומלץ לאפליקציות קיימות)**: התקינו את `@intlayer/i18next`. חבילה זו חושפת את **אותו ה-API בדיוק** כמו `i18next`, אך מאצילה את כל עבודת התרגום ל-Intlayer מתחת למכסה המנוע. אתם שומרים על קריאות ה-`i18next.t()`, `i18next.changeLanguage()` ו-`createInstance()` הקיימות שלכם, והשינוי היחיד הוא נתיב הייבוא והאתחול.

2. **הגירה מלאה**: החלפה הדרגתית של ממשקי ה-API של `i18next` בכלים הטבעיים של Intlayer ומיקום משותף של תוכן בקובצי `.content.ts`.

מדריך זה מכסה תחילה את **אסטרטגיה 1** (מתאם תאימות מיידי), ולאחר מכן עובר על ההגירה המלאה האופציונלית.

## תוכן עניינים

<TOC/>

## הגירה מהירה

השלבים הבאים הם המינימום הנדרש כדי להפעיל את אפליקציית ה-`i18next` הקיימת שלכם על Intlayer ללא שינויי קוד.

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

היא מזהה את `i18next` ומחברת את Intlayer מאחוריה, בלי לשנות את הקומפוננטות שלכם:

- מתקינה את Intlayer ואת המתאם `@intlayer/i18next`
- מעבירה את `i18next` ל-`devDependencies`, כי המתאם תופס את מקומה ב-bundle
- יוצרת את `intlayer.config.ts` עם [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) שמצביע על קבצי ההודעות הקיימים שלכם
- מוסיפה את `i18nextVitePlugin` ל-`vite.config.ts`
- לא נוגעת ב-routes, ב-providers וב-layouts שלכם

עם `--interactive`, אפשר גם להוסיף כלים אופציונליים: תרגום באמצעות AI, workflows של GitHub Actions, skills לסוכנים, שרת MCP, תוסף VS Code ו-Studio.

> סוכני AI ו-jobs של CI לא יכולים לענות על שאלות בטרמינל: הריצו `npx intlayer init` בלי `--interactive`.

הפקודה מדלגת על מה שכבר מוגדר, כך שאפשר להריץ אותה שוב בבטחה. לכל האפשרויות ופקודות המשנה, ראו את [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md).

- [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)

אם הרצתם `init`, שלבים 2 עד 4 כבר בוצעו: בדקו את הקבצים שנוצרו כדי להשלים את המיגרציה המהירה.

</Step>
<Step number={2} title="התקנת חבילות Intlayer">

התקינו את חבילות הליבה של Intlayer ואת מתאם התאימות:

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> השאירו את `i18next` מותקנת: המתאם מצהיר עליה כ-peer dependency ומשתמש בטיפוסים שלה (`devDependencies` מספיק).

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
      // תואם לתחביר ה-placeholders של i18next: {{name}}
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
<Step number={4} title="עדכון כינויי ה-Bundler (אופציונלי)">

אם אתם משתמשים ב-bundler (כגון Vite, Webpack, esbuild), תוכלו להזריק כינוי מודול (module alias) כך ש-`import ... from 'i18next'` ייפתר אוטומטית ל-`@intlayer/i18next`. הדבר מבטל את הצורך לשנות ייבואים ידנית בבסיס הקוד שלכם.

**עבור Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` עוטף את התוסף `intlayer()` של `vite-intlayer` ומוסיף את הכינוי `i18next` → `@intlayer/i18next` עבורכם. שימוש בתוסף הרגיל `intlayer()` מ-`vite-intlayer` מהדר מילונים אך **אינו** מוסיף את הכינוי הזה. במקרה כזה תצטרכו לשנות את שמות הייבואים ל-`@intlayer/i18next` ידנית (ראו את השלב הבא).

</Step>

</Steps>

זה הכל עבור ההגירה המהירה. האפליקציה שלכם רצה כעת על Intlayer תוך שמירה על כל ייבוא וממשק API של `i18next` ללא פגע.

## הגירה מלאה

השלבים הבאים הם אופציונליים וניתן לבצע אותם בהדרגה. הם פותחים את מלוא סט התכונות של Intlayer: עורך ויזואלי, Intlayer Studio, קובצי תוכן עם טיפוסים, תרגום מבוסס AI ועוד.

<Steps>
<Step number={5} title="שינוי שמות ייבוא מפורש (אופציונלי)" isOptional={true}>

אם אתם מעדיפים להפוך את התלות למפורשת בקובצי המקור שלכם, או אם אינכם משתמשים בתוסף bundler לכינויי ייבוא, תוכלו לשנות את שמות הייבוא ידנית:

| לפני                                       | אחרי                                                 |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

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

לאחר שמתאם התאימות פועל, ניתן להסיר את קוד ה-boilerplate הבא של `i18next`:

| קובץ / דפוס                          | מדוע אין בו צורך יותר                                                                                                                     |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| קריאות `i18next.init()`              | Intlayer מאתחלת הכל אוטומטית; אין שלב טעינה בזמן ריצה. השאירו קריאה שמגדירה אפשרויות כמו `defaultNS` או `interpolation`: המתאם מחיל אותן. |
| `i18next.use(...)`                   | Intlayer אינה משתמשת בתוספים, backends או גלאי שפה של i18next.                                                                            |
| חבילות שפה ב-JSON (`locales/*.json`) | חבילות ה-JSON נחוצות רק כל עוד כלל התוכן קורא אותן. אחרי המעבר לקבצי `.content.ts`, אפשר למחוק את תיקיית ה-JSON.                          |

מעבר לכך, Intlayer **מגלה כל קובץ `.content.ts` ו-`.content.json`** ב-codebase שלכם (בכל מקום בפרויקט, למעט `node_modules` ותוצרי build). שימו `my-component.content.ts` ליד `my-component.ts` והוא ייקלט בזמן ה-build: בלי הגדרות, ייבוא, רישום או אינדקס מרכזי.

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

<Question title="מה מחליף את i18next-browser-languagedetector ואת i18next-http-backend אחרי המעבר?">

אין צורך לטעון שום דבר דרך HTTP: Intlayer מקמפל את המילונים בזמן ה-build. זיהוי שפה שונה. ה-instance של `@intlayer/i18next` מתחיל עם `lng`, או עם ה-`defaultLocale` שלכם, ואינו מריץ detector. קראו את ה-locale של המבקר בעצמכם והעבירו אותו ל-`i18next.changeLanguage()`.

</Question>

<Question title="למה ה-resources שמועברים ל-i18next.init() מתעלמים מהם אחרי המעבר?">

ה-adapter קורא הודעות מהמילונים המקומפלים של Intlayer, ולכן `resources` שניתנים ל-`init()` או ל-`createInstance()` מתעלמים מהם ומודפסת אזהרה. הפנו content rule לקובצי ה-JSON שהזינו את `resources`, ואז הסירו את האפשרות. שמרו את שאר הקריאה ל-`init()`, כמו `defaultNS` או `interpolation`.

</Question>

<Question title="איך namespaces של i18next ממופים למילוני Intlayer?">

namespace אחד הופך למילון אחד, כך ש-`t('common:title')` קורא את השדה `title` של המילון `common`. עם קובץ אחד לכל namespace, השתמשו בנתיב כמו `./src/locales/{{locale}}/{{key}}.json`. כשכל ה-namespaces הם מפתחות ברמה הראשונה של קובץ אחד לכל locale, השאירו `splitKeys: true`. ראו [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md).

</Question>

<Question title="האם אפשר להעביר backend של Node.js מ-i18next בלי bundler?">

כן. אין bundler שייצר aliases ל-imports, לכן שנו `from 'i18next'` ל-`from '@intlayer/i18next'` בקובצי השרת, והריצו `npx intlayer build` לפני הפעלת השרת כדי שהמילונים יתקיימו. ב-request handlers, `i18next.getFixedT(locale)` מגביל את השפה לבקשה אחת.

</Question>

</FAQ>

## להעמקה נוספת

- [עורך ויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [הרחבת VS Code עבור Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
