---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "הגירה מ-React Intl ל-Intlayer"
description: "למדו כיצד להגר את אפליקציית ה-React שלכם מ-react-intl ל-Intlayer באמצעות מתאם התאימות (compat adapter)."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - הגירה
  - תאימות
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "שם התוסף שונה ל-`reactIntl()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "אתחול היסטוריה"
author: aymericzip
---

# הגירה מ-React Intl ל-Intlayer

מתאם התאימות מטפל ב-ICU MessageFormat ובכל רכיבי `Formatted*` של `react-intl` (FormatJS), כך שתוכלו להעביר את אפליקציית ה-React ל-Intlayer.

## מה לעשות

התחילו על ידי הרצת פקודת האתחול בפרויקט שלכם:

```bash
npx intlayer init --interactive
```

עם Vite, הוסיפו `reactIntl()`: הוא מפנה את `react-intl` ל-`@intlayer/react-intl` בזמן ה-build. עם bundler אחר, למשל עם Next.js, שנו את הייבואים בעצמכם והוסיפו את תוסף Intlayer של ה-bundler (‏`withIntlayer` מתוך `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

עם Astro, השתמשו באינטגרציה מתוך `astro-intlayer/compat`. היא מחליפה את `intlayer()` ואת תוסף ה-Vite, וייבואי `react-intl` שלכם נשארים כפי שהם:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## מה קורה מתחת למכסה המנוע

אתם שומרים על `IntlProvider`, ללא ה-prop `messages`: ה-build מחלץ את המפתחות, וההודעות מגיעות ממילוני Intlayer בזמן ריצה. ייבואים שנשארים `react-intl` שומרים על הטיפוסים שלו: ייבאו מ-`@intlayer/react-intl` כדי לקבל טיפוסים למזהי ההודעות.

- **ICU MessageFormat:** Intlayer משתמשת במפענח `resolveMessage(..., 'icu')` אשר תומך באופן מלא וטבעי בריבוי ICU, בחירה, עיצוב תאריכים/מספרים ותגיות טקסט עשיר.
- **קריאות מתודה ו-JSX:** `intl.formatMessage({ id: 'a.b' })` ו-`<FormattedMessage id="a.b">` מזוהים על ידי תוספי המהדר של Intlayer (`@intlayer/babel` / `@intlayer/swc`), הממירים מפתחות מנוקדים שטוחים כך שהמקטע הראשון נפתר בצורה נכונה למפתח המילון של Intlayer.
- **מפרמטים (Formatters):** `<FormattedNumber>`, `<FormattedDate>` וכדומה, מגשרים אל `core/formatters` המקורי באמצעות `Intl`.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

להגדרה שלב אחר שלב, קראו את [מדריך המעבר מ-react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_react-intl_to_intlayer.md).

## שאלות נפוצות

<FAQ>

<Question title="האם אפשר לשמור את קובצי `lang/en.json` מ-react-intl?">

כן. הצהירו על [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) עם `format: "react-intl"`, שמצביע על קבצים כמו `./src/lang/${locale}.json`. המקטע הראשון של כל id הופך למילון Intlayer, כך ש-`home.title` נמצא במילון `home`. כש-Intlayer כותב תרגומים בחזרה, הקובץ שומר על המבנה השטוח שלו.

</Question>

<Question title="האם `createIntl` עובד מחוץ לקומפוננטות React עם Intlayer?">

כן. `createIntl` מתוך `@intlayer/react-intl` מחזיר `IntlShape` שנשען על המילונים המקומפלים, ואפשר להשתמש בו ב-server route או ב-utility. הארגומנטים `messages` ו-`cache` מתקבלים אבל לא נמצאים בשימוש.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="האם `formats`, `defaultRichTextElements` ו-`onError` עדיין חלים?">

כן. המשיכו להעביר אותם ל-`IntlProvider` או ל-`createIntl`, יחד עם `timeZone`: הם חלים על כל הודעה ועל כל formatter. `messages` ו-`onWarn` מתקבלים לתאימות API ולא עושים דבר, כי Intlayer טוען הודעות מהמילונים שלו. הסירו את ה-imports של ה-JSON שבהם הזנתם את `messages`, כדי שלא ייכנסו ל-bundle.

</Question>

</FAQ>
