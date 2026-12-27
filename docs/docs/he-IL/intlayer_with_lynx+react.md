---
createdAt: 2025-03-09
updatedAt: 2026-12-26
priority: 3
title: "Lynx + React i18n - מדריך מלא לתרגום האפליקציה שלך"
description: "הגדירו את Intlayer באפליקציית מובייל של Lynx ו-React: תוכן מוגדר טיפוסית ברמת הרכיב, זיהוי שפת המכשיר ובורר שפות."
keywords:
  - בינאום
  - תיעוד
  - Intlayer
  - Vite
  - React
  - Lynx
  - JavaScript
slugs:
  - doc
  - environment
  - lynx-and-react
applicationTemplate: https://github.com/aymericzip/intlayer-lynx-template
history:
  - version: 8.9.0
    date: 2026-05-04
    changes: "עדכון השימוש ב-API של useIntlayer ב-Solid לגישה ישירה למאפיינים"
  - version: 7.5.9
    date: 2025-12-30
    changes: "הוספת פקודת init"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# תרגום אפליקציית המובייל שלכם ב-Lynx ו-React באמצעות Intlayer

ראו [תבנית אפליקציה](https://github.com/aymericzip/intlayer-lynx-template) ב-GitHub.

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-lynx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

## מדוע לבחור ב-Intlayer על פני חלופות?

מה Intlayer עושה אחרת מ-`react-native-localize` ומ-`i18next`:

<AccordionGroup>
<Accordion header="כיסוי מלא עבור Lynx">

**תוכן המוגדר ברמת הרכיב**, **תמיכה ב-TypeScript** וכל מה שצריך כדי להרחיב את הבינאום (i18n) באפליקציות Lynx ו-React.

</Accordion>
<Accordion header="גודל החבילה (Bundle size)">

בזמן ה-build, התוסף של Lynx מסיר מה-bundle את קוד Intlayer שהתוכן והתצורה שלכם לא משתמשים בו.

</Accordion>
<Accordion header="תחזוקתיות">

כל פיצ'ר שומר את התוכן שלו בתיקייה שלו. שכפלו או מחקו את התיקייה, והתרגומים הולכים איתה. לתוכן יש טיפוסים: מפתח שגוי מופיע כשגיאת טיפוס.

</Accordion>
<Accordion header="סוכני AI">

הסוכן מוצא את הרכיב ואת הטקסט שלו זה לצד זה, ולכן צריך פחות הקשר. ה-CLI בודק אילו תרגומים חסרים, והכלים האלה נותנים לסוכן את התיעוד ואת הפקודות:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)
- [כישורי סוכנים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)

</Accordion>
<Accordion header="אוטומציה">

`intlayer fill` מתרגם את התוכן החסר, גם ב-CI/CD, עם ה-LLM שתבחרו: משלמים רק לספק ה-AI שלכם. Intlayer מציע גם **מהדר** לאוטומציה של חילוץ התוכן, ו-Intlayer Studio מתרגם ברקע:

