---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "מעבר מ-react-intl ‏(FormatJS) ל-Intlayer"
description: "העבירו אפליקציית React מ-react-intl ל-Intlayer שלב אחר שלב. ‏useIntl, ‏FormattedMessage וכל קומפוננטות ה-Formatted* ממשיכים לעבוד עם ה-compat adapter ‏@intlayer/react-intl."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "קבצי הודעות נקראים באמצעות כלל תוכן במקום התוסף `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# מעבר מ-react-intl ‏(FormatJS) ל-Intlayer

## למה לעבור מ-react-intl ל-Intlayer?

<AccordionGroup>
<Accordion header="גודל ה-bundle">

ב-react-intl, כל ההודעות של ה-locale מועברות ל-`IntlProvider`, כך שכל עמוד נושא את הקטלוג כולו. Intlayer טוען רק את התוכן שכל עמוד צריך. באפליקציית TanStack Start (React) עם 10 עמודים ו-10 שפות, במצב סטטי, עמוד מוריד **135.0 KB** של JavaScript (אחרי gzip) עם `react-intlayer`, לעומת 196.7 KB עם `react-intl` ו-117.3 KB ללא ספריית i18n. כשהתוכן מפוצל לפי עמוד ושפה, הפער מצטמצם ל-127.8 לעומת 132.9 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)). הנתונים מתייחסים ל-API המקורי של `react-intlayer` (שלב 7). המתאם `@intlayer/react-intl` לא נמדד, והמתאמים שנמדדו עבור ספריות אחרות (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) אינם מגיעים לנתונים האלה.

