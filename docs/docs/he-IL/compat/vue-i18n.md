---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/vue-i18n: מתאם תאימות עבור vue-i18n"
description: "שמרו על קוד ה-vue-i18n שלכם והגישו אותו מ-Intlayer: התקינו את @intlayer/vue-i18n, בצעו alias לייבואים, וגלו מה המתאם משנה מתחת למכסה המנוע."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - הגירה
  - תאימות
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "אתחול היסטוריה"
author: aymericzip
---

# @intlayer/vue-i18n: מתאם תאימות עבור vue-i18n

אם האפליקציה שלכם משתמשת ב-`vue-i18n`, מתאם התאימות משקף את ה-API שלו, כך שתוכלו לעבור ל-Intlayer בלי לשכתב רכיבים או hooks של תרגום.

## מה לעשות

כדי להתחיל, פשוט הריצו את פקודת האתחול בפרויקט שלכם:

```bash
npx intlayer init --interactive
```

הפקודה יוצרת את `intlayer.config.ts`. לאחר מכן הוסיפו את תוסף Intlayer להגדרות Vite כדי להפנות את ייבואי `vue-i18n`, ושמרו על `createI18n()` ו-`app.use(i18n)`: הם רושמים את `$t`, `<i18n-t>` ו-`v-t`.

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueI18nVitePlugin from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

## מה קורה מתחת למכסה המנוע

התוסף `vueI18nVitePlugin` מזריק כינוי מודול לתוך ה-bundler שלכם. כל ייבוא של `vue-i18n` בבסיס הקוד שלכם ינותב מחדש באופן שקוף אל `@intlayer/vue-i18n`.

**מתחת למכסה המנוע, המתאם מטפל בתחביר המורכב של `vue-i18n` באופן טבעי:**

- **אינטרפולציה וצורות רבים:** פותר אינטרפולציות של `{name}` ורשימות `{0}`. צורות רבים עם pipe (כגון `"car | cars"`) מומרות לצומתי enumeration/plural של Intlayer בהתבסס על סמנטיקה מיקומית.
- **פורמטים:** פונקציות כמו `d()` ו-`n()` עוטפות את `Intl` מתחת למכסה המנוע, ומכבדות את `datetimeFormats` ואת `numberFormats` שהוגדרו באפשרויות שלכם.
- **מצב גלובלי ומקומי:** ה-`global.locale` ממופה ל-`WritableComputedRef` המגובה על ידי לקוח Intlayer, כך שהתגובתיות מתנהגת בדיוק כמצופה (למשל `locale.value = 'fr'`).
- **Directives:** ה-directive של `v-t` רשום ומתפקד כרגיל.

האפליקציה מרונדרת כמו קודם, עם תוכן ממילוני Intlayer, אופטימיזציית bundle טובה יותר ושילוב עם Studio. המפתחות נבדקים על ידי טיפוסים כאשר מייבאים את `useI18n` מ-`@intlayer/vue-i18n` ומעבירים `namespace`.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)
