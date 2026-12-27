---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "הגירה מ-Lingui ל-Intlayer"
description: "למדו כיצד להגר את האפליקציה שלכם מ-Lingui ל-Intlayer באמצעות מתאם התאימות (compat adapter)."
keywords:
  - lingui
  - intlayer
  - הגירה
  - תאימות
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "נוספה הגדרת Astro"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "אתחול היסטוריה"
author: aymericzip
---

# הגירה מ-Lingui ל-Intlayer

מעבר מ-Lingui ל-Intlayer שומר על תהליך העבודה עם מאקרו: המאקרו נשארים, והידור ה-JSON של Intlayer מספק את ההודעות.

## מה לעשות

כדי להתחיל, אתחלו את Intlayer בפרויקט שלכם:

```bash
npx intlayer init --interactive
```

פעולה זו יוצרת את קובץ `intlayer.config.ts` שלכם. השאירו את `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` ב-build כך שירוץ _לפני_ מהדר Intlayer. לאחר מכן הוסיפו את `lingui()` מ-`@intlayer/lingui/plugin` לתצורת Vite: הוא יוצר alias מ-`@lingui/core` ו-`@lingui/react` אל `@intlayer/lingui`.

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

עם Astro, השתמשו באינטגרציה מתוך `astro-intlayer/compat`. היא מחליפה את `intlayer()` ואת תוסף ה-Vite, וייבואי `@lingui/*` שלכם נשארים כפי שהם:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## מה קורה מתחת למכסה המנוע

Lingui משתמשת במאקרואים (כגון `` t`Hello ${name}` `` ו-`<Trans>`) אשר מהודרים לקריאות זמן ריצה כמו `i18n._(id, values)`.

מתחת למכסה המנוע:

- **מאקרואים (Macros):** הם מהודרים כמו קודם, כך שקוד המקור לא משתנה.
- **תרגום בזמן ריצה:** ה-`i18n._()` שמופנה דרך alias קורא מילוני Intlayer, ש[כלל תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) בונה מהקטלוגים שלכם. השתמשו במזהי הודעות מפורשים: מזהים שנוצרים מטקסט המקור לא נפתרים מול הקטלוגים.
- **יכולות ICU:** מנתח ה-ICU של Intlayer מטפל ב-plural, ב-select ובשאר וריאציות ה-ICU, עם אותה תוצאת רינדור.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

להגדרה שלב אחר שלב, קראו את [מדריך המעבר מ-Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_lingui_to_intlayer.md).

## שאלות נפוצות

<FAQ>

<Question title="האם אפשר לשמור את קטלוגי ה-`.po` של Lingui עם Intlayer?">

כן. הצהירו על [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) עם `format: "lingui"`. קובץ כמו `locales/en/messages.po` הופך למילון `messages`, וקטלוגי JSON מ-`@lingui/format-json` עובדים עם אותו כלל.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="האם `i18n.load()` עדיין עובד אחרי המעבר ל-`@intlayer/lingui`?">

כן, כ-fallback. הודעות שמועברות ל-`i18n.load()` או `loadAndActivate()` משמשות כשמזהה חסר במילונים המקומפלים, שלהם יש עדיפות. הקטלוגים האלה עדיין נכללים ב-bundle וה-adapter מדפיס אזהרה בזמן הפיתוח, לכן הסירו את ה-imports ברגע שה-content rule שלכם מכסה אותם.

</Question>

<Question title="למה האפליקציה שלי מציגה את הודעת המקור במקום התרגום?">

המזהה לא נמצא, ולכן ה-adapter נופל חזרה ל-`message` שכתוב בקוד שלכם, ואז למזהה. הסיבה הנפוצה היא מזהה שנוצר מטקסט המקור. תנו לכל הודעה מזהה מפורש שתואם לקטלוג שלכם, כמו `t({ id: "hero.title", message: "Welcome" })` או `<Trans id="hero.title">`.

</Question>

</FAQ>
