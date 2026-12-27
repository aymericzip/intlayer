---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: מתאם תאימות עבור react-i18next"
description: "שמרו על קוד ה-react-i18next שלכם והגישו אותו מ-Intlayer: התקינו את @intlayer/react-i18next, בצעו alias לייבואים, וגלו מה המתאם משנה מתחת למכסה המנוע."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - הגירה
  - תאימות
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "שם התוסף שונה ל-`reactI18next()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "אתחול היסטוריה"
author: aymericzip
---

# @intlayer/react-i18next: מתאם תאימות עבור react-i18next

למדריך מלא ומפורט שלב אחר שלב, אנא עיינו ב[מדריך ההגירה המלא מ-react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_react-i18next_to_intlayer.md).

- [מדריך הגירה מ-react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_react-i18next_to_intlayer.md)

שימוש במתאם התאימות של Intlayer מאפשר לכם להגר מ-`react-i18next` ללא כל שינוי בייבואי קוד המקור שלכם.

## מה לעשות

כדי לאתחל את הפרויקט, הריצו:

```bash
npx intlayer init --interactive
```

במהלך האתחול, Intlayer תתקין את `@intlayer/react-i18next` ותיצור את `intlayer.config.ts`. ב-bundler שלכם (כמו Vite), החילו את תוסף Intlayer:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

עם Astro, השתמשו באינטגרציה מתוך `astro-intlayer/compat`. היא מחליפה את `intlayer()` ואת תוסף ה-Vite, וייבואי `react-i18next` שלכם נשארים כפי שהם:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## מה קורה מתחת למכסה המנוע

התוסף `reactI18next()` עוטף את תוסף הליבה `vite-intlayer` ומזריק כינויי פתרון (resolve aliases) עבור `react-i18next` ו-`i18next`, כשהוא מנתב אותם מחדש אל `@intlayer/react-i18next` ו-`@intlayer/i18next`.

- **`useTranslation` ו-`withTranslation`:** שוכתבו מעל ה-hooks המקוריים של Intlayer, עם השלמת TypeScript למפתחות המילון שלכם. תומכים במרחבי שמות (למשל `t('namespace:key')`) וב-`fallbackNS` שהוגדר במופע ה-i18next שנרשם עם `initReactI18next`. גם מפתחות ממרחבי השמות שהוגדרו ב-`CustomTypeOptions['fallbackNS']` של i18next עוברים בדיקת טיפוסים. ערכים משולבים אינם עוברים escape ל-HTML, מכיוון ש-React כבר עושה escape לטקסט המוצג.
- **צורות רבים והקשר (Plurals & Context):** מטפל בריבוי מבוסס סיומות של i18next (`key_one`, `key_other`) באמצעות `Intl.PluralRules` המקורי וסיומות הקשר (`key_male`).
- **רכיב `<Trans>`:** ממומש מחדש לתמיכה ב-prop ה-`components`, בצורות אובייקט ומערך, ובתגיות ממוספרות `<1>...</1>` הממופות ישירות לצומתי ה-React שלכם, כולל תגיות מקוננות (`<1>a <1>b</1></1>`). ללא `defaults`, ה-children משמשים כהודעת ברירת המחדל, וכמפתח כאשר אין `i18nKey`. ערכים המועברים ב-`values` מוצגים כטקסט: markup בתוך ערך לעולם לא הופך לאלמנט, כמו ב-react-i18next.
- **מופע `i18n`:** פותר מפתחות ישירות מ-Intlayer מבלי למשוך קובצי JSON גדולים, מה שמביא לגודל bundle קטן משמעותית. שפת המופע שנרשם עם `initReactI18next` או הועבר ל-`I18nextProvider` מנהלת את הרכיבים: `init({ lng })` ו-`i18n.changeLanguage()` מחליפים את ה-locale, ו-ה-locale של ה-provider של Intlayer (ניתוב, אחסון) נשאר מסונכרן איתה.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## שאלות נפוצות

<FAQ>

<Question title="האם אפשר לשמור את `initReactI18next` ואת `I18nextProvider` עם Intlayer?">

כן. השפה של ה-instance שנרשם עם `initReactI18next`, או שמועבר ל-`I18nextProvider`, מניעה את הקומפוננטות שלכם, ו-`i18n.changeLanguage()` מחליף את ה-locale. ה-provider של Intlayer נשאר מסונכרן איתו. הסירו את האפשרות `resources` ואת ה-imports של ה-JSON: ה-adapter מתעלם מהם וקורא את המילונים המקומפלים.

</Question>

<Question title="למה הערך המתורגם שלי לא עובר HTML escaping עם `useTranslation`?">

`useTranslation` ו-`<Trans>` משאירים ערכים משובצים ללא escaping מפני ש-React כבר מבצעת escaping לטקסט שהיא מרנדרת, כך ש-escaping כפול היה מציג ישויות כמו `&amp;` על המסך. ערכים שמועברים ל-`<Trans>` דרך `values` מרונדרים גם הם כטקסט, כך ש-markup בתוך ערך שסיפק המשתמש אף פעם לא הופך לאלמנט.

</Question>

<Question title="האם צריך alias מותאם אישית ב-Vite עבור `react-i18next` ו-`i18next`?">

לא. `reactI18next()` מתוך `@intlayer/react-i18next/plugin` מוסיף את שני ה-aliases ומריץ את ה-build של Intlayer, כך שה-imports שלכם נשארים כפי שהם. TypeScript לא עוקב אחרי alias של bundler: ייבאו מ-`@intlayer/react-i18next` היכן שאתם רוצים שהמפתחות ייבדקו מול המילונים שלכם.

</Question>

</FAQ>
