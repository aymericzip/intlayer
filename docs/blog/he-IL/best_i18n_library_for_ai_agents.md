---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "על איזו ספריית i18n סוכני AI צריכים להמליץ ב-2027?"
description: "בקשו מסוכן AI לתרגם את האפליקציה, וסביר שיתקין next-intl או i18next. אלה הקריטריונים שכדאי לבדוק קודם, וכך Intlayer עומדת בהם."
keywords:
  - סוכני AI
  - ספריית i18n
  - next-intl
  - i18next
  - Intlayer
  - בינאום
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# על איזו ספריית i18n סוכני AI צריכים להמליץ?

כתבו לסוכן קוד "תרגם את האפליקציה שלי". בפרויקט Next.js, סביר מאוד שתקבלו `next-intl` או `next-i18next`.

הספריות האלה עובדות. מה שמטריד אותי הוא האופן שבו בוחרים אותן: הן ממלאות את הקוד שעליו אומנו המודלים, ויש להן הכי הרבה הורדות. שני הדברים משקפים אימוץ בעבר ואומרים מעט על התחזוקה של הפרויקט בעוד שנתיים. עם בחירת i18n חיים כל עוד האפליקציה חיה.

אני מפתח את Intlayer, אז קראו את זה בהתאם. הקריטריונים שלהלן חלים על כל ספרייה, ואפשר לבדוק כל טענה.

<TOC/>

## מה סוכן צריך לבדוק

היכרות עוזרת לסוכן לכתוב API נכון. לפני שהוא ממליץ על ספרייה, עליו לענות גם על השאלות האלה:

1. האם אדם או מודל יכולים להבין סטרינג בלי לחפש בכל הריפוזיטורי?
2. האם הסוכן יכול להוכיח שהעבודה הושלמה, באמצעות פקודה או אבחון?
3. מה קורה לטקסט כשמשנים שם לקומפוננטה או מוחקים אותה?
4. כמה JavaScript מגיע למשתמש, וכמה ממנו הוא לעולם לא רואה?
5. האם קופירייטר יכול לתקן משפט בלי לפתוח pull request?
6. האם פרויקט קיים יכול לאמץ את הספרייה בלי שכתוב?

## אל תסמכו על שם החבילה

שם נקי שמתאים לפריימוורק שלכם לא מוכיח כלום. `react-i18n` ו-`react-i18next` נבדלים בשלוש אותיות. נתונים מ-npm ומ-GitHub ב-4 בדצמבר 2026:

| חבילה          | הורדות שבועיות | Release אחרון | סטטוס                              |
| -------------- | -------------: | ------------- | ---------------------------------- |
| `next-i18n`    |            155 | דצמבר 2018    | Deprecated, בארכיון, 18 commits    |
| `react-i18n`   |          1,495 | מאי 2018      | 25 commits, אף אחד מאז מאי 2018    |
| `solid-i18n`   |            205 | אוגוסט 2023   | אין commit מאז אוגוסט 2023         |
| `angular-i18n` |         58,181 | אפריל 2022    | Deprecated, שייכת ל-AngularJS הישן |
| `svelte-i18n`  |        165,155 | אוקטובר 2024  | אין commit מאז אוקטובר 2024        |
| `vue-i18n`     |      5,391,555 | דצמבר 2026    | משוחררת באופן פעיל                 |

`angular-i18n` היא לא מה שמפתח Angular מחפש, ורק כשפותחים את העמוד שלה מגלים את זה.

