---
createdAt: 2026-08-23
updatedAt: 2026-12-23
priority: 9
title: "Elysia i18n - מדריך מלא לתרגום האפליקציה שלך"
description: "הגדירו את Intlayer ב-Elysia: זהו את השפה (locale) לכל בקשה באמצעות התוסף, תרגמו תגובות API ושמרו על טיפוסיות מלאה ב-Bun."
keywords:
  - בינאום
  - תיעוד
  - Intlayer
  - Elysia
  - JavaScript
  - צד שרת
slugs:
  - doc
  - environment
  - elysia
applicationTemplate: https://github.com/aymericzip/intlayer-elysia-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "שימוש בכללי תוכן במקום `contentDir` ו-`compiler.output`"
  - version: 9.4.0
    date: 2026-08-24
    changes: "התאמת המדריך לתבנית Elysia (הגדרת טיפוסיות להקשר, הגדרת Bun, סקריפטים). אתחול תוסף Elysia"
author: aymericzip
---

# תרגום אתר צד-שרת מבוסס Elysia באמצעות Intlayer

`elysia-intlayer` הוא plugin לבינאום (i18n) עבור Elysia. הוא מתאים את תגובות הבקאנד להעדפות הלקוח.

> ראו את [יישום החבילה ב-GitHub](https://github.com/aymericzip/intlayer/tree/main/packages/elysia-intlayer).

## מקרי שימוש מעשיים

- **הצגת שגיאות צד-שרת בשפת המשתמש**: הודעות שגיאה בשפת האם של המשתמש קלות יותר להבנה ומתסכלות פחות, במיוחד הודעות דינמיות המוצגות ב-toasts או במודלים בצד הלקוח.
- **שליפת תוכן רב-לשוני**: הגישו תוכן ממסד הנתונים במספר שפות, כמו תיאורי מוצרים ומאמרים באתר מסחר אלקטרוני או ב-CMS.
- **שליחת הודעות דוא"ל רב-לשוניות**: מיילים טרנזקציוניים, קמפיינים שיווקיים והתראות בשפת הנמען מגדילים את המעורבות והאפקטיביות.
- **התראות Push רב-לשוניות**: במובייל, התראות Push בשפה המועדפת על המשתמש נתפסות כרלוונטיות יותר ומניעות לפעולה, מה שמשפר אינטראקציה ושימור.
- **תקשורות אחרות**: הודעות SMS, התראות מערכת ועדכוני ממשק ברורים יותר בשפת המשתמש.

בינאום הבקאנד מכבד הבדלים תרבותיים ועוזר לשירותים שלכם להתרחב לשווקים גלובליים.

## תחילת העבודה

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-elysia-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

ראו [תבנית אפליקציה](https://github.com/aymericzip/intlayer-elysia-template) ב-GitHub.

### התקנה מהירה עם `intlayer init`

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

היא מזהה את Elysia ואת מנהל החבילות שלכם, ואז:

- מתקינה את חבילות Intlayer
- יוצרת את קובץ התצורה `intlayer.config.ts`
- מוסיפה את הטיפוסים של Intlayer ל-`tsconfig.json` ואת `.intlayer` ל-`.gitignore`
- רושמת את הפלאגין של Intlayer בקובץ הכניסה של השרת (`.use(intlayer())`)
- רושמת את הפלאגינים של Intlayer ל-lint ול-Prettier אם הפרויקט משתמש ב-ESLint, oxlint או Prettier

עם `--interactive`, היא גם שואלת איך אתם מצהירים על התוכן, ואז מאפשרת להוסיף כלים אופציונליים: תרגום באמצעות AI, workflows של GitHub Actions, skills לסוכנים, שרת MCP, תוסף VS Code ו-Studio.

> סוכני AI ו-jobs של CI לא יכולים לענות על שאלות בטרמינל: הריצו `npx intlayer init` בלי `--interactive`.

הפקודה מדלגת על מה שכבר מוגדר, כך שאפשר להריץ אותה שוב בבטחה.

- [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)

אם הרצתם `init`, ההתקנה וההגדרה שלהלן כבר בוצעו: בדקו את הקבצים שנוצרו והוסיפו את ה-locales שלכם ל-`intlayer.config.ts`.

### התקנה

התקינו את החבילות עם מנהל החבילות שלכם:

```bash packageManager="npm"
npm install intlayer elysia-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer elysia-intlayer
```

```bash packageManager="yarn"
yarn add intlayer elysia-intlayer
```

```bash packageManager="bun"
bun add intlayer elysia-intlayer
```

### הגדרת תצורה

צרו קובץ `intlayer.config.ts` בתיקיית השורש של הפרויקט:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    /**
     * שפת ברירת מחדל המשמשת כברירת מחדל אם השפה המבוקשת אינה נמצאת.
     */
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### הצהרת התוכן שלכם

הצהירו על התוכן כדי לאחסן תרגומים:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      es: "Ejemplo de contenido devuelto en español",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```json fileName="src/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "$t": {
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "es": "Ejemplo de contenido devuelto en español"
      }
    }
  }
}
```

> ניתן להגדיר הצהרות תוכן בכל מקום באפליקציה: כל קבצי `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` בפרויקט נקראים. כדי להגביל היכן מחפשים אותם, השתמשו ב[כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md).

- [תיעוד הצהרת התוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)

### הגדרת אפליקציית Elysia

רשמו את ה-plugin באמצעות `.use(intlayer())`. הוא מזריק אובייקט `intlayer` לקונטקסט של כל route, עם ה-locale שנבחר ופונקציות העזר לתרגום:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Elysia } from "elysia";
import { intlayer } from "elysia-intlayer";

const app = new Elysia()
  // טעינת תוסף הבינאום
  .use(intlayer())
  // נתיבים
  .get("/", ({ intlayer }) => ({
    // השפה המשמשת לבקשה זו, נקבעה לפי Accept-Language או נקראה מתוך האחסון
    locale: intlayer.locale,
    greeting: intlayer.t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    content: intlayer.getIntlayer("index").exampleOfContent,
  }))
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
```

> ה-plugin רושם את הקונטקסט שלו באמצעות `derive` **גלובלי**, כך שכל route שנרשם אחרי `.use(intlayer())` מקבל אובייקט `intlayer` עם טיפוסים.

הקשר הנתיב חושף:

| מאפיין            | תיאור                                                                                                 |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| `locale`          | השפה שבה יש להשתמש עבור בקשה זו. `locale_storage` מקבל קדימות על פני `locale_detected`.               |
| `locale_storage`  | השפה שהוגדרה במפורש על ידי הלקוח באמצעות עוגייה (cookie) או כותרת (header). `undefined` אם לא הוגדרה. |
| `locale_detected` | השפה שנקבעה מתוך הכותרת `Accept-Language`, עם חזרה ל-`defaultLocale` בעת הצורך.                       |
| `defaultLocale`   | שפת ברירת המחדל שהוגדרה ב-`intlayer.config.ts`.                                                       |
| `t`               | מתרגם מפת שפות מוטמעת (inline).                                                                       |
| `getIntlayer`     | קורא מילון לפי מפתח, כברירת מחדל לפי שפת הבקשה.                                                       |
| `getDictionary`   | קורא מילון מיובא, כברירת מחדל לפי שפת הבקשה.                                                          |

אותן פונקציות עזר מיוצאות גם באופן עצמאי. הן מזהות את הבקשה הנוכחית דרך `AsyncLocalStorage`, ולכן אין צורך בקונטקסט:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Elysia } from "elysia";
import { intlayer, t, getDictionary, getIntlayer } from "elysia-intlayer";
import dictionaryExample from "./index.content";

const app = new Elysia()
  .use(intlayer())
  .get("/t_example", () =>
    t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      es: "Ejemplo de contenido devuelto en español",
    })
  )
  .get("/getIntlayer_example", () => getIntlayer("index").exampleOfContent)
  .get(
    "/getDictionary_example",
    () => getDictionary(dictionaryExample).exampleOfContent
  )
  .listen(3000);
```

> קונטקסט הבקשה מכסה את כל הבקשה, כולל hooks וגוף תגובה בסטרימינג, ולעולם לא דולף מחוצה לה. מחוץ לבקשה שה-plugin מטפל בה, הפונקציות העצמאיות חוזרות ל-locale ברירת המחדל שהוגדר.

### הרצת האפליקציה שלכם

הוסיפו את סקריפטי Intlayer ל-`package.json` שלכם. הפקודה `intlayer build` מקמפלת את הצהרות התוכן שלכם לתוך תיקיית `.intlayer` ומייצרת את טיפוסי ה-TypeScript:

```json fileName="package.json"
{
  "scripts": {
    "dev": "intlayer build && bun run --watch src/index.ts",
    "build": "intlayer build",
    "start": "bun run src/index.ts",
    "i18n:fill": "intlayer fill",
    "i18n:test": "intlayer test"
  }
}
```

לאחר מכן הפעילו את השרת:

```bash
bun run dev
```

בדקו את קביעת השפה באמצעות `Accept-Language`:

```bash
curl -H "Accept-Language: fr" http://localhost:3000/
# {"locale":"fr","greeting":"Bonjour","content":"Exemple de contenu renvoyé en français"}

curl -H "Accept-Language: es" http://localhost:3000/
# {"locale":"es","greeting":"Hola","content":"Ejemplo de contenido devuelto en español"}
```

> אפשר לדלג על `intlayer build` לפני `bun run src/index.ts`: ה-plugin מכין את המילונים גם כשאפליקציית Elysia עולה. הרצה מראש שומרת את הטיפוסים מסונכרנים בעורך וחוסכת מהבקשה הראשונה את עלות ה-build.

### תאימות

`elysia-intlayer` תואם לחלוטין עם:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/vite-intlayer/exports.md)

