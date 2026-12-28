---
createdAt: 2025-02-07
updatedAt: 2026-12-27
priority: 8
title: "קובצי הגדרת תוכן (.content.ts)"
description: "הגדר את התוכן הרב-לשוני שלך בקובצי .content לצד הרכיבים שלך: פורמטים נתמכים, סיומות קבצים וכיצד Intlayer מגלה אותם."
keywords:
  - קובץ תוכן
  - תיעוד
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=21lyBmHzGnE
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "תיעוד תחביר ה-`$` של צומתי תוכן בקבצי JSON ו-YAML"
  - version: 9.9.0
    date: 2026-11-25
    changes: "הוספת קישור למדריך אימות הסכמות"
  - version: 9.1.0
    date: 2026-07-30
    changes: "הוספת סוג תוכן select"
  - version: 8.10.0
    date: 2026-05-19
    changes: "הוספת תמיכה בפורמטי קבצים YAML ו-Markdown"
  - version: 8.9.0
    date: 2026-05-12
    changes: "הוספת סוג צומת תוכן `plural`"
  - version: 8.0.0
    date: 2026-01-28
    changes: "הוספת סוג צומת תוכן `html`. שינוי שם מצב ייבוא `live` ל-`fetch` כדי לתאר טוב יותר את המנגנון הפנימי. הוספת אפשרויות מילון `location`, `schema` ו-`importMode`"
  - version: 7.5.13
    date: 2026-01-10
    changes: "הוספת תמיכה בפורמטי קבצים JSON5 ו-JSONC"
  - version: 7.5.0
    date: 2025-12-13
    changes: "הוספת תמיכה בפורמט ICU ו-i18next"
  - version: 7.0.0
    date: 2025-10-23
    changes: "שינוי שם `autoFill` ל-`fill`"
  - version: 6.0.0
    date: 2025-09-20
    changes: "הוספת תיעוד שדות"
  - version: 5.5.10
    date: 2025-06-29
    changes: "היסטוריה ראשונית"
author: aymericzip
---

# קובץ תוכן (Content File)

<iframe title="ריבוי, מגדר, טקסט עשיר: הוציאו את ה-if מה-UI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/21lyBmHzGnE?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## מהו קובץ תוכן?

קובץ תוכן ב-Intlayer הוא קובץ המכיל הגדרות מילון (dictionaries).
קבצים אלה מגדירים את תוכן הטקסט, התרגומים והמשאבים של האפליקציה שלך.
קובצי תוכן מעובדים על ידי Intlayer כדי ליצור מילונים.

המילונים יהיו התוצאה הסופית שהאפליקציה שלך תייבא באמצעות ה-hook‏ `useIntlayer`.

