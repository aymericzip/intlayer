---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "הגירה מ-@nuxtjs/i18n ל-Intlayer"
description: "הגרו אפליקציית Nuxt מ-@nuxtjs/i18n ל-Intlayer שלב אחר שלב, החל ממתאם התאימות @intlayer/nuxtjs-i18n כך ששום דבר לא יישבר."
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - הגירה
  - בינאום
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "קבצי הודעות נקראים באמצעות כלל תוכן במקום התוסף `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "אתחול היסטוריה"
author: aymericzip
---

# הגירה מ-@nuxtjs/i18n ל-Intlayer

## מדוע להגר מ-@nuxtjs/i18n ל-Intlayer?

<AccordionGroup>
<Accordion header="גודל החבילה (Bundle size)">

טענו רק את התוכן שכל דף צריך, לא קובצי JSON שלמים. Intlayer מסייעת **להפחית את גודל ה-bundle והדפים שלכם בעד 50%**.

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

מכיוון ש-`@nuxtjs/i18n` מופעלת על ידי `vue-i18n` מתחת למכסה המנוע, קיימות שתי אסטרטגיות משלימות להגירה ל-Intlayer:

1. **מתאם תאימות (מומלץ לאפליקציות קיימות)**: התקינו את `@intlayer/nuxtjs-i18n`, הכולל את `@intlayer/vue-i18n` ואת `nuxt-intlayer`. הוא חושף את **אותו ה-API** כמו `@nuxtjs/i18n`, אך מתרגם באמצעות Intlayer. ה-`$t`, `useI18n()` והניתוב של Nuxt נשארים ללא שינוי; רק המודול מתחלף.

2. **הגירה מלאה**: החלפה הדרגתית של ממשקי ה-API של `@nuxtjs/i18n` ב-hooks הטבעיים של Intlayer (`useIntlayer`) ומיקום משותף של תוכן בקובצי `.content.ts` לצד הרכיבים שלכם.

מדריך זה מכסה תחילה את **אסטרטגיה 1** (מתאם תאימות מיידי), ולאחר מכן עובר על ההגירה המלאה האופציונלית.

## תוכן עניינים

<TOC/>

## הגירה מהירה

השלבים הבאים הם המינימום הנדרש כדי להפעיל את אפליקציית ה-Nuxt הקיימת שלכם על Intlayer ללא שינויי קוד ברכיבים שלכם.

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

היא מזהה את `@nuxtjs/i18n` ומחברת את Intlayer מאחוריה, בלי לשנות את הקומפוננטות שלכם:

- מתקינה את Intlayer ואת המתאם `@intlayer/nuxtjs-i18n`
- מעבירה את `@nuxtjs/i18n` ל-`devDependencies`, כי המתאם תופס את מקומה ב-bundle
- יוצרת את `intlayer.config.ts` עם [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) שמצביע על קבצי ההודעות הקיימים שלכם
- מוסיפה את המודול `@intlayer/nuxtjs-i18n` ל-`nuxt.config.ts`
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
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` כולל את `nuxt-intlayer` ואת `@intlayer/vue-i18n`. אפשר להשאיר את `@nuxtjs/i18n` מותקן (`devDependencies`) לאחר שמסירים אותו מתצורת Nuxt.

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
      // מתאים לתחביר ה-placeholders של vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** ממפה שפה לנתיב של קובץ ה-JSON שלה משורש הפרויקט. Intlayer עוקב אחר הקבצים האלה בזמן הפיתוח. האפשרות `format: 'vue-i18n'` מבטיחה שמצייני המקום של `vue-i18n` יפוענחו נכון.

</Step>
<Step number={4} title="עדכון תצורת Nuxt">

החליפו את המודול `@nuxtjs/i18n` ב-`@intlayer/nuxtjs-i18n` בקובץ `nuxt.config.ts`. הוא מתקין את `nuxt-intlayer`, מספק את `$t` ואת `<NuxtLinkLocale>`, מייבא אוטומטית את `useI18n()`, `useLocalePath()` ושאר ה-composables, ויוצר את ה-alias `#i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // מחליף את "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **אין תצורת i18n לתחזק.** המילונים מקומפלים **בזמן ה-build**. השפות, שפת ברירת המחדל והניתוב מגיעים מ-`intlayer.config.ts` (`routing.mode` מחליף את `strategy`); מפתח `i18n` שנשאר מתעלמים ממנו.