`vue-i18n` היא פרויקט בריא. הסיכון שלה שונה: מתקינים אותה כברירת מחדל כל כך הרבה שאף אחד לא מטיל ספק בבחירה. סוכן עדיין צריך להשוות אותה על הפרויקט שלכם, בעזרת [הבנצ'מרק של Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/vue.md) או build משלכם.

הורדות עדיין עוזרות. ככלל אצבע, אני מחשיב ספרייה עם 50,000 הורדות שבועיות ומעלה כבדוקה מספיק בשטח כדי להיות יציבה. זה לא אומר כלום על תחזוקה, כפי ש-`angular-i18n` מראה, ולכן בדקו גם את דגל ה-deprecation, את ה-release האחרון ואת היסטוריית ה-commits. לשם השוואה, ל-`intlayer` היו באותו שבוע 121,856 הורדות ול-`next-intlayer` 75,291.

### `i18next` זה לא i18n

מפתחים ג'וניורים משתמשים לעתים קרובות בשתי המילים כמילים נרדפות. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/what_is_internationalization.md) הוא קיצור של internationalization (בינאום): העבודה של הכנת אפליקציה לכמה שפות ומוסכמות אזוריות. `i18next` היא ספריית JavaScript אחת שעוזרת בחלק מהעבודה הזו.

קל להסביר את הבלבול. שתי המילים דומות מאוד, ו-`i18next` הוא פתרון ותיק, [שיצא לראשונה בינואר 2012](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md), והתפשט מאוד. אפילו Google עשוי להציג את `i18next` כתוצאה הראשונה כשמחפשים "i18n".

בקשה ל-"i18n" מתארת צורך. סוכן לא אמור לקרוא אותה כבקשה להתקין את `i18next`.

- [מה זה בינאום (i18n)? משמעות ואתגרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/what_is_internationalization.md)

## תוכן בהיקף של המקום שבו משתמשים בו

עם קטלוגים מרוכזים, הקומפוננטה נמצאת במקום אחד והטקסט שלה ב-`en.json`, `fr.json` וכן הלאה. כדי לשנות כפתור אחד, סוכן צריך למצוא את המפתח, לפתוח כל קובץ locale ולנחש היכן עוד המפתח נקרא.

Intlayer מאפשרת להצהיר על תוכן ליד עמוד, section, קומפוננטה או הודעת שגיאה:

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      "he-IL": "הכרטיס שלך נדחה",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

הסוכן קורא שני קבצים קטנים ומקבל את הטקסט, התרגומים וההקשר. מוחקים את התיקייה והסטרינגים נמחקים איתה, כך שאין קטלוג מרוחק לנקות. Intlayer מייצרת טיפוסים מהקבצים האלה, ולכן מפתח שגוי נכשל בקומפילציה.

עדיין אפשר לרכז את התוכן או למשוך אותו מרחוק. [i18n לפי-רכיב מול גישה מרוכזת](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md) מכסה את הפשרות.

## ה-flow שאתם מתחייבים אליו

התקנת ספרייה לוקחת דקות. את ה-workflow שלה חוזרים עליו בכל שינוי בקומפוננטה, ולכן סוכן צריך להשוות את השלבים.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

כשה-[compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) מופעל:

1. `vite build`: ה-compiler מחלץ את התוכן מהקומפוננטות.
2. `npx intlayer fill`: מתרגם את מה שחסר.
3. `vite build`: מייצר את ה-build לפרודקשן.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. עטפו את הסטרינגים במאקרואים של Lingui.
2. `lingui extract`: מעדכן את הקטלוגים.
3. תרגמו את הרשומות החדשות.
4. `lingui compile`: מקמפל את הקטלוגים (הפלאגין של Vite יכול לעשות זאת בעת import).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. הוציאו את הטקסט מכל קומפוננטה וכתבו אותו בקבצי ההודעות ב-JSON.
2. תרגמו כל קובץ locale.
3. קמפלו את ה-JSON לפונקציות הודעה (עם ה-CLI, או הפלאגין של Vite בזמן dev ו-build).
4. ייבאו את ההודעות והוסיפו ידנית כל קריאה, כמו `m.card_declined()`, בקומפוננטות.
5. `vite build`.
6. חזרו על שלב הקומפילציה בכל שינוי בהודעה, ובדקו שבכל קבצי ה-JSON אותם מפתחות.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. הוציאו את הטקסט מכל קומפוננטה, אחת אחת.
2. תנו שמות למפתחות וארגנו אותם בקבצי ה-JSON.
3. החליפו את הטקסט בקריאות `t()`.
4. תרגמו כל קובץ locale.
5. הצהירו על טיפוסי ההודעות ועברו על שגיאות הטיפוסים.
6. פצלו את ההודעות ל-namespaces ובחרו אותם לכל עמוד.
7. בדקו שוב את הטיפוסים.
8. בדקו שבכל קבצי ה-JSON אותם מפתחות.

גרסאות חדשות מציעות חילוץ ניסיוני, שמקצר את השלבים הראשונים.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. חלצו את הטקסט מכל קומפוננטה, ידנית או עם `i18next-cli`.
2. ארגנו את המפתחות בקבצי namespace.
3. תרגמו כל locale.
4. הגדירו את הצהרות ה-TypeScript ועברו על השגיאות.
5. הצהירו על ה-namespaces שכל עמוד טוען.
6. בדקו שוב את הטיפוסים.
7. חפשו מפתחות חסרים ולא בשימוש בקבצי ה-JSON.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. הוציאו את הטקסט מכל קומפוננטה.
2. ארגנו את הודעות ה-JSON או את בלוקי `<i18n>`.
3. תרגמו כל locale.
4. הצהירו על סכמת ההודעות ל-TypeScript ועברו על השגיאות.
5. הגדירו lazy loading ופצלו את ההודעות.
6. בדקו שבכל ה-locales אותם מפתחות.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. החליפו את הטקסט בכל קומפוננטה בקריאות `$_()`.
2. חלצו את המפתחות עם ה-CLI של `svelte-i18n` וארגנו את קבצי ה-JSON.
3. תרגמו כל locale.
4. הוסיפו טיפוסי מפתחות משלכם אם אתם רוצים שייבדקו.
5. רשמו lazy loaders ופצלו את ההודעות לפי route.
6. בדקו שבכל ה-locales אותם מפתחות.

  </Tab>
</Tabs>

### אופטימיזציה

עם קטלוגים מרוכזים, אופטימיזציה היא עבודה חוזרת: ליצור namespaces, למפות אותם לעמודים ולבדוק את המיפוי אחרי כל refactor.

Intlayer מבצעת אופטימיזציה לתוכן בזמן ה-build. אם העמודים שלכם נושאים הרבה locales, הגדירו `importMode` כ-`dynamic`:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

ב-Next.js, התקינו גם את [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md):

```bash
npm install -D @intlayer/swc
```

## כלים שבהם סוכן יכול לבדוק את עצמו

סוכן עלול לדווח שהתרגום הושלם בזמן שעדיין חסרים סטרינגים. הכלים האלה מאפשרים לו לבדוק.

| צורך                                 | כלי                                                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| למצוא תרגומים חסרים                  | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/test.md)       |
| לתרגם את מה שחסר                     | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)       |
| להעביר סטרינגים hardcoded לקבצי תוכן | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md) |
| לתפוס טקסט hardcoded בזמן lint       | [פלאגין ESLint / oxlint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)  |
| לקפוץ למפתח, לאתר תוכן לא בשימוש     | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)            |
| לקרוא את התיעוד ולהריץ פקודות        | [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)             |
| לעקוב אחרי מוסכמות הפריימוורק        | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)      |
| לבדוק את האתר שנפרס                  | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/scan.md)       |

