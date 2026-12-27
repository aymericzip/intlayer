---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "שם התוסף שונה ל-`svelteI18n()`"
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

פעולה זו מייצרת את `intlayer.config.ts`. לאחר מכן הוסיפו את `svelteI18n()` מ-`@intlayer/svelte-i18n/plugin` לתוספי SvelteKit / Vite: הוא יוצר alias מ-`svelte-i18n` אל `@intlayer/svelte-i18n`. בכלל התוכן הגדירו `format: "icu"`: `init` כותבת כרגע `i18next`, שמדפיס את `{name}` כטקסט רגיל.

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

עם Astro, השתמשו באינטגרציה מתוך `astro-intlayer/compat`. היא מחליפה את `intlayer()` ואת תוסף ה-Vite, וייבואי `svelte-i18n` שלכם נשארים כפי שהם:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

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

## שאלות נפוצות

<FAQ>

<Question title="האם אפשר לשמור את קובצי ה-JSON של svelte-i18n עם Intlayer?">

כן. הצהירו על [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) עם `format: "icu"`, כי svelte-i18n משתמשת ב-ICU MessageFormat. Intlayer קורא את הקבצים בזמן ה-build. עם קובץ אחד לכל namespace, `$_('home.title')` קורא את `title` מתוך `home.json`.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="האם `addMessages`, `register` ו-`waitLocale` עדיין עובדים עם Intlayer?">

כן, עבור הודעות שאתם מחזיקים מחוץ ל-Intlayer, כמו קטלוגים שמובאים בזמן ריצה. `addMessages()` מקמפל את תחביר ה-ICU שלהן, `register()` טוען אותן באופן אסינכרוני ו-`waitLocale()` מסתיים ברגע שה-loaders סיימו. מילוני Intlayer לא צריכים אף אחת מהקריאות האלה, ו-`$isLoading` תמיד `false`.

</Question>

<Question title="מה `$_` מציג כשתרגום חסר?">

הוא פועל לפי הסדר של svelte-i18n: ה-locale המבוקש, אז ה-`fallbackLocale` שהועבר ל-`init()`, אז ה-callback `handleMissingMessage` שלכם, אז הערך `default` של הקריאה, ולבסוף המזהה עצמו. אם אתם רואים `home.title` על המסך, לרוב זה אומר שלאף מילון `home` אין שדה `title`.

</Question>

</FAQ>
