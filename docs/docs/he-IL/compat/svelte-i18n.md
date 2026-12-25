---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "הגירה מ-Svelte I18n ל-Intlayer"
description: "למדו כיצד להגר את אפליקציית ה-Svelte שלכם מ-svelte-i18n ל-Intlayer באמצעות מתאם התאימות (compat adapter)."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - הגירה
  - תאימות
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "אתחול היסטוריה"
author: aymericzip
---

# הגירה מ-Svelte I18n ל-Intlayer

העברת אפליקציית ה-Svelte שלכם מ-`svelte-i18n` ל-Intlayer אורכת רגעים ספורים באמצעות מתאם התאימות.

## מה לעשות

הריצו את פקודת init בפרויקט שלכם:

```bash
npx intlayer init --interactive
```

פעולה זו מייצרת את `intlayer.config.ts`. לאחר מכן הוסיפו את `svelteI18nVitePlugin()` מ-`@intlayer/svelte-i18n/plugin` לתוספי SvelteKit / Vite: הוא יוצר alias מ-`svelte-i18n` אל `@intlayer/svelte-i18n`. בכלל התוכן הגדירו `format: "icu"`: `init` כותבת כרגע `i18next`, שמדפיס את `{name}` כטקסט רגיל.

## מה קורה מתחת למכסה המנוע

svelte-i18n בנוי על stores (`$_`, `$t`, `$format` ועוד) ועל ICU MessageFormat.

מתחת למכסה המנוע:

- **Stores:** `@intlayer/svelte-i18n` מממש אותם מחדש. `$_` הוא store שנגזר מה-locale הנוכחי ומחזיר resolver של Intlayer.
- **מפתחות:** במפתח שטוח כמו `$_('home.title')`, המקטע הראשון הוא שם מילון Intlayer.
- **תחביר ICU:** ה-resolver המשותף של ICU מנתח אותו, בדומה ל-`intl-messageformat`.
- **מפרמטים (Formatters):** `$date`, `$time` ו-`$number` משתמשים במופעי `Intl.DateTimeFormat` / `Intl.NumberFormat` שמורים במטמון ומכבדים את הפורמטים בעלי השם שלכם.
- **ניתוח Babel/SWC:** מנתח Intlayer קורא בזמן ה-build את קריאות ה-store (`$_`) בקובצי `.svelte` כדי לדעת באילו מילונים ושדות אתם משתמשים.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

להגדרה שלב אחר שלב, קראו את [מדריך המעבר מ-svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_svelte-i18n_to_intlayer.md).
