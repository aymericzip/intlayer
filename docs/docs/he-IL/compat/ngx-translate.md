---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "שם התוסף שונה ל-`ngxTranslate()`"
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

פקודה זו יוצרת את `intlayer.config.ts`. לאחר מכן הגדירו alias מ-`@ngx-translate/core` אל `@intlayer/ngx-translate` בעזרת `ngxTranslate()` מ-`@intlayer/ngx-translate/plugin` (Vite, Analog) או `@intlayer/ngx-translate/esbuild` (Angular CLI). החליפו את `TranslateModule.forRoot()` ב-`provideTranslateService()`: במתאם אין `TranslateModule`.

### Angular CLI

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ...
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

### Vite (Analog)

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

### `provideTranslateService()`

```diff fileName="src/app/app.config.ts"
- import { type ApplicationConfig, importProvidersFrom } from "@angular/core";
- import { TranslateModule } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";
+ import type { ApplicationConfig } from "@angular/core";
+ import { provideTranslateService } from "@ngx-translate/core";

  export const appConfig: ApplicationConfig = {
    providers: [
-     importProvidersFrom(
-       TranslateModule.forRoot({
-         lang: "en",
-         fallbackLang: "en",
-         loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
-       })
-     ),
+     provideTranslateService({ lang: "en", fallbackLang: "en" }),
    ],
  };
```

## מה קורה מתחת למכסה המנוע

`ngx-translate` משתמשת ב-`TranslateService` (`instant`, `get`, `stream`) לצד ה-pipe של `{{ 'KEY' | translate:params }}` וה-directive של `[translate]`.

מתחת למכסה המנוע:

- **שירותים (Services):** `TranslateService` עוטף את `getIntlayer` ו-observable של locale, עם אותן מתודות.
- **Pipes ו-Directives:** נכתבו מחדש כך שיקראו מילוני Intlayer.
- **Loaders:** Intlayer מהדרת את המילונים בזמן ה-build (או טוענת אותם עם dynamic imports), ולכן אין צורך ב-HTTP loader: הסירו את האפשרות `loader` ואת `TranslateHttpLoader`. loader שתשאירו ימשיך לרוץ, והתרגומים שלו קודמים למילונים.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

להגדרה שלב אחר שלב, קראו את [מדריך המעבר מ-ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_ngx-translate_to_intlayer.md).

## שאלות נפוצות

<FAQ>

<Question title="האם אפשר לשמור את קובצי `i18n/*.json` של ngx-translate עם Intlayer?">

כן. הצהירו על [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) עם `format: "i18next"`, שתואם ל-placeholders מסוג `{{name}}` של ngx-translate. עם קובץ מקונן אחד לכל locale, הוסיפו `splitKeys: true` כדי שכל מפתח ברמה העליונה יהפוך למילון.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale }) => `./src/assets/i18n/${locale}.json`,
    splitKeys: true,
  },
],
```

</Question>

<Question title="האם `TranslateService.use()` עדיין משנה את השפה?">

כן. `use('fr')` מגדיר את ה-locale של Intlayer ופולט `onLangChange`, כך ש-pipes, directives ותוכן `useIntlayer` חולקים שפה פעילה אחת. services שנוצרו עם `provideChildTranslateService()` מעבירים את `use()` להורה שלהם, מה שמתאים ל-routes שנטענים בטעינה עצלה.

</Question>

<Question title="למה ה-pipe של translate מדפיס את המפתח במקום את הטקסט?">

לא נמצא תרגום בשפה הנוכחית או בשפות ה-fallback. ב-Intlayer, המקטע הראשון של מפתח הוא שם המילון, ולכן `'home.title' | translate` צריך מילון `home` עם שדה `title`. `missingTranslationHandler` מותאם אישית מקבל את המפתחות האלה, מה שעוזר לכם לרשום את הפערים במהלך המעבר.

</Question>

</FAQ>