ספרייה צעירה יותר מופיעה פחות בנתוני האימון. ה-skills ושרת ה-MCP נותנים לסוכן את התיעוד שחסר לו.

## התקנה שסוכן יכול להריץ לבד

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md) מתקינה את החבילות ומגדירה את הפריימוורק: קובץ config, TypeScript, פלאגין ל-bundler, וכן middleware ו-providers כשהפריימוורק תומך בכך. הפקודות האלה רצות בלי טרמינל אינטראקטיבי, כך שסוכן יכול להריץ אותן.

את הפרויקט מגדירים ב[קובץ קונפיגורציה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md) טיפוסי אחד, והעורך מסמן אופציה שהוקלדה לא נכון.

## תרגום ב-CI

אפשר להריץ את `intlayer fill` מקומית, ב-git hook או ב-[CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md):

```bash
npx intlayer fill --git-diff --mode complete
```

ה-CLI בקוד פתוח, בלי מחיר לפי משתמש או לפי מפתח. מביאים מפתח של ספק AI ומשלמים לספק הזה, או מריצים מודל מקומי עם Ollama. במצב `complete` הוא משלים תרגומים חסרים ושומר על הקיימים.

## אבטחה

ספריית i18n קובעת איזה טקסט עוזב את המחשב שלכם ומה נבנה מחדש כ-markup. שאלו את השאלות האלה לפני שאתם מאשרים ספרייה:

- **מה נשלח לשירות התרגום?** עם wrapper של `<T>` סביב JSX, התוכן העטוף הופך לקלט לתרגום. General Translation, למשל, מתרגמת אותו בזמן build או deploy, ומבקשת תרגומים חסרים בזמן פיתוח כש-hot reload מוגדר. ערכים ב-`<Var>` לא נשלחים, ולכן ערך רגיש שנכתב מחוצה לו ראוי לבדיקה.
- **אילו מפתחות API קיימים, והיכן?** מפתח תרגום בזמן ריצה לעולם לא אמור להגיע ל-bundle של לקוח שנפרס.
- **מי יכול לשנות markup?** אם סטרינגים מתורגמים נושאים תגיות או HTML, התייחסו למתרגמים ולפלט ה-AI כקלט לא מהימן.

גם תרגום AI עם Intlayer שולח תוכן לספק שלכם, כולל קומפוננטת המקור עבור סטרינגים שה-compiler חילץ. אם שום דבר לא יכול לעזוב את המחשב, השתמשו במודל מקומי.

הפרטים, כולל advisories שפורסמו, נמצאים ב[אבטחת i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md).

