---
createdAt: 2026-11-25
updatedAt: 2026-12-25
priority: 8
title: "אימות מילונים באמצעות סכמות (Zod)"
description: "הגדירו סכמות Zod ב-intlayer.config.ts וחברו אותן למילונים שלכם כדי לאמת כל locale בזמן ה-build ולהוסיף טיפוסים לתוכן בעורך."
keywords:
  - סכמה
  - Zod
  - אימות
  - מילון
  - הצהרת תוכן
  - בטיחות טיפוסים
  - Intlayer
slugs:
  - doc
  - concept
  - content
  - schema
history:
  - version: 9.9.0
    date: 2026-11-25
    changes: "יצירת התיעוד"
author: aymericzip
---

# אימות מילונים באמצעות סכמות

סכמה מתארת את המבנה הצפוי של תוכן מילון. מגדירים אותה פעם אחת ב-`intlayer.config.ts`, נותנים לה שם, ואז מחברים את השם הזה לכל מילון דרך השדה `schema`.

לאחר מכן Intlayer:

- **מאמת** את המילון עבור כל locale בזמן בניית המילונים, ומדווח על כל שגיאה יחד עם ה-locale ונתיב השדה.
- **מוסיף טיפוסים** לתוכן המילון בעורך שלכם, כך ששדה חסר או שדה עם טיפוס שגוי מתגלה עוד לפני ה-build.

השתמשו בסכמה כשכמה מילונים חולקים מבנה (מטא-דאטה ל-SEO, כרטיסי מוצר, רשומות בסגנון Studio), או כדי לאכוף מגבלות ש-TypeScript לא יכול לבטא, כמו אורך מרבי לכל תרגום.

<AccordionGroup>
<Accordion header="מטא-נתונים של Markdown">

בדקו שדות frontmatter כמו `title`, `description`, `date` ו-`tags` לפני רינדור Markdown. מטא-דאטה פגומה מדווחת בזמן ה-build עם ה-locale ונתיב השדה.

</Accordion>
<Accordion header="מטא-נתוני SEO של הדף">

אמתו כותרות עמוד, תיאורים, כתובות קנוניות, תמונות שיתוף והנחיות אינדוקס. לדוגמה, דרשו כותרת של 1 עד 60 תווים, הגבילו תיאורים ל-160 ובדקו כתובות URL. תוכן locale לא תקין נדחה לפני שהוא שובר את רינדור העמוד.

</Accordion>
<Accordion header="תוכן מובנה משותף">

צרפו סכמה אחת לרשומות מוצר, פריטי ניווט או תבניות אימייל. שדה חסר או סוג שגוי פוסלים את המילון בזמן ה-build, כך שתוכן לא עקבי לא נכנס לאפליקציה.

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="הגדירו סכמות בקונפיגורציה">

התקינו את [Zod](https://zod.dev):

```bash packageManager="npm"
npm install zod --save-dev
```

```bash packageManager="pnpm"
pnpm add zod --save-dev
```

```bash packageManager="yarn"
yarn add zod --dev
```

```bash packageManager="bun"
bun add zod --dev
```

לאחר מכן הגדירו את הסכמות תחת המפתח `schemas`. כל מפתח הוא השם שאליו תפנו מהמילונים שלכם.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(10).max(60),
      description: z.string().min(50).max(160),
    }),
    "product-card": z.object({
      name: z.string(),
      price: z.number().positive(),
      tags: z.array(z.string()),
    }),
  },
};

export default config;
```

</Step>
<Step number={2} title="חברו סכמה למילון">

הגדירו את השדה `schema` של מילון לאחד מהשמות שהוגדרו בקונפיגורציה.

```typescript fileName="src/about/aboutMetadata.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const aboutMetadataContent = {
  key: "about-metadata",
  schema: "seo-metadata",
  content: {
    title: t({
      en: "About us | Our story",
      fr: "À propos | Notre histoire",
      es: "Sobre nosotros | Nuestra historia",
    }),
    description: t({
      en: "Discover the team, the mission and the values behind our product.",
      fr: "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
      es: "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
    }),
  },
} satisfies Dictionary<undefined, "seo-metadata">;

