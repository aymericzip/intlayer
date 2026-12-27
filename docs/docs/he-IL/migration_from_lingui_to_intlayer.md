---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "מעבר מ-Lingui ל-Intlayer"
description: "העבירו אפליקציית React מ-Lingui ל-Intlayer שלב אחר שלב. המאקרואים של Lingui, ‏useLingui ו-<Trans> ממשיכים לעבוד עם ה-compat adapter ‏@intlayer/lingui."
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "הגדרת המאקרו עם `@rolldown/plugin-babel` עבור `@vitejs/plugin-react` 6. קבצי הודעות נקראים באמצעות כלל תוכן במקום התוסף `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# מעבר מ-Lingui ל-Intlayer

## למה לעבור מ-Lingui ל-Intlayer?

<AccordionGroup>
<Accordion header="גודל ה-bundle">

Lingui טוענת קטלוג מקומפל אחד לכל locale, עם כל ההודעות של האפליקציה. Intlayer מחלקת את התוכן לפי מילון ושולחת רק את מה שכל עמוד משתמש בו.

ב-build סטטי של TanStack Start (React), עמוד מוריד **135.0 KB** של JavaScript ב-gzip עם `react-intlayer`, לעומת 181.6 KB עם Lingui. כשהתוכן מפוצל לפי עמוד ו-locale, העמוד עם Lingui קל יותר: 121.8 KB לעומת 127.8 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)).

</Accordion>
<Accordion header="תחזוקתיות">

המילונים של Intlayer **מוגדרים בטיפוסים מלאים** ויכולים לשבת ליד הקומפוננטות שמשתמשות בהם. אין שלב `compile` לזכור: תוסף ה-bundler בונה את המילונים, וקובצי `.content.ts` לא דורשים גם `extract`.

</Accordion>
<Accordion header="סוכן AI">

תוכן שיושב ליד הקומפוננטות **מקטין את ההקשר הנדרש** ל-LLM. Intlayer מספקת **CLI** לבדיקת תרגומים חסרים, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**, **[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)** ו-**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**.

</Accordion>
<Accordion header="אוטומציה">

תרגמו הודעות חסרות ב-pipeline של CI/CD עם ה-LLM שתבחרו, או ברקע דרך [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md).

</Accordion>
<Accordion header="התרחבות עם אנשים שאינם מפתחים">

Intlayer מספקת **[עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)** באירוח עצמי ו-**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)** כדי שמתרגמים וכותבי תוכן יערכו תוכן בזמן אמת.

</Accordion>
</AccordionGroup>

> כדי להבין מאיפה הגיעו הספריות האלה, קראו את [ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md).

## אסטרטגיות מעבר

