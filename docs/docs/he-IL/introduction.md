---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "מדריך התחלה עם Intlayer: בינאום (i18n) עבור כל Framework"
description: "תרגמו אפליקציית Next.js,‏ React,‏ Vue,‏ Svelte,‏ Angular,‏ Astro או backend ב-Node.js עם Intlayer. ראו איך הקוד נראה, ואז פתחו את המדריך של ה-framework שלכם."
keywords:
  - מבוא
  - תחילת עבודה
  - Intlayer
  - אפליקציה
  - חבילות
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריית גרסאות ראשונית"
author: aymericzip
---

# תיעוד

כאן תמצאו את כל מה שדרוש כדי לשלב, להגדיר ולשלוט ב-Intlayer עבור כל צורכי הבינאום (i18n) שלכם, בין אם אתם עובדים עם Next.js, React, Vite, Express או כל סביבת JavaScript אחרת.

## מבוא

### מה זה Intlayer?

Intlayer היא ספריית בינאום (i18n) בקוד פתוח לאפליקציות JavaScript ו-TypeScript. מצהירים על הטקסט של רכיב בקובץ לצידו, בכל השפות, וקוראים אותו עם hook אחד.

Intlayer מספקת בנוסף עורך חזותי אופציונלי המאפשר לערוך ולנהל את התוכן שלכם בקלות.

### דוגמת שימוש

