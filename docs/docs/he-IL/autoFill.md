---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "מילוי אוטומטי (Auto Fill): תרגום תוכן חסר באופן אוטומטי"
description: "השתמשו במילוי אוטומטי של Intlayer כדי לייצר תרגומים חסרים מתוך שפת המקור שלכם ולכתוב אותם לקובצי התוכן המתאימים."
keywords:
  - מילוי אוטומטי
  - Auto Fill
  - אוטומציית תוכן
  - תוכן דינמי
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "החלפת `dictionary.fill` ב-`fill` של כללי התוכן. גם קבצי הודעות (next-intl, i18next…) ממולאים"
  - version: 7.0.0
    date: 2025-10-23
    changes: "שינוי שם `autoFill` ל-`fill` ועדכון ההתנהגות"
  - version: 6.0.0
    date: 2025-09-20
    changes: "הוספת הגדרות גלובליות. הוספת משתנה `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריית גרסאות ראשונית"
author: aymericzip
---

# מילוי תרגומים בקובצי הצהרת תוכן

מלאו אוטומטית את קובצי הצהרת התוכן ב-CI כדי להאיץ את הפיתוח.

![הפקודה npx intlayer fill מתרגמת כותרת לאנגלית, לצרפתית ולספרדית](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## הבנת התנהגות המערכת

לפקודת `fill` שני מצבים, שנקבעים באמצעות `--mode`:

- **Complete** (ברירת מחדל): ממלא רק את התוכן החסר בכל שפה, בקובץ הנוכחי או בקובץ שתציינו. תרגומים קיימים מדולגים.
- **Review**: ממלא את **כל** התוכן בכל שפה, בקובץ הנוכחי או בקובץ שתציינו.

פקודת `fill` מעבדת את קובצי הצהרת התוכן המקומיים, ולא את התוכן המרוחק של Studio, שמנהל את התרגומים שלו בעצמו.
קבצי הודעות שנקראים דרך [כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) ממולאים גם הם, בפורמט שלהם.

קבצים שנוצרים לצד הצהרת תוכן נושאים `filled` במטא-דאטה של המילון. Intlayer לא מתרגם קובץ כזה שוב.

Intlayer קורא את הוראת המילוי האוטומטי בסדר הזה:

- מתוך קובץ ה-`.content.{ts|js|json}` שלכם, הוראת `fill`
- מקובץ התצורה `intlayer.config.ts` ← ה-`fill` של כלל התוכן של הקובץ
- אחרת יוגדר כברירת מחדל כ-`true`

עבור קובץ הצהרת תוכן לפי שפה, כל שפה אחרת נכתבת לידו: `example.en.content.ts` יוצר את `example.fr.content.json`, `example.es.content.json`…

## התנהגות ברירת המחדל

ברירת המחדל של `fill` היא `true`: `intlayer fill` כותב את התרגומים לקובץ התוכן עצמו, אלא אם כלל התוכן שלו שולח אותם למקום אחר. ניתן לשנות זאת:

### אפשרויות הגדרה גלובליות

1. **`fill: true` (ברירת מחדל)**, ממלא אוטומטית את כל השפות ועורך את הקובץ הנוכחי
2. **`fill: false`**, משבית מילוי אוטומטי עבור קובץ תוכן זה
3. **`fill: "./relative/path/to/file"`**, כתיבה לקובץ זה, בנתיב המפוענח ביחס לקובץ הנוכחי, שנשאר ללא שינוי
4. **`fill: "/absolute/path/to/file"`**, כתיבה לקובץ זה, בנתיב המפוענח משורש הפרויקט (`baseDir` ב-`intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`**, כתיבה לנתיב מוחלט זה של מערכת ההפעלה שלכם, בתוך הפרויקט
6. **`fill: { [key in Locales]?: string }`**, יוצר/מעדכן את הקובץ שצוין עבור כל שפה בנפרד

### שינויי התנהגות בגרסה v7

בגרסה v7, `autoFill` שונה ל-`fill` וההתנהגות שלו השתנתה:

- **`fill: true`**, משכתב את הקובץ הנוכחי עם התוכן הממולא עבור כל השפות
- **`fill: "path/to/file"`**, ממלא את הקובץ שצוין מבלי לשנות את הקובץ הנוכחי
- **`fill: false`**, משבית לחלוטין את המילוי האוטומטי

בשימוש בנתיב, קובצי הצהרת התוכן יוצרים יחסי _מאסטר-עבד (master-slave)_: הקובץ הראשי (master) הוא מקור האמת. לאחר עדכון שלו, הריצו `intlayer fill` כדי להחיל את השינויים על הקבצים הנגזרים (הממולאים).

### התאמה אישית לפי שפה

תוכלו גם להתאים אישית את ההתנהגות עבור כל שפה באמצעות אובייקט:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // מומלץ: מונע את שגיאת הטיפוס "Property 'pl' is missing" ב-t()
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // מילוי ועריכת הקובץ הנוכחי עבור אנגלית
      fr: "./translations/fr.json", // יצירת קובץ נפרד עבור צרפתית
      pl: false, // השבתת fill לפולנית
    },
  },
};

