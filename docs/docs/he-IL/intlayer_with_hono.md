---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "בינאום Hono (i18n), מדריך מלא לתרגום האפליקציה שלך"
description: "הגדרת Intlayer ב-Hono: זיהוי השפה לפי בקשה באמצעות middleware, תרגום תגובות API והרצה על גבי Node, Bun או סביבות edge."
keywords:
  - בינאום
  - תיעוד
  - Intlayer
  - Hono
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - hono
applicationTemplate: https://github.com/aymericzip/intlayer-hono-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "שימוש בכללי תוכן במקום `contentDir` ו-`compiler.output`"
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

# תרגום אתר צד שרת ב-Hono באמצעות Intlayer

`hono-intlayer` הוא middleware לבינאום (i18n) עבור Hono. הוא מתאים את תגובות הבקאנד להעדפות הלקוח.

## מקרי שימוש מעשיים

- **הצגת שגיאות צד שרת בשפת המשתמש**: הודעות שגיאה בשפת האם של המשתמש קלות יותר להבנה ומתסכלות פחות, במיוחד הודעות דינמיות המוצגות ב-toasts או במודלים בצד הלקוח.

- **אחזור תוכן רב-לשוני**: הגישו תוכן ממסד הנתונים במספר שפות, כמו תיאורי מוצרים ומאמרים באתר מסחר אלקטרוני או ב-CMS.

- **שליחת הודעות דוא"ל רב-לשוניות**: מיילים טרנזקציוניים, קמפיינים שיווקיים והתראות בשפת הנמען מגדילים את המעורבות והאפקטיביות.

- **התראות Push רב-לשוניות**: במובייל, התראות Push בשפה המועדפת על המשתמש נתפסות כרלוונטיות יותר ומניעות לפעולה, מה שמשפר אינטראקציה ושימור.

- **תקשורות נוספות**: הודעות SMS, התראות מערכת ועדכוני ממשק ברורים יותר בשפת המשתמש.

בינאום הבקאנד מכבד הבדלים תרבותיים ועוזר לשירותים שלכם להתרחב לשווקים גלובליים.

## תחילת עבודה

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-hono-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - כיצד לבצע בינאום לאפליקציה שלכם באמצעות Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

ראו את [תבנית האפליקציה](https://github.com/aymericzip/intlayer-hono-template) ב-GitHub.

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

היא מזהה את Hono ואת מנהל החבילות שלכם, ואז:

- מתקינה את חבילות Intlayer
- יוצרת את קובץ התצורה `intlayer.config.ts`
- מוסיפה את הטיפוסים של Intlayer ל-`tsconfig.json` ואת `.intlayer` ל-`.gitignore`
- רושמת את ה-middleware של Intlayer בקובץ הכניסה של השרת (`app.use("*", intlayer())`)
- רושמת את הפלאגינים של Intlayer ל-lint ול-Prettier אם הפרויקט משתמש ב-ESLint, oxlint או Prettier

עם `--interactive`, היא גם שואלת איך אתם מצהירים על התוכן, ואז מאפשרת להוסיף כלים אופציונליים: תרגום באמצעות AI, workflows של GitHub Actions, skills לסוכנים, שרת MCP, תוסף VS Code ו-Studio.

> סוכני AI ו-jobs של CI לא יכולים לענות על שאלות בטרמינל: הריצו `npx intlayer init` בלי `--interactive`.

הפקודה מדלגת על מה שכבר מוגדר, כך שאפשר להריץ אותה שוב בבטחה.

- [התיעוד של הפקודה `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/init.md)

אם הרצתם `init`, ההתקנה וההגדרה שלהלן כבר בוצעו: בדקו את הקבצים שנוצרו והוסיפו את ה-locales שלכם ל-`intlayer.config.ts`.

### התקנה

התקינו את החבילות עם מנהל החבילות שלכם:

```bash packageManager="npm"
npm install intlayer hono-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer hono-intlayer
```

```bash packageManager="yarn"
yarn add intlayer hono-intlayer
```

```bash packageManager="bun"
bun add intlayer hono-intlayer
```

### הגדרת תצורה

צרו קובץ `intlayer.config.ts` בתיקיית השורש של הפרויקט:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH_MEXICO,
      Locales.SPANISH_SPAIN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### הצהרת התוכן שלכם

הצהירו על התוכן כדי לאחסן תרגומים:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```javascript fileName="src/index.content.cjs" codeFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    }),
  },
};