![תיקיית Home שמכילה את הרכיב Home.tsx ואת קובץ התוכן שלו home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

```bash
.
└── components
    └── Home
        ├── home.content.ts
        └── Home.tsx
```

הצהירו על הטקסט של הרכיב:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      he: "שלום עולם",
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "he": "שלום עולם",
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo"
      }
    }
  }
}
```

ואז קראו אותו עם `useIntlayer`:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

בזמן ה-build,‏ Intlayer מקמפלת את קובצי התוכן למילונים עם טיפוסים, כך שהעורך משלים כל שדה אוטומטית. הפרטים נמצאים ב[איך Intlayer עובדת](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md).

### למה לבחור ב-Intlayer על פני חלופות?

בהשוואה ל-`next-intl` או `i18next`, ‏Intlayer כולל את האופטימיזציות האלה:

<AccordionGroup>
<Accordion header="גודל ה-Bundle">

במקום לטעון קובצי JSON עצומים לתוך הדפים שלכם, טענו רק את התוכן הנחוץ. Intlayer מסייע **להפחית את גודל ה-bundle והדפים שלכם בעד 50%**.

![גודל הספרייה ב-Next.js, ב-gzip: ‏5.2 KiB ל-next-intlayer, ‏12.2 ל-lingui, ‏13.2 ל-next-intl ו-21.3 ל-next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="תחזוקתיות">

הגבלת היקף התוכן (scoping) ברמת הרכיב **מפשטת את התחזוקה** באפליקציות בקנה מידה גדול. ניתן לשכפל או למחוק תיקיית פיצ'ר אחת מבלי הנטל המנטלי של סקירת כל בסיס קוד התוכן שלכם. בנוסף, Intlayer הוא **בעל טיפוסיות מלאה (fully typed)** כדי להבטיח את תקינות התוכן שלכם.

</Accordion>
<Accordion header="סוכני AI">

מיקום תוכן בסמוך לקוד (co-location) **מפחית את ההקשר הדרוש** למודלי שפה גדולים (LLMs). Intlayer מגיע גם עם חבילת כלים, כגון **CLI** לבדיקת תרגומים חסרים, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**, ו-**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**, כדי להפוך את חוויית המפתח (DX) לחלקה אף יותר עבור סוכני AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)

</Accordion>
<Accordion header="אוטומציה">

השתמשו באוטומציה כדי לתרגם בתוך תהליך ה-CI/CD שלכם באמצעות ה-LLM המועדף עליכם בעלות ישירה מול ספק ה-AI שלכם. Intlayer מציע גם **מהדר (compiler)** לאוטומציה של חילוץ תוכן, וכן [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) המסייעת **לתרגם ברקע**.

- [פלטפורמת ווב](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

![הפקודה npx intlayer fill מתרגמת כותרת לאנגלית, לצרפתית ולספרדית](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

</Accordion>
<Accordion header="ביצועים">

חיבור קובצי JSON עצומים לרכיבים עלול להוביל לבעיות ביצועים ותגובתיות (reactivity). Intlayer מבצע אופטימיזציה לטעינת התוכן שלכם בזמן הבנייה (build time).

</Accordion>
<Accordion header="הרחבת העבודה לאנשי תוכן שאינם מפתחים">

יותר מסתם פתרון i18n,‏ Intlayer מספק **[עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) באירוח עצמי (self-hosted)** ו-**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)** שיעזרו לכם לנהל את התוכן הרב-לשוני שלכם ב**זמן אמת**, מה שהופך את שיתוף הפעולה עם מתרגמים, כותבי תוכן וחברי צוות אחרים לחלק ופשוט. ניתן לשמור תוכן מקומית ו/או מרחוק.

- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

![עורך חזותי: טקסט שנבחר באפליקציה, עם הערכים שלו באנגלית, בצרפתית ובספרדית בפאנל צדדי](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## תכונות מרכזיות

| מה רוצים לעשות                                         | במה להשתמש                                                                                                                                                                                          |
| :----------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| לאפשר למתרגמים לערוך את הטקסט ישירות באפליקציה         | [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)                                                                                            |
| לשנות תוכן בלי פריסה מחדש                              | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)                                                                                              |
| לתרגם תוכן חסר עם ה-LLM שתבחרו                         | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)                                                                                                 |
| למצוא תרגומים חסרים, מקומית או ב-CI                    | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/testing.md)                                                                                                  |
| לחלץ את הטקסט מרכיבים קיימים                           | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) |
| לשמור על ה-API של `i18next`,‏ `next-intl` או `vue-i18n` | [מתאמי compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)                                                                                                    |
| לקפוץ לקובץ התוכן ולראות תצוגה מקדימה של תרגומים ב-IDE | [תוסף VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)               |
| לתת לסוכן ה-AI את התיעוד ואת הפקודות                   | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)             |
| לאתר טקסט hardcoded                                    | [תוסף ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)                                                                                                           |
| להגדיר שפות וניתוב, לחפש פקודה                         | [תצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)                    |

## מושגי ליבה

### מילון (Dictionary)

ארגנו את התוכן הרב-לשוני שלכם בסמוך לקוד כדי לשמור על עקביות ותחזוקתיות קלה.

- [מדריך התחלה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)
- [תרגום](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/translation.md)
- [רבים (Plural)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md)
- [בחירה (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/select.md)
- [ספירה (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/enumeration.md)
- [תנאי (Condition)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/condition.md)
- [מגדר (Gender)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md)
- [הטמעה (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md)
- [הטמעת קבצים (File embeddings)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/file.md)
- [קינון (Nesting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/html.md)
- [שליפת פונקציה (Function Fetching)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/function_fetching.md)
- [אימות סכמה (Schema)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/schema.md)

### סביבות ואינטגרציות

כל מדריך לוקח אתכם מההתקנה ועד אפליקציה רב-לשונית שעובדת.

#### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vinext.md)
- [Intlayer עם next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he/intlayer_with_next-intl.md)
- [Intlayer עם next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he/intlayer_with_next-i18next.md)

#### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_lynx+react.md)

#### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_tanstack+solid.md)

#### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_astro_lit.md)

#### תצורות front-end נוספות

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_storybook.md)

#### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_elysia.md)

## תרומה ומשוב

מצאתם טעות או שחסר מדריך? פתחו issue או pull request ב-[GitHub](https://github.com/aymericzip/intlayer).

## שאלות נפוצות

<FAQ>

<Question title="למה משמש Intlayer?">

Intlayer היא ספריית בינאום (i18n) עבור אפליקציות JavaScript ו-TypeScript. אתם מגדירים את תוכן הרכיב בצמוד לאותו רכיב בקובץ `.content.ts`,‏ Intlayer מהדר את ההצהרות הללו למילונים בעלי טיפוסיות (typed) בזמן הבנייה, והרכיבים שלכם קוראים אותם דרך hook כגון `useIntlayer`. הספרייה מכסה תרגום, חוקי רבים (plural), מגדר, Markdown, ניתוב מודע לשפה, מטא-דאטה עבור SEO, תרגום בסיוע AI ועורך ויזואלי עבור מי שאינם מפתחים.

</Question>
<Question title="כמה i18n מוסיף לגודל ה-bundle שלי?">

ב-Next.js הספרייה שוקלת 5.2 KB ב-gzip, לעומת 13.2 KB של `next-intl` ו-21.3 KB של `next-i18next` ‏([בנצ'מרק Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md)). השאר הוא הטקסט שלכם: טענו שפה אחת בכל פעם עם [מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md), והסירו שדות שלא בשימוש עם האפשרות `purge` ‏([אופטימיזציית bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)).

- [מילונים דינמיים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/index.md)
- [אופטימיזציית bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)

</Question>
<Question title="האם ניתן להגר מ-`i18next`,‏ `next-intl` או `react-i18next` מבלי לשכתב את הרכיבים שלי?">

כן. [מתאמי ה-compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) חושפים את אותו API כמו `i18next`,‏ `react-i18next`,‏ `next-i18next`,‏ `next-intl`,‏ `use-intl`,‏ `react-intl`,‏ `vue-i18n` ו-`Lingui`, אבל קוראים מילונים של Intlayer. הרכיבים שלכם נשארים כמו שהם. כדי לעבור ל-`useIntlayer` בהדרגה, עקבו אחרי [מדריכי ההגירה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration.md).

- [מדריך ההגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md)
- [מדריך ההגירה מ-next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_next-intl_to_intlayer.md)
- [מתאמי תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)

</Question>
<Question title="האם ניתן לשמור על קובצי תרגום ה-JSON הקיימים שלי?">

כן. הפנו [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) אל קובצי ה-JSON או ה-gettext PO שלכם, ו-Intlayer תקרא ותכתוב אותם במקומם. ב-v9 השתמשו בתוספים [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) ו-[sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md). אפשר לפצל גם קובצי `.content` [לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md).

- [תוסף לסנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)
- [תוסף לסנכרון PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md)
- [קבצים לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)

</Question>
<Question title="האם עליי להעביר את התוכן שלי מפתח אחר מפתח?">

לא. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md) מחלצת את הטקסט מהרכיבים שלכם וכותבת קובץ `.content` לצד כל אחד מהם.

- [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

ה[קומפיילר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) עושה אותו דבר בכל build. על טקסט שקיים רק בזמן ריצה, כמו הודעות מ-API, עדיין צריך להצהיר.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

</Question>
<Question title="אילו כלי עורך וסוכני AI זמינים?">

חמישה כלים, כולם אופציונליים:

- **[תוסף VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)**: קפיצה ישירה ממפתח ב-`useIntlayer` אל קובץ התוכן שמצהיר עליו, חילוץ תוכן מרכיב, והרצת build, fill, test, push ו-pull מלוח הפקודות (command palette) או מלשונית Intlayer ייעודית.
- **[שרת LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**: אותה מודעות בכל עורך התומך ב-LSP, עם go to definition, חיפוש כל ההפניות (find all references), תצוגה מקדימה בריחוף (hover) של ערך מתורגם, השלמה אוטומטית של מפתחות ושדות, והתרעה כאשר מפתח אינו מוצהר בשום מקום. הוא גם מפענח קריאות של `i18next`,‏ `react-i18next`,‏ `next-intl` ו-`use-intl`, מה שמסייע בזמן תהליך ההגירה.
- **[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**: חושף את התיעוד וה-CLI של Intlayer עבור Cursor, VS Code, Claude Desktop, Claude Code ו-ChatGPT, כך שעוזר יכול לענות מתוך התיעוד העדכני במקום לנחש, ויכול להריץ פקודות כגון `intlayer fill` בעצמו.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**: מיומנויות ממוקדות כגון `intlayer-config`,‏ `intlayer-cli` ו-`intlayer-content`, בתוספת מיומנות ייעודית לכל framework, המלמדות סוכן על תצורת הניתוב שלכם ועל סוגי צומתי התוכן.
- **[תוסף ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)**: כלל `no-raw-text` מתריע על מחרוזות מוטמעות בקוד (hardcoded), עם כללים נוספים למפתחות מילון סטטיים ולתוכן שאינו בשימוש.

</Question>
<Question title="מהם הפתרונות השונים הזמינים לבינאום אפליקציית JavaScript?">

התחום נחלק לשלושה דורות:

- **ספריות קטלוג בזמן ריצה (Runtime catalog libraries)**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`. בשלות, אבל ללא טיפוסים כברירת מחדל ונטענות ב-namespace שלם.
- **ספריות הודעות בזמן הידור (Compile time message libraries)**: `Lingui`, `Paraglide`, `react-intl`, `next-intl`. bundles קלים יותר ומעט טיפוסים, אבל הקטלוגים נשארים מרכזיים. `next-intl` דורשת את שלב החילוץ שלה.
- **ספריות שכבת תוכן (Content layer libraries)**: `Intlayer`. הטיפוסים, ה-tree shaking וכלי העריכה משתמשים באותם קובצי תוכן.