export default config;
```

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

הקובץ שלמעלה הוא [קובץ הצהרת תוכן לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md) המשתמש בהוראת `fill`.

- [קובץ הצהרת תוכן לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)

הריצו:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

‏Intlayer ייצר אוטומטית את קובץ ההצהרה הנגזר בנתיב `src/components/example/example.content.json`, תוך מילוי כל השפות שטרם הוצהרו בקובץ הראשי.

```json5 fileName="src/components/example/example.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
}
```

לאחר מכן, שני קובצי ההצהרה ימוזגו למילון יחיד, הנגיש באמצעות ה-hook הסטנדרטי `useIntlayer("example")` (ב-React) או ה-composable (ב-Vue).

## הגדרות גלובליות

לאן הולכים התרגומים מוגדר בשדה `fill` של [כללי התוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) ב-`intlayer.config.ts`. `fill: true` הוא ברירת המחדל, ו-`fill: false` משבית את ה-fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // כל קבצי ה-.content: התרגומים נכתבים לקובץ אחר
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // קבצי ההודעות של ספרייה: קובץ אחד לכל שפה
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // מקור לקריאה בלבד, התרגומים בתיקייה אחרת
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // בלי ספרדית
      },
    },
  ],
};

export default config;
```

התרגומים נכתבים, בסדר הזה, ל-`fill` של קובץ התוכן, ל-`fill` של הכלל שלו, ל-`content` של הכלל אם הוא תלוי ב-`{{locale}}`, ואחרת לאותו קובץ.

## פורמט קובץ ממולא אוטומטית

הפורמט המומלץ עבור קובצי הצהרה שמולאו אוטומטית הוא **JSON**, מה שמסייע במניעת אילוצי עיצוב קוד (formatting). עם זאת, Intlayer תומך גם ב-`.ts`,‏ `.js`,‏ `.mjs`,‏ `.cjs` ובפורמטים נוספים.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // התוכן שלכם
  },
};
```

זה ייצר את הקובץ במיקום:

```
src/components/example/example.filled.content.ts
```

> יצירת קובצי `.js`,‏ `.ts` ודומיהם פועלת באופן הבא:
>
> - אם הקובץ כבר קיים, Intlayer יפענח אותו באמצעות AST (עץ תחביר מופשט) כדי לאתר כל שדה ולהחדיר תרגומים חסרים.
> - אם הקובץ אינו קיים, Intlayer ייצר אותו באמצעות תבנית ברירת המחדל של קובץ הצהרת תוכן.

## נתיבים מוחלטים

השדה `fill` תומך גם בנתיבים מוחלטים, המפוענחים משורש הפרויקט (`baseDir`).

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // התוכן שלכם
  },
};
```

זה ייצר את הקובץ במיקום:

```
/messages/example.content.json
```

## יצירה אוטומטית של קובצי הצהרת תוכן לפי שפה

השדה `fill` תומך גם ביצירה של קובצי הצהרת תוכן **לפי שפה (per-locale)**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // התוכן שלכם
  },
};
```

פעולה זו תייצר שני קבצים נפרדים:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> במקרה זה, אם האובייקט אינו מכיל את כל השפות, Intlayer ידלג על יצירת השפות הנותרות.

## סינון מילוי אוטומטי של שפות ספציפיות

שימוש באובייקט עבור השדה `fill` מאפשר לכם להחיל מסננים ולייצר קבצים רק עבור שפות ספציפיות.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // התוכן שלכם
  },
};
```

פעולה זו תייצר רק את קובץ התרגום בצרפתית.

## משתני נתיב

ניתן להשתמש במשתנים בתוך נתיב ה-`fill` כדי לפענח דינמית את נתיבי היעד עבור הקבצים שנוצרו.

**משתנים זמינים:**

- `{{locale}}`, קוד השפה (למשל `fr`, `es`)
- `{{fileName}}`, שם הקובץ (למשל `index`)
- `{{key}}`, מפתח המילון (למשל `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // התוכן שלכם
  },
};
```

פעולה זו תייצר:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // התוכן שלכם
  },
};
```

פעולה זו תייצר:

- `./index.fr.content.json`
- `./index.es.content.json`

## שאלות נפוצות

<FAQ>

<Question title="האם Intlayer יכול לתרגם אוטומטית עם AI קובצי JSON של next-intl או i18next?">

כן. הצהירו על הקבצים באמצעות [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md), ואז הריצו `npx intlayer fill`. הפקודה כותבת את התרגומים החסרים בפורמט של הספרייה ושומרת את הקיימים.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="האם intlayer fill דורס את התרגומים הקיימים שלי?">

לא כברירת מחדל. מצב `complete` ממלא רק את מה שחסר בכל locale ומדלג על תרגומים קיימים. העבירו `--mode review` כשאתם רוצים שה-AI יעבור שוב על כל התוכן של כל locale. כדי להגן על קובץ שלם, הגדירו `fill: false` בהצהרת התוכן שלו, או ב-content rule שמכסה את הקובץ.

</Question>

<Question title="למה intlayer fill מדלג על אחד מקובצי התוכן שלי?">

בדקו שלושה דברים. ייתכן שהקובץ, או ה-content rule שלו, מגדיר `fill: false`. קובץ שנוצר בריצה קודמת נושא `filled: true` ב-metadata שלו, ו-Intlayer לא מתרגם אותו שוב, לכן ערכו את קובץ המקור במקום. לבסוף, הפקודה קוראת רק קובצי הצהרה מקומיים: לתוכן שמנוהל ב-Studio יש workflow תרגום משלו.

</Question>

</FAQ>