module.exports = indexContent;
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
        "es-ES": "Ejemplo de contenido devuelto en español (España)",
        "es-MX": "Ejemplo de contenido devuelto en español (México)"
      }
    }
  }
}
```

> ניתן להגדיר הצהרות תוכן בכל מקום באפליקציה: כל קבצי `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` בפרויקט נקראים. כדי להגביל היכן מחפשים אותם, השתמשו ב[כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md).

- [תיעוד הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)

### הגדרת אפליקציית Hono

הגדירו את אפליקציית ה-Hono שלכם לשימוש ב-`hono-intlayer`:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Hono } from "hono";
import { intlayer, t, getDictionary, getIntlayer } from "hono-intlayer";
import dictionaryExample from "./index.content";

const app = new Hono();

// טעינת request handler של בינאום
app.use("*", intlayer());

// נתיבים
app.get("/t_example", (c) => {
  return c.text(
    t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    })
  );
});

app.get("/getIntlayer_example", (c) => {
  return c.json(getIntlayer("index").exampleOfContent);
});

app.get("/getDictionary_example", (c) => {
  return c.json(getDictionary(dictionaryExample).exampleOfContent);
});

export default app;
```

### פריסה לסביבת production

ה-middleware בונה את המילונים כשהשרת עולה, ואם עדיין אין מילונים, הבקשות הראשונות ממתינות לסיום הבנייה. פרסו את קבצי הצהרת התוכן שלכם (`.content.*`) יחד עם השרת.

> במערכת קבצים לקריאה בלבד, כמו בקונטיינר מוקשח (hardened), המילונים נבנים בזיכרון בכל הפעלה. כדי לדלג על השלב הזה, הריצו `npx intlayer build` בזמן בניית ה-image והעתיקו אליו את התיקייה `.intlayer`.

### תאימות

`hono-intlayer` תואם לחלוטין עם:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/vite-intlayer/exports.md)

הוא פועל גם עם כל פתרון בינאום, בדפדפנים ובבקשות API. תוכלו להתאים אישית את הכותרות או העוגיות שמהן ה-middleware מזהה את השפה:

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

כברירת מחדל `hono-intlayer` קורא את העוגייה `INTLAYER_LOCALE`, אחר כך את הכותרת `x-intlayer-locale`, ואז מתאים את השפה לפי הכותרת `Accept-Language`.