ראו [למה Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md) להשוואה מפורטת, ואת ה-[benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md) עבור נתוני גודל bundle וביצועים מדודים.

- [למה Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)

</Question>
<Question title="באילו frameworks תומך Intlayer?">

React, Next.js, Vite, TanStack Start, React Router, Remix, Vue, Nuxt, Svelte, SvelteKit, Angular, Solid, Preact, Lit, Astro עם כל ארכיטקטורת איים (islands),‏ React Native עם Expo, Lynx, ובצד השרת Express, Fastify, NestJS, Hono, Elysia ו-AdonisJS. לכל אחד מהם יש מדריך ייעודי תחת [סביבות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/introduction.md).

- [סביבות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/introduction.md)

</Question>
<Question title="מדוע להגדיר תוכן לצד הרכיב במקום בקובץ JSON מרכזי?">

שלוש סיבות. דף שולח רק את הערכים שהרכיבים שלו מרנדרים, ולא namespace שלם, ולכן ה-bundle קטן יותר. אפשר להעתיק או למחוק תיקיית פיצ'ר כיחידה אחת, בלי להשאיר מפתחות יתומים בקטלוג משותף. וסוכן AI שעורך רכיב מוצא את התוכן שלו באותה תיקייה. ראו [כיצד Intlayer עובד](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md).