![כמות ה-JavaScript שיורדת לכל דף ב-13 תצורות i18n של TanStack Start, ב-static וב-scoped dynamic: מ-120.8 KB עם lingo.dev ועד 199.3 KB עם @intlayer/use-intl, לעומת 117.3 KB ללא i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="תחזוקתיות">

מזהי ההודעות **מוקלדים** לפי המילונים שלכם כשמייבאים מ-`@intlayer/react-intl` (שלב 6): מזהה לא תקין נכשל בבדיקת הטיפוסים. אפשר להציב את התוכן לצד הקומפוננטות שמשתמשות בו.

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

1. **Compat adapter (מומלץ לאפליקציות קיימות)**: התקינו את `@intlayer/react-intl`. הוא חושף את אותו API של `react-intl` (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) ומגיש את ההודעות מתוך המילונים של Intlayer. ICU MessageFormat, רבים, select ותגיות rich text עובדים כמו קודם.
2. **מעבר מלא**: החליפו בהדרגה את קריאות react-intl ב-`useIntlayer` ובקובצי `.content.ts` לצד הקומפוננטות.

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

היא מזהה את `react-intl` ומחברת את Intlayer מאחוריה, בלי לשנות את הקומפוננטות שלכם:

- מתקינה את Intlayer ואת המתאם `@intlayer/react-intl`
- מעבירה את `react-intl` ל-`devDependencies`, כי המתאם תופס את מקומה ב-bundle
- יוצרת את `intlayer.config.ts` עם [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) שמצביע על קבצי ההודעות הקיימים שלכם
- מוסיפה את `reactIntl()` ל-`vite.config.ts`
- לא נוגעת ב-routes, ב-providers וב-layouts שלכם

עם `--interactive`, אפשר גם להוסיף כלים אופציונליים: תרגום באמצעות AI, workflows של GitHub Actions, skills לסוכנים, שרת MCP, תוסף VS Code ו-Studio.

> סוכני AI ו-jobs של CI לא יכולים לענות על שאלות בטרמינל: הריצו `npx intlayer init` בלי `--interactive`.

הפקודה מדלגת על מה שכבר מוגדר, כך שאפשר להריץ אותה שוב בבטחה. לכל האפשרויות ופקודות המשנה, ראו את [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md).

- [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)

אם הרצתם `init`, שלבים 2 עד 4 כבר בוצעו: בדקו את הקבצים שנוצרו, ואז המשיכו לשלב 5.

</Step>
<Step number={2} title="התקנת חבילות Intlayer">

התקינו את חבילות Intlayer ואת מתאם התאימות:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> השאירו את `react-intl` מותקנת: המתאם מצהיר עליה כ-peer dependency ומשתמש בטיפוסים שלה (`devDependencies` מספיק).

</Step>
<Step number={3} title="הגדרת Intlayer">

הפנו כלל תוכן לקבצי ההודעות הקיימים שלכם. קטלוגי react-intl הם מפות שטוחות עם מזהים מנוקדים:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' ← מילון `home`, מפתח `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> המקטע הראשון של כל מזהה (`home`) הופך למילון של Intlayer, כך שכל עמוד טוען רק את המילונים שהוא משתמש בהם. כש-Intlayer כותבת תרגומים בחזרה, הקובץ שומר על המבנה השטוח שלו.

</Step>
<Step number={4} title="הוספת תוסף ה-Vite">

`reactIntl()` מריץ את ה-build של Intlayer ויוצר alias מ-`react-intl` אל `@intlayer/react-intl`, בלי שינוי בקובצי המקור.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> משתמשים ב-bundler אחר? שנו את שם ה-imports ל-`@intlayer/react-intl` (ראו שלב 6) והשתמשו בתוסף Intlayer של ה-bundler שלכם, למשל `withIntlayer` מתוך `next-intlayer/server` עבור Next.js.

</Step>
<Step number={5} title="הפסקת העברת הודעות ל-IntlProvider">

`IntlProvider` ממשיך לעבוד, אבל ההודעות נטענות כעת על ידי Intlayer. הסירו את ה-prop ‏`messages` ואת ה-import של הקטלוג:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> אם `messages` עדיין מועבר, המערכת מתעלמת ממנו ומוצגת אזהרה בסביבת הפיתוח.

</Step>
</Steps>

הקומפוננטות שלכם ממשיכות לעבוד ללא שינוי (למזהים מוקלדים ראו שלב 6):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## מעבר מלא

<Steps>
<Step number={6} title="שינוי שם מפורש של imports (אופציונלי)" isOptional={true}>

התוסף של Vite כבר מטפל ב-aliasing. שנו את שמות ה-imports כדי להפוך את התלות למפורשת ולהקליד את מזהי ההודעות לפי המילונים שלכם:

| לפני                                            | אחרי                                                      |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="העברת התוכן לקובצי .content.ts" isOptional={true}>

קומפוננטות חדשות יכולות להשתמש בתוכן נייטיב של Intlayer לצד קריאות react-intl קיימות:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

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

התרגומים שהושלמו נכתבים בחזרה לקובצי ה-JSON שלכם. להגדרת ה-AI עיינו ב[תיעוד ה-CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md).

</Step>
</Steps>

## מה אפשר למחוק אחרי המעבר

| קובץ / תבנית                                | למה כבר לא נחוץ                                            |
| ------------------------------------------- | ---------------------------------------------------------- |
| ה-prop ‏`messages` וטעינת הקטלוג             | Intlayer מקמפלת וטוענת את המילונים.                        |
| שלב `formatjs compile`                      | Intlayer מפענחת הודעות ICU ישירות מקובצי ה-JSON.           |
| יצירת מזהים באמצעות `babel-plugin-formatjs` | השתמשו במזהים מפורשים עם נקודות כדי שכל מזהה יתאים למילון. |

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

<Question title="למה הודעות react-intl שלי חסרות אחרי המעבר ל-Intlayer?">

בדקו את מזהי ההודעות. המקטע הראשון עד הנקודה במזהה קובע את שם המילון, כך ש-`home.title` קורא את `title` ב-`home`. מזהים שנוצרים על ידי `babel-plugin-formatjs` הם hashes שלא תואמים לאף רשומה בקטלוגים. תנו לכל הודעה מזהה מפורש עם נקודות. הודעה חסרה נופלת חזרה ל-`defaultMessage`, ואז למזהה.

</Question>

<Question title="האם אפשר לעבור מ-react-intl בפרויקט Next.js או Webpack?">

כן, עם צעד נוסף אחד. `reactIntl()` מכסה רק Vite, לכן במקומות אחרים שנו imports מ-`react-intl` ל-`@intlayer/react-intl` והוסיפו את תוסף Intlayer של ה-bundler שלכם כדי לבנות את המילונים, כמו `withIntlayer` מתוך `next-intlayer/server` עבור Next.js.

</Question>

<Question title="כדאי להשאיר את IntlProvider אחרי המעבר מ-react-intl?">

כן. `IntlProvider` עדיין נותן לקומפוננטות את ה-locale והגדרות העיצוב שלהן, לכן המשיכו להעביר `locale` ו-`defaultLocale`. רק ה-prop `messages` נעלם: Intlayer טוען הודעות מהמילונים שלו, מתעלם מה-prop ומזהיר בזמן הפיתוח. אחר כך אפשר למחוק את הקוד שייבא קטלוג אחד לכל locale.

</Question>

</FAQ>

## Go Further

- [react-intl compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-intl.md)
- [כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md)
- [Intlayer עם Vite ו-React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md)
- [מעבר מ-react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_react-i18next_to_intlayer.md)
- [העורך הוויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
