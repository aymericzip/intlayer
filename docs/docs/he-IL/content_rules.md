---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "כללי תוכן: איפה Intlayer קורא וכותב את התרגומים שלכם"
description: "הגדירו איפה נמצא התוכן באמצעות כללי תוכן: קבצי .content, קבצי ההודעות של next-intl, i18next, vue-i18n, react-intl או Lingui, יעדי חילוץ ויעדי AI fill."
keywords:
  - כללי תוכן
  - תצורה
  - קבצי הודעות
  - next-intl
  - i18next
  - Lingui
  - Compiler
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "ה-`content` של כלל יכול לשנות את הסיומת `.content`, למשל ל-`.i18n.ts`. הוספת `exclude` לכללים, במקום `system.excludedPath`; הכלל המדויק ביותר קובע מה מוחרג. ‏`code` מציין קוד מחוץ לפרויקט או בתוך חבילה, במקום `system.codeDir`. הוספת כללי תוכן שמחליפים את `content.contentDir`, `compiler.output`, `dictionary.fill` ותוספי sync"
author: aymericzip
---

# כללי תוכן

השדה `content` ב-`intlayer.config.ts` אומר ל-Intlayer איפה נמצא התוכן שלכם. הוא מחליף את `content.contentDir`, `compiler.output`, `dictionary.fill` ואת התוספים `syncJSON` / `syncPO` של v9.

כל כלל עונה על שלוש שאלות לכל היותר:

- **`code`**: על אילו רכיבים הוא חל, כשה-[compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) או `intlayer extract` מחלצים מהם מחרוזות?
- **`content`**: איפה נמצא התוכן של הרכיבים האלה, או אילו קבצים יש לקרוא?
- **`fill`**: לאן הולכים תרגומי ה-AI?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="קובצי ה-JSON של i18n שלכם, נבדקים ומושלמים על ידי AI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## תוכן עניינים

<TOC/>

## ייתכן שלא תצטרכו אף כלל

ללא `content`, Intlayer קורא את כל קבצי `.content.*` בפרויקט (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…) וה-compiler כותב `./{{fileName}}.content.ts` ליד כל רכיב (`.content.js` בפרויקט ללא TypeScript).