- [כיצד Intlayer עובד](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md)

</Question>
<Question title="כיצד אוכל לתרגם את האפליקציה שלי באופן אוטומטי באמצעות AI?">

הריצו [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md). הפקודה מתרגמת את התוכן החסר עם ספק ה-AI ומפתח ה-API שלכם. ב-[CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md) הוסיפו `--git-diff` כדי לתרגם רק את מה שהשתנה ב-branch.

- [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)
- [שילוב ב-CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md)

</Question>
<Question title="כיצד אוכל למצוא תרגומים חסרים?">

הריצו `npx intlayer test`. הפקודה נכשלת כאשר חסר תוכן עבור שפה מוצהרת, וכך מחרוזת לא מתורגמת לעולם לא תגיע לסביבת הייצור (production). ה-[תוסף ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md) מציג את אותן השגיאות ישירות בקוד, וה-[תוסף ל-ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md) מסמן מחרוזות מקודדות (hardcoded) בעזרת כלל `no-raw-text`. ראו [בדיקת התוכן שלכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/testing.md).

- [תוסף ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [תוסף ל-ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)
- [בדיקת התוכן שלכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/testing.md)

</Question>
<Question title="האם עליי לכלול את השפה (locale) בתוך ה-URL?">

לא. `routing.mode` מקבל `"prefix-no-default"` (ברירת המחדל: `/about` ו-`/fr/about`), `"prefix-all"`,‏ `"no-prefix"` ו-`"search-params"`. לכל שפה יכול להיות גם [דומיין משלה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/custom_domains.md). בכל המקרים, `getMultilingualUrls` בונה את קישורי ה-`hreflang`. ראו את ה[תצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

- [מדריך ההגדרות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

</Question>
<Question title="כיצד מתרגמים ועורכי תוכן יכולים לעבוד מבלי לגעת בקוד?">

ב[עורך החזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) הם לוחצים על טקסט באפליקציה הפועלת, והשינוי נכתב לקובצי התוכן שלכם. ב-[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) התוכן מנוהל מחוץ לקוד, ו-[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md) מעדכן את האפליקציה בלי פריסה.

- [עורך הוויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/live.md)

</Question>
<Question title="האם Intlayer הוא חינמי ובקוד פתוח?">

כן, תחת רישיון Apache 2.0, כולל פרויקטים מסחריים. זה כולל את הספרייה, ה-CLI, הקומפיילר והעורך החזותי. Intlayer Studio המתארח הוא שירות אופציונלי בתשלום, ואפשר גם [לארח אותו בעצמכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md).

- [אירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

</Question>

</FAQ>