![תיקיית Home המכילה את הקומפוננטה Home.tsx ואת קובץ התוכן שלה home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

### מושגי מפתח

#### מילון (Dictionary)

מילון הוא אוסף מובנה של תוכן המאורגן לפי מפתחות (keys). כל מילון מכיל:

- Key: מזהה ייחודי עבור המילון
- Content: ערכי התוכן עצמם (טקסט, מספרים, אובייקטים וכו')
- Metadata: מידע נוסף כגון כותרת, תיאור, תגיות וכו'

#### קובץ תוכן (Content File)

דוגמה לקובץ תוכן:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  html,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: string;
  htmlContent: string;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Hello World",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      he: "תוכן בעברית",
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "French content",
      es: "Spanish content",
    }),
    quantityContent: enu({
      "<-1": "Less than minus one car",
      "-1": "Minus one car",
      "0": "No cars",
      "1": "One car",
      ">19": "Many cars",
      ">5": "Some cars",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "Validation is enabled",
      false: "Validation is disabled",
    }),
    selectContent: select({
      draft: "This post is a draft",
      published: "This post is live",
      fallback: "Unknown status",
    }),
    genderContent: gender({
      male: "He is a developer",
      female: "She is a developer",
      fallback: "They are a developer",
    }),
    insertionContent: insert("Hello {{name}}!"),
    nestedContent: nest(
      "navbar", // המפתח של המילון להטמעה
      "login.button" // [אופציונלי] הנתיב לתוכן להטמעה
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: () =>
      fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# Markdown Example"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * זמין רק בשימוש ב-`react-intlayer` או `next-intlayer`
     */
    jsxContent: <h1>My title</h1>,
  },
} satisfies Dictionary<Content>; // [אופציונלי] Dictionary הוא גנרי ומאפשר לך לחזק את עיצוב הטיפוסים של המילון
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "Hello World",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "he": "תוכן בעברית",
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "French content",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "No cars",
        "1": "One car",
        "<-1": "Less than minus one car",
        "-1": "Minus one car",
        ">19": "Many cars",
        ">5": "Some cars",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "Validation is enabled",
        "false": "Validation is disabled",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "This post is a draft",
        "published": "This post is live",
        "fallback": "Unknown status",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "He is a developer",
        "female": "She is a developer",
        "fallback": "They are a developer",
      },
    },
    "insertionContent": {
      "$insert": "Hello {{name}}!",
    },
    "nestedContent": {
      "$nest": "app",
    },
    "markdownContent": {
      "$md": "# Markdown Example",
    },
    "htmlContent": {
      "$html": "<p>Hello <strong>World</strong></p>",
    },
    "fileContent": {
      "$file": "./path/to/file.txt",
    },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["My title"],
      },
    },
  },
}
```

#### צומתי תוכן (Content Nodes)

צומתי תוכן הם אבני הבניין של תוכן המילון. הם יכולים להיות:

- ערכים פרימיטיביים: מחרוזות (strings), מספרים, בוליאניים, null, undefined
- צמתים מטיפוס מוגדר (Typed nodes): סוגי תוכן מיוחדים כגון תרגומים, תנאים, markdown וכו'
- פונקציות: תוכן דינמי שמורץ בזמן ה-build [ראה שליפת פונקציה (Function Fetching)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/function_fetching.md)
- תוכן מקונן (Nested content): הפניות למילונים אחרים

#### סוגי תוכן (Content Types)

Intlayer תומך במגוון סוגי תוכן באמצעות צמתים בעלי טיפוס ייעודי:

- תוכן תרגום (Translation Content): טקסט רב-לשוני עם ערכים ספציפיים לכל שפה [ראה תוכן תרגום](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/translation.md)
- תוכן תנאי (Condition Content): תוכן מותנה המבוסס על ביטויים בוליאניים [ראה תוכן תנאי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/condition.md)
- תוכן רשימה (Enumeration Content): תוכן שמשתנה לפי מספר [ראה תוכן רשימה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/enumeration.md)
- תוכן רבים (Plural Content): תוכן המשתנה בהתאם לכללי ריבוי [ראה תוכן רבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md)
- תוכן הטמעה (Insertion Content): סטרינגים עם `{{placeholders}}` שמתמלאים בזמן ריצה [ראה תוכן הטמעה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md)
- תוכן Markdown: תוכן טקסט עשיר בפורמט Markdown [ראה תוכן Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- תוכן HTML: תוכן HTML עשיר עם אפשרות לרכיבים מותאמים אישית [ראה תוכן HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/html.md)
- תוכן מקונן (Nested Content): הפניות למילונים אחרים [ראה תוכן מקונן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/nesting.md)
- תוכן מגדרי (Gender Content): תוכן המשתנה בהתאם למגדר [ראה תוכן מגדרי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md)
- תוכן Select: תוכן המשתנה בהתאם לערך מחרוזת שרירותי [ראה תוכן Select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/select.md)
- תוכן קובץ (File Content): הפניות לקבצים חיצוניים [ראה תוכן קובץ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/file.md)

## מבנה מילון

מילון ב-Intlayer מוגדר על ידי הטיפוס `Dictionary` ומכיל מספר מאפיינים השולטים בהתנהגותו:

### מאפייני חובה

#### `key` (string)

המזהה של המילון. אם למספר מילונים יש את אותו מפתח, Intlayer ימזג אותם באופן אוטומטי.

> השתמש במוסכמת שמות של kebab-case (למשל, `"about-page-meta"`).

#### Content (string | number | boolean | object | array | function)

המאפיין `content` מכיל את נתוני המילון בפועל ותומך ב:

- ערכים פרימיטיביים: מחרוזות, מספרים, בוליאניים, null, undefined
- צמתים מטיפוס מוגדר: סוגי תוכן מיוחדים באמצעות פונקציות העזר של Intlayer
- אובייקטים מקוננים: מבני נתונים מורכבים
- מערכים: אוספי תוכן
- פונקציות: תוכן דינמי שמורץ בזמן ה-build

### מאפיינים אופציונליים

#### `title` (string)

שם קריא שמזהה את המילון בעורכים ובמערכות CMS, שימושי כשמנהלים הרבה מילונים.

**דוגמה:**

```typescript
{
  key: "about-page-meta",
  title: "About Page Metadata",
  content: { /* ... */ }
}
```

#### `description` (string)

מסביר את מטרת המילון, הנחיות השימוש ומקרים מיוחדים. תרגום ה-AI משתמש בו כהקשר, וכך התרגומים נשארים עקביים.

**דוגמה:**

```typescript
{
  key: "about-page-meta",
  description: [
    "This dictionary manages the metadata of the About Page",
    "Consider good practices for SEO:",
    "- The title should be between 50 and 60 characters",
    "- The description should be between 150 and 160 characters",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

סטרינגים לסיווג מילונים. הם מוסיפים הקשר ומאפשרים לסנן, לחפש ולארגן מילונים בעורכים ובמערכות CMS.

**דוגמה:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

מציין את המעצב (formatter) שבו יש להשתמש עבור תוכן המילון. מאפשר להשתמש בתחבירי עיצוב הודעות שונים.

- `'intlayer'`: מעצב ברירת המחדל של Intlayer.
- `'icu'`: משתמש בעיצוב הודעות ICU.
- `'i18next'`: משתמש בעיצוב הודעות i18next.
- `'vue-i18n'`: משתמש בעיצוב ההודעות של vue-i18n.
- `'po'`: משתמש בעיצוב PO של GNU gettext.

**דוגמה:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

ממיר את המילון למילון ייעודי לשפה בודדת (per-locale dictionary), שבו כל שדה שמוצהר בתוכן יומר אוטומטית לצומת תרגום. כאשר מאפיין זה מוגדר:

- המילון מטופל כמילון לשפה בודדת
- כל שדה הופך לצומת תרגום עבור אותה שפה ספציפית
- אין להשתמש בצומתי תרגום (`t()`) בתוך התוכן בעת שימוש במאפיין זה
- אם המאפיין חסר, המילון יטופל כמילון רב-לשוני

- [הצהרת תוכן לפי שפה ב-Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)

**דוגמה:**

```jsonc
// מילון לשפה בודדת
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // שדה זה הופך לצומת תרגום עבור 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

שם של סכמה שהוגדרה בשדה `schemas` בקונפיגורציית Intlayer שלכם. אם מוגדר, התוכן מאומת מול הסכמה הזו עבור כל locale בזמן ה-build, ומוקלד לפיה בעורך שלכם. ראו [אימות מילונים באמצעות סכמות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/schema.md).

**דוגמה:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('remote' | 'local' | 'hybrid' | 'plugin')

מציין את מיקום המילון. ניתן להגדיר מאפיין זה כדי לשלוט מהיכן המילון נלקח:

- `'local'`: מילון מקומי (מקובצי תוכן)
- `'remote'`: מילון מרוחק (מנוהל ב-Intlayer Studio)
- `'hybrid'`: מילון שקיים גם מקומית וגם מרחוק
- `'plugin'`: מילון המסופק על ידי פלאגין

**דוגמה:**

```typescript
{
  key: "about-page",
  location: "local",
  content: {
    title: "About Us"
  }
}
```

#### `fill` (Fill)

ממלא את תוכן המילון אוטומטית. מוגדר לכל מילון, או גלובלית דרך `fill` של כלל תוכן ב-`intlayer.config.ts`. ערכים נתמכים:

- `true`: מילוי כל ה-locales
- `false`: ביטול המילוי לכל ה-locales
- `string`: נתיב לקובץ יחיד, או תבנית עם משתנים
- `object`: נתיבי קבצים לכל locale

**דוגמאות:**

```jsonc
// ביטול המילוי
{
  "fill": false
}
// קובץ יחיד
{
  "fill": "./translations/aboutPage.content.json"
}
// תבנית עם משתנים
{
  "fill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// הגדרה לכל locale
{
  "fill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**משתנים זמינים:**

- `{{locale}}` – קוד שפה (למשל `fr`, `es`, `he`)
- `{{fileName}}` – שם הקובץ (למשל `example`)
- `{{key}}` – מפתח המילון (למשל `example`)

- [הגדרת Auto-Fill ב-Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/autoFill.md)

##### `priority` (number)

כשמילונים חולקים מפתח, מנצח זה עם מספר ה-`priority` הגבוה ביותר. השתמשו בו להיררכיות תוכן ולדריסות.

**דוגמה:**

```typescript
// מילון בסיס
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Welcome!" }
}

// מילון דורס
{
  key: "welcome-message",
  priority: 10,
  content: { message: "Welcome to our premium service!" }
}
// מילון זה ידרוס את מילון הבסיס
```

#### `item` (number)

בשימוש בשילוב עם [קולקציות (Collections)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/collections.md), שדה זה מגדיר את מיקום הפריט בתוך אוסף. הוא מאפשר לבנות אוספים סדורים של פריטים מתורגמים שניתן לבחור לפי אינדקס בזמן ריצה. הערך הוא מיקום (החל מ-1) או מזהה מסוג string.

- [קולקציות (Collections)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/collections.md)

**דוגמה:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

- [קולקציות (Collections)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/collections.md)

#### `variant` (string)

בשימוש בשילוב עם [וריאציות (Variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/variants.md), שדה זה מגדיר חלופות תוכן בעלות שם. הוא מאפשר לך לעבור בין וריאציות שונות של אותו מפתח מילון בזמן ריצה ללא שינויי קוד (למשל, עבור מבחני A/B, באנרים עונתיים). אם לא צוין, הוא נחשב לגרסת ברירת המחדל. הערך הוא string, אובייקט או מערך שלהם.

- [וריאציות (Variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/variants.md)

**דוגמה:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

- [וריאציות (Variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/variants.md)

### מאפייני CMS

#### `version` (string)

גרסת המילון המרוחק שבשימוש כעת. שימושי למעקב באמצעות מערכת ניהול תוכן מרוחקת.

#### `importMode` ('static' | 'dynamic' | 'fetch')

מצב הייבוא קובע כיצד המילון שלך מיובא באפליקציה שלך.

- `'static'`: המילון מיובא באופן סטטי בזמן הבנייה (build time). זהו מצב ברירת המחדל.
- `'dynamic'`: המילון מיובא באופן דינמי בזמן ריצה באמצעות ממשק ה-Suspense API.
- `'fetch'`: המילון מיובא באופן דינמי באמצעות ממשק ה-Live Content API.

אם הוגדר, מאפיין זה דורס את ה-`importMode` הגלובלי שהוגדר במאפיין `dictionary` בתוך `intlayer.config.ts`.

### מאפייני מערכת (נוצרים אוטומטית)

מאפיינים אלה נוצרים אוטומטית על ידי Intlayer ואין לשנותם ידנית:

#### `$schema` (string)

סכמת JSON המשמשת לאימות מבנה המילון. נוספת אוטומטית על ידי Intlayer כדי להבטיח את תקינות המילון.

#### `id` (string)

עבור מילונים מרוחקים, זהו המזהה הייחודי של המילון בשרת המרוחק. משמש לשליפה וניהול תוכן מרוחק.

#### `projectIds` (string[])

עבור מילונים מרוחקים, מערך זה מכיל את מזהי הפרויקטים שיכולים להשתמש במילון זה. מילון מרוחק יכול להיות משותף בין מספר פרויקטים.

#### `localId` (LocalDictionaryId)

מזהה ייחודי עבור מילונים מקומיים. נוצר אוטומטית על ידי Intlayer כדי לעזור בזיהוי המילון וקביעה האם הוא מקומי או מרוחק, יחד עם מיקומו.

#### `localIds` (LocalDictionaryId[])

עבור מילונים ממוזגים, מערך זה מכיל את המזהים של כל המילונים שמוזגו יחד. שימושי למעקב אחר מקור התוכן הממוזג.

#### `filePath` (string)

נתיב הקובץ של המילון המקומי, המציין מאיזה קובץ `.content` נוצר המילון. מסייע באיתור באגים ובמעקב אחר מקורות.

#### `versions` (string[])

עבור מילונים מרוחקים, מערך זה מכיל את כל הגרסאות הזמינות של המילון. עוזר לעקוב אילו גרסאות זמינות לשימוש.

#### `filled` (true)

מציין האם המילון מולא אוטומטית ממקורות חיצוניים. במקרה של התנגשויות, מילוני בסיס ידריסו מילונים שמולאו אוטומטית.

## סוגי צומתי תוכן (Content Node Types)

Intlayer מספק מספר סוגי צומתי תוכן מיוחדים המרחיבים ערכים פרימיטיביים בסיסיים:

### תוכן תרגום (`t`)

תוכן רב-לשוני המשתנה לפי שפה:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  he: "ברוכים הבאים לאתר שלנו",
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

- [תיעוד תרגום](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/translation.md)

### תוכן תנאי (`cond`)

תוכן המשתנה בהתבסס על תנאים בוליאניים:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "User is logged in",
  false: "Please log in to continue",
});
```

- [תיעוד תנאי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/condition.md)

### תוכן רבים (`plural`)

תוכן המשתנה בהתאם לכללי ריבוי:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

- [תיעוד רבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md)

### תוכן רשימה (`enu`)

תוכן שמשתנה לפי מספר:

```typescript
import { enu } from "intlayer";

itemCountContent: enu({
  "0": "אין פריטים",
  "1": "פריט אחד",
  ">1": "כמה פריטים",
});
```

- [תיעוד Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/enumeration.md)

### תוכן הטמעה (`insert`)

סטרינגים עם `{{placeholders}}` שמתמלאים בזמן ריצה:

```typescript
import { insert } from "intlayer";

insertionContent: insert("Hello {{name}}!");
```

- [תיעוד Insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md)

### תוכן מקונן (`nest`)

הפניות למילונים אחרים:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

- [תוכן מקונן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/nesting.md)

### תוכן Markdown (`md`)

תוכן טקסט עשיר בפורמט Markdown:

```typescript
import { md } from "intlayer";

markdownContent: md(
  "# Welcome\n\nThis is **bold** text with [links](https://example.com)"
);

localizedMarkdownContent: t({
  en: md(file("./content.en.md")),
  fr: md(file("./content.fr.md")),
});
```

- [תוכן Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)

### תוכן HTML (`html`)

תוכן HTML עשיר שיכול להשתמש בתגיות סטנדרטיות או ברכיבים מותאמים אישית:

```typescript
import { html, file, t } from "intlayer";

// Inline HTML
htmlContent: html("<p>Hello <strong>World</strong></p>");

// HTML לפי שפה מקבצים חיצוניים
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  fr: html(file("./content.fr.html")),
});
```

- [תוכן HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/html.md)

### תוכן מגדרי (`gender`)

תוכן המשתנה בהתאם למגדר:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "He is a developer",
  female: "She is a developer",
  fallback: "They are a developer",
});
```

- [תוכן מגדרי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md)

### תוכן Select (`select`)

תוכן המשתנה בהתאם לערך מחרוזת שרירותי, המקבילה ל-`select` של ICU:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

השתמש בו כאשר המבחין (discriminant) אינו כמות (`enu`), אינו בוליאני (`cond`) ואינו מגדר (`gender`). עדיף להשתמש בו על פני אינדוקס של אובייקט רגיל עם ערך בזמן ריצה: גישה מחושבת דינמית אינה ניתנת לפענוח סטטי על ידי הקומפיילר של Intlayer.

- [תוכן Select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/select.md)

### תוכן קובץ (`file`)

הפניות לקבצים חיצוניים:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

- [תוכן קובץ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/file.md)

## יצירת קובצי תוכן

### מבנה קובץ תוכן בסיסי

קובץ תוכן מייצא אובייקט כברירת מחדל (default export) העונה על הטיפוס `Dictionary`:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "Welcome Page Content",
  description:
    "Content for the main welcome page including hero section and features",
  tags: ["page", "welcome", "homepage"],
  content: {
    hero: {
      title: t({
        he: "ברוכים הבאים לפלטפורמה שלנו",
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        he: "בנו יישומים מדהימים בקלות",
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          he: "להתחיל",
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          he: "הרשמה",
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          he: "קל לשימוש",
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          he: "ממשק אינטואיטיבי לכל הרמות",
          en: "Intuitive interface for all skill levels",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### קובץ תוכן JSON

ניתן גם ליצור קובצי תוכן בפורמט JSON:

```json
{
  "key": "welcome-page",
  "title": "Welcome Page Content",
  "description": "Content for the main welcome page",
  "tags": ["page", "welcome"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "Welcome to Our Platform",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "Build amazing applications with ease",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### צומתי תוכן ב-JSON וב-YAML

בקבצי `.content.json` ו-`.content.yaml`, צומת תוכן הוא אובייקט שמכיל מפתח `$` אחד, הקרוי על שם הפונקציה שאתה קורא לה ב-TypeScript:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **מפתח צומת אחד לכל אובייקט.** האפשרויות של צומת הן מאפייני `$` שלצידו: `$variable` על `$plural` ו-`$select`, `$path` על `$nest`.
- **צמתים ניתנים לקינון.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` הוא הטמעה מתורגמת.
- **כל מפתח `$` בתוך `content` הוא חלק מהתחביר.** מפתח `$` לא מוכר, מפתח צומת לצד שדה רגיל, שני מפתחות צומת באותו אובייקט, או מאפיין על הצומת הלא נכון, גורמים לשגיאה שמציינת את הקובץ ואת נתיב התוכן (`content.title.$t.en`).
- **בצע escape לשדות שמתחילים ב-`$`.** כתוב `"$$price"` כדי להצהיר על השדה `$price`. `$schema` בשורש הקובץ אינו מושפע מכך.
- **הטמעה נשארת מפורשת.** מחרוזת שמכילה `{{name}}` נשארת מחרוזת, אלא אם תעטוף אותה ב-`$insert` או תפעיל את `contentAutoTransformation`.

> קבצים שנכתבו בפורמט של v9, `{ "nodeType": "translation", "translation": { … } }`, מומרים על ידי `npx intlayer upgrade`. ראה את [הערות המיגרציה ל-v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/releases/v10.md#צמתי-התוכן-משתמשים-בתחביר-הדולר).

### קובץ תוכן Markdown

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### קובץ תוכן YAML

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### קובצי תוכן לפי שפה (Per-Locale)

עבור מילונים לפי שפה, ציין את המאפיין `locale`:

```typescript fileName="welcome-page.en.content.ts"
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "Welcome to Our Platform",
      subtitle: "Build amazing applications with ease",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## סיומות קובצי תוכן

אפשר לשנות את הסיומת של קובצי התוכן, למשל כדי למנוע התנגשויות עם מודולים אחרים.

### סיומות ברירת מחדל

כברירת מחדל, Intlayer עוקב אחר כל הקבצים בעלי הסיומות הבאות עבור הגדרות תוכן:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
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

סיומות ברירת המחדל מתאימות לרוב הפרויקטים. כדי להשתמש בסיומת אחרת, כמו `.i18n.ts`, הצהירו על [כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) בשדה `content` בהגדרות Intlayer.

> בפרויקטים גדולים, צמצמו את מה ש-Intlayer קורא באמצעות `exclude` של כלל כדי לשפר את ביצועי ה-build.

## מושגים מתקדמים

### מיזוג מילונים (Dictionary Merging)

מילונים עם אותו מפתח ממוזגים אוטומטית. התנגשויות נפתרות בסדר הזה:

- Auto-fill מול בסיס: מילוני בסיס דורסים מילונים שמולאו אוטומטית
- עדיפות (Priority): מילונים עם ערכי `priority` גבוהים יותר דורסים מילונים בעלי ערכים נמוכים יותר
- מיקום: כברירת מחדל, מילונים מקומיים דורסים מילונים מרוחקים (ראו `studio.dictionaryPriorityStrategy`)

### בטיחות טיפוסים (Type Safety)

Intlayer מספק תמיכה מלאה ב-TypeScript עבור קובצי תוכן:

```typescript
import { type Dictionary } from "intlayer";

// הגדרת טיפוס התוכן שלך
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// שימוש בתוך המילון שלך
export default {
  key: "welcome-page",
  content: {
    // TypeScript יספק השלמה אוטומטית ובדיקת טיפוסים
    hero: {
      title: "Welcome",
      subtitle: "Build amazing apps",
      cta: "Get Started",
    },
    features: [],
  },
} satisfies Dictionary<WelcomePageContent>;
```

### שרשור/קינון צמתים (Node Imbrication)

ניתן ללא בעיה לקנן פונקציות וצמתים אלה בתוך אלה.

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` מחזיר `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // תוכן מורכב המשלב תנאי, רשימה ותוכן רב-לשוני
    // `getIntlayer('page','en').advancedContent(true)(10)` מחזיר 'Multiple items found'
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          en: "One item found",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          en: "Multiple items found",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        en: "No valid data available",
        fr: "Aucune donnée valide disponible",
        es: "No hay datos válidos disponibles",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          "en": "Hi",
          "fr": "Salut",
          "es": "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        "true": {
          "$enu": {
            "0": {
              "$t": {
                "en": "No items found",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
              },
            },
            "1": {
              "$t": {
                "en": "One item found",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
              },
            },
            ">1": {
              "$t": {
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### שיטות מומלצות (Best Practices)

1. מוסכמות שמות:
   - השתמש ב-kebab-case עבור מפתחות מילון (`"about-page-meta"`)
   - קבץ תוכן קשור תחת אותה קידומת מפתח

2. ארגון תוכן:
   - שמור תוכן קשור יחד באותו מילון
   - השתמש באובייקטים מקוננים כדי לארגן מבני תוכן מורכבים
   - נצל תגיות (tags) לקטגוריזציה
   - השתמש ב-`fill` כדי למלא תרגומים חסרים באופן אוטומטי

3. ביצועים:
   - התאם את תצורת התוכן כדי להגביל את היקף הקבצים שבמעקב
   - השתמש במילונים חיים (live dictionaries) רק כאשר עדכונים בזמן אמת נחוצים (למשל, מבחני A/B וכו')
   - ודא שתוסף טרנספורמציית הבנייה (`@intlayer/swc` או `@intlayer/babel`) מופעל כדי לייעל את המילון בזמן הבנייה

## שאלות נפוצות

<FAQ>

<Question title="היכן כדאי לשים קובצי `.content` בפרויקט שלי?">

בכל מקום בקוד המקור. כברירת מחדל Intlayer סורק את הפרויקט לפי הסיומות שמפורטות למעלה ומדלג על תיקיות כמו `node_modules`, `dist` ו-`.next`, ולכן רוב הצוותים ממקמים את `home.content.ts` ליד `Home.tsx`. כדי לקרוא תיקייה או סיומת אחרת, הצהירו על [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) בתצורה.

</Question>

<Question title="כדאי להשתמש ב-`.content.ts` או ב-`.content.json` לתרגומים?">

השתמשו ב-TypeScript כשאתם רוצים imports, פונקציות, בדיקת types מול ממשק `Dictionary<Content>` או JSX. השתמשו ב-JSON או YAML כשכלי תרגום או תהליך שאינו של מפתחים כותב את הקבצים, כי אלה נתונים פשוטים. שניהם מפיקים את אותם מילונים, כש-`$t`, `$plural` ושאר מפתחות ה-`$` מייצגים את פונקציות ה-TypeScript, ואפשר לשלב ביניהם בפרויקט אחד.

</Question>

<Question title="האם אפשר קובץ תרגום אחד לכל שפה במקום כל השפות בקובץ אחד?">

כן. הגדירו את המאפיין `locale` על המילון וכתבו ערכים פשוטים בלי `t()`. לאחר מכן הצהירו על קובץ אחד לכל שפה עם אותו `key`, כמו `welcome-page.en.content.ts` ו-`welcome-page.fr.content.ts`, ו-Intlayer ימזג אותם למילון רב-לשוני אחד. ראו [הצהרת תוכן לפי locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md) כדי להשוות בין שני המבנים.

</Question>

</FAQ>