1. **Compat adapter (מומלץ לאפליקציות קיימות)**: התקינו את `@intlayer/lingui`. הוא חושף את אותו API של `@lingui/core` ו-`@lingui/react` (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`) ומגיש את ההודעות מתוך המילונים של Intlayer. המאקרואים שלכם (`` t`…` ``, `<Trans>`, `msg`, `plural`) ממשיכים להתקמפל בדיוק כמו קודם.
2. **מעבר מלא**: החליפו בהדרגה את קריאות Lingui ב-`useIntlayer` ובקובצי `.content.ts` לצד הקומפוננטות.

## תוכן העניינים

<TOC/>

## מעבר מהיר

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

היא מזהה את Lingui ומחברת את Intlayer מאחוריה, בלי לשנות את הקומפוננטות שלכם:

- מתקינה את Intlayer ואת המתאם `@intlayer/lingui`
- מעבירה את Lingui ל-`devDependencies`, כי המתאם תופס את מקומה ב-bundle
- יוצרת את `intlayer.config.ts` עם [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) שמצביע על קבצי ההודעות הקיימים שלכם
- מפנה את הייבוא של פלאגין ה-Vite של Lingui אל `@intlayer/lingui/plugin`
- לא נוגעת ב-routes, ב-providers וב-layouts שלכם

עם `--interactive`, אפשר גם להוסיף כלים אופציונליים: תרגום באמצעות AI, workflows של GitHub Actions, skills לסוכנים, שרת MCP, תוסף VS Code ו-Studio.

> סוכני AI ו-jobs של CI לא יכולים לענות על שאלות בטרמינל: הריצו `npx intlayer init` בלי `--interactive`.

הפקודה מדלגת על מה שכבר מוגדר, כך שאפשר להריץ אותה שוב בבטחה. לכל האפשרויות ופקודות המשנה, ראו את [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md).

- [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)

אם הרצתם `init`, שלבים 2 עד 4 כבר בוצעו: בדקו את הקבצים שנוצרו כדי להשלים את המיגרציה המהירה.

</Step>
<Step number={2} title="התקנת חבילות Intlayer">

התקינו את חבילות Intlayer ואת מתאם התאימות:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> השאירו מותקנים את `@lingui/core`, `@lingui/react` (≥ 6.3) ואת תוסף המאקרו (`@lingui/babel-plugin-lingui-macro` או `@lingui/swc-plugin`). המאקרואים ממשיכים לרוץ, וה-packages של Lingui מספקים את טיפוסי TypeScript.

</Step>
<Step number={3} title="הגדרת Intlayer">

Intlayer קורא את קטלוגי Lingui שלכם כמקור האמת. במבנה ברירת המחדל של Lingui (`src/locales/{locale}/messages.po`), הפנו אליהם כלל תוכן:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="שימוש בקטלוגי JSON">

עם `@lingui/format-json`, הפנו את הכלל לקבצי ה-JSON:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> השתמשו במזהי הודעה מפורשים (`t({ id: "hero.title", message: "Welcome" })` או `<Trans id="hero.title">`). מזהים שנוצרים מטקסט המקור אינם מפוענחים מול הקטלוגים.

</Step>
<Step number={4} title="החלפת תוסף ה-Vite של Lingui">

החליפו את `@lingui/vite-plugin` ב-`@intlayer/lingui/plugin`. השם נשאר `lingui()`: התוסף מריץ את ה-build של Intlayer ויוצר aliases מ-`@lingui/core` ו-`@lingui/react` אל `@intlayer/lingui`, בלי שינוי בקובצי המקור.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> השאירו את תוסף המאקרו בתוך תוסף React (Babel או `@lingui/swc-plugin`), כך שהמאקרואים יתקמפלו לקריאות `i18n._()` לפני ש-Intlayer מפענחת אותם.

ל-`@vitejs/plugin-react` 6 (Vite 8) אין אפשרות `babel`. במקום זאת, הריצו את תוסף המאקרו דרך `@rolldown/plugin-babel`:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> תוסף המאקרו קורא את `lingui.config.js` ונכשל בלעדיו: השאירו את הקובץ, גם אם `lingui compile` כבר לא נחוץ.

</Step>
</Steps>

הקומפוננטות שלכם ממשיכות לעבוד ללא שינוי:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

החלפת locale עדיין מתבצעת דרך `i18n.activate(locale)`, שמעדכן כל צרכן של `useLingui()`.

## מעבר מלא

<Steps>
<Step number={5} title="הסרת טעינת קטלוגים בזמן ריצה" isOptional={true}>

ההודעות מגיעות כעת מהמילונים של Intlayer שמקומפלים בזמן ה-build. קריאות `i18n.load()` / `i18n.loadAndActivate()` משמשות רק כ-fallback, ו-`i18n.load()` מציגה אזהרה בסביבת הפיתוח. החליפו אותן ב-`i18n.activate(locale)` והסירו את שלב `lingui compile`. השאירו את `lingui extract` לאיסוף מזהי הודעה חדשים.

</Step>
<Step number={6} title="שינוי שם מפורש של imports (אופציונלי)" isOptional={true}>

תוסף ה-Vite כבר מטפל ב-aliases. כדי להפוך את התלות למפורשת:

| לפני                                               | אחרי                                                  |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="העברת התוכן לקובצי .content.ts" isOptional={true}>

קומפוננטות חדשות יכולות להשתמש בתוכן נייטיב של Intlayer לצד קריאות Lingui קיימות:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

</Step>
<Step number={8} title="הפעלת תרגום מבוסס AI" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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

התרגומים שהושלמו נכתבים בחזרה לקטלוגים של Lingui. להגדרת ה-AI עיינו ב[תיעוד ה-CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md).

</Step>
</Steps>

## מה אפשר למחוק אחרי המעבר

| קובץ / תבנית                               | למה כבר לא נחוץ                                    |
| ------------------------------------------ | -------------------------------------------------- |
| `i18n.load()` / imports דינמיים של קטלוגים | Intlayer מקמפלת וטוענת את המילונים.                |
| `lingui compile` וקטלוגי `.js` מקומפלים    | Intlayer בונה את המילונים ישירות מהקטלוגים שלכם.   |
| `@lingui/vite-plugin`                      | הוחלף ב-`lingui()` מתוך `@intlayer/lingui/plugin`. |

## הגדרת TypeScript

כללו את הטיפוסים שנוצרו ב-`tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## הגדרת Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## שאלות נפוצות

<FAQ>

<Question title="למה הודעות Lingui שלי מציגות את טקסט המקור אחרי המעבר ל-Intlayer?">

לרוב להודעה אין מזהה מפורש. מזהים ש-Lingui מייצר מטקסט המקור לא נפתרים מול הקטלוגים, ולכן ה-adapter נופל חזרה להודעת המקור. כתבו `t({ id: "hero.title", message: "Welcome" })` או `<Trans id="hero.title">`, ואז הריצו `lingui extract` כדי לעדכן את הקטלוגים.

</Question>

<Question title="האם עדיין צריך lingui extract ו-lingui compile אחרי המעבר?">

שמרו את `lingui extract`: הוא עדיין אוסף מזהי הודעות חדשים לקטלוגים שלכם. ותרו על `lingui compile`, כי Intlayer בונה מילונים ישירות מקטלוגי ה-PO או ה-JSON. שמרו גם את `lingui.config.js` ואת תוסף ה-macro, כי macros עדיין צריכים להתקמפל לקריאות `i18n._()`.

</Question>

<Question title="איך משתמשים ב-@intlayer/lingui עם Vite 8 ו-@vitejs/plugin-react 6?">

גרסה 6 של `@vitejs/plugin-react` הסירה את האפשרות `babel`, לכן הריצו את תוסף ה-macro של Lingui דרך `@rolldown/plugin-babel` והוסיפו אחריו את `lingui()` מתוך `@intlayer/lingui/plugin`:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Lingui compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/lingui.md)
- [כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md)
- [Intlayer עם Vite ו-React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md)
- [העורך הוויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
