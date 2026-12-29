---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: "תוסף ESLint | כללי Lint עבור Intlayer"
description: "תפוס מחרוזות מקודדות (hardcoded), קריאות דינמיות שהמהדר של Intlayer אינו יכול לבצע להן אופטימיזציה ותוכן שאינו בשימוש באמצעות eslint-plugin-intlayer, עבור ESLint ו-oxlint."
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - Linting
  - i18n
  - בינאום
  - no-raw-text
  - מחרוזות מקודדות
  - תרגומים שאינם בשימוש
  - תוכן מת
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access מדווח גם על שדות מקוננים ומציע select(). נוסף הכלל no-direct-database-import"
  - version: 9.8.5
    date: 2026-11-22
    changes: "נוסף הכלל no-node-as-string"
  - version: 9.3.1
    date: 2026-08-12
    changes: "אתחול היסטוריה"
author: aymericzip
---

# תוסף ESLint ו-OXLint

התוסף `eslint-plugin-intlayer` תופס את סוגי שגיאות ה-i18n ש-TypeScript אינו יכול לזהות:

1. **טקסט מקודד (Hardcoded text)** שלעולם לא נכנס למילון.
2. **קריאות דינמיות** שעוברות בדיקת טיפוסים ורצות בהצלחה, אך מהדר ה-Intlayer אינו יכול לבצע להן אופטימיזציה.
3. **תוכן שמשמש כמחרוזת** בלי `.value`, מה ששובר את הטיפוסים ברגע שהעורך הוויזואלי מופעל.
4. **תוכן מת (Dead content)**: מילונים ושדות שאף רכיב בפרויקט אינו קורא (בהפעלה יזומה).

מפתחות מילון לא ידועים, נתיבי שדות לא ידועים ושפות חסרות כבר מוגדרים כשגיאות הידור, ולכן התוסף אינו חוזר עליהם.

## התקנה

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

דורש ESLint 9 ומעלה (flat config). ישנה תמיכה ב-ESLint 10. `bun lint` דורש Bun 1.5 ומעלה.

## שימוש

