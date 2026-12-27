---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: מתאם תאימות עבור next-i18next"
description: "שמרו על קוד ה-next-i18next שלכם והגישו אותו מ-Intlayer: התקינו את @intlayer/next-i18next, בצעו alias לייבואים, וגלו מה המתאם משנה מתחת למכסה המנוע."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - הגירה
  - תאימות
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "שם התוסף שונה ל-`createNextI18n()`"
  - version: 9.13.0
    date: 2026-12-22
    changes: "תיעוד זיהוי השפה של `getT` ב-Next.js 14 ו-15, וה-build callers של `getT`, `useT` ו-`<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "אתחול היסטוריה"
author: aymericzip
---

# @intlayer/next-i18next: מתאם תאימות עבור next-i18next

למדריך מלא ומפורט שלב אחר שלב, אנא עיינו ב[מדריך ההגירה המלא מ-next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_next-i18next_to_intlayer.md).

- [מדריך הגירה מ-next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_next-i18next_to_intlayer.md)

המתאם מכסה גם את Pages Router וגם את App Router, וקוד ה-`next-i18next` שלכם נשאר כפי שהוא.

## מה לעשות

כדי להתחיל, הריצו:

```bash
npx intlayer init --interactive
```

פעולה זו יוצרת את קובץ ההגדרה הנדרש של Intlayer. כדי לעבור ל-Intlayer מאחורי הקלעים, עדכנו את `next.config.ts` שלכם:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## מה קורה מתחת למכסה המנוע

התוסף `createNextI18n` משלב את ההתנהגות הטבעית של Next.js יחד עם תוסף הליבה `next-intlayer`, ומזריק את כל כינויי ה-Webpack/Turbopack הנדרשים עבור `next-i18next`, `react-i18next` ו-`i18next`.

- **`serverSideTranslations` ו-`appWithTranslation`:** `appWithTranslation` עוטף את ה-`App` שלכם ב-`IntlayerProvider`. `serverSideTranslations` לא טוען JSON ל-props של העמוד, מכיוון שהמילונים מהודרים בזמן ה-build: הוא רק מחזיר את מבנה `_nextI18Next` שהעמודים שלכם מצפים לו.
- **Client hooks:** מאציל באופן מיידי ל-`@intlayer/react-i18next` תוך שמירה על כל תכונות העיצוב, צורות הרבים ומרחבי השמות המקוננים.
- **`getT` (App Router):** השפה מגיעה מהאפשרות `lng`, אחר כך מה-root param `localeParamName`, מה-header `headerName`, מה-cookie `cookieName`, מה-locale ש-`next-intlayer` מזהה (header `x-intlayer-locale`, cookie של ה-locale, `Accept-Language`), ולבסוף מ-`fallbackLng`. ה-plugin מפעיל root params רק היכן ש-Next.js מספק את `next/root-params`: ב-Next.js 16, או ב-Next.js 15 עם `experimental.rootParams` / `cacheComponents`. ב-Next.js 14, וב-15 ללא ה-flag הזה, `getT` אף פעם לא מייבא את המודול הזה, ולכן ה-build לא צריך שום מעקף: העבירו `lng`, או תנו ל-proxy להגדיר את ה-header של ה-locale.
- **אופטימיזציה של ה-build:** ה-build מכיר את `getT`, `useT` ו-`<Trans>` מתוך `next-i18next/server` ו-`next-i18next/client`, ושומר וגוזם את המילונים שלהם כמו עבור `useIntlayer`.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## שאלות נפוצות

<FAQ>

<Question title="האם עדיין צריך `public/locales` ו-`next-i18next.config.js` עם Intlayer?">

אפשר לשמור את שניהם. [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md) עם `format: "i18next"` קורא את קובצי ה-JSON ב-`public/locales` בזמן ה-build. התוסף קורא את `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` ו-`interpolation.escapeValue` מתוך `next-i18next.config.js` ומשבץ אותם, כך שהדפים שלכם שומרים על ההגדרות האלה.

</Question>

<Question title="איך משנים את השפה ב-App Router עם `@intlayer/next-i18next`?">

השתמשו ב-`useChangeLanguage` מתוך `next-i18next/client`, כמו קודם. הוא כותב את cookie השפה (`i18next` כברירת מחדל), מחליף את שפת ה-client וקורא ל-`router.refresh()` כדי ש-Server Components ירונדרו מחדש. ה-URL לא משתנה.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="האם ה-adapter של `next-i18next` עובד עם Turbopack ו-webpack?">

כן. `createNextI18n()` כותב את ה-aliases עבור `next-i18next`, `react-i18next` ו-`i18next` גם ל-`turbopack.resolveAlias` וגם ל-`resolve.alias` של webpack, ומוסיף את החבילות האלה ל-`transpilePackages`. ה-Pages Router צריך את הצעד האחרון, אחרת Node היה טוען את הספרייה המקורית בשרת. פונקציית ה-`webpack` הקיימת שלכם עדיין רצה.

</Question>

</FAQ>
