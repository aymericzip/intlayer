---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "שם התוסף שונה ל-`vueI18n()`"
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

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

עם Astro, השתמשו באינטגרציה מתוך `astro-intlayer/compat`. היא מחליפה את `intlayer()` ואת תוסף ה-Vite, וייבואי `vue-i18n` שלכם נשארים כפי שהם:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## מה קורה מתחת למכסה המנוע

התוסף `vueI18n()` מזריק כינוי מודול לתוך ה-bundler שלכם. כל ייבוא של `vue-i18n` בבסיס הקוד שלכם ינותב מחדש באופן שקוף אל `@intlayer/vue-i18n`.

**מתחת למכסה המנוע, המתאם מטפל בתחביר המורכב של `vue-i18n` באופן טבעי:**

- **אינטרפולציה וצורות רבים:** פותר אינטרפולציות של `{name}` ורשימות `{0}`. צורות רבים עם pipe (כגון `"car | cars"`) מומרות לצומתי enumeration/plural של Intlayer בהתבסס על סמנטיקה מיקומית.
- **פורמטים:** פונקציות כמו `d()` ו-`n()` עוטפות את `Intl` מתחת למכסה המנוע, ומכבדות את `datetimeFormats` ואת `numberFormats` שהוגדרו באפשרויות שלכם.
- **מצב גלובלי ומקומי:** ה-`global.locale` ממופה ל-`WritableComputedRef` המגובה על ידי לקוח Intlayer, כך שהתגובתיות מתנהגת בדיוק כמצופה (למשל `locale.value = 'fr'`).
- **Directives:** ה-directive של `v-t` רשום ומתפקד כרגיל.

האפליקציה מרונדרת כמו קודם, עם תוכן ממילוני Intlayer, אופטימיזציית bundle טובה יותר ושילוב עם Studio. המפתחות נבדקים על ידי טיפוסים כאשר מייבאים את `useI18n` מ-`@intlayer/vue-i18n` ומעבירים `namespace`.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## שאלות נפוצות

<FAQ>

<Question title="האם אפשר לשמור את קובצי ה-locale בפורמט JSON של vue-i18n עם Intlayer?">

כן. הצהירו על [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) עם `format: "vue-i18n"`, שמנתח placeholders מסוג `{name}` וריבוי באמצעות pipe. Intlayer קורא את הקבצים בזמן ה-build ועוקב אחריהם בזמן הפיתוח.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="מה קורה לאפשרות `messages` של `createI18n()`?">

ה-adapter עדיין קורא אותה כ-fallback לחיפוש, כך שאפליקציה שעברה חלקית ממשיכה לרנדר. ה-imports האלה של ה-JSON נשארים ב-bundle, לכן הסירו אותם כשהמילונים שלכם מכסים את אותם מפתחות. setters בזמן ריצה כמו `setLocaleMessage()` ו-`mergeLocaleMessage()` רק מדפיסים אזהרה, כי המילונים מקומפלים בזמן ה-build.

</Question>

<Question title="האם ה-Legacy API (`$t`, `this.$i18n`) עובד עם `@intlayer/vue-i18n`?">

כן. `app.use(i18n)` רושם את `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` ו-`$i18n` על ה-app, יחד עם הקומפוננטות `<i18n-t>`, `<i18n-n>` ו-`<i18n-d>` וה-directive `v-t`. הגדרת `this.$i18n.locale` משנה את ה-locale דרך ה-client של Intlayer, כך ששני ה-APIs חולקים שפה פעילה אחת.

</Question>

</FAQ>
