---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/i18next: מתאם תאימות עבור i18next"
description: "שמרו על קוד ה-i18next שלכם והגישו אותו מ-Intlayer: התקינו את @intlayer/i18next, בצעו alias לייבואים, וגלו מה המתאם משנה מתחת למכסה המנוע."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - הגירה
  - תאימות
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "נוספה הגדרת Astro"
  - version: 9.0.0
    date: 2026-06-13
    changes: "אתחול היסטוריה"
author: aymericzip
---

# @intlayer/i18next: מתאם תאימות עבור i18next

למדריך מפורט שלב אחר שלב, אנא עיינו ב[מדריך ההגירה המלא מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md).

- [מדריך הגירה מ-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next` משחזר את התנהגות זמן הריצה המרכזית של `i18next`: אפליקציות ה-Vanilla והמודולים הפנימיים שלכם שומרים על אותו תחביר.

## מה לעשות

כדי להתחיל, אתחלו את Intlayer בפרויקט שלכם:

```bash
npx intlayer init --interactive
```

אם אתם משתמשים ב-Vite, כללו את תוסף Intlayer כדי לנתב את הייבואים אל `@intlayer/i18next`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` כבר מוסיף את תוסף ה-Vite של Intlayer ומזהה את `@intlayer/i18next` לאחר ההתקנה: אל תוסיפו `i18nextVitePlugin()`. הכינוי (alias) שומר על ייבואי `i18next` בקוד שלכם:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## מה קורה מתחת למכסה המנוע

התוסף `i18nextVitePlugin` מבצע כינוי (alias) לייבואי `i18next` ומפנה אותם אל `@intlayer/i18next`, ובכך נמנע ניפוח של ה-bundle מהכללת קובצי JSON.

- **תצורת מופע (Instance configuration):** `createInstance` מנתח ומחיל נסיגות (fallbacks) של מרחבי שמות בצורה נכונה, תוך ניצול צינור ההידור של Intlayer לשליפת מילונים.
- **אינטרפולציה (Interpolation):** תמיכה טבעית בהחלפות `{{name}}` ובקינון רקורסיבי של `$t(key)`.
- **הקשר וצורות רבים (Context & Plurals):** מזהה ופותר פורמטי סיומות כגון `key_male` ו-`key_one`/`key_other` תוך הערכה מול `Intl.PluralRules` התקני.
- **החזרת אובייקטים (Return objects):** המצב `returnObjects: true` מחלץ בבטחה עצים מתוך מילוני Intlayer.
- **טיפוסים (Typing):** המפתחות וטיפוסי ההחזרה של `getFixedT` מגיעים ממילוני Intlayer שלכם. גם מפתחות ממרחבי השמות שהוגדרו ב-`CustomTypeOptions['fallbackNS']` של i18next עוברים בדיקת טיפוסים.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)
