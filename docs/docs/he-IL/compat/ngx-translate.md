---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "הגירה מ-NGX-Translate ל-Intlayer"
description: "למדו כיצד להגר את אפליקציית ה-Angular שלכם מ-ngx-translate ל-Intlayer באמצעות מתאם התאימות (compat adapter)."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - הגירה
  - תאימות
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "אתחול היסטוריה"
author: aymericzip
---

# הגירה מ-NGX-Translate ל-Intlayer

מתאם התאימות מעביר את אפליקציית Angular שלכם מ-`ngx-translate` ל-Intlayer בלי לשכתב את התבניות.

## מה לעשות

התחילו על ידי הרצת:

```bash
npx intlayer init --interactive
```

פקודה זו יוצרת את `intlayer.config.ts`. לאחר מכן הגדירו alias מ-`@ngx-translate/core` אל `@intlayer/ngx-translate` בעזרת `ngxTranslateVitePlugin` מ-`@intlayer/ngx-translate/plugin` (Vite, Analog) או `@intlayer/ngx-translate/esbuild` (Angular CLI). החליפו את `TranslateModule.forRoot()` ב-`provideTranslateService()`: במתאם אין `TranslateModule`.

## מה קורה מתחת למכסה המנוע

`ngx-translate` משתמשת ב-`TranslateService` (`instant`, `get`, `stream`) לצד ה-pipe של `{{ 'KEY' | translate:params }}` וה-directive של `[translate]`.

מתחת למכסה המנוע:

- **שירותים (Services):** `TranslateService` עוטף את `getIntlayer` ו-observable של locale, עם אותן מתודות.
- **Pipes ו-Directives:** נכתבו מחדש כך שיקראו מילוני Intlayer.
- **Loaders:** Intlayer מהדרת את המילונים בזמן ה-build (או טוענת אותם עם dynamic imports), ולכן אין צורך ב-HTTP loader: הסירו את האפשרות `loader` ואת `TranslateHttpLoader`. loader שתשאירו ימשיך לרוץ, והתרגומים שלו קודמים למילונים.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

להגדרה שלב אחר שלב, קראו את [מדריך המעבר מ-ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_ngx-translate_to_intlayer.md).
