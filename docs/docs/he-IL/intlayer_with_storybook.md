---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - מדריך מלא לתרגום האפליקציה שלך"
description: "הגדירו את Intlayer ב-Storybook: decorators רב-לשוניים לסיפורים והחלפת שפות, תוך שימוש באותו תוכן בעל טיפוסיות מלאה כמו באפליקציה שלכם."
keywords:
  - בינאום
  - תיעוד
  - Intlayer
  - Storybook
  - React
  - i18n
  - TypeScript
  - Vite
  - Webpack
slugs:
  - doc
  - storybook
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "שימוש בכללי תוכן במקום `contentDir` ו-`compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "עדכון השימוש ב-API של useIntlayer ב-Solid לגישה ישירה למאפיינים"
  - version: 8.4.5
    date: 2026-03-20
    changes: "אתחול תיעוד"
author: aymericzip
---

# Intlayer עם Storybook

## תוכן עניינים

<TOC/>

## מדוע לבחור ב-Intlayer על פני חלופות?

בהשוואה ל-`storybook-react-i18next` או `i18next`, ‏Intlayer מגיע עם האופטימיזציות הבאות:

<AccordionGroup>
<Accordion header="כיסוי מלא עבור Storybook">

**decorators רב-לשוניים לסיפורים**, **החלפת שפות**, וכל מה שנדרש להרחבת הבינאום (i18n) על פני מערכת עיצוב שלמה.

</Accordion>
<Accordion header="גודל החבילה (Bundle size)">

במקום קובצי JSON ענקיים, הדפים טוענים רק את התוכן הנדרש, מה שמסייע **להפחית את גודל ה-bundle והדפים**.

</Accordion>
<Accordion header="תחזוקתיות">

התוכן מתוחם לפי פיצ'ר, מה ש**מקל על התחזוקה** של אפליקציות גדולות: שכפלו או מחקו תיקיית פיצ'ר בלי לסקור את כל ה-codebase של התוכן. בנוסף, התוכן **בעל טיפוסיות מלאה**.

</Accordion>
<Accordion header="סוכני AI">

תוכן שנמצא לצד הרכיבים **מפחית את ההקשר** שמודל שפה גדול (LLM) צריך. **CLI** לבדיקת תרגומים חסרים, לצד **LSP**, ‏**MCP** ו**agent skills**, הופכים את חוויית המפתח (DX) לחלקה יותר עבור סוכני AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)
- [כישורי סוכנים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)

</Accordion>
<Accordion header="אוטומציה">

תרגמו בצינור ה-CI/CD עם LLM לבחירתכם, בעלות ספק ה-AI שלכם. **מהדר (compiler)** מבצע אוטומציה של חילוץ התוכן, ו-Intlayer Studio מסייע **לתרגם ברקע**.

