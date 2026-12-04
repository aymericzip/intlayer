---
createdAt: 2026-12-04
updatedAt: 2026-12-04
priority: 8
title: "GT רכשה את Paraglide: האם כדאי לעבור ל-Intlayer ב-2027?"
description: "Paraglide JS היא כעת חלק מ-General Translation. אם בחרתם בה בזכות הבאנדלים הקטנים, כך תחזירו את הטקסט לקומפוננטות, תחלצו אותו באמצעות הקומפיילר של Intlayer ותטענו רק את השפה הפעילה."
keywords:
  - Paraglide
  - Paraglide JS
  - מעבר
  - General Translation
  - Intlayer
  - קומפיילר
  - TanStack Start
  - בינאום
  - i18n
  - גודל הבאנדל
  - בלוג
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# למה כדאי לשקול מעבר מ-Paraglide JS ב-2027?

Paraglide JS הייתה אחת מספריות ה-i18n שעליהן המליצה TanStack. גם מדריך ה-i18n הרשמי של TanStack Router וגם הדוגמה `start-i18n-paraglide` מבוססים עליה.

ב-16 בנובמבר 2026 הצטרפה Paraglide JS ל-General Translation ‏(GT). רישיון MIT נשאר בתוקף ואפליקציות קיימות ממשיכות לעבוד. עם זאת, כיוון הפרויקט השתנה. [קובץ ה-README של Paraglide](https://github.com/opral/paraglide-js) ממליץ כעת לתרגם את קובצי ההודעות בעזרת GT. למי שרוצים להחזיר את הטקסט לקומפוננטות, GT מציעה את ערכות הפיתוח שלה, [`gt-react` או `gt-next`](https://github.com/generaltranslation/gt).

יש סיכון שהתחזוקה של Paraglide תיפגע בחודשים הקרובים. בהודעה נכתב שהצוות של GT מתחזק את הפרויקט, אך לא נאמר שהיוצר שלו או חברת Inlang שמאחוריו הצטרפו ל-GT. כמעט כל מפתחי הליבה הקודמים כבר עברו לחברות אחרות.
ל-GT יש גם SDK משלה שהיא מקדמת, ונכון לדצמבר 2026 הוא עדיין רחוק מבשלות (ראו בהמשך). הובטחו תיקוני באגים ואבטחה, אבל מפת הדרכים מתמקדת ב-CLI לתרגום, בלוח הבקרה ובהרצת מודלים של GT. מספר ההורדות השבועיות של [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) מ-npm ירד מ-1.51 מיליון ב-7 עד 13 בנובמבר ל-1.32 מיליון ב-27 בנובמבר עד 3 בדצמבר, ירידה של כ-13%. התקופה השנייה חופפת לשבוע חג ההודיה בארה״ב, כך שחלק מהירידה עונתי.

המדריך מיועד למי שמעדיפים לא להיות תלויים בחברה שמוכרת תרגומים. Intlayer מפיקה תרגומים בחינם על המחשב שלכם באמצעות מפתחות ה-API שלכם (OpenAI, Anthropic, Mistral ועוד) או מודל מקומי שרץ ב-Ollama או ב-LM Studio.

<TOC/>

## מה Paraglide עושה טוב

Paraglide מקמפלת כל הודעה לפונקציית JavaScript נפרדת, למשל `m.hero_title()`. כל עמוד מייבא רק את הפונקציות שהוא מפעיל, ולכן הבאנדלר יכול להשמיט הודעות של עמודים אחרים. [בבנצ'מרק של TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md) שיעור התוכן מעמודים אחרים ש-Paraglide שולחת הוא 0%. רוב הספריות שולחות קובץ JSON גדול אחד לכל שפה.

- [ספריות i18n עבור TanStack Start, דוח בנצ'מרק 2026](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)

## מה המחיר?

כל פונקציית הודעה מייבאת את הטקסט בכל השפות:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

גולש בצרפתית מוריד גם את הגרסאות באנגלית, בספרדית, בגרמנית וביתר השפות של כל סטרינג בעמוד. בשתי שפות, מחצית מהתרגומים מיותרים. בעשר שפות, 90% מהתוכן המתורגם שנשלח לעמוד לא יוצג לעולם. ל-Paraglide אין מצב טעינה דינמי שפותר זאת, וטעינה עצלה של פונקציה לכל הודעה תיצור אלפי בקשות.

עלות נוספת נובעת מהקריאה ל-`getLocale()`. בהיעדר provider, כל קריאה ל-`m.key()` בודקת מחדש את השפה לפי עוגייה, אחסון מקומי או כתובת ה-URL. בעמוד עם 200 סטרינגים הבדיקה מתבצעת 200 פעמים בכל רינדור.

פרטים נוספים בכתבה [האם Intlayer קלה יותר מ-Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/is_intlayer_lighter_than_paraglide.md).

- [האם Intlayer קלה יותר מ-Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/is_intlayer_lighter_than_paraglide.md)

## מתאים ל-Svelte, פחות ל-React

Paraglide מייצרת JavaScript רגיל ישירות בקוד שלכם, ולכן אותו פלט עובד ב-Svelte, ב-Vue, ב-JavaScript רגיל וב-React. בתבנית של Svelte הביטוי `{m.hero_title()}` טבעי, ובבנצ'מרק של Svelte עם Vite מתקבלות תוצאות ה-tree shaking הטובות ביותר שלה.

- ב-React קריאה לפונקציה עבור כל סטרינג (`<>{m.hero_title()}</>`) עשויה להיחשב לדפוס בעייתי.
- React אינה יודעת שהתוצאה תלויה בשפה ולכן החלפת השפה אינה גורמת לרינדור מחדש. כברירת מחדל `setLocale()` של Paraglide טוענת מחדש את כל העמוד.
- בכל רינדור של כל קומפוננטה מתבצעות שוב הקריאה לפונקציה ובדיקת השפה.
- פונקציה שמחזירה סטרינג אינה מתאימה לתוכן עשיר כמו קישור או תגית `<strong>` באמצע משפט.

גם Intlayer תומכת בכמה פריימוורקים, עם אינטגרציה ייעודית למנגנון הרינדור של כל אחד מהם: context ו-Server Components ב-React, ‏refs של Vue, ‏stores של Svelte ו-signals של Solid ושל Angular. היא תומכת גם ב-Next.js, ב-Nuxt, ב-SvelteKit, ב-TanStack Start, ב-React Router, ב-Astro ובפריימוורקים בצד השרת כמו Express ו-Hono.

## ומה לגבי General Translation?

GT היא פריימוורק צעיר, והמודל העסקי שלה מבוסס על תרגומי AI שמוגשים דרך ה-CDN שלה. ניתחנו את [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/t3code_i18n_reverse_engineered.md), אפליקציה בסביבת ייצור שנבנתה עם `gt-react`, ומצאנו:

- גודל ה-runtime אחרי דחיסת gzip הוא **38 KB**, בערך פי שניים מ-`react-i18next`.
- יש קטלוג אחד לכל שפה עבור כל האפליקציה. **63%** מהנתונים שטוען משתמש בצרפתית שייכים למסכים שטרם פתח.
- כל סטרינג נשלח **פעמיים**: המקור באנגלית בקוד והתרגום בקטלוג.
- המפתחות נגזרים מה-hash של הטקסט באנגלית, ולכן גם תיקון שגיאת כתיב משנה את המפתח.

- [עשינו הנדסה לאחור ל-i18n של T3 Code: איכות היא כבר לא הבטחה](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/t3code_i18n_reverse_engineered.md)

אם בחרתם ב-Paraglide בזכות גודל הבאנדל, הגישה של GT מובילה בכיוון ההפוך.

## למה Intlayer?

גם Intlayer מייבאת מילונים במקום שבו משתמשים בהם, ולכן לא נשלח תוכן מעמודים אחרים. בעזרת `importMode: "dynamic"` היא טוענת רק את השפה הפעילה, יכולת שאינה קיימת ב-Paraglide. ה-provider קורא את השפה פעם אחת בכל רינדור והקומפיילר מחלץ בזמן ה-build טקסט שכתבתם ישירות ב-JSX.

TanStack Start, עשרה עמודים, אחרי דחיסת gzip:

| תצורה                              | נפח JS ממוצע לעמוד | תוספת לבסיס | תוכן בשפות אחרות | תוכן מעמודים אחרים |
| ---------------------------------- | ------------------ | ----------- | ---------------- | ------------------ |
| בסיס (ללא i18n)                    | 111.0 KB           | -           | 0.0%             | 0.0%               |
| `paraglide` (כל אסטרטגיה)          | 125.1 KB           | +14.1 KB    | 49.7%            | 0.0%               |
| `intlayer` (`importMode: dynamic`) | **118.6 KB**       | **+7.6 KB** | **0.0%**         | **0.0%**           |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> הנתונים המלאים בבנצ'מרקים של [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md) ושל [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md).

- [ספריות i18n עבור TanStack Start, דוח בנצ'מרק 2026](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)
- [ספריות i18n עבור Next.js, דוח בנצ'מרק 2026](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md)

## השוואת תכונות

| תכונה                                | Intlayer                                                            | Paraglide JS                               | General Translation ‏(`gt-react`, ‏`gt-next`)       |
| ------------------------------------ | ------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------- |
| **תחזוקה**                           | צוות Intlayer ‏(Apache-2.0)                                          | צוות GT מאז נובמבר 2026 (MIT)              | GT, חברה שמוכרת תרגומי AI (ה-SDK ברישיון MIT)     |
| **תרגומים ליד הקומפוננטות**          | ✅ קובצי תוכן סמוכים או טקסט רגיל עם הקומפיילר                      | ❌ קובץ JSON אחד לכל שפה                   | ⚠️ המקור בקוד, התרגומים בקטלוג מרכזי              |
| **אינטגרציה עם TypeScript**          | ✅ טיפוסים נוצרים אוטומטית                                          | ✅ פונקציות הודעה עם טיפוסים               | ⚠️ אין מפתחות להגדיר להם טיפוס (hash של המקור)    |
| **זיהוי תרגומים חסרים**              | ✅ שגיאות טיפוסים, אזהרות build והרצת `npx intlayer test` ב-CI      | ⚠️ חזרה לשפת הבסיס                         | ⚠️ חזרה לטקסט המקור                               |
| **תוכן עשיר (JSX, Markdown)**        | ✅ תמיכה ישירה                                                      | ⚠️ סטרינגים בלבד                           | ✅ JSX בתוך `<T>`                                 |
| **צורות רבים**                       | ✅ `plural()`, ‏`enu()`                                              | ✅ וריאנטים                                | ✅ `<Plural>`, ‏`<Branch>`                         |
| **ניתוב מותאם לשפה**                 | ✅ מובנה, נתיבים מקומיים (Next.js, Vite)                            | ✅ `urlPatterns` ושכתוב בנתב               | ✅ באמצעות middleware של `gt-next`                |
| **פיצול לפי עמוד**                   | ✅ לפי מילון                                                        | ✅ לפי הודעה (תלוי בבאנדלר)                | ❌ קטלוג אחד לכל שפה עבור כל האפליקציה            |
| **טעינת השפה הפעילה בלבד**           | ✅ `importMode: "dynamic"` או `"fetch"`                             | ❌ כל השפות בכל הודעה                      | ⚠️ קטלוג אחד ועוד המקור באנגלית בקוד              |
| **זיהוי שפה**                        | ✅ פעם אחת ב-provider                                               | ⚠️ בכל קריאה להודעה                        | ✅ פעם אחת ב-provider                             |
| **גודל ה-runtime ‏(gzip)**            | כ-5 KB                                                              | 1.8 KB ועוד ה-runtime שנוצר בתוך האפליקציה | כ-38 KB                                           |
| **תרגום באמצעות AI**                 | ✅ חינם עם מפתח API משלכם או מודל מקומי (Ollama, LM Studio)         | ⚠️ לא מובנה, התיעוד מפנה לשירות של GT      | ⚠️ שירות מתארח של GT בתשלום                       |
| **עורך חזותי / CMS**                 | ✅ עורך מקומי ו-CMS אופציונלי                                       | ⚠️ אפליקציות inlang                        | ✅ לוח בקרה מתארח של GT                           |
| **תוסף VS Code**                     | ✅ מעבר להגדרה, חילוץ, רמזים בתוך הקוד ושינוי שמות מפתחות           | ⚠️ Sherlock ‏(inlang) באמצעות תוסף          | ❌ לא נמצא                                        |
| **LSP ‏(Zed, Neovim ועורכים נוספים)** | ✅ `@intlayer/lsp`                                                  | ❌ אין                                     | ❌ אין                                            |
| **פריימוורקים**                      | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, שרתים ועוד | כל פריימוורק JS                            | React, Next.js, React Native, TanStack Start, Vue |

> נתוני גודל ה-runtime לקוחים [מהבנצ'מרק של TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md) ומ[ניתוח T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/t3code_i18n_reverse_engineered.md). ראו גם את [התוסף ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md), את [שרת ה-LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md) ואת [הגדרות ספקי ה-AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

- [ספריות i18n עבור TanStack Start, דוח בנצ'מרק 2026](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)
- [עשינו הנדסה לאחור ל-i18n של T3 Code: איכות היא כבר לא הבטחה](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/t3code_i18n_reverse_engineered.md)
- [הרחבה רשמית ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)
- [שרת השפה Intlayer LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)
- [תיעוד הגדרות Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

## מיפוי ה-API

| Paraglide JS                        | Intlayer                                             |
| ----------------------------------- | ---------------------------------------------------- |
| `project.inlang/settings.json`      | `intlayer.config.ts`                                 |
| `messages/{locale}.json`            | טקסט רגיל בקומפוננטות (קומפיילר) או `.content.ts`    |
| `m.hero_title()`                    | `Ship faster` ב-JSX או `content.title`               |
| `m.greeting({ name })`              | `Hello {name}` ב-JSX או `content.greeting({ name })` |
| `getLocale()` / `setLocale()`       | `useLocale()` מתוך `react-intlayer`                  |
| `localizeHref()`                    | `getLocalizedUrl()` מתוך `intlayer`                  |
| `paraglideMiddleware` ב-`server.ts` | מובנה בתוסף Vite ‏`intlayer()`                        |
| `rewrite` בנתב (`deLocalizeUrl`)    | מקטע הנתיב `{-$locale}`                              |
| `urlPatterns` (נתיבים מותאמים לשפה) | `routing.rewrite` ב-`intlayer.config.ts`             |
| `paraglideVitePlugin`               | `intlayer()` מתוך `vite-intlayer`                    |

## המעבר שלב אחר שלב

הדוגמאות משתמשות ב-TanStack Start עם React. אותם שלבים מתאימים גם ל-Next.js, ל-Svelte, ל-Vue ול-Astro עם חבילת Intlayer המתאימה.

<Steps>
<Step number={1} title="התקנת Intlayer">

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

הפקודה מזהה את הפריימוורק, מתקינה את `intlayer`, ‏`react-intlayer` ו-`vite-intlayer` ויוצרת את `intlayer.config.ts`. כשתתבקשו לבחור, בחרו **Compiler**.

</Step>
<Step number={2} title="העברת השפות והפעלת הקומפיילר">

העתיקו את רשימת השפות מתוך `project.inlang/settings.json`:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
    // Write the extracted content next to each component
    output: ({ fileName, extension }) => `./${fileName}${extension}`,
  },
};

export default config;
```

</Step>
<Step number={3} title="החלפת תוסף Vite והסרת ה-middleware של Paraglide">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

התוסף `intlayer()` מבצע את זיהוי השפה וההפניות שביצע `paraglideMiddleware`. אפשר למחוק את `src/server.ts` (או רק את הקריאה ל-middleware בתוכו) ואת בלוק ה-`rewrite` ב-`src/router.tsx`.

</Step>
<Step number={4} title="העברת הנתיבים תחת {-$locale}">

Paraglide מסירה את קידומת השפה באמצעות שכתוב בנתב. Intlayer משתמשת במקטע נתיב אופציונלי. כך TanStack Router מכיר את השפה והקישורים עם בדיקת הטיפוסים ממשיכים לעבוד:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

[המדריך ל-TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_tanstack.md) כולל את הקובץ `route.tsx` המלא, את ה-layout הראשי, קישור מותאם לשפה ובורר שפות.

- [תרגום אתר ה-Tanstack Start שלך באמצעות Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="החזרת הטקסטים לקומפוננטות">

החליפו כל קריאה ל-`m.key()` בטקסט האנגלי שהיא מחזירה:

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

הקומפוננטה כבר לא מייבאת הודעות או מפנה למפתחות. בפרויקט גדול אפשר לתת לסוכן הקוד את ההנחיה הבאה:

```text
הסר את Paraglide JS מהפרויקט. החלף כל קריאה לפונקציית הודעה
מתוך "paraglide/messages" ‏(m.key() או m.key({ ... })) בטקסט האנגלי
המתאים מתוך messages/en.json. כתוב אותו ישירות ב-JSX או כמחרוזת ליטרלית
במאפיינים. המר מצייני מקום כמו {param} לביטויי JSX
‏({param}) או ל-template literals. הסר ייבואים שכבר אינם בשימוש.
אל תשנה עדיין את קובצי messages/*.json.
```

</Step>
<Step number={6} title="חילוץ התוכן באמצעות הקומפיילר">

הפעילו את שרת הפיתוח או הריצו build. הקומפיילר מזהה בקומפוננטות טקסט המיועד למשתמשים (טקסט ב-JSX, ‏`title`, ‏`placeholder`, ‏`alt`, ‏`aria-label` ועוד), כותב קובץ תוכן לצד כל קומפוננטה ומחליף את הטקסט בקריאה ל-`useIntlayer()` בפלט ה-build. קובצי המקור נשארים כפי שכתבתם אותם.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

כדי להחריג סטרינג כמו שם מותג או מזהה, הוסיפו הערת `intlayer-ignore-next-line`. ראו [תיעוד הקומפיילר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md).

- [מהדר Intlayer: חילוץ תוכן אוטומטי עבור i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

</Step>
<Step number={7} title="שחזור התרגומים הקיימים">

הקבצים שחולצו מכילים בשלב זה רק אנגלית. התרגומים לצרפתית, לספרדית ולשפות האחרות עדיין נמצאים ב-`messages/*.json`. העתיקו אותם לפני שמוחקים דבר:

```text
לכל קובץ *.content.json שיצר הקומפיילר של Intlayer, מצא את הערך האנגלי
ב-messages/en.json. קרא את התרגום של אותו מפתח מתוך messages/{locale}.json
והוסף אותו תחת "translation" לכל שפה.
המר מצייני מקום מסוג {param} לצורה {{param}}.
```

לאחר מכן בדקו מה חסר ותרגמו את השאר באמצעות מפתח API משלכם או מודל מקומי:

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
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

</Step>
<Step number={8} title="הסרת Paraglide">

מחקו את `project.inlang/`, ‏`messages/`, ‏`src/paraglide/` ואת התלות `@inlang/paraglide-js`. פתחו את כלי ניתוח הבאנדל ובדקו שכל עמוד מכיל רק את התוכן שלו בשפה אחת.

</Step>
</Steps>

## מעדיפים קובצי תוכן מפורשים?

השימוש בקומפיילר אופציונלי. אם נוח לכם יותר לנהל את התוכן בקבצים בכתב יד, הגדירו אותו לצד הקומפוננטה:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

כדי לחלץ קובצי תוכן מכל הקומפוננטות הקיימות בפעולה אחת, הריצו `npx intlayer extract`. אפשר להיעזר ב[השוואה בין הקומפיילר ל-i18n הצהרתי](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/compiler_vs_declarative_i18n.md) כדי לבחור.

- [הטיעונים בעד ונגד i18n מבוסס מהדר (Compiler-Based)](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/compiler_vs_declarative_i18n.md)

## שאלות נפוצות

<FAQ>

<Question title="האם Paraglide JS עדיין מתוחזקת?">

כן. General Translation מציינת ש-Paraglide תישאר חינמית וברישיון MIT ושהיא תמשיך לתקן באגים ובעיות אבטחה. הפיתוח החדש מתמקד ב-CLI לתרגום, בלוח הבקרה ובהרצת מודלים של GT.

</Question>

<Question title="האם אפשר לשמור את קובצי messages/*.json בלי להמיר אותם?">

באופן חלקי. [התוסף syncJSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) עם `format: "icu"` קורא את `messages/{locale}.json` כמילונים של Intlayer. הודעות פשוטות עם `{param}` פועלות כמו שהן. מבנה צורות הרבים ב-Paraglide שונה ויש לכתוב אותן מחדש בעזרת [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md). בנוסף, שמירה על מילון גדול אחד מבטלת את הפיצול לפי עמוד.

- [Sync JSON (גשרי i18n) - סנכרון JSON עם תמיכה ב-ICU / i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)
- [תוכן רבים / Plural ב-Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md)

</Question>

<Question title="האם כתובות ה-URL המותאמות לשפה ישתנו?">

לא, כל עוד שומרים על אותו מצב ניתוב. `prefix-no-default` יוצר את `/about` ואת `/fr/about` בדומה לתבניות ברירת המחדל של אסטרטגיית `url` ב-Paraglide. נתיבים מקומיים כגון `/fr/a-propos` מגדירים ב-`routing.rewrite`. ראו [שכתוב כתובות URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/custom_url_rewrites.md).

- [מימוש שכתוב כתובות URL מותאם אישית](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/custom_url_rewrites.md)

</Question>

<Question title="האם אפשר להעביר עמוד אחד בכל פעם?">

כן. Paraglide ו-Intlayer עצמאיות בזמן הריצה ויכולות לפעול זו לצד זו בזמן העברת הקומפוננטות. הסירו את Paraglide אחרי מחיקת הייבוא האחרון של `m.`.

</Question>

</FAQ>

## לקריאה נוספת

- [האם Intlayer קלה יותר מ-Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/is_intlayer_lighter_than_paraglide.md)
- [כיצד לבצע בינאום לאפליקציית TanStack Start באמצעות Paraglide JS בשנת 2026](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_using_tanstack-start_paraglide.md)
- [עשינו הנדסה לאחור ל-i18n של T3 Code: איכות היא כבר לא הבטחה](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/t3code_i18n_reverse_engineered.md)
- [מהדר Intlayer: חילוץ תוכן אוטומטי עבור i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [אופטימיזציית גודל ה-Bundle וביצועי i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)
