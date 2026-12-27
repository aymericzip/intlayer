---
createdAt: 2025-09-09
updatedAt: 2026-12-26
priority: 8
title: "מהדר Intlayer | חילוץ תוכן אוטומטי עבור i18n"
description: "חלץ תוכן מהרכיבים שלך באופן אוטומטי באמצעות מהדר ה-Intlayer, עבור i18n מהיר יותר ב-Vite, ב-Next.js ועוד."
keywords:
  - Intlayer
  - Compiler
  - מהדר
  - Internationalization
  - בינאום
  - i18n
  - Automation
  - אוטומציה
  - Extraction
  - חילוץ
  - Speed
  - מהירות
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: 'בחירת המקום של התוכן שחולץ באמצעות כללי תוכן. `compiler.output`, `compiler.noMetadata` ו-`compiler.dictionaryKeyPrefix` הוחלפו. החילוץ עובד ללא נתיב פלט, וגם אל קבצי הודעות של next-intl, i18next, vue-i18n, react-intl או Lingui. חילוץ תבניות Angular ותבניות Pug של Vue, דילוג על `translate="no"`, ניתוח קבצי Flow, והוספת `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "תיקון ההנחיה להגדרת הקומפיילר עם `intlayer init --interactive`"
  - version: 9.9.7
    date: 2026-12-02
    changes: "חילוץ `description` כברירת מחדל, הוספת `extractAttributes`, `extractComponentProps` ו-`cache`, תיעוד מחרוזות ברמת המודול לאחר החלפת שפה"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 9.0.0
    date: 2026-06-24
    changes: "הוספת שינוי לגבי Intlayer v9"
  - version: 8.2.0
    date: 2026-03-09
    changes: "עדכון אפשרויות מהדר, הוספת תמיכה ב-FilePathPattern"
  - version: 8.1.7
    date: 2026-02-25
    changes: "עדכון אפשרויות מהדר"
  - version: 7.3.1
    date: 2025-11-27
    changes: "שחרור ראשוני של המהדר"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# מהדר Intlayer: חילוץ תוכן אוטומטי עבור i18n

<iframe title="הכול על i18n: המדריך המלא לבינאום ווב" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## מהו מהדר ה-Intlayer (Intlayer Compiler)?

**מהדר ה-Intlayer** הופך את הבינאום (i18n) לאוטומטי. הוא סורק את קוד המקור (JSX, TSX, JS, TS, Vue, Svelte, Astro, ותבניות Angular דרך `intlayer extract`), מחלץ את התוכן ומייצר את קבצי המילונים. התוכן נשאר לצד הקומפוננטות, ו-Intlayer שומר על המילונים מסונכרנים.

![מהדר ה-Intlayer הופך את הטקסט שב-Home.tsx לקובץ home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## מדוע להשתמש במהדר ה-Intlayer?

- **אוטומציה**: ביטול הצורך בהעתקה והדבקה ידנית של תוכן לתוך מילונים.

- **מהירות**: חילוץ תוכן מותאם אישית המבטיח שתהליך הבנייה שלך יישאר מהיר.

- **חוויית מפתח**: שמירת הצהרות התוכן בדיוק במקום שבו הן בשימוש, מה שמשפר את יכולת התחזוקה.

- **עדכונים חיים**: מתחבר ל-Hot Module Replacement (HMR), כך שקומפוננטה שנערכה מחולצת מחדש במהלך הפיתוח.

עיין במאמר הבלוג [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md) להשוואה מעמיקה יותר.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)

## מתי לא כדאי להשתמש במהדר ה-Intlayer?

המהדר עובד ישר מהקופסה, אך יש לו פשרות:

- **עמימות יוריסטית**: המהדר צריך לנחש מהו תוכן שהמשתמש רואה ומהי לוגיקה של האפליקציה (`className="active"`, קודי סטטוס, מזהי מוצרים). ב-codebase מורכב צפו לזיהויים שגויים או לסטרינגים שהוחמצו, שמתקנים בעזרת הערות וחריגים.