הוא פועל גם עם כל פתרון בינאום, בדפדפנים ובבקשות API.

כברירת מחדל, התוסף קובע את השפה בסדר הבא:

1. העוגייה `INTLAYER_LOCALE`.
2. הכותרת `x-intlayer-locale`.
3. משא ומתן דרך כותרת ה-`Accept-Language`.

תוכלו להתאים אישית את העוגייה והכותרת המשמשות לזיהוי שפה:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... אפשרויות תצורה נוספות
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

- [תצורת Intlayer (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

### הגדרת TypeScript

הטיפוסים הסטטיים של TypeScript מבטיחים שכל מפתח תרגום נלקח בחשבון, מה שמצמצם תרגומים חסרים ומקל על התחזוקה.

ודאו שהטיפוסים שנוצרים אוטומטית (כברירת מחדל ב-`.intlayer/types/`) נכללים ב-`tsconfig.json`:

```json5 fileName="tsconfig.json"
{
  // ... תצורות ה-TypeScript הקיימות שלכם
  "include": [
    // ... תצורות ה-TypeScript הקיימות שלכם
    ".intlayer/**/*.ts", // הכללת הטיפוסים שנוצרו אוטומטית
  ],
}
```

![שגיאת TypeScript ב-home.content.ts: חסר תרגום en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

### תוסף ל-VS Code

התקינו את **התוסף הרשמי של Intlayer ל-VS Code**:

- [התקנה מ-VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

תוסף זה מספק:

- **השלמה אוטומטית (Autocompletion)** עבור מפתחות תרגום.
- **זיהוי שגיאות בזמן אמת** עבור תרגומים חסרים.
- **תצוגה מקדימה מוטבעת (Inline previews)** של תוכן מתורגם.
- **פעולות מהירות (Quick actions)** ליצירה ועדכון קלים של תרגומים.

- [תיעוד התוסף של Intlayer ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)

### הגדרת Git

אל תעלו ל-Git את הקבצים ש-Intlayer מייצר. הוסיפו לקובץ `.gitignore`:

```plaintext fileName=".gitignore"
# התעלמות מקבצים שנוצרו על ידי Intlayer
.intlayer
```

## שאלות נפוצות

<FAQ>

<Question title="מהם הפתרונות השונים הזמינים לבינאום צד-שרת ב-Elysia?">

ל-Elysia אין שכבת i18n מובנית משלה, ולכן האפשרויות הן ספרייה כללית כגון `i18next` המחוברת ידנית לתוך hook, או `Intlayer` דרך `elysia-intlayer`, אשר רושם את התוסף עבורכם, מפענח את השפה לכל בקשה וחולק את אותו תוכן בעל טיפוסיות חזקה עם צד-הלקוח שלכם.

הסיבה העיקרית לבינאום צד-השרת היא שחלק ניכר מהטקסט שהמשתמש קורא אינו עובר כלל דרך צד-הלקוח: הודעות שגיאה של ה-API, הודעות דוא"ל תפעוליות, התראות push, הודעות SMS וקובצי PDF מיוצאים. כל אלה דורשים את שפת הנמען, הנקבעת לכל בקשה ולא לכל הפעלה (session).

- [למה Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md)

</Question>
<Question title="בכמה משפיע ה-i18n על גודל החבילה (bundle size) של שרת ה-Elysia שלי?">

מעט מאוד. המילונים מקומפלים מראש (ahead of time) ורק השפות שהצהרתם עליהן נכללות, כך שאין טעינת קטלוגים בעליית השרת ואין קריאות קבצים במהלך ניתוב הבקשה. יש לכך חשיבות רבה במיוחד בפריסות serverless ו-edge, שבהן גודל החבילה משפיע ישירות על זמן ה-cold start. ראו [אופטימיזציית חבילות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md).

- [אופטימיזציית חבילות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)

</Question>
<Question title="האם ניתן להגר מ-i18next מבלי לשכתב את ה-handlers שלי?">

כן, ויש שני נתיבים אפשריים. תוכלו להגר את התוכן בהדרגה בעזרת [מדריך ההגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md). לחלופין, תוכלו לשמור על ה-API הנוכחי שלכם לחלוטין: [מתאמי התאימות (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) חושפים בדיוק את אותו ה-API כמו `i18next`, אך מוגשים על ידי מילוני Intlayer, כך שרק הייבואים (imports) משתנים וקוד ה-handlers נשאר ללא שינוי.

- [מדריך ההגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md)
- [מתאמי תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)

</Question>
<Question title="האם אוכל לשמור על קובצי תרגום ה-JSON הקיימים שלי?">

כן. [תוסף סנכרון ה-JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) שומר על קובצי ה-`/messages/{locale}/{namespace}.json` כמקור האמת ומייצר מהם מילוני Intlayer בשני הכיוונים. [תוסף סנכרון ה-PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md) עושה את אותו הדבר עבור קטלוגי gettext, ו[קבצים לפי שפה (per locale files)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md) מאפשרים לפצל תוכן לפי שפה במקום לקבץ את כל השפות בקובץ אחד.

- [תוסף סנכרון JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)
- [תוסף סנכרון PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md)
- [קבצים לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)

</Question>
<Question title="האם עליי להעביר את התוכן שלי מפתח אחר מפתח?">

לא. הריצו `npx intlayer extract` ו-Intlayer יקרא את קובצי המקור שלכם, ישלוף את המחרוזות המוצגות למשתמש ויכתוב קובץ `.content` לצד כל קובץ מקור, כך שתוכלו לסקור diff במקום להעתיק מחרוזות לקטלוג אחת אחת. ראו את [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md).

- [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

בצד הלקוח של אותו פרויקט, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) לוקח זאת צעד קדימה ומייצר את המילונים בזמן הבנייה מתוך קוד ה-JSX, TSX, Vue או Svelte שלכם, כך ששני חלקי האפליקציה חולקים שכבת תוכן אחת ללא צורך בתחזוקת מפתחות ידנית.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

</Question>
<Question title="אילו כלי עריכה וסוכני AI זמינים?">

חמישה כלים, כולם אופציונליים:

- **[תוסף ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)**: קפיצה ממפתח ב-`useIntlayer` אל קובץ התוכן שמצהיר עליו, חילוץ תוכן מרכיב, והרצת build, fill, test, push ו-pull מלוח הפקודות או מטאב ייעודי של Intlayer.
- **[שרת LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**: אותה רמת מודעות בכל עורך שתומך ב-LSP, עם מעבר להגדרה (go to definition), מציאת כל המופעים (find all references), תצוגה מקדימה בריחוף עכבר של ערך מתורגם, השלמה אוטומטית של מפתחות ושדות, ואזהרה כאשר מפתח אינו מוצהר בשום מקום. הוא גם מפענח קריאות של `i18next`, `react-i18next`, `next-intl` ו-`use-intl`, מה שעוזר בזמן ההגירה.
- **[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**: חושף את התיעוד וה-CLI של Intlayer עבור Cursor, VS Code, Claude Desktop, Claude Code ו-ChatGPT, כך שעוזר חכם עונה מתוך התיעוד העדכני במקום לנחש, ויכול להריץ פקודות כמו `intlayer fill` בעצמו.
- **[כישורי סוכנים (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**: כישורים ממוקדים כגון `intlayer-config`, `intlayer-cli` ו-`intlayer-content`, בנוסף לכישור ייעודי לכל framework, המלמדים את הסוכן שלכם על הגדרות הניתוב וסוגי צמתי התוכן.
- **[תוסף ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)**: הכלל `no-raw-text` מסמן מחרוזות מקודדות (hardcoded), עם כללים נוספים עבור מפתחות מילון סטטיים ותוכן שאינו בשימוש.

</Question>
<Question title="כיצד Intlayer יודע באיזו שפה לענות?">

`elysia-intlayer` קורא תחילה את העוגייה `INTLAYER_LOCALE` או את הכותרת `x-intlayer-locale`, ואז מתאים את `Accept-Language` לשפות המוצהרות שלכם, תוך חזרה לשפת ברירת המחדל במידת הצורך. שנו את שם העוגייה והכותרת באמצעות `routing.storage`, כך שה-API יענה בשפה שהמשתמש בחר ולא בזו שהדפדפן שלו מפרסם. ראו את [מדריך התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

- [מדריך התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

</Question>
<Question title="האם השפה מבודדת לכל בקשה?">

כן. התוסף תוחם את השפה הפעילה לטווח הבקשה (request scope), כך ששתי בקשות מקבילות בשפות שונות לעולם לא יקראו את השפה זו של זו. זה מה שהופך את הקריאות ל-`t()` ול-`getIntlayer()` לבטוחות מתוך שירות (service) מבלי להעביר ארגומנט של שפה דרך כל פונקציה.

</Question>
<Question title="כיצד שולחים הודעות דוא\"ל תפעוליות בשפת הנמען?">

הצהירו על תוכן הדוא"ל בקובץ תוכן בדיוק כמו כל תוכן אחר, ולאחר מכן אחזרו אותו באמצעות `getIntlayer` עבור השפה השמורה של הנמען במקום שפת הבקשה. זה חיוני עבור משימות רקע ותורים (jobs and queues), שבהם השפה שייכת לרשומת המשתמש ואין בקשה נכנסת שממנה ניתן לקרוא כותרת.

</Question>
<Question title="כיצד מבצעים לוקליזציה של הודעות שגיאה ב-API?">

עטפו את ההודעה ב-`t()` בנקודה שבה השגיאה נוצרת. שפת הבקשה הפעילה תפענח אותה, כך שהלקוח יקבל הודעה שניתן להציג ישירות, וצד-הלקוח שלכם לא יזדקק לקטלוג מקביל של קודי שגיאה.

</Question>
<Question title="האם זה עובד ב-Bun ובסביבות ריצה של edge?">

Elysia מיועדת בראש ובראשונה ל-Bun, ו-Intlayer מפענח תוכן מתוך מילונים שקומפלו בזמן הבנייה במקום לקרוא קובצי קטלוג מהדיסק בזמן ריצה, וזה מה שלרוב נשבר בסביבות edge. השאירו את `dictionary.importMode` בערך ברירת המחדל שלו `"static"` כדי שהתוכן ייאגד יחד עם השרת.

</Question>
<Question title="האם התוסף שומר על הסקת הטיפוסים מקצה לקצה של Elysia?">

כן. התוסף נרשם באמצעות `.use()` בדיוק כמו כל תוסף Elysia אחר, כך שהטיפוסים המשורשרים ממשיכים לזרום, ומפתחות המילון שלכם מוגדרים טיפוסית בנפרד מתוך קובץ ה-`.intlayer/types/intlayer.d.ts` שנוצר.

</Question>
<Question title="כיצד מתרגמים את תוכן צד-השרת באופן אוטומטי באמצעות AI?">

הריצו `npx intlayer fill`, אשר ממלא תרגומים חסרים בעזרת מודל ה-LLM לבחירתכם, תוך שימוש בספק ובמפתח ה-API שלכם. הוסיפו את הדגל `--git-diff` כדי לתרגם רק את התוכן שהשתנה בענף הנוכחי. ראו את [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md) ו[אינטגרציית CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md).

- [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)
- [אינטגרציית CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md)

</Question>
<Question title="האם Intlayer תומך בריבוי, מגדר וערכים מוטמעים בשרת?">

כן: [צורות רבים (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md), [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md), תנאים, [הטמעות (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md) עבור ערכים משתנים, [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md) לגוף הודעות דוא"ל, ו[מעצבים (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md) עבור מספרים, תאריכים ומטבעות.

- [צורות רבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md)
- [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md)
- [הטמעות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- [מעצבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md)

</Question>
<Question title="האם מקבלים השלמה אוטומטית של TypeScript בשרת?">

כן. Intlayer מייצר את הטיפוסים של המילונים שלכם לתוך `.intlayer/types/intlayer.d.ts`, כך שמפתח שאינו קיים מהווה שגיאת קומפילציה במקום מחרוזת ריקה בזמן ריצה. הריצו `npx intlayer test` ב-CI כדי להכשיל את תהליך הבנייה כאשר שפה מוצהרת חסרה תוכן.

</Question>
<Question title="האם צד-הלקוח וצד-השרת יכולים לחלוק את אותו התוכן?">

כן, וזהו המבנה המקובל. `elysia-intlayer` עובד לצד `react-intlayer`, `next-intlayer` ו-`vite-intlayer` על אותו תוכן מוצהר, כך שתווית המשמשת הן בתגובת API והן בדף אינטרנט מוצהרת פעם אחת בלבד. ראו [כיצד Intlayer עובד](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md).

- [כיצד Intlayer עובד](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md)

</Question>
<Question title="האם Intlayer חינמי ובקוד פתוח?">

כן, תחת רישיון Apache 2.0, כולל שימוש מסחרי. מערכת ה-[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) המאוחסנת היא שירות אופציונלי בתשלום שניתן גם [לארח עצמאית (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [אירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

</Question>

</FAQ>
