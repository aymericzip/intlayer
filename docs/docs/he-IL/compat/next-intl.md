---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: מתאם תאימות עבור next-intl"
description: "שמרו על קוד ה-next-intl שלכם והגישו אותו מ-Intlayer: התקינו את @intlayer/next-intl, בצעו alias לייבואים, וגלו מה המתאם משנה מתחת למכסה המנוע."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - הגירה
  - תאימות
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "שם התוסף שונה ל-`createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "אתחול היסטוריה"
author: aymericzip
---

# @intlayer/next-intl: מתאם תאימות עבור next-intl

למדריך מלא ומפורט שלב אחר שלב, אנא עיינו ב[מדריך ההגירה המלא מ-next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_next-intl_to_intlayer.md).

- [מדריך הגירה מ-next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_next-intl_to_intlayer.md)

במעבר מ-`next-intl` ל-Intlayer הניתוב והתחביר של האפליקציה נשמרים.

## מה לעשות

הריצו את הפקודה הבאה במאגר שלכם:

```bash
npx intlayer init --interactive
```

פעולה זו תיצור קובץ `intlayer.config.ts`. בקובץ `next.config.ts` שלכם, השתמשו בעוטף התוסף כדי להזריק בצורה חלקה את כינויי (aliases) ה-`next-intl` אל `@intlayer/next-intl`.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## מה קורה מתחת למכסה המנוע

עוטף ה-bundler מפנה את `next-intl`, `/server`, `/routing`, `/navigation` ו-`/middleware` אל `@intlayer/next-intl`, ולכן גם `Link`, `redirect` ו-`usePathname` מגיעים מהמתאם. ייבואים שנשארים `next-intl` שומרים על הטיפוסים שלו: שנו אותם ל-`@intlayer/next-intl` כדי לקבל טיפוסים למפתחות לפי המילונים שלכם.

- **זמן ריצה של ICU:** צורות רבים (`=0`, `one`, `other`), ‏select/selectordinal, ‏`#` וארגומנטים מעוצבים (`{ts, date, long}`) עובדים: כלל התוכן ממיר אותם בזמן ה-build והמתאם מחשב אותם.
- **`useTranslations()` ו-`getTranslations()`:** ללא namespace, המקטע הראשון של המפתח מציין את המילון. ‏namespace מקונן (`about.counter`) מתפצל למילון ולקידומת מפתח.
- **עיצוב עשיר (Rich formatting):** `t.rich()` מחזירה צמתי React ו-`t.markup()` מחזירה מחרוזת, שתיהן מתוך תגיות `<tag>chunks</tag>`.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` ושאר ה-formatters משתמשים ב-`Intl` המובנה. פורמטים בעלי שם נקראים מה-`formats` שמועברים ל-`createFormatter`, ולא מהגדרות next-intl.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## שאלות נפוצות

<FAQ>

<Question title="האם ה-middleware של next-intl עדיין עובד עם Intlayer?">

כן. `createMiddleware` מה-adapter מריץ את ה-proxy של Intlayer וגם כותב את cookie `NEXT_LOCALE`. הארגומנט `routing` מתקבל אבל מתעלמים ממנו: ה-locales, ה-locale ברירת המחדל ומצב ה-URL מגיעים מ-`intlayer.config.ts`, לכן הצהירו עליהם שם. אם תגדירו `routing.storage` משלכם, הוא מחליף את ברירת המחדל `NEXT_LOCALE` של התוסף.

</Question>

<Question title="האם אפשר לשמור את קובצי `messages/en.json` מ-next-intl?">

כן. הצהירו על [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) עם `format: "next-intl"`, שמנתח placeholders של ICU כמו `{count, plural, one {# item} other {# items}}`. עם קובץ אחד לכל locale, כל מפתח ברמה העליונה הוא namespace.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="למה מפתחות `useTranslations` לא עוברים בדיקת types אחרי המעבר מ-next-intl?">

התוסף מגדיר alias מ-`next-intl` ל-`@intlayer/next-intl` רק בזמן ה-build, ו-TypeScript לא עוקב אחרי aliases של bundler. קובץ שעדיין מייבא מ-`next-intl` שומר על ה-types המקוריים. שנו את ה-import ל-`@intlayer/next-intl` (או `@intlayer/next-intl/server`) כדי לבדוק namespaces ומפתחות מול מילוני Intlayer שלכם.

</Question>

</FAQ>