- [פלטפורמת ווב](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Accordion>
<Accordion header="ביצועים">

קובצי JSON גדולים שמחוברים לרכיבים עלולים להאט את הטעינה ואת הרינדור מחדש. Intlayer מכינה את התוכן בזמן ה-build.

</Accordion>
<Accordion header="צמיחה ועבודה עם אנשי צוות שאינם מפתחים">

מתרגמים וקופירייטרים עורכים את הטקסט בעורך החזותי, שאפשר לארח בעצמכם, או ב-Intlayer Studio. אפשר לשמור את התוכן במאגר, מרחוק או בשניהם. הם יכולים לשתף פעולה בזמן אמת עם שאר חברי הצוות.

- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

![עורך חזותי: טקסט שנבחר באפליקציה, עם הערכים שלו באנגלית, בצרפתית ובספרדית בפאנל צדדי](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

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

היא מזהה את ה-framework ואת מנהל החבילות שלכם, ואז:

- מתקינה את חבילת הליבה `intlayer`
- יוצרת את קובץ התצורה `intlayer.config.ts`
- מוסיפה את הטיפוסים של Intlayer ל-`tsconfig.json` ואת `.intlayer` ל-`.gitignore`
- רושמת את הפלאגינים של Intlayer ל-lint ול-Prettier אם הפרויקט משתמש ב-ESLint, oxlint או Prettier

עם `--interactive`, היא גם שואלת איך ה-locale מופיע ב-URL שלכם ואיך אתם מצהירים על התוכן, ואז מאפשרת להוסיף כלים אופציונליים: תרגום באמצעות AI, workflows של GitHub Actions, skills לסוכנים, שרת MCP, תוסף VS Code ו-Studio.

> סוכני AI ו-jobs של CI לא יכולים לענות על שאלות בטרמינל: הריצו `npx intlayer init` בלי `--interactive`.

הפקודה מדלגת על מה שכבר מוגדר, כך שאפשר להריץ אותה שוב בבטחה. לכל האפשרויות ופקודות המשנה, ראו את [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md).

- [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)

אם הרצתם `init`, שלב 3 כבר בוצע: בדקו את הקבצים שנוצרו והוסיפו את ה-locales שלכם ל-`intlayer.config.ts`. ‏`init` לא מתקינה את `react-intlayer` ואת `lynx-intlayer`, לכן המשיכו לשלב 2.

</Step>
<Step number={2} title="התקנת חבילות Intlayer">

התקינו את החבילות עם מנהל החבילות שלכם:

```bash packageManager="npm"
npm install intlayer react-intlayer lynx-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="bun"
bun add intlayer react-intlayer lynx-intlayer
```

### חבילות

- **intlayer**  
  ארגז הכלים המרכזי של i18n עבור הגדרות תצורה, תוכן מילונים, יצירת טיפוסים ופקודות CLI.

- **react-intlayer**  
  אינטגרציית React המספקת את ספקי ההקשר (context providers) וה-hooks של React שתשתמשו בהם ב-Lynx לקבלת והחלפת שפות.

- **lynx-intlayer**  
  אינטגרציית Lynx המספקת את התוסף לשילוב Intlayer עם ה-bundler של Lynx.

</Step>
<Step number={3} title="יצירת תצורת Intlayer">

צרו קובץ **תצורת Intlayer** בשורש הפרויקט (או בכל מקום נוח):

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... הוסיפו כל שפה נוספת הדרושה לכם
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

בתוך תצורה זו, תוכלו:

- להגדיר את **רשימת השפות הנתמכות** שלכם.
- לקבוע שפת **ברירת מחדל**.
- בהמשך, תוכלו להוסיף אפשרויות מתקדמות יותר (למשל, לוגים, תיקיות תוכן מותאמות אישית וכו').
- ראו את [תיעוד תצורת Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md) לפרטים נוספים.

</Step>
<Step number={4} title="הוספת תוסף Intlayer ל-Bundler של Lynx">

כדי להשתמש ב-Intlayer עם Lynx, עליכם להוסיף את התוסף לקובץ ה-`lynx.config.ts` שלכם:

```ts fileName="lynx.config.ts"
import { defineConfig } from "@lynx-js/rspeedy";
import { pluginIntlayerLynx } from "lynx-intlayer/plugin";

export default defineConfig({
  plugins: [
    // ... תוספים נוספים
    pluginIntlayerLynx(),
  ],
});
```

</Step>
<Step number={5} title="הוספת ה-Provider של Intlayer">

עטפו את רכיב השורש ב-`IntlayerProvider` מתוך `react-intlayer` כדי שה-locale יישאר מסונכרן בכל האפליקציה, וקראו ל-`intlayerPolyfill()` כדי ש-Intlayer יעבוד ב-Lynx:

```tsx fileName="src/index.tsx"
import { root } from "@lynx-js/react";

import { App } from "./App.js";
import { IntlayerProvider } from "react-intlayer";
import { intlayerPolyfill } from "lynx-intlayer";

intlayerPolyfill();

root.render(
  <IntlayerProvider>
    <App />
  </IntlayerProvider>
);

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept();
}
```

</Step>
<Step number={6} title="הצהרת התוכן שלכם">

צרו קובצי **הצהרת תוכן** בכל מקום בפרויקט שלכם (בדרך כלל בתוך `src/`), באמצעות כל אחד מפורמטי הסיומות ש-Intlayer תומך בהם:

- `.content.json`
- `.content.jsonc`
- `.content.json5`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`
- וכו'.

דוגמה:

```tsx fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "React",
    subtitle: t({
      en: "on Lynx",
      fr: "sur Lynx",
      es: "en Lynx",
    }),
    description: t({
      en: "Tap the logo and have fun!",
      fr: "Appuyez sur le logo et amusez-vous!",
      es: "¡Toca el logo y diviértete!",
    }),
    hint: [
      t({
        en: "Edit",
        fr: "Modifier",
        es: "Editar",
      }),
      " src/App.tsx ",
      t({
        en: "to see updates!",
        fr: "pour voir les mises à jour!",
        es: "para ver actualizaciones!",
      }),
    ],
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "React",
    "subtitle": {
      "$t": {
        "en": "on Lynx",
        "fr": "sur Lynx",
        "es": "en Lynx"
      }
    },
    "description": {
      "$t": {
        "en": "Tap the logo and have fun!",
        "fr": "Appuyez sur le logo et amusez-vous!",
        "es": "¡Toca el logo y diviértete!"
      }
    },
    "hint": [
      {
        "$t": {
          "en": "Edit",
          "fr": "Modifier",
          "es": "Editar"
        }
      },
      " src/App.tsx ",
      {
        "$t": {
          "en": "to see updates!",
          "fr": "pour voir les mises à jour!",
          "es": "para ver actualizaciones!"
        }
      }
    ]
  }
}
```

> לפרטים נוספים על הצהרות תוכן, עיינו ב[תיעוד התוכן של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md).

- [תיעוד התוכן של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)

</Step>
<Step number={7} title="שימוש ב-Intlayer ברכיבים שלכם">

השתמשו ב-hook של `useIntlayer` ברכיבי צאצא כדי לקבל תוכן מתורגם.

```tsx fileName="src/App.tsx"
import { useCallback, useState } from "@lynx-js/react";
import { useIntlayer } from "react-intlayer";

import "./App.css";
import arrow from "./assets/arrow.png";
import lynxLogo from "./assets/lynx-logo.png";
import reactLynxLogo from "./assets/react-logo.png";
import { LocaleSwitcher } from "./components/LocaleSwitcher.jsx";

export const App = () => {
  const [alterLogo, setAlterLogo] = useState(false);
  const { title, subtitle, description, hint } = useIntlayer("app");

  const onTap = useCallback(() => {
    "background only";
    setAlterLogo(!alterLogo);
  }, [alterLogo]);

  return (
    <view>
      <view className="Background" />
      <view className="App">
        <view className="Banner">
          <view className="Logo" bindtap={onTap}>
            {alterLogo ? (
              <image src={reactLynxLogo} className="Logo--react" />
            ) : (
              <image src={lynxLogo} className="Logo--lynx" />
            )}
          </view>
          <text className="Title">{title}</text>
          <text className="Subtitle">{subtitle}</text>
        </view>
        <view className="Content">
          <image src={arrow} className="Arrow" />
          <text className="Description">{description}</text>
          <text className="Hint">
            {hint[0]}
            <text style={{ fontStyle: "italic" }}>{hint[1]}</text>
            {hint[2]}
          </text>
        </view>
        <LocaleSwitcher />
        <view style={{ flex: 1 }}></view>
      </view>
    </view>
  );
};
```

> `<text>` מציג את התוכן כפי שהוא. props שמקבלים רק מחרוזת, כמו `accessibility-label`, דורשים `.value`, למשל `accessibility-label={title.value}`.

</Step>
<Step number={8} title="שינוי שפת האפליקציה" isOptional={true}>

כדי להחליף שפות מתוך הרכיבים שלכם, תוכלו להשתמש במתודה `setLocale` של ה-hook ‏`useLocale`:

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { type FC } from "react";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales, locale } = useLocale();

  return (
    <view
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
      }}
    >
      {availableLocales.map((localeEl) => (
        <text
          key={localeEl}
          style={{
            color: localeEl === locale ? "#fff" : "#888",
            fontSize: "12px",
          }}
          bindtap={() => setLocale(localeEl)}
        >
          {getLocaleName(localeEl)}
        </text>
      ))}
    </view>
  );
};
```

פעולה זו מפעילה רינדור מחדש של כל הרכיבים המשתמשים בתוכן של Intlayer, וכעת הם יציגו תרגומים עבור השפה החדשה.

> עיינו ב[תיעוד של `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/useLocale.md) לפרטים נוספים.

- [תיעוד של `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/useLocale.md)

</Step>

</Steps>

## הגדרת TypeScript (אם אתם משתמשים ב-TypeScript)

Intlayer מייצר הגדרות טיפוסים בתיקייה מוסתרת (כברירת מחדל `.intlayer`) כדי לשפר את ההשלמה האוטומטית ולתפוס שגיאות תרגום:

```json5 fileName="tsconfig.json"
{
  // ... תצורת ה-TS הקיימת שלכם
  "include": [
    "src", // קוד המקור שלכם
    ".intlayer/types/**/*.ts", // <-- ודאו שהטיפוסים שנוצרו אוטומטית נכללים
    // ... כל דבר אחר שכבר כללתם
  ],
}
```

זה מה שמאפשר תכונות כגון:

- **השלמה אוטומטית (Autocompletion)** עבור מפתחות המילון שלכם.
- **בדיקת טיפוסים (Type checking)** המזהירה אם אתם ניגשים למפתח שאינו קיים או אי התאמה בטיפוס.

![שגיאת TypeScript ב-home.content.ts: חסר תרגום en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

## הגדרת Git

התיקייה `.intlayer` נוצרת על ידי Intlayer, לכן השאירו אותה מחוץ ל-Git. הוסיפו אותה ל-`.gitignore`:

```bash
# התעלמות מקבצים שנוצרו על ידי Intlayer
.intlayer
```

### תוסף ל-VS Code

התקינו את התוסף של Intlayer ל-VS Code:

- [התקנה מ-VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

תוסף זה מספק:

- **השלמה אוטומטית (Autocompletion)** עבור מפתחות תרגום.
- **זיהוי שגיאות בזמן אמת** עבור תרגומים חסרים.
- **תצוגה מקדימה מוטבעת (Inline previews)** של תוכן מתורגם.
- **פעולות מהירות (Quick actions)** ליצירה ועדכון קלים של תרגומים.

![לחיצה על F12 על useIntlayer ב-Home.tsx פותחת את קובץ התוכן home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

לפרטים נוספים על אופן השימוש בתוסף, עיינו ב[תיעוד התוסף של Intlayer ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md).

- [תיעוד התוסף של Intlayer ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)

## שאלות נפוצות

<FAQ>

<Question title="האם אפשר להשתמש ב-hooks של react-intlayer באפליקציית ReactLynx?">

כן. התקינו `intlayer`, `react-intlayer` ו-`lynx-intlayer`, הוסיפו `pluginIntlayerLynx()` ל-`lynx.config.ts`, ועטפו את קומפוננטת השורש ב-`IntlayerProvider`. הקומפוננטות קוראות אז ל-`useIntlayer` ול-`useLocale` כמו באפליקציית web של React. רנדרו את הערכים בתוך אלמנטים של `<text>`, והשתמשו ב-`.value` עבור props שמקבלים רק מחרוזת, כמו `accessibility-label`.

</Question>

<Question title="למה צריך intlayerPolyfill() באפליקציית Lynx?">

ייתכן ש-runtime של Lynx חסר APIs ש-Intlayer וה-dependencies שלו מצפים להם מדפדפן. `intlayerPolyfill()` מתוך `lynx-intlayer` מוסיף `structuredClone` כשהוא חסר, וגרסאות no-op של `window.addEventListener`, `removeEventListener` ו-`postMessage` כש-`window` קיים בלעדיהן. קראו לו פעם אחת בקובץ הכניסה, לפני `root.render()`.

</Question>

<Question title="איך מגדירים את שפת ברירת המחדל של אפליקציית Lynx?">

הגדירו `internationalization.defaultLocale` ב-`intlayer.config.ts`. כדי לבחור אותה בעת ההפעלה, למשל מערך שה-host ה-native מעביר לאפליקציה, תנו אותו ל-provider:

```tsx fileName="src/index.tsx"
<IntlayerProvider defaultLocale="fr">
  <App />
</IntlayerProvider>
```

המשתמשים יכולים אז להחליף שפה עם `setLocale` מתוך `useLocale`.

</Question>

</FAQ>

## הרחבה נוספת

- [עורך ויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