export default aboutMetadataContent;
```

```json5 fileName="src/about/aboutMetadata.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "about-metadata",
  "schema": "seo-metadata",
  "content": {
    "title": {
      "$t": {
        "en": "About us | Our story",
        "fr": "À propos | Notre histoire",
        "es": "Sobre nosotros | Nuestra historia",
      },
    },
    "description": {
      "$t": {
        "en": "Discover the team, the mission and the values behind our product.",
        "fr": "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
        "es": "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
      },
    },
  },
}
```

אפשר לחבר את אותה סכמה לכמה מילונים שתרצו.

</Step>
<Step number={3} title="הריצו build וקראו את הדוח">

האימות רץ בכל פעם ש-Intlayer בונה את המילונים: עם `npx intlayer build`, או דרך תוסף ה-bundler במצב dev ו-build. תרגום שמפר את הסכמה נרשם ביומן עם ה-locale, נתיב השדה והודעת Zod:

```bash
[intlayer] Local dictionary about-metadata has invalid content according to schema seo-metadata for locale French (fr) - src/about/aboutMetadata.content.ts
[intlayer] ✗ Error: about-metadata - French (fr) - title: Too big: expected string to have <=60 characters
```

הרצה חד־פעמית של `intlayer build` נכשלת אם שם הסכמה אינו מוכר או אם האימות נכשל. במצב מעקב, Intlayer משמיט את המילון שאינו תקין עד לתיקון התוכן שלו.

</Step>
</Steps>

## הוספת טיפוסים לתוכן מתוך הסכמה

הפרמטרים הגנריים של `Dictionary` קובעים עד כמה TypeScript בודק מילון בקפדנות:

| הצהרה                                                   | השדה `schema`                        | השדה `content`                 |
| ------------------------------------------------------- | ------------------------------------ | ------------------------------ |
| `satisfies Dictionary`                                  | מושלם אוטומטית, שם לא מוכר הוא שגיאה | לא נבדק על ידי TypeScript      |
| `satisfies Dictionary<undefined, "seo-metadata">`       | חייב להיות `"seo-metadata"`          | מוקלד מתוך הסכמה               |
| `satisfies Dictionary<{ cta: string }, "seo-metadata">` | חייב להיות `"seo-metadata"`          | מוקלד מתוך הסכמה ומהטיפוס שלכם |

עם סכמה מוקלדת, כל שדה מקבל ערך פשוט או צומת תוכן שמפיק את הערך הזה, ולכן `t()` עדיין מותר:

```typescript fileName="src/product/productCard.content.ts"
import { t, type Dictionary } from "intlayer";

const productCardContent = {
  key: "product-card",
  schema: "product-card",
  content: {
    name: t({ en: "Running shoes", fr: "Chaussures de course" }),
    price: "89", // ❌ Type 'string' is not assignable to type 'number'
    tags: ["sport", "outdoor"],
  },
} satisfies Dictionary<undefined, "product-card">;

export default productCardContent;
```

> Intlayer מייצר את הטיפוסים האלה מסכמות ה-Zod שלכם ב-`.intlayer/types` בכל פעם שהוא בונה את המילונים. רק המבנה מוקלד: אילוצים כמו `.min()`, `.max()` או `.regex()` נבדקים בזמן ה-build.

## מה מאומת

Intlayer פותר את התוכן לכל locale ב-`internationalization.locales` ואז מאמת אותו. לכן הסכמה מתארת את הערך הסופי של שדה (`title: string`), לא את צומת ה-`t()`.

- **תרגומים חסרים**: עם `strictMode` ברירת המחדל, תרגום חסר נופל ל-locale ברירת המחדל לפני האימות. עם `strictMode: "strict"`, תרגום חסר גורם לכשל של שדה חובה.
- **צמתי תוכן אחרים**: `enu()`, `plural()`, `cond()`, `gender()`, `select()` ו-`insert()` נפתרים לפונקציות, ו-`md()` או `html()` נפתרים לצמתים. הגדירו שדות כאלה עם `z.any()`, ושמרו את האילוצים על שדות שנפתרים לערכים פשוטים.
- **לא מאומת**: תוכן שמסופק על ידי פונקציה או Promise ([function fetching](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/function_fetching.md)), ומילונים שנמשכים מ-[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md).

## שימוש בספריית אימות אחרת

כל אובייקט עם מתודת `safeParse(data)` תואמת Zod מתאים, אם הוא מחזיר `{ success: true }` או `{ success: false, error: { issues } }`, כשלכל בעיה יש מערך `path` ו-`message`. טיפוסים נוצרים רק מ-Zod: עם ספרייה אחרת התוכן מוגדר כ-`any`.

## שאלות נפוצות

<FAQ>

<Question title="האם שגיאת סכמה עוצרת את ה-build שלי?">

`intlayer build` חד-פעמי נכשל. במצב watch, ‏Intlayer רושם את הבעיות ומשאיר את המילון בחוץ עד שתתקנו ותשמרו אותו.

</Question>
<Question title="האם כמה מילונים יכולים לחלוק את אותה סכמה?">

כן. מפנים לסכמות לפי שם, כך שסכמה אחת יכולה לאכוף את אותו מבנה על כל המטא-דאטה של העמודים, רשומות המוצר או תבניות האימייל.

</Question>
<Question title="מה קורה אם שם הסכמה לא קיים?">

TypeScript מדווח על כך ברגע שהוגדרה לפחות סכמה אחת, כי השדה `schema` מקבל רק את השמות שהוגדרו. בקובצי JSON,‏ Intlayer מדווח על שם סכמה לא מוכר בזמן הבנייה ודוחה את המילון.

</Question>
<Question title="האם כל locale מאומת, או רק ברירת המחדל?">

כל locale ב-`internationalization.locales`. הדוח מציין את זה שנכשל, כך שקל לזהות תרגום ארוך מדי בגרמנית בלבד.

</Question>

</FAQ>

## קשור

- [קבצי הצהרת תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md)
- [קונפיגורציה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)
- [תרגום](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/translation.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md)