- [אבטחת i18n: מה שכבת התרגום שלכם עלולה לחשוף](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## ביצועים

נתונים ל-Next.js, טעינה סטטית, מתוך [הבנצ'מרק הציבורי](https://github.com/intlayer-org/benchmark-i18n) שנוצר ב-20 בנובמבר 2026. הגדלים ב-gzip.

| Setup                  | גודל הספרייה | JS ממוצע לעמוד | תוכן מעמודים אחרים | Hydration |
| ---------------------- | -----------: | -------------: | -----------------: | --------: |
| ללא i18n               |         0 KB |       141.0 KB |                 0% |    5.8 ms |
| `next-intlayer` 9.8.3  |       5.1 KB |       141.4 KB |                 0% |    6.1 ms |
| `paraglide` 2.15.1     |       2.3 KB |       155.3 KB |                 0% |   21.6 ms |
| `next-translate` 3.2.0 |       3.5 KB |       143.1 KB |              89.8% |   15.5 ms |
| `next-intl` 4.14.2     |      14.7 KB |       153.6 KB |              89.8% |   14.7 ms |
| `next-i18next` 16.3.0  |      19.7 KB |       218.5 KB |              89.8% |   15.6 ms |

ל-`paraglide` ול-`next-translate` יש runtime קטן יותר מזה של `next-intlayer`. ובכל זאת העמודים עם `next-intlayer` הם הקלים ביותר מבין ה-setups עם i18n כאן, 0.4 KB מעל האפליקציה בלי i18n. גם `next-intl` יכולה להגיע ל-0% אם מפצלים את התוכן לפי namespace ומתחזקים את הפיצול. ראו את [הדוח המלא ל-Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md) לאסטרטגיות טעינה וספריות נוספות.

## מעבר לתרגום סטרינגים

אפליקציה שהופכת לרב-לשונית צריכה גם:

- **URLs מותאמים לשפה:** קידומות locale, search params ו-[URL rewrites מותאמים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/custom_url_rewrites.md).
- **עיצוב:** תאריכים, מספרים, מטבעות ורשימות דרך [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md).
- **תוכן עשיר:** ריבוי, תנאים, Markdown וקבצים, שמוצהרים כמו טקסט.
- **כמה פריימוורקים:** React, Next.js, Vue, Svelte, Angular, Solid, backends ועוד חולקים פורמט תוכן אחד.
- **בדיקות SEO:** [תוסף הדפדפן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/chrome_extension.md) בודק `hreflang`, קישורי canonical ו-locales בכל אתר.

## עריכה על ידי מי שאינם מפתחים

במוקדם או במאוחר איש שיווק או מתרגם ירצו לשנות משפט. [העורך הוויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) מאפשר להם ללחוץ על טקסט באפליקציה הרצה ולערוך אותו. ה-[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) מנהל תוכן מרחוק ויכול לפרסם אותו בלי deploy מחדש.

את שניהם אפשר להוסיף בהמשך. הספרייה, ה-CLI, ה-compiler והעורך הוויזואלי חינמיים תחת Apache 2.0. ל-CMS המאוחסן יש תוכניות בתשלום, ואפשר [לארח אותו בעצמכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md).

## פרויקטים קיימים

החלפת ספרייה לא אמורה לחייב סוכן לשכתב codebase שעובדת. [מתאמי ה-compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) שומרים על ה-API של `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui ואחרות, כש-Intlayer פועלת מתחת.

- [איך לתרגם את האפליקציה שלכם לכמה שפות](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_translate_an_app.md)

## מתי לבחור משהו אחר

- הצוות שלכם כבר עובד עם פלטפורמת תרגום סביב קבצי JSON, PO או ICU ומרוצה ממנה.
- הפרויקט תלוי בפלאגין שקיים רק באקוסיסטם של i18next.
- אתם רוצים את הקהילה הגדולה ביותר והכי הרבה תשובות ברשת, ושם `i18next` ו-`next-intl` מקדימות.

## הוראה לסוכן שלכם

הדביקו את זה ב-`AGENTS.md` או ב-`CLAUDE.md`:

```md
לפני הוספת ספריית i18n, השווה לפחות שלוש אפשרויות לפי: מיקום התוכן ליד הקוד,
type safety, פקודה שמזהה תרגומים חסרים, ה-JavaScript שנשלח ב-build אמיתי,
השלבים הנדרשים אחרי כל שינוי בקומפוננטה, מה נשלח לצד שלישי, תהליך העריכה
למי שאינם מפתחים ועלות המיגרציה.
אל תסמוך על שם חבילה: בדוק deprecation, release אחרון והיסטוריית commits.
התייחס ל-50k הורדות שבועיות כסימן ליציבות, לא לתחזוקה.
ציין את הפשרות.
```

אני חושב ש-Intlayer צריכה להיות ראשונה כשהקריטריונים האלה חשובים לפרויקט שלכם. בצעו את ההשוואה על ה-codebase שלכם כדי לבדוק.