</Step>

</Steps>

זה הכל עבור ההגירה המהירה. אפליקציית ה-Nuxt שלכם רצה כעת על Intlayer תוך שמירה על כל `$t` ו-`useI18n()` שלמים.

## הגירה מלאה

השלבים הבאים הם אופציונליים וניתן לבצע אותם בהדרגה. הם פותחים את מלוא סט התכונות של Intlayer: עורך ויזואלי, Intlayer Studio, קובצי תוכן עם טיפוסים, תרגום מבוסס AI ועוד.

<Steps>
<Step number={5} title="שינוי שמות ייבוא מפורש (אופציונלי)" isOptional={true}>

המודול יוצר את ה-alias `#i18n` ומייבא אוטומטית את `useI18n()`, אך **לא** יוצר alias ל-`vue-i18n`. אם הקוד שלכם מייבא מ-`vue-i18n`, שנו את הייבואים האלה:

| לפני                                 | אחרי                                           |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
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

לאחר שמתאם התאימות פועל, ניתן להסיר את קוד ה-boilerplate הבא:

| קובץ / דפוס                          | מדוע אין בו צורך יותר                                                                                            |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| תצורות `i18n` ב-`nuxt.config.ts`     | המודול מתעלם מהן: השפות, שפת ברירת המחדל והניתוב מגיעים מ-`intlayer.config.ts`.                                  |
| `@nuxtjs/i18n` מתוך `package.json`   | מוחלף ב-`@intlayer/nuxtjs-i18n`. רק peer dependency אופציונלי, בשביל הטיפוסים.                                   |
| חבילות שפה ב-JSON (`locales/*.json`) | חבילות ה-JSON נחוצות רק כל עוד כלל התוכן קורא אותן. אחרי המעבר לקבצי `.content.ts`, אפשר למחוק את תיקיית ה-JSON. |

מעבר לכך, Intlayer **מגלה כל קובץ `.content.ts` ו-`.content.json`** ב-codebase שלכם (כברירת מחדל בכל מקום בפרויקט, למעט `node_modules` ותוצרי build). שימו `my-component.content.ts` ליד `MyComponent.vue` והוא ייקלט בזמן ה-build: בלי הגדרות, ייבוא, רישום או אינדקס מרכזי.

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

מודול Nuxt כבר מוסיף אותם ל-tsconfig ש-Nuxt מייצר.

## הגדרת Git

הוסיפו את התיקייה שנוצרה על ידי Intlayer לקובץ `.gitignore` שלכם:

```plaintext fileName=".gitignore"
# התעלמות מקבצים שנוצרו על ידי Intlayer
.intlayer
```

## שאלות נפוצות

<FAQ>

<Question title="איך ממירים את האפשרות strategy של @nuxtjs/i18n ל-Intlayer?">

הגדירו `routing.mode` ב-`intlayer.config.ts`: `prefix_except_default` הופך ל-`'prefix-no-default'` (ברירת המחדל), `prefix` הופך ל-`'prefix-all'` ו-`no_prefix` הופך ל-`'no-prefix'`. אין מקבילה ל-`prefix_and_default`, לכן תכננו הפניות אם אתם מסתמכים עליו.

</Question>

<Question title="האם המבקרים שומרים על העדפת השפה אחרי עזיבת @nuxtjs/i18n?">

לא כברירת מחדל. `@nuxtjs/i18n` בדרך כלל שומר אותה ב-cookie `i18n_redirected`, ו-Intlayer קורא את `INTLAYER_LOCALE`. כדי לכבד cookies קיימים, ציינו את שלכם בתצורה: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. השתמשו בשם שלכם אם שיניתם את `cookieKey`.

</Question>

<Question title="האם צריך לשנות את ה-imports של #i18n ושל vue-i18n ב-Nuxt?">

imports של `#i18n` ממשיכים לעבוד: המודול יוצר להם alias, ומבצע auto-import ל-`useI18n()`, `useLocalePath()` ו-`useSwitchLocalePath()`. הוא לא יוצר alias ל-`vue-i18n`, לכן שנו כל import ישיר מ-`vue-i18n` ל-`@intlayer/vue-i18n`.

</Question>

</FAQ>

## להעמקה נוספת

- [עורך ויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [הרחבת VS Code עבור Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [Intlayer עם Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nuxt.md)
- [Intlayer עם Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+vue.md)