- [פלטפורמת ווב](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
<Accordion header="ביצועים">

קובצי JSON ענקיים המחוברים לרכיבים עלולים לפגוע בביצועים ובתגובתיות. Intlayer מבצע אופטימיזציה לטעינת התוכן בזמן הבנייה.

</Accordion>
<Accordion header="צמיחה ועבודה עם אנשי צוות שאינם מפתחים">

**עורך ויזואלי באירוח עצמי** ו-**Intlayer Studio** מאפשרים למתרגמים, לכותבי תוכן ולחברי הצוות לנהל איתכם תוכן רב-לשוני **בזמן אמת**. ניתן לאחסן תוכן באופן מקומי ו/או מרחוק.

- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

![עורך חזותי: טקסט שנבחר באפליקציה, עם הערכים שלו באנגלית, בצרפתית ובספרדית בפאנל צדדי](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## מדוע להשתמש ב-Intlayer עם Storybook?

Storybook משמש לפיתוח ולתיעוד של רכיבי UI בבידוד. עם Intlayer אפשר:

- **להציג תצוגה מקדימה של כל שפה** בקנבס באמצעות בורר בסרגל הכלים.
- **לתפוס תרגומים חסרים** לפני הייצור (production).
- **לתעד רכיבים רב-לשוניים** עם תוכן type-safe במקום מחרוזות hard-coded.

## הגדרה שלב אחר שלב

<Tabs>
<Tab value="הגדרת Vite">

<Steps>
<Step number={1} title="התקנת תלויות">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

| חבילה            | תפקיד                                                         |
| ---------------- | ------------------------------------------------------------- |
| `intlayer`       | ליבה - הגדרות תצורה, הידור תוכן, CLI                          |
| `react-intlayer` | חיבורי React - הרכיב `IntlayerProvider`, ה-hook ‏`useIntlayer` |
| `vite-intlayer`  | תוסף Vite - מעקב והידור של קובצי הצהרת תוכן                   |

</Step>
<Step number={2} title="יצירת תצורת Intlayer">

צרו `intlayer.config.ts` בתיקיית השורש של הפרויקט (או של חבילת ה-design-system):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // הוסיפו שפות נוספות לפי הצורך
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // אופציונלי: חיפוש קבצי *.content.ts רק תחת ./src
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> כל האפשרויות מופיעות במדריך התצורה.

- [מדריך התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

</Step>
<Step number={3} title="הוספת תוסף Vite ל-Storybook">

הרחיבו את תצורת ה-Vite של Storybook עם התוסף `intlayer()` דרך ה-hook ‏`viteFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …תוספים נוספים
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },

  async viteFinal(baseConfig, { configType }) {
    const env = {
      command: configType === "DEVELOPMENT" ? "serve" : "build",
      mode: configType === "DEVELOPMENT" ? "development" : "production",
    } as const;

    const viteConfig = defineConfig(() => ({
      plugins: [
        intlayer({
          proxy: {
            ignore: (req) => req.url?.startsWith("/api"),
          },
        }),
      ],
    }));

    return mergeConfig(baseConfig, viteConfig(env));
  },
};

export default config;
```

`intlayer()` עוקב אחר קובצי ה-`*.content.ts` ובונה מחדש את המילונים כשהם משתנים.

</Step>
<Step number={4} title="הוספת Decorator של IntlayerProvider וסרגל שפות">

בקובץ ה-`preview`, עטפו כל סיפור ב-`IntlayerProvider` והוסיפו בורר שפות לסרגל הכלים:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // עטיפת כל סיפור בתוך IntlayerProvider
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  // חשיפת בורר שפות בסרגל הכלים של Storybook
  globalTypes: {
    locale: {
      description: "שפה פעילה",
      defaultValue: "en",
      toolbar: {
        title: "Locale",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
```

> ערכי ה-`locale` חייבים להתאים לשפות שהוצהרו בקובץ ה-`intlayer.config.ts` שלכם.

</Step>
</Steps>
</Tab>
<Tab value="הגדרת Webpack">
<Steps>
<Step number={1} title="התקנת תלויות">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install @intlayer/webpack --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add @intlayer/webpack --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add @intlayer/webpack --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add @intlayer/webpack --dev
```

</Step>
<Step number={2} title="יצירת תצורת Intlayer">

צרו קובץ `intlayer.config.ts` בתיקיית השורש של הפרויקט:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

</Step>
<Step number={3} title="הגדרת תצורת Webpack של Storybook">

עם builder של Webpack (לדוגמה `@storybook/react-webpack5`), הוסיפו את התוסף של Intlayer דרך `webpackFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-webpack5";
import { IntlayerPlugin } from "@intlayer/webpack";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: ["@storybook/addon-essentials"],
  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },

  webpackFinal: async (baseConfig) => {
    baseConfig.plugins = [...(baseConfig.plugins ?? []), new IntlayerPlugin()];
    return baseConfig;
  },
};

export default config;
```

</Step>
<Step number={4} title="הוספת Decorator של IntlayerProvider וסרגל שפות">

הוסיפו את אותו decorator ואת אותו משתנה שפה גלובלי ב-`.storybook/preview.tsx`:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  globalTypes: {
    locale: {
      description: "שפה פעילה",
      defaultValue: "en",
      toolbar: {
        title: "Locale",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;
```

</Step>
</Steps>
</Tab>
</Tabs>

## הצהרת תוכן

צרו קובץ `*.content.ts` לצד כל רכיב. Intlayer קולט אותו בזמן ההידור.

```typescript fileName="src/components/CopyButton/CopyButton.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const copyButtonContent = {
  key: "copy-button",
  content: {
    label: t({
      en: "Copy content",
      fr: "Copier le contenu",
      es: "Copiar contenido",
    }),
  },
} satisfies Dictionary;

export default copyButtonContent;
```

> שאר הפורמטים והתכונות מופיעים בתיעוד הצהרת התוכן.

- [תיעוד הצהרת התוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)

## שימוש ב-`useIntlayer` ברכיב

```tsx fileName="src/components/CopyButton/index.tsx" codeFormat="typescript"
"use client";

import { type FC } from "react";
import { useIntlayer } from "react-intlayer";

type CopyButtonProps = {
  content: string;
};

export const CopyButton: FC<CopyButtonProps> = ({ content }) => {
  const { label } = useIntlayer("copy-button");

  return (
    <button
      onClick={() => navigator.clipboard.writeText(content)}
      aria-label={label.value}
      title={label.value}
    >
      Copy
    </button>
  );
};
```

`useIntlayer` מחזיר את המילון בשפה של ה-`IntlayerProvider` הקרוב ביותר. החלפת השפה בסרגל הכלים מרנדרת מחדש את הסיפור עם התרגום הזה.

## כתיבת Stories עבור רכיבים מבוססי בינאום

כשה-decorator מוגדר, אין צורך לשנות את הסיפורים. סרגל הכלים קובע את השפה של כל הקנבס:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  argTypes: {
    content: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

/** סיפור ברירת מחדל - החליפו את השפה בסרגל הכלים כדי לצפות בתרגומים. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** מרנדר את הכפתור בתוך בלוק קוד, מקרה שימוש נפוץ בעולם האמיתי. */
export const InsideCodeBlock: Story = {
  render: (args) => (
    <div style={{ position: "relative", display: "inline-block" }}>
      <pre style={{ background: "#1e1e1e", color: "#fff", padding: "1rem" }}>
        <code>{args.content}</code>
      </pre>
      <div style={{ position: "absolute", top: 8, right: 8 }}>
        <CopyButton content={args.content} />
      </div>
    </div>
  ),
  args: {
    content: "npx intlayer init",
  },
};
```

> הסיפורים יורשים את המשתנה הגלובלי `locale` מסרגל הכלים, כך שאפשר לבדוק כל שפה בלי לגעת בקוד הסיפורים.

## בדיקת תרגומים ב-Stories

השתמשו בפונקציות `play` של Storybook כדי לאמת את הטקסט המתורגם שמרונדר עבור שפה נתונה:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

export const AccessibleLabel: Story = {
  args: { content: "Hello World" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    // וידוא שלכפתור יש שם נגיש שאינו ריק
    await expect(button).toHaveAccessibleName();
    // וידוא שהכפתור אינו מושבת
    await expect(button).not.toBeDisabled();
    // וידוא נגישות מקלדת
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## שאלות נפוצות

<FAQ>

<Question title="איך מציגים בתצוגה מקדימה שפות מימין לשמאל כמו ערבית ב-Storybook?">

הוסיפו את ה-locale ל-`intlayer.config.ts` ול-`items` של ה-toolbar, ואז הגדירו את כיוון הטקסט ב-decorator עם `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="למה התרגומים שלי לא מוצגים ב-Storybook?">

בדקו שתוסף Intlayer נוסף ב-`viteFinal` או ב-`webpackFinal`. לאחר מכן ודאו שקובצי `*.content.*` תואמים לדפוס ה-`content` של `intlayer.config.ts` (`/src/**` במדריך הזה), ושכל ערך ב-toolbar הוא locale מוצהר. ה-stories צריכים גם את ה-decorator של `IntlayerProvider`.

</Question>

<Question title="האם אפשר לשתף תוכן מתורגם בין האפליקציה לבין Storybook של מערכת העיצוב?">

כן. כל קומפוננטה שומרת את התוכן שלה בקובץ `.content.ts` לידה, ו-Storybook קורא אותו עם אותו hook `useIntlayer` כמו האפליקציה. ה-stories לא צריכים עותק של התרגומים: ה-toolbar מעביר את ה-locale ל-`IntlayerProvider`, והקומפוננטה מרונדרת מחדש עם הטקסט המתאים. ב-monorepo, שימו את `intlayer.config.ts` בחבילת מערכת העיצוב.

</Question>

</FAQ>

## משאבים נוספים

- [מדריך תצורת Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)
- [תיעוד הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)
- [תיעוד Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
- [תיעוד Storybook](https://storybook.js.org/docs)