- [תצורת Intlayer (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

### הגדרת TypeScript

הטיפוסים הסטטיים של TypeScript מבטיחים שכל מפתח תרגום נלקח בחשבון, מה שמצמצם תרגומים חסרים ומקל על התחזוקה.

<Columns>
  <Column>

![השלמה אוטומטית של תוכן מילון בעורך](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![שגיאת TypeScript ב-home.content.ts: חסר תרגום en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

ודאו שהטיפוסים שנוצרים אוטומטית (כברירת מחדל ב-`.intlayer/types/`) נכללים ב-`tsconfig.json`:

```json5 fileName="tsconfig.json"
{
  // ... הגדרות ה-TypeScript הקיימות שלכם
  "include": [
    // ... הגדרות ה-TypeScript הקיימות שלכם
    ".intlayer/**/*.ts", // כלול את הטיפוסים שנוצרו אוטומטית
  ],
}
```

### תוסף ל-VS Code

התקינו את **התוסף הרשמי של Intlayer ל-VS Code**:

- [התקנה מ-VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

תוסף זה מספק:

- **השלמה אוטומטית (Autocompletion)** עבור מפתחות תרגום.
- **זיהוי שגיאות בזמן אמת** עבור תרגומים חסרים.
- **תצוגה מקדימה מוטמעת (Inline previews)** של תוכן מתורגם.
- **פעולות מהירות (Quick actions)** ליצירה ועדכון קלים של תרגומים.

- [תיעוד תוסף Intlayer ל-VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)

### הגדרת Git

אל תעלו ל-Git את הקבצים ש-Intlayer מייצר. הוסיפו לקובץ `.gitignore`:

```plaintext fileName=".gitignore"
# התעלמות מקבצים שנוצרו על ידי Intlayer
.intlayer
```

## שאלות נפוצות

<FAQ>

<Question title="מהם הפתרונות השונים הזמינים לבינאום צד שרת ב-Hono?">

ל-Hono אין שכבת i18n מובנית משלו, ולכן האפשרויות הן ספרייה גנרית כגון `i18next` המחוברת ידנית ל-middleware, או `Intlayer` דרך `hono-intlayer`, שרושמת את ה-middleware עבורכם, מפענחת את השפה לכל בקשה, וחולקת את אותו תוכן מוצהר עם ה-frontend שלכם.

הסיבה לביצוע בינאום ב-backend היא שחלק ניכר מהטקסט שמשתמש קורא אינו עובר כלל דרך ה-frontend: הודעות שגיאה של ה-API, הודעות דוא"ל עסקתיות, התראות push, הודעות SMS וייצוא קובצי PDF. אלו דורשים את שפת הנמען, המפוענחת לכל בקשה ולא לכל סשן.

- [למה כדאי להשתמש ב-Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md)

</Question>
<Question title="בכמה i18n מגדיל את גודל ה-bundle של שרת ה-Hono שלי?">

מעט מאוד. המילונים מקומפלים מראש ורק השפות שאתם מצהירים עליהן נכללות, כך שאין טעינת קטלוגים באתחול ואין קריאות קבצים בנתיב הבקשה. הדבר חשוב במיוחד בפריסות serverless ו-edge, שבהן גודל החבילה משפיע על זמן ה-cold start. ראו [אופטימיזציית חבילה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md).

- [אופטימיזציית חבילה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)

</Question>
<Question title="האם ניתן להגר מ-`i18next` מבלי לשכתב את ה-handlers שלי?">

כן, וישנם שני מסלולים. תוכלו להגר את התוכן בהדרגה עם [מדריך ההגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md). או שתוכלו לשמור על ה-API הנוכחי שלכם במלואו: [מתאמי התאימות (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) חושפים בדיוק את אותו ה-API של `i18next`, אך מוגש באמצעות מילוני Intlayer, כך שה-imports משתנים וקוד ה-handler נשאר ללא שינוי.

- [מדריך ההגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md)
- [מתאמי תאימות (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)

</Question>
<Question title="האם אוכל לשמור על קובצי תרגום ה-JSON הקיימים שלי?">

כן. [תוסף sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md) שומר על קובצי ה-`/messages/{locale}/{namespace}.json` שלכם כמקור האמת ומייצר מהם מילוני Intlayer, בשני הכיוונים. [תוסף sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md) עושה את אותו הדבר עבור קטלוגי gettext, ו-[קבצים לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md) מאפשרים לכם לפצל תוכן לפי שפה במקום לקבץ את כל השפות בקובץ אחד.

- [תוסף sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)
- [תוסף sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md)
- [קבצים לפי שפה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/per_locale_file.md)

</Question>
<Question title="האם עליי להעביר את התוכן שלי מפתח אחר מפתח?">

לא. הריצו `npx intlayer extract` ו-Intlayer יקרא את קובצי המקור שלכם, יחלץ את המחרוזות המוצגות למשתמש ויכתוב קובץ `.content` לצד כל אחד מהם, כך שתוכלו לבדוק diff במקום להעתיק מחרוזות לקטלוג אחת בכל פעם. ראו את [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md).

- [פקודת extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)

בצד ה-frontend של אותו פרויקט, [הקומפיילר של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) הולך צעד קדימה ומייצר את המילונים בזמן הבנייה מתוך קוד מקור של JSX, TSX, Vue או Svelte, כך ששני חלקי האפליקציה חולקים שכבת תוכן אחת ללא צורך בתחזוקת מפתחות ידנית.

- [קומפיילר של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)

</Question>
<Question title="אילו כלי עריכה וסוכני AI זמינים?">

חמישה כלים, כולם אופציונליים:

- **[תוסף VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md)**: קפיצה ישירה ממפתח `useIntlayer` לקובץ התוכן שמצהיר עליו, חילוץ תוכן מרכיב, והרצת פקודות build, fill, test, push ו-pull מלוח הפקודות או מלשונית Intlayer ייעודית.
- **[שרת LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md)**: אותה מודעות בכל עורך שתומך ב-LSP, עם מעבר להגדרה (go to definition), מציאת כל ההפניות (find all references), תצוגה מקדימה בריחוף (hover preview) של ערך מתורגם, השלמה אוטומטית של מפתחות ושדות, ואזהרה כאשר מפתח אינו מוצהר בשום מקום. הוא גם מפענח קריאות של `i18next`, `react-i18next`, `next-intl` ו-`use-intl`, מה שעוזר במהלך ההגירה.
- **[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)**: חושף את התיעוד וה-CLI של Intlayer ל-Cursor, VS Code, Claude Desktop, Claude Code ו-ChatGPT, כך שעוזר AI עונה מתוך התיעוד העדכני במקום לנחש, ויכול להריץ פקודות כמו `intlayer fill` בעצמו.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/agent_skills.md)**: מיומנויות ממוקדות כגון `intlayer-config`, `intlayer-cli` ו-`intlayer-content`, בתוספת מיומנות ייעודית לכל framework, המלמדות את הסוכן על הגדרת הניתוב וסוגי צמתי התוכן שלכם.
- **[תוסף ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/eslint.md)**: כלל `no-raw-text` מסמן מחרוזות מקודדות (hardcoded), עם כללים נוספים למפתחות מילון סטטיים ותוכן שאינו בשימוש.

</Question>
<Question title="כיצד Intlayer יודע באיזו שפה לענות?">

`hono-intlayer` קורא תחילה את העוגייה `INTLAYER_LOCALE` או את הכותרת `x-intlayer-locale`, ואז מתאים את `Accept-Language` לשפות המוצהרות שלכם, תוך חזרה לשפת ברירת המחדל במידת הצורך. שנו את שם העוגייה והכותרת באמצעות `routing.storage`, כך שה-API יענה בשפה שהמשתמש בחר ולא בזו שהדפדפן שלו מפרסם. ראו את [הפניית התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md).

- [הפניית התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)

</Question>
<Question title="האם השפה מבודדת לכל בקשה?">

כן. ה-middleware תוחם את השפה הפעילה לרמת הבקשה (per request), כך ששתי בקשות מקבילות בשפות שונות לעולם לא יקראו את השפה זו של זו. זה מה שהופך קריאות ל-`t()` ו-`getIntlayer()` לבטוחות לחלוטין מתוך שירות ללא צורך בהעברת ארגומנט שפה לאורך כל שרשרת הפונקציות.

</Question>
<Question title="כיצד אוכל לשלוח הודעות דוא&quot;ל עסקתיות בשפת הנמען?">

הצהירו על תוכן הדוא"ל בקובץ תוכן כמו כל תוכן אחר, ולאחר מכן אחזרו אותו באמצעות `getIntlayer` עבור השפה השמורה של הנמען במקום שפת הבקשה. הדבר חשוב במיוחד עבור תהליכי רקע (jobs) ותורים (queues), שבהם השפה שייכת לרשומת המשתמש ואין בקשה נכנסת שממנה ניתן לקרוא כותרת.

</Question>
<Question title="כיצד אוכל לתרגם הודעות שגיאה של ה-API?">

עטפו את ההודעה ב-`t()` בנקודה שבה נבנית השגיאה. שפת הבקשה הפעילה תפענח אותה, כך שהלקוח יקבל הודעה שניתן להציג ישירות, וה-frontend שלכם לא יזדקק לקטלוג מקביל של קודי שגיאה.

</Question>
<Question title="האם זה עובד בסביבות ריצה של edge כמו Cloudflare Workers, Deno או Bun?">

סביבת Hono מיועדת לכולן, ו-Intlayer מפענח תוכן מתוך מילונים שמקומפלים בזמן בנייה במקום לקרוא קובצי קטלוג מהדיסק בזמן ריצה, שזה מה שבדרך כלל נשבר בסביבות edge. שמרו על `dictionary.importMode` בערך ברירת המחדל שלו `"static"` כדי שהתוכן ייארז יחד עם ה-worker.

</Question>
<Question title="כיצד אוכל לתרגם את תוכן ה-backend באופן אוטומטי באמצעות AI?">

הריצו `npx intlayer fill`. הפקודה משלימה תרגומים חסרים באמצעות ה-LLM לבחירתכם, תוך שימוש בספק ובמפתח ה-API שלכם. הוסיפו את הדגל `--git-diff` כדי לתרגם רק את התוכן שהשתנה בענף. עיינו ב-[פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md) וב-[אינטגרציית CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md).

- [פקודת fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)
- [אינטגרציית CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md)

</Question>
<Question title="האם Intlayer תומך בריבוי (plurals), מגדר וערכים מוזרקים בשרת?">

כן: [צורות רבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md), [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md), תנאים, [הזרקות (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md) לערכים מוטמעים, [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md) לגוף הודעות דוא"ל, ו-[מעצבים (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md) למספרים, תאריכים ומטבעות.

- [צורות רבים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/plurial.md)
- [תוכן מבוסס מגדר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/gender.md)
- [הזרקות (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/markdown.md)
- [מעצבים (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/formatters.md)

</Question>
<Question title="האם אקבל השלמה אוטומטית של TypeScript בשרת?">

כן. Intlayer מייצר את הטיפוסים של המילונים שלכם לתוך `.intlayer/types/intlayer.d.ts`, כך שמפתח שאינו קיים גורם לשגיאת הידור (compile error) במקום למחרוזת ריקה בזמן ריצה. הריצו `npx intlayer test` ב-CI כדי להכשיל את הבנייה כאשר חסר תוכן בשפה מוצהרת כלשהי.

</Question>
<Question title="האם ה-frontend וה-backend יכולים לחלוק את אותו התוכן?">

כן, וזו התצורה המקובלת בדרך כלל. `hono-intlayer` עובד לצד `react-intlayer`, `next-intlayer` ו-`vite-intlayer` על אותו תוכן מוצהר, כך שתווית המשמשת גם בתגובת API וגם בדף מוצהרת פעם אחת בלבד. ראו [כיצד Intlayer פועל](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md).

- [כיצד Intlayer פועל](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/how_works_intlayer.md)

</Question>
<Question title="האם Intlayer חינמי ובקוד פתוח?">

כן, תחת רישיון Apache 2.0, כולל שימוש מסחרי. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) המאוחסן הוא שירות אופציונלי בתשלום שניתן גם [לאחסנו באופן עצמאי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [אחסון עצמאי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

</Question>

</FAQ>