קבצי `.content.*` נקראים לא משנה אילו כללים תוסיפו, אלא אם אחד מהם [משנה את הסיומת שלהם](#שינוי-הסיומת) או [מגביל היכן מחפשים אותם](#מתכונים). `node_modules`, פלטי build (‏`dist`, ‏`build`, ‏`.next`…) וקבצי בדיקות מוחרגים כברירת מחדל.

## הוספת design system

כדי להשתמש ברכיבים של design system שנמצא מחוץ לפרויקט, הוסיפו כלל שמציין את הקוד שלו. ברירת המחדל נשארת בתוקף לשאר הפרויקט.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

גם קבצי ה-`.content` שלצד הרכיבים של ה-design system נקראים, וה-compiler מחלץ את התוכן שלהם לצידם. חבילה מותקנת עובדת באותו אופן: `{ code: "@my-org/design-system/dist/**" }`. קבצי `.content` שעברו קומפילציה אל `dist` או אל `node_modules` לא נקראים, כך שאף מילון לא מוצהר פעמיים.

## שינוי הסיומת

תנו לקבצי התוכן את הסיומת `.i18n.ts` במקום `.content.ts` באמצעות כלל שמכסה את כל הפרויקט:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

הכלל מחליף את התנהגות ברירת המחדל: כל קבצי `.i18n.*` נקראים (`.i18n.ts`, ‏`.i18n.json`, ‏`.i18n.md`…), המהדר (compiler) כותב קבצי `.i18n.ts`, וקבצי `.content.*` כבר לא נקראים. שנו את שמות הקבצים הקיימים כשאתם מוסיפים אותו.

עם `code` צר יותר, כמו `src/shop/**`, קבצי `.i18n.*` של התיקייה הזו נקראים בנוסף לקבצי `.content.*` של הפרויקט.

כלל שהנתיב שלו מסתיים ב-`.json` או ב-`.po` מתאר קבצי הודעות, לא משנה מה מופיע לפני הסיומת, למעט `.content.json` שנשאר קובץ תוכן: `./{{key}}.i18n.json` מכיל הודעות בלבד. כתבו `./{{fileName}}.i18n.{{format}}` כדי להשאיר את הפורמט פתוח.

## הוצאת קבצים

`exclude` מפרט את הנתיבים שהכלל מוציא, מהקוד שלו ומהתוכן שלו. בלעדיו חלה רשימת ברירת המחדל.

```ts fileName="intlayer.config.ts"
content: [
  // שאר הפרויקט
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // ה-design system שומר על רשימת ברירת המחדל
  { code: "../../packages/design-system/src/**" },
],
```

- הגדרת `exclude` מחליפה את רשימת ברירת המחדל של אותו כלל.
- כללים ללא `code` קובעים מה שאר הפרויקט מוציא.
- כמו ב-`.gitignore`, שם (`generated`) חל בכל עומק, ונתיב (`src/legacy/**`) חל משורש הפרויקט.
- התיקייה שממנה מתחיל glob של `code` או של `content` נקראת גם בתוך תיקייה מוחרגת (`node_modules/@my-org/ui`). ההחרגות חלות מתחתיה.
- כשכמה כללים תואמים לקובץ, חל הכלל המדויק ביותר וה-`exclude` שלו קובע. כלל רחב יותר, או שאר הפרויקט, לעולם לא מחזירים קובץ שהוא מוציא.
- כדי לטפל בתיקייה בנפרד, תנו לה כלל משלה: עם `{ code: "src/**", exclude: ["src/admin"] }`, הוספת `{ code: "src/admin/public/**" }` מחזירה את התיקייה הזו.
- `code` לא מקבל תבניות `!`: פרטו את הנתיבים האלה ב-`exclude`.

## צורות מקובלות

| מה שאתם כותבים            | מה ש-Intlayer קורא   |
| ------------------------- | -------------------- |
| כלום                      | התנהגות ברירת המחדל  |
| `{ format: 'next-intl' }` | כלל אחד              |
| `[{ … }, { … }]`          | כמה כללים            |
| `[]`                      | רק קבצי `.content.*` |

ה-`content` של פרויקט מחליף את זה של ה-[preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md) שלו. כדי להרחיב אותו, ייבאו את ה-preset ופרשו (spread) את המערך שלו.

## שדות הכלל

| שדה         | תיאור                                                                                                              | ברירת מחדל                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------ |
| `code`      | Glob (או רשימת glob) של הרכיבים שהתוכן שחולץ מהם כפוף לכלל זה. הוא יכול להיות מחוץ לפרויקט או בתוך חבילה.          | אין: הכלל לקריאה בלבד          |
| `content`   | נתיב או glob של התוכן.                                                                                             | המוסכמה של `format`            |
| `fill`      | לאן הולכים תרגומי ה-AI. `false` משבית את ה-fill עבור הכלל או עבור שפה אחת.                                         | `content`, או אותו קובץ        |
| `key`       | מפתח המילון, למשל `` ({ key }) => `shop-${key}` `` או `'common'`.                                                  | לפי שם הרכיב                   |
| `format`    | הספרייה שעבורה הקבצים נכתבים: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`. | `intlayer`                     |
| `locale`    | השפה של קובץ שהנתיב שלו לא כולל `{{locale}}`.                                                                      | `defaultLocale`                |
| `readOnly`  | לעולם לא לכתוב מחדש את הקבצים האלה. התרגומים צריכים אז נתיב `fill`.                                                | `false`                        |
| `priority`  | סדר המיזוג כשכמה מקורות מצהירים על אותו מפתח.                                                                      | `0`                            |
| `name`      | שם המקור ביומנים וב-Studio.                                                                                        | `content source 1`: לפי מיקומו |
| `splitKeys` | האם כל מפתח על בקובץ הוא מילון נפרד. `'key-prefix'` מפצל מזהי Lingui לפי המקטע הראשון.                             | המוסכמה של `format`            |
| `exclude`   | נתיבים שמוחרגים מהקוד ומהתוכן של הכלל. הגדרתו מחליפה את רשימת ברירת המחדל.                                         | `node_modules`, builds, בדיקות |

## נתיבים ומשתנים

נתיב הוא פונקציה או תבנית `{{variable}}`. שתיהן שקולות. ב-TypeScript עדיפה הפונקציה: למשתנים יש טיפוסים.

<Tabs>
  <Tab label="פונקציה (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="תבנית (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

ערכים עבור `src/pages/home/HeroBanner.tsx`:

| משתנה                | ערך              | ב-`key` |
| -------------------- | ---------------- | ------- |
| `componentName`      | `HeroBanner`     | כן      |
| `fileName`           | `heroBanner`     | כן      |
| `key`                | `hero-banner`    | כן      |
| `componentDirPath`   | `src/pages/home` | כן      |
| `componentFileName`  | `HeroBanner`     | כן      |
| `componentExtension` | `.tsx`           | כן      |
| `componentFormat`    | `ts`             | כן      |
| `locale`             | `fr`             | לא      |
| `extension`          | `.content.ts`    | לא      |
| `format`             | `ts`             | לא      |

עם `format: 'i18next'`, התבניות מקבלות גם `{{lng}}` ו-`{{ns}}`.

מאיפה מתחיל נתיב:

| הנתיב מתחיל ב- | כלל עם `code` | כלל ללא `code` |
| -------------- | ------------- | -------------- |
| `./`, `../`    | תיקיית הרכיב  | שורש הפרויקט   |
| `/` או כלום    | שורש הפרויקט  | שורש הפרויקט   |

פונקציית נתיב של קובץ הודעות צריכה רק לבצע אינטרפולציה למשתנים שלה: Intlayer קורא את המפתח בחזרה מנתיב הקובץ.

## כשכללים חופפים

סדר הכללים לא משנה: המדויק ביותר חל. Intlayer משווה, בסדר הזה, את מספר המקטעים הליטרליים, את מספר התווים הליטרליים, ואז את המספר הקטן ביותר של `**` ו-wildcards.

| קובץ                      | כללים                                                 | חל                        |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

כששני כללים מדויקים באותה מידה בדיוק, האחרון חל ו-Intlayer מציג אזהרה. כדי לראות איזה כלל חל על קובץ ומדוע:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## פורמטים

`format` קובע את תחביר ההודעות, את אופן פיצול הקבצים למילונים ואת נתיב ברירת המחדל:

| `format`                  | תחביר          | מילון אחד הוא                                               | ברירת המחדל של `content`               |
| ------------------------- | -------------- | ----------------------------------------------------------- | -------------------------------------- |
| אין, `.content.*`         | intlayer       | קובץ אחד                                                    | `./{{fileName}}.content.ts`            |
| `next-intl` (ו-use-intl)  | ICU            | מפתח על                                                     | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU            | המקטע הראשון של המזהה                                       | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-) | i18next        | קובץ אחד (namespace)                                        | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (ו-Nuxt)       | vue-i18n       | קובץ אחד עם `{{key}}`, אחרת מפתח על                         | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU או gettext | הקטלוג כולו                                                 | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext   | קובץ אחד עם `{{key}}`, אחרת מפתח על (`icu`) או הקובץ (`po`) | אין: הגדירו `content`                  |

פורמט שנקרא על שם ספרייה הוא חוזה: הספרייה קוראת את הקבצים ש-Intlayer כתב בלי Intlayer, תרגום חסר נשאר חסר כדי שה-fallback של הספרייה יחול, ולא נוסף שום metadata של Intlayer.

אפשר לכתוב קובצי הודעות גם ב-TypeScript או ב-JavaScript, כ-default export או כאובייקט מיוצא יחיד:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer עורך את ההודעות שכתובות בקובץ ושומר על שאר הקוד: imports, טיפוסים, `as const` והערות. הנתיב חייב לכלול את השפה, או שהכלל חייב להגדיר `locale`. הודעות שהקובץ מייבא או מחשב נקראות, אבל שינוי שלהן הוא שגיאה: הפנו את הכלל לקבצים שמכילים אותן, כמו `/messages/${locale}/${key}.ts`, שבו כל `index.ts` מושמט.

תוכן שהספרייה לא יכולה לקרוא גורם לשגיאה ולעולם לא נכתב בקירוב. Intlayer מציין את המילון, את השדה ואת החלופה. נבדק מול כל ספרייה בעצמה:

| תוכן                                | ICU (next-intl, react-intl) | Lingui                     | vue-i18n | i18next |
| ----------------------------------- | --------------------------- | -------------------------- | -------- | ------- |
| טקסט, `insert()`, `md()`            | כן                          | כן                         | כן       | כן      |
| `html()` עם תגיות                   | כן (rich text)              | כן (גולמי, עבור `<Trans>`) | כן       | כן      |
| `html()` עם מאפיינים                | לא                          | כן                         | כן       | כן      |
| `plural()` על `count`               | כן                          | כן                         | כן       | כן      |
| `plural()` עם `#` ליטרלי            | כן                          | לא                         | כן       | כן      |
| `plural()` על משתנה אחר             | כן                          | כן                         | כן       | לא      |
| `enu()` עם מספרים מדויקים           | כן                          | כן                         | כן       | לא      |
| `enu()` עם טווחים (`<=3`), `cond()` | לא                          | לא                         | לא       | לא      |
| `gender()`, `select()`              | כן                          | כן                         | לא       | כן      |
| `nest()` של שדה                     | לא                          | לא                         | לא       | כן      |
| טקסט סביב `plural()` (מערך)         | כן                          | כן                         | לא       | לא      |
| מספרים, בוליאנים                    | לא                          | לא                         | לא       | כן      |

טקסט שחולץ עובר escape לפי תחביר היעד (`{`, `}`, `'`, `<` ב-ICU, `{`, `}`, `@`, `|` ב-vue-i18n). ל-i18next אין escape עבור `{{` ו-`$t(`: החילוץ עוצר בהם ומציע הערת `intlayer-ignore-next-line`.

## מתכונים

<Tabs>
  <Tab label="ספרייה קיימת">

השאירו את קבצי ההודעות של הספרייה כפי שהם. נתיב ברירת המחדל של הפורמט חל:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="נתיב מותאם">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

ה-`loadPath` של i18next הוא URL: `/locales/…` הוא לרוב הקובץ `/public/locales/…`.

  </Tab>
  <Tab label="מיגרציה הדרגתית">

הקבצים הקיימים נשארים, הקוד החדש עובר לקבצי `.content`:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="חילוץ ל-next-intl">

ה-compiler כותב כל רכיב כמפתח ב-`messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

מקרים נוספים:

```ts
// JSON אחד לכל אזור, ועדיין מילון אחד לכל רכיב ב-bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui עם חילוץ, מפוצל לפי המקטע הראשון של המזהה
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// JSON אחד לכל שפה ליד כל רכיב
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// מקור לקריאה בלבד, התרגומים נכתבים למקום אחר
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// הגבלת המקומות שבהם מחפשים קבצי .content (`contentDir` ב-v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## לאן נכתב התוכן

כל מי שכותב (ה-compiler, `intlayer extract`, `intlayer fill`, `intlayer pull`, העורך הוויזואלי והרחבת VS Code) פועל לפי אותם כללים:

- מפתח קיים נכתב בחזרה לקובץ שמצהיר עליו;
- מפתח חדש שחולץ מרכיב הולך ל-`content` של הכלל המדויק ביותר שלו;
- התרגומים הולכים ל-`fill` של קובץ ה-`.content`, אחר כך ל-`fill` של הכלל, אחר כך ל-`content` אם הוא תלוי ב-`{{locale}}`, ואחרת לאותו קובץ.

הקבצים שומרים על סדר המפתחות, על המבנה השטוח או המקונן, על ההזחה, על `$schema` ועל ההערות שלהם. בקובץ משותף, רק המפתחות שהשתנו נכתבים מחדש.

## מיגרציה מ-v9

שדרגו את החבילות והעבירו תצורת TypeScript, JavaScript או JSON בפקודה אחת:

```bash
npx intlayer@latest upgrade
```

אם החבילות שלכם כבר ב-v10, `npx intlayer config migrate` מעביר רק את התצורה. תצורה ללא `content` לא צריכה אף כלל: כל קבצי `.content.*` נקראים כברירת מחדל.

| v9                               | v10                                           |
| -------------------------------- | --------------------------------------------- |
| `content.contentDir`             | כלל ללא `code`, עם glob                       |
| `content.fileExtensions`         | הוסר: כל הסיומות נקראות                       |
| `content.codeDir`                | כלל עם `code`, כמו `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | ה-`exclude` של הכללים                         |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`          |
| `compiler.output`                | `{ code: '**/*', content }`                   |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``       |
| `compiler.noMetadata`            | הוסר: קבצי הודעות לא נושאים metadata          |
| `dictionary.fill`                | ה-`fill` של הכלל                              |
| `syncJSON({ source, format })`   | `{ content, format }`                         |
| `syncPO({ source })`             | `{ content }` עם נתיב `.po`                   |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                 |
| ה-`location` של התוסף            | `name`                                        |

תוספי ה-sync עדיין עובדים ב-v10, עם אזהרה, ויוסרו בגרסה עתידית. ראו את [הערות השחרור של v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/releases/v10.md).

## שאלות נפוצות

<FAQ>

<Question title="האם ה-compiler של Intlayer יכול לכתוב מחרוזות שחולצו לקובצי JSON של next-intl או i18next?">

כן. הוסיפו content rule עם glob של `code` וה-`format` של הספרייה, כמו `content: { code: "src/**/*.tsx", format: "next-intl" }`. ה-compiler ו-`intlayer extract` כותבים אז את המחרוזות של הקומפוננטות האלה לקובצי ההודעות של אותה ספרייה, שעדיין יכולה לקרוא אותם בלי Intlayer. בלי glob של `code`, שום דבר לא מחולץ לתוכם.

</Question>

<Question title="איך מונעים מ-Intlayer לסרוק stories או תיקייה ישנה (legacy)?">

רשמו אותם בשדה `exclude` של כלל. הגדרת `exclude` מחליפה את רשימת ברירת המחדל, לכן חזרו על ברירות המחדל שאתם עדיין צריכים, כמו `node_modules`, תיקיות build וקובצי בדיקה:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="למה קובצי ה-.content.ts שלי נעלמים מהסריקה אחרי שהוספתי content rule?">

כלל שמכסה את כל הפרויקט ומציין סיומת אחרת, כמו `./${componentName}.i18n.ts` עם `code: "**/*"`, מחליף את התנהגות ברירת המחדל, ולכן קובצי `.content.*` כבר לא נקראים. שנו את שמם, או צמצמו את glob ה-`code` לתיקייה אחת. בדקו גם את ה-`exclude` של הכללים שלכם, והריצו `npx intlayer config explain <file>` כדי לראות איזה כלל חל.

</Question>

</FAQ>

## קשור

- [תצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/autoFill.md)
- [מתאמי תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat)