- **חילוץ סטטי בלבד**: החילוץ מסתמך על ניתוח סטטי. סטרינגים שקיימים רק בזמן ריצה (קודי שגיאה מ-API, שדות CMS וכו') לא ניתנים לגילוי או לתרגום, ולכן עדיין צריך אסטרטגיית i18n בזמן ריצה עבורם.

להשוואה ארכיטקטונית מעמיקה יותר, עיין במאמר הבלוג [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)

כדי להפוך את ה-i18n לאוטומטי ולשמור על שליטה מלאה בתוכן, אפשר במקום זאת להריץ את הפקודה `intlayer extract` (ראו [תיעוד CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)), או את הפקודה `Intlayer: extract content to Dictionary` מתוסף Intlayer ל-VS Code (ראו [תיעוד התוסף ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)).

- [תיעוד CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)
- [תיעוד הרחבת VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)

## שימוש

> הדרך המהירה ביותר לחבר את ה-compiler היא `npx intlayer init --interactive`: כשהיא שואלת איך אתם מצהירים על התוכן, בחרו מבנה והיא תכתוב את כלל התוכן המתאים. ראו את [מדריך הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md). ב-Next.js וב-Vite, ה-compiler פעיל ברגע ש-`compiler.enabled` מוגדר. ללא כלל, התוכן שחולץ נכתב ל-`./{{fileName}}.content.ts` ליד כל רכיב.

<Tabs>
 <Tab value='vite'>

### Vite

באפליקציות Vite (React, Vue, Svelte וכו'), המהדר הוא חלק מהתוסף `intlayer()` של `vite-intlayer`. אין תוסף נפרד לרשום.

#### התקנה

```bash
npm install vite-intlayer
```

#### תצורה

התוסף `intlayer()` כבר כולל את ה-compiler. הוא פעיל ברגע ש-`compiler.enabled` מוגדר ב-`intlayer.config.ts` (ראו [תצורה מותאמת](#תצורה-מותאמת-אישית) בהמשך):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> התוסף העצמאי `intlayerCompiler()` עדיין מיוצא עבור הגדרות מתקדמות. רישומו לצד `intlayer()` הוא בטוח, שכן המהדר מונע כפילויות של עצמו ורץ פעם אחת בלבד.

ראה את המדריך המלא: [תרגום Vite ו-React עם Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md)

- [תרגום Vite ו-React עם Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_vite+react.md)

#### תמיכה בפריימוורקים

תוסף ה-Vite מזהה ומטפל אוטומטית בסוגי קבצים שונים:

- **React / JSX / TSX**: מטופל באופן טבעי (native).

- **Vue**: מטופל על ידי `@intlayer/vue-compiler`, הכלול ב-`vue-intlayer`.

- **Svelte**: מטופל על ידי `@intlayer/svelte-compiler`, הכלול ב-`svelte-intlayer`.

- **Vue עם Pug** (`<template lang="pug">`): נקרא דרך החבילה `pug` שהפרויקט שלכם כבר מתקין כדי לקמפל אותו.

אין צורך בחבילה נוספת: שני המחלצים מגיעים עם חבילת ה-framework שכבר התקנתם.

 </Tab>
 <Tab value='nextjs'>

### Next.js

ב-Next.js המהדר רץ כ-loader של ה-bundler, בשם `next-intlayer/extractor-loader`. `withIntlayer` רושם אותו **גם** ב-Turbopack **וגם** ב-webpack, ולכן אין צורך לכתוב `babel.config.js`.

#### התקנה

```bash
npm install @intlayer/babel
```

#### תצורה

התקינו את `@intlayer/babel` ועטפו את `next.config.ts` ב-`withIntlayer`, שירשום את ה-loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

ה-loader רץ על קבצי `.tsx`, `.jsx` ו-`.js` (ב-Turbopack לפני Next.js 16 רק `.tsx` ו-`.jsx`), ולא על `.ts`. הוא רץ לפני `next-swc-loader` ולכן קורא את ה-JSX המקורי שלכם. בזמן הידור כל קובץ, התוכן שלו מחולץ לקבצי `.content` ונבנה אל `.intlayer`.

 </Tab>

 <Tab value="Babel">

### Babel

עבור אפליקציות מבוססות Webpack המשתמשות ב-Babel, תוכל להגדיר את המהדר באמצעות התוסף `@intlayer/babel`.

#### התקנה

```bash
npm install @intlayer/babel
```

#### תצורה

עדכן את ה-`babel.config.js` שלך (או `babel.config.json`) כדי לכלול את תוסף החילוץ. אנו מספקים פונקציית עזר `getExtractPluginOptions` לטעינת תצורת Intlayer שלך באופן אוטומטי.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // חילוץ תוכן מרכיבים לתוך מילונים
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // אופטימיזציה של ייבוא על ידי החלפת useIntlayer בייבוא ישיר של מילונים
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

לאחר מכן התוכן של הקומפוננטות מחולץ למילונים במהלך ה-build.

 </Tab>
</Tabs>

### תצורה מותאמת אישית

כדי להתאים את התנהגות ה-compiler, עדכנו את הקובץ `intlayer.config.ts` בשורש הפרויקט. לאן הולך התוכן של כל רכיב, מפתח המילון שלו ופורמט היעד מוגדרים באמצעות [כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md). הריצו `npx intlayer config explain <component>` כדי לראות את הכלל שחל על רכיב.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * לאן נכתב התוכן שחולץ: ה-glob של `code` המדויק ביותר גובר.
   * ללא כלל: `./{{fileName}}.content.ts` ליד כל רכיב.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // עמודים נכתבים לקבצי ההודעות של next-intl, מפתח אחד לכל רכיב
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * מציין אם יש להפעיל את המהדר.
     * הגדר ל-'build-only' כדי לדלג על המהדר במהלך פיתוח ולהאיץ את זמני ההפעלה.
     */
    enabled: true,

    /**
     * מציין אם יש לשמור את הרכיבים לאחר הטרנספורמציה.
     *
     * - אם `true`, המהדר ישכתב את קובץ הרכיב בדיסק. כך שהשינוי יהיה קבוע, והמהדר ידלג על השינוי בתהליך הבא. בדרך זו, המהדר יכול לבצע שינוי באפליקציה, ולאחר מכן ניתן להסירו.
     *
     * - אם `false`, המהדר יזריק את קריאת הפונקציה `useIntlayer()` לתוך הקוד בפלט הבנייה בלבד, וישמור על בסיס הקוד ללא שינוי. השינוי יתבצע בזיכרון בלבד.
     */
    saveComponents: false,

    /**
     * מאפיינים שמחולצים מכל רכיב, בנוסף למאפיינים המובנים
     * `title`, `description`, `placeholder`, `alt`, `aria-label` ו-`label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * חילוץ גם של props מחרוזת דמויי טקסט חופשי של רכיבים
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * שימוש חוזר בחילוץ של רכיבים שלא השתנו בין בניות.
     */
    cache: true,
  },
};

export default config;
```

### הפניה לתצורת המהדר (Compiler Configuration Reference)

הגדירו את האפשרויות האלה בבלוק `compiler` של `intlayer.config.ts`:

- **enabled**:
  - _סוג_: `boolean | 'build-only'`
  - _ברירת מחדל_: `false`
  - _תיאור_: מציין אם יש להפעיל את המהדר.

- **saveComponents**:
  - _סוג_: `boolean`
  - _ברירת מחדל_: `false`
  - _תיאור_: מציין אם יש לשמור את הרכיבים לאחר הטרנספורמציה.
    - אם `true`, המהדר משכתב את קובץ הקומפוננטה בדיסק. השינוי קבוע, ולכן אפשר להסיר את המהדר לאחר מכן.
    - אם `false`, הוא מזריק את הקריאה ל-`useIntlayer()` רק לפלט ה-build, בזיכרון. קבצי המקור נשארים ללא שינוי.

- **extractAttributes**:
  - _סוג_: `string[]`
  - _ברירת מחדל_: `undefined`
  - _תיאור_: תכונות שמחולצות מכל אלמנט, בנוסף לתכונות המובנות `title`, `description`, `placeholder`, `alt`, `aria-label` ו-`label`. חל על קומפוננטות React, Vue, Svelte ו-Angular.
  - _דוגמה_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _סוג_: `boolean`
  - _ברירת מחדל_: `false`
  - _תיאור_: מחלץ גם props מחרוזת דמויי טקסט חופשי של רכיבים, כמו `<SettingsRow hint="Shown in the sidebar" />`.
  - _הערה_: חל רק על רכיבים ששמם מתחיל באות גדולה (`SettingsRow`, `Menu.Item`) ועל ערכים בני שתי מילים ומעלה. props של מזהים ושל עיצוב לעולם אינם מחולצים: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _סוג_: `boolean`
  - _ברירת מחדל_: `true`
  - _תיאור_: משתמש מחדש בחילוץ של קומפוננטה אם קוד המקור, תצורת המהדר והצהרת התוכן שלה לא השתנו מאז ה-build האחרון. התוצאות נשמרות ב-`.intlayer/cache/compiler`.
  - _הערה_: עריכת רכיב, או קובץ התוכן שאליו הוא חולץ, מחלצת מחדש רק את הרכיב הזה. הגדירו `false` כדי לחלץ את כל הרכיבים בכל בנייה.

### מאפיינים שמחולצים

בתבניות JSX, Vue, Svelte ו-Angular, המהדר מחלץ את ערך הטקסט של התכונות האלה מכל אלמנט: `title`, `description`, `placeholder`, `alt`, `aria-label` ו-`label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

הוסיפו מאפיינים נוספים באמצעות `compiler.extractAttributes`, או אפשרו למהדר לבחור את ה-props דמויי הטקסט החופשי של הרכיבים שלכם באמצעות `compiler.extractComponentProps`. כדי להשאיר ערך מסוים מחוץ למילון, סמנו אותו ב-`intlayer-ignore-next-line` (ראו בהמשך).

### מחרוזות שמוצהרות ברמת המודול

סטרינגים שמוצהרים מחוץ לקומפוננטה (קבוע, מערך תצורה) נקראים פעם אחת, בטעינת המודול. לכן המהדר קורא את המילון שלהם בכל גישה, והם עוקבים אחרי החלפת locale:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// לאחר הקומפילציה:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

מאפייני אובייקט הופכים ל-getters, ופונקציות קוראות את המילון כשקוראים להן. ערך שמחושב פעם אחת ברמת המודול (`const LABEL = "Theme"`, או סטרינג בתוך מערך) שומר על ה-locale של אותו רגע, וה-build מציג אותו באזהרה. העבירו אותו לקומפוננטה, לפונקציה או למאפיין אובייקט כדי שיעקוב אחרי ה-locale.

### החרגת מחרוזות מהחילוץ

המהדר מחלץ כל סטרינג שנראה כמו טקסט למשתמש, גם מילים בודדות (`Save`, `Settings`, `Counter`). הוא לא יכול להבדיל בין תווית לשם פרטי או שם מותג, ולכן סמנו אותם בהנחיית הערה:

- `intlayer-ignore-next-line`: מדלגת על המחרוזות של השורה הבאה. כשהיא ממוקמת מעל רכיב JSX, Vue או Svelte, היא מדלגת גם על הטקסט והמאפיינים של הרכיב.
- `intlayer-ignore-line`: מדלגת על המחרוזות של השורה שלה עצמה.
- `intlayer-ignore-file`: מדלגת על הקובץ כולו. מקמו אותה בראש הקובץ.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

בתבניות Vue, Svelte ו-Angular, השתמשו בהערת HTML: `<!-- intlayer-ignore-next-line -->`. בתבנית Pug, השתמשו ב-`//- intlayer-ignore-next-line`.

[תוסף VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md) כותב את ההערות האלה בשבילכם: בקבצי React, Vue, Svelte ו-Angular, כל שורה עם טקסט מקודד מסתיימת ב-`Extract · Ignore` (`Ignore` מופיע כשהמהדר מופעל).

- [הרחבת VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)

אלמנט המסומן ב-`translate="no"` שומר על הטקסט והתכונות שלו כפי שהם, בתבניות JSX, Vue, Svelte ו-Angular:

```html
<span translate="no">Intlayer</span>
```

כלל ה-ESLint `intlayer/no-raw-text` קורא את אותן הנחיות, כך שמחרוזות שדולגו גם לא מדווחות.

### השלמת תרגומים חסרים

השתמשו ב-CLI כדי למצוא תרגומים חסרים, ואז להשלים אותם:

```bash packageManager="npm"
npx intlayer test         # בדיקה אם ישנם תרגומים חסרים
```

```bash packageManager="yarn"
yarn intlayer test         # בדיקה אם ישנם תרגומים חסרים
```

```bash packageManager="pnpm"
pnpm intlayer test         # בדיקה אם ישנם תרגומים חסרים
```

```bash packageManager="bun"
bun x intlayer test         # בדיקה אם ישנם תרגומים חסרים
```

```bash packageManager="npm"
npx intlayer fill         # השלמת תרגומים חסרים
```

```bash packageManager="yarn"
yarn intlayer fill         # השלמת תרגומים חסרים
```

```bash packageManager="pnpm"
pnpm intlayer fill         # השלמת תרגומים חסרים
```

```bash packageManager="bun"
bun x intlayer fill         # השלמת תרגומים חסרים
```

### חילוץ (Extract)

כדי לחלץ תוכן מהקוד, הריצו:

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

בפרויקט Angular, `intlayer extract` משכתב כל קומפוננטה יחד עם התבנית שלה, inline (`template`) או בקובץ `templateUrl`. המחלקה קוראת את התוכן דרך שדה signal, `content = useIntlayer('key')`: ‏`content().title` בתבנית, `this.content().title.value` במתודות. שדה טקסט הופך ל-getter כדי לעקוב אחרי ה-locale; שדה שהקוד מציב בו ערך שומר על ה-locale שבו נבנה.

### בדיקה ב-CI

`intlayer extract --check` מחלץ את כל הקומפוננטות בזיכרון ואינו כותב דבר. הפקודה מסתיימת בקוד 1 כשטקסט חסר במילון שלו (חילוץ בזמן build), או כשקומפוננטה עדיין מכילה טקסט לחילוץ (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> לפרטים נוספים, עיין ב[תיעוד ה-CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md).

- [תיעוד ה-CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)

## שאלות נפוצות

<FAQ>

<Question title="איך מחלצים אוטומטית מחרוזות מקודדות לקובצי תרגום?">

הריצו `npx intlayer extract` כדי להעביר את הטקסט של הקומפוננטות לקובצי תוכן פעם אחת. כדי לעשות זאת בכל build, הגדירו `compiler.enabled: true` ב-`intlayer.config.ts`: ב-Vite התוסף `intlayer()` מטפל אז בחילוץ, וב-Next.js עושה זאת `withIntlayer`, ברגע ש-`@intlayer/babel` מותקן. כברירת מחדל, כל קומפוננטה מקבלת קובץ `.content.ts` לידה.

</Question>

<Question title="למה חלק מהטקסט המקודד לא מחולץ על ידי ה-Intlayer Compiler?">

החילוץ מסתמך על ניתוח סטטי, ולכן לא ניתן למצוא טקסט שקיים רק בזמן ריצה, כמו הודעת שגיאה של API. attribute מותאם אישית צריך `compiler.extractAttributes`, ופרוזה שמועברת כ-prop של קומפוננטה עשויה לדרוש `compiler.extractComponentProps`. בדקו גם אם יש `translate="no"` או הערת `intlayer-ignore`. ב-Next.js, ה-loader לא מעבד קובצי `.ts`.

</Question>

<Question title="האם ה-Intlayer Compiler מתרגם את התוכן שלי?">

חילוץ ותרגום הם שני צעדים. ה-compiler מעביר את הטקסט שלכם למילונים, בשפה שבה כתבתם אותו. כדי להוסיף את ה-locales האחרים, הריצו `npx intlayer test` כדי לראות תרגומים חסרים, ואז [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md) כדי לתרגם אותם עם AI. בדקו את התרגומים שנוצרו כמו כל שינוי קוד אחר.

</Question>

<Question title="האם ה-Intlayer Compiler יכול לכתוב לקובצי JSON של next-intl או i18next?">

כן. content rule עם `format` שולח את הטקסט שחולץ לקובצי ההודעות של next-intl, i18next, vue-i18n, react-intl או Lingui במקום לקובצי `.content.ts`. אתם מתאימים קומפוננטות באמצעות glob של `code`, כך שאפשר לשמור על מבנה הקבצים הנוכחי בחלק אחד של האפליקציה. ראו [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md).

</Question>

</FAQ>
