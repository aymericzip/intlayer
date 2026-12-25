---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/nuxtjs-i18n: מתאם תאימות עבור @nuxtjs/i18n"
description: "שמרו על קוד ה-@nuxtjs/i18n שלכם והגישו אותו מ-Intlayer: התקינו את @intlayer/nuxtjs-i18n, בצעו alias לייבואים, וגלו מה המתאם משנה מתחת למכסה המנוע."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - הגירה
  - תאימות
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "אתחול היסטוריה"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: מתאם תאימות עבור @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` הוא מודול Nuxt שמחליף את `@nuxtjs/i18n` כדי להעביר את האפליקציה ל-Intlayer.

## מה לעשות

כדי לאתחל את הפרויקט, הריצו:

```bash
npx intlayer init --interactive
```

הפקודה יוצרת את `intlayer.config.ts`. לאחר מכן החליפו את `@nuxtjs/i18n` ב-`@intlayer/nuxtjs-i18n` במערך `modules` בקובץ `nuxt.config.ts`.

## מה קורה מתחת למכסה המנוע

`@nuxtjs/i18n` עוטפת את `vue-i18n` תוך אספקת composables לניתוב ספציפיים ל-Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **תרגומים:** ה-composer של `@intlayer/vue-i18n` מטפל בהם (פורמטים של `vue-i18n`, צורות רבים עם pipe, ריאקטיביות). המודול מבצע auto-import ל-`useI18n()` ויוצר alias ל-`#i18n`, אך לא ל-`vue-i18n`: שנו את הייבואים האלה ל-`@intlayer/vue-i18n`.
- **ניתוב (Routing):** משקף את ה-composables של הניתוב באמצעות פונקציות העזר לכתובות URL מתורגמות של Intlayer.
- **תצורה:** ה-locales, ה-locale ברירת המחדל והניתוב מגיעים מ-`intlayer.config.ts`; מפתח `i18n` שנותר ב-`nuxt.config.ts` מתעלמים ממנו.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)