התוסף פועל ב-ESLint, ב-[oxlint](https://oxc.rs) וב-[`bun lint`](https://bun.com/docs/lint), עם אותם הכללים ואותן האפשרויות.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

או פרוס תצורה והגדר את רמות החומרה בעצמך:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

שתי הסתייגויות: תמיכת התוספים ב-JS של oxlint עדיין בשלב אלפא, ו-oxlint אינו תומך במפענחים מותאמים אישית (custom parsers), כך שתבניות `.vue`, `.svelte`, `.astro` ו-Angular אינן נבדקות שם. הרץ את oxlint על קובצי ה-JS/TS/JSX שלך ושמור את ESLint עבור השאר.

הכלל `no-unused-content` הושמט למעלה בכוונה: הוא זקוק לספריית העבודה ולנתיב הקובץ הנבדק מתוך הקשר הכלל, מה שגשר תוספי ה-JS בשלב האלפא אינו מבטיח. הרץ אותו תחת ESLint או `bun lint`.

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint` קורא את אותו `.oxlintrc.json` כמו oxlint. כל הכללים רצים שם, כולל `no-unused-content`:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

אם בפרויקט שלכם כבר יש `eslint.config.mjs`, `bun lint` מריץ אותו כפי שהוא, כולל ה-parsers, ולכן גם קבצים שנקראים על ידי parser מותאם (`.vue` עם `vue-eslint-parser`, …) נבדקים. ראו [פריימוורקים](#פריימוורקים). כששני הקבצים קיימים, בחרו אחד באמצעות `--flavor=eslint` או `--flavor=oxlint`.

אם ב-`package.json` יש סקריפט `lint`, `bun lint` מריץ את הסקריפט הזה במקום זאת. הגדירו את הסקריפט כ-`bun lint`, או העבירו `--no-script`.

  </Tab>
</Tabs>

### תצורות (Configs)

| תצורה           | `no-raw-text`              | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | -------------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                       | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ non-JSX literals) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                        | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended` שומר על `no-raw-text` ברמת `warn` בכוונה: הפעלתו על בסיס קוד קיים מציפה את כל המחרוזות הלא מתורגמות בבת אחת, מה שלא אמור לשבור את תהליך הבנייה שלך ביום הראשון.

`enforce-adapter-import` כבוי כברירת מחדל. הפעל אותו במפורש אם תרצה בכך.

`no-unused-content` כבוי בכל התצורות, כולל `strict`. זהו הכלל היחיד שקורא את תצורת ה-Intlayer שלך וסורק את קובצי המקור מהדיסק, ולכן הפעלתו צריכה להיות בחירה מכוונת ולא ברירת מחדל של ערכה מוכנה.

## כללים (Rules)

### `no-raw-text`

מדווח על טקסט הפונה למשתמש שאינו מוצהר במילון. הכלל משתמש באותו מנגנון זיהוי כמו `intlayer extract`, כך ששמות מותגים, מחלקות CSS ומזהים טכניים אינם נלקחים בחשבון.

```jsx
// ✗ מדווח
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ תקין
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

קובצי הצהרת תולק (`*.content.ts`, …) מדולגים.

כדי לתקן קובץ שלם בבת אחת, הרץ את `npx intlayer extract` ואפשר למהדר להעביר את המחרוזות לתוך מילון עבורך.

**אפשרויות**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // מאפיינים שערכם הוא טקסט המוצג למשתמש.
      // ברירת מחדל: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // אלמנטים שתוכנם לעולם אינו טקסט המוצג למשתמש.
      // ברירת מחדל: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // ביטויים רגולריים לטקסט שלעולם אין לדווח עליו.
      ignorePatterns: ["^Powered by"],

      // דיווח גם על ליטרלים של מחרוזות מחוץ ל-markup. ברירת מחדל: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

דורש שמפתח המילון יהיה מחרוזת ליטרלית (string literal).

המהדר יכול לטעון מראש מילון רק כאשר הוא יכול לקרוא את המפתח ישירות במקום הקריאה בקוד. עם מפתח מחושב הוא מדלג בשקט על האופטימיזציה ומאגד את כל המילונים במקום זאת.

```typescript
// ✗ מדווח
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ משתנה עדיין אינו ליטרל
const key = "home";
useIntlayer(key);

// ✓ תקין
useIntlayer("home");
getTranslations({ namespace: "home" });
```

כלל זה חל על `useIntlayer`, `getIntlayer` וכל מתאם תאימות (compat adapter) כגון `useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>` ועוד.

### `no-dynamic-field-access`

דורש שהשדה שאתה קורא מתוך מילון יהיה ידוע באופן סטטי.

המהדר אינו יכול לדעת איזה מפתח נקרא בגישה מחושבת, ולכן הוא משאיר את כל הענף ב-bundle ואינו ממזער את המפתחות שלו. הגישה מדווחת בכל עומק.

```typescript
// ✗ מדווח
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ תקין
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` מוצהר באמצעות select()
t("hero.title");
```

כדי לקרוא תוכן לפי ערך שידוע רק בזמן ריצה, הצהר על השדה באמצעות [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/select.md) וקרא לו כפונקציה:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

דורש `.value` כאשר תוכן משמש כמחרוזת. ניתן לתיקון אוטומטי.

עם `editor.enabled: true`, כל שדה שמוחזר מ-`useIntlayer` / `getIntlayer` הוא node שניתן לרנדר (`ReactNode`, `JSX.Element`, `VNode`…) ולא מחרוזת, ולכן הצורות שלהלן כבר לא עוברות בדיקת טיפוסים. `.value` מכיל את המחרוזת בשני המצבים.

```tsx
const content = useIntlayer("home");

// ✗ מדווח
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ תקין
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // מרונדר כ-node
<Card title={content.title} />; // props של קומפוננטה יכולים לקבל node
html`<h1>${content.title}</h1>`; // tagged templates (Lit) מקבלים את ה-node
```

בנוסף, מוסר `.value` מילד JSX: `<h1>{content.title.value}</h1>` הופך ל-`<h1>{content.title}</h1>`, כדי שהעורך הוויזואלי יוכל לבחור את הטקסט. חל על React, Next.js, Preact, Solid ו-React Native.

מכסה את React, Next.js, Preact, Solid, React Native, Vue (סקריפט ו-bindings של `:attr`), Svelte (סקריפט וקריאות `$content` ב-markup), Angular (`content().title`), Lit, vanilla ו-Astro. `getIntlayer` מ-`intlayer` ומתאמי השרת מחזירים מחרוזות רגילות ואינם נבדקים.

### `no-direct-database-import`

מדווח על ייבוא של query או mutation מקובץ ה-`.db` שלה. ב-bundle של הלקוח הייבוא נכשל עם `SERVER_ONLY` ועלול לכלול קוד שרת. קראו לפונקציה דרך ה-`key` שלה, המיובא מ-`@intlayer/db`, גם בשרת. ייבוא טיפוסים מותר.

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

מעדיף את מתאם התאימות של `@intlayer/*` על פני החבילה המקורית. המקורית מתפענחת ל-Intlayer רק כאשר כינוי הבאנדלר (alias) מוגדר; המתאם תמיד עושה זאת. ניתן לתיקון אוטומטי עם `--fix`.

```typescript
// ✗ מדווח
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ תקין
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**כבוי כברירת מחדל.** מדווח על תוכן שאף רכיב בפרויקט אינו קורא, וכן על מפתחות מילון שהוצהרו ביותר ממקום אחד.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ מדווח כאשר אף גורם קורא אינו מבקש את "home"
  content: {
    title: t({ en: "Title" }),

    // ✗ מדווח כאשר שום דבר אינו קורא את `hero`
    hero: {
      subtitle: t({ en: "Subtitle" }),
    },
  },
};
```

בניגוד לכללים האחרים, כלל זה לא יכול להכריע רק מתוך הקובץ שלפניו: שדה אינו בשימוש רק ביחס לפרויקט כולו. בהצהרת התוכן הראשונה בהרצת lint, הוא טוען את תצורת Intlayer שלכם, אוסף באמצעות glob את קבצי המקור שהתצורה מצהירה (`build.traversePattern`, ה-glob של `code` בכללי התוכן), ומריץ את אותו מנתח שימוש שמפעיל את `@intlayer/lsp` ואת קו המחיקה "unused" בהרחבת VS Code. התוצאה נשמרת במטמון למשך `cacheTtl` מילישניות, כך שהסריקה מתבצעת פעם אחת לכל הרצה, לא לכל קובץ.

**אפשרויות**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // דיווח על מפתחות מילון ששום דבר אינו מתייחס אליהם. ברירת מחדל: true
      reportUnusedDictionaries: true,

      // דיווח על שדות תוכן ששום דבר אינו קורא. ברירת מחדל: true
      reportUnusedFields: true,

      // דיווח על מפתחות שהוצהרו ביותר ממקום אחד. ברירת מחדל: true
      reportDuplicateKeys: true,

      // ביטויים רגולריים לנתיבי שדות שלעולם אין לדווח עליהם.
      ignoreFields: ["^meta"],

      // שורש הפרויקט שממנו מתחילה הסריקה. ברירת מחדל: ספריית העבודה של ESLint
      baseDir: process.cwd(),

      // משך הזמן שבו סריקת פרויקט נשמרת לשימוש חוזר, במילי-שניות. ברירת מחדל: 30000
      cacheTtl: 30000,
    },
  ],
}
```

הפחת את `cacheTtl` כאשר אתה מריץ lint מתוך שרת עורך קבוע (long-lived) ורוצה שהעריכות ישתקפו מהר יותר; הגדר את `baseDir` כאשר ריצת lint יחידה מתפרסת על פני מספר פרויקטי Intlayer במונוריפו.

> **הכלל נוטה לשתיקה (silence).** דיווח חיובי שגוי (false positive) כאן עלול לגרום למחיקת תרגום, ולכן דבר אינו מדווח כאשר נעשה שימוש במילון באופן שהניתוח אינו יכול לעקוב אחריו: העברת אובייקט התוכן בשלמותו, פונקציית תרגום הקשורה אליו (`const t = useTranslations("home")`), הצהרה שנצרכת דרך ייבוא ישיר (`useDictionary(myDictionary)`), שימוש ב-`nest()` ממילון אחר, או רשימת שדות שהפכה ללא ממצה בגלל אופרטור spread. רכיבים בקובץ יחיד (`.vue`, `.svelte`, `.astro`) נחשבים כמשתמשים בכל שדה של המילונים שהם מציינים, מכיוון שבלוקי הסקריפט שלהם אינם מפוענחים כאן.

הבדיקה `reportDuplicateKeys` קוראת את המילונים הלא ממוזגים שהבנייה כותבת תחת `.intlayer/`, ולכן היא שותקת עד שהפרויקט נבנה לפחות פעם אחת. שתי הצהרות החולקות מפתח ממוזגות יחד, דבר המהווה דפוס לגיטימי, והדיווח קיים משום ששדה המוגדר בשני הצדדים ישמור בשקט רק את אחד משני הערכים.

המנתח נטען מתוך `@intlayer/lsp`, המופץ כ-ESM. לכן הכלל זקוק לגרסת Node המסוגלת לבצע `require()` למודול ES, כגון Node 20.19+ או 22.12+. בכל גרסה ישנה יותר הוא לא ידווח דבר במקום להכשיל את ריצת ה-lint.

## פריימוורקים

כל כלל עובד בכל שילובי Intlayer, כולל בתוך תבניות של Vue, Svelte ו-Angular. אתה רק צריך להגדיר ל-ESLint איזה מפענח (parser) קורא כל סוג קובץ.

| פריימוורק                 | קבצים             | מפענח (Parser)                    |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| תבניות Angular            | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

התקן רק את המפענחים שהפרויקט שלך זקוק להם.

> **מגבלה ידועה.** בתבניות Vue ו-Angular, ביטוי כמו `{{ content[key] }}` אינו נבדק על ידי `no-dynamic-field-access`. קריאות דינמיות שנכתבות בתוך בלוק הסקריפט נתפסות כרגיל.

## שאלות נפוצות

<FAQ>

<Question title="איך מזהים מחרוזות מקודדות ב-React או Vue עם ESLint?">

התקינו `eslint-plugin-intlayer` ופרסו את ה-flat config המומלץ שלו. הכלל `intlayer/no-raw-text` מדווח אז על טקסט שנכתב ישירות ב-markup וב-attributes כמו `placeholder` או `alt`:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

עבור קובצי `.vue`, הגדירו גם `vue-eslint-parser` כפי שמוצג ב-[פריימוורקים](#פריימוורקים).

</Question>

<Question title="איך מוצאים מפתחות תרגום שאינם בשימוש עם ESLint?">

הפעילו את `intlayer/no-unused-content`, שאף preset לא מפעיל:

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

הוא מדווח על מילונים ושדות שאף קובץ בפרויקט לא קורא. בדקו כל דיווח לפני שאתם מוחקים משהו, בעיקר אם הקוד שלכם בונה מפתחות או קורא תוכן בדרכים שסריקה סטטית לא יכולה לעקוב אחריהן.

</Question>

<Question title="למה `intlayer/no-unused-content` לא מדווח על כלום?">

בדקו קודם את גרסת Node.js: הכלל דורש 20.19+ או 22.12+ ושותק בגרסאות ישנות יותר. הוא גם מדלג על מילון שלא ניתן לעקוב אחר השימוש בו, למשל כשאתם מעבירים את כל אובייקט התוכן לפונקציה אחרת. מפתחות כפולים מופיעים רק אחרי שבניתם את הפרויקט פעם אחת.

</Question>

</FAQ>
