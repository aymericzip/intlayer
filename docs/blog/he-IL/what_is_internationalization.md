---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "משמעות i18n: מה זה בינאום? (לעומת l10n)"
description: "i18n הוא קיצור של internationalization (בינאום): i, עוד 18 אותיות, n. מה הוא כולל, במה הוא שונה מ-l10n, g11n ו-t9n, עם דוגמאות קוד ומלכודות נפוצות."
keywords:
  - משמעות i18n
  - מה זה i18n
  - i18n קיצור של
  - i18n
  - i18n מול l10n
  - l10n
  - בינאום
  - לוקליזציה
  - בלוג
  - פיתוח ווב
  - רב-לשוני
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# משמעות i18n: מה זה בינאום ובמה הוא שונה מ-l10n

**i18n** הוא קיצור של internationalization (בינאום): האות הראשונה i, האות האחרונה n, ו-18 האותיות שביניהן. המשמעות היא לבנות תוכנה כך שאפשר יהיה להתאים אותה לכל שפה ואזור (טקסט, תאריכים, מספרים, מטבעות, כיוון טקסט) בלי לשנות את הקוד שלה.

<iframe title="הכול על i18n: המדריך המלא לבינאום ווב" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## תוכן עניינים

<TOC/>

## מה המשמעות של i18n?

"i18n" הוא נומרונים (numeronym): מילה שמקוצרת לאות הראשונה שלה, למספר האותיות שהושמטו ולאות האחרונה שלה. מפתחים משתמשים בו כי המילה המלאה ארוכה להקלדה. דוגמאות נפוצות נוספות הן l10n (localization, לוקליזציה) ו-a11y (accessibility, נגישות).

בפועל, אפליקציה שעברה בינאום מחזיקה את הטקסטים והפורמטים שלה מחוץ לקוד. במקום תווית מקודדת (hardcoded):

```jsx
<button>Submit</button>
```

הרכיב קורא מפתח, והאפליקציה טוענת את המילון המתאים לשפת המשתמש:

```jsx
<button>{t("submit_button")}</button>
```

כדי להוסיף יפנית, מוסיפים מילון ביפנית ומשאירים את הרכיב כמו שהוא.

## i18n לעומת l10n, g11n ו-t9n

| מונח | קיצור של                      | מה הוא כולל                                                                         | דוגמה                                                        |
| :--- | :---------------------------- | :---------------------------------------------------------------------------------- | :----------------------------------------------------------- |
| i18n | internationalization (בינאום) | הכנת הקוד לכל לוקאל: סטרינגים שחולצו מהקוד, עיצוב שמותאם ללוקאל, layout מימין לשמאל | החלפת `<button>Submit</button>` ב-`t("submit_button")`       |
| l10n | localization (לוקליזציה)      | התאמת המוצר ללוקאל אחד: טקסט מתורגם, פורמטים מקומיים, תמונות, תוכן משפטי            | השקת הגרסה הצרפתית עם "Envoyer" ותאריכים בפורמט יום/חודש/שנה |
| g11n | globalization (גלובליזציה)    | האסטרטגיה הכוללת של מכירה בכמה שווקים, שמשלבת i18n ו-l10n                           | ההחלטה להשיק בגרמניה וביפן, ואז ביצוע העבודה עבור שתיהן      |
| t9n  | translation (תרגום)           | המרת טקסט משפה אחת לאחרת. זה רק חלק אחד מ-l10n                                      | תרגום "Submit" ל-"Envoyer"                                   |

i18n נעשה פעם אחת, בעיקר על ידי מפתחים. l10n חוזר על עצמו עבור כל לוקאל חדש, לרוב על ידי מתרגמים. אפשר לחשוב על i18n כעל בניית רכב שההגה שלו יכול לשבת בכל אחד מהצדדים, ועל l10n כעל העברת ההגה לצד ימין כדי למכור את הרכב בבריטניה.

## איך i18n נראה בקוד

גרסה מינימלית, בלי ספרייה:

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

אפליקציות אמיתיות צריכות יותר מזה: ריבוי (plurals), טעינה עצלה לפי עמוד ולפי לוקאל, מפתחות עם טיפוסים, ניתוב לפי לוקאל. בזה מטפלות ספריות i18n. כדי לבחור ספרייה שמתאימה ל-stack שלכם:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_react_i18n_library.md)
- [Vue ו-Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_vue_i18n_library.md)
- [Svelte ו-SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_solid_i18n_library.md)
- [Next.js: ‏next-i18next מול next-intl מול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ‏ngx-translate מול Angular i18n מול Transloco מול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [איך לתרגם את האפליקציה שלכם לכמה שפות](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_translate_an_app.md)

## מה צריך לעבור בינאום?

1. טקסט: כותרות, גוף הטקסט, כפתורים, placeholders.
2. הודעות שגיאה: "Invalid email address" הופך ל-"Adresse e-mail non valide" בצרפתית.
3. אימיילים והתראות: איפוס סיסמה, אישורי הזמנה, הודעות push.
4. תוויות נגישות: טקסט `alt` וערכי `aria-label`, כדי שקוראי מסך ידברו בשפת המשתמש.
5. מספרים: "1,000.50" בארה"ב, "1.000,50" בגרמניה.
6. מטבעות: הסמל, המיקום שלו והמפרידים משתנים ("$1,000.50" לעומת "1.000,50 €"). המרת הסכום עצמו היא החלטת תמחור שנמצאת מחוץ ל-i18n.
7. יחידות: 68°F למשתמשים בארה"ב, 20°C לרוב האחרים.
8. כיוון טקסט: ערבית ועברית נקראות מימין לשמאל, ולכן ה-layout צריך להתהפך.
9. תאריכים ושעות: "12/25/2026, 3:00 PM" בארה"ב, "25/12/2026 15:00" בצרפת.
10. אזורי זמן: וובינר ב-3:00 PM EST הוא 8:00 PM GMT עבור צופה בלונדון.

## למה i18n חשוב

אנשים שלא קוראים אנגלית יכולים להשתמש במוצר שלכם רק אם הוא מדבר בשפה שלהם, ותאריכים, מחירים ויחידות בפורמט המוכר להם קלים יותר לקריאה נכונה. מנועי חיפוש יכולים גם לדרג כל גרסת שפה בשוק שלה, בתנאי שה-URLs, תגיות ה-`hreflang` וה-`<html lang>` מוגדרים נכון. ראו [SEO ו-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/internationalization_and_SEO.md) ואת [מדריך ה-hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/hreflang_guide_multilingual_seo.md).

- [SEO ו-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/internationalization_and_SEO.md)
- [מדריך ה-hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/hreflang_guide_multilingual_seo.md)

## אתגרים נפוצים ב-i18n

![איור אתגרי i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- תחזוקה: כל שינוי תוכן צריך להגיע לכל השפות, אחרת הגרסאות מתרחקות זו מזו.
- שרשור סטרינגים: `"Hello, " + username + "!"` נשבר בשפות עם סדר מילים שונה. השתמשו ב-placeholders כמו `Hello, {username}!`.
- ריבוי: לאנגלית יש שתי צורות, לערבית שש וליפנית אחת. השתמשו ב-ICU MessageFormat או ב-API הריבוי של הספרייה שלכם. ראו [פורמט ההודעות ICU](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/icu_message_format.md).
- אורך טקסט: סטרינגים בגרמנית ארוכים לעיתים קרובות מאלה שבאנגלית, ולכן כפתורים ברוחב קבוע גולשים.
- קידוד: השתמשו ב-UTF-8 בכל מקום, אחרת כתבים שאינם לטיניים הופכים לג'יבריש.
- החלפת שפה: משתמשים מצפים להחליף שפה בלי לטעון מחדש את האפליקציה ובלי להתחבר שוב.
- תמיכה ב-RTL: הוספת RTL בשלב מאוחר מחייבת עבודה מחדש על ה-layout.
- משמעות תרבותית: לאייקונים, לצבעים ולמחוות אין אותה משמעות בכל מקום.

- [פורמט ההודעות ICU](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/icu_message_format.md)

## שיטות עבודה מומלצות

- תכננו i18n מה-commit הראשון. הוספה בדיעבד פירושה ציד של סטרינגים מקודדים בכל ה-codebase.
- השתמשו בספרייה. ריבוי, אינטרפולציה ועיצוב הן בעיות שכבר נפתרו.
- אל תשאירו אף טקסט מקודד ברכיבים. כלל lint יכול לאכוף את זה.
- השתמשו ב-APIs של `Intl` עבור תאריכים, מספרים, מטבעות ורשימות במקום לעצב אותם ידנית. ראו [עיצוב תאריכים, שעות ומספרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/date_time_number_formatting_locales.md).
- תפסו תרגומים חסרים ב-CI, לפני שהם מגיעים למשתמשים. ראו [זיהוי תרגומים חסרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/detecting_missing_translations.md).
- תנו למתרגמים הקשר: צילומי מסך, עורך ויזואלי או סביבת preview מונעים תרגומים שלא מתאימים ל-UI.

- [עיצוב תאריכים, שעות ומספרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/date_time_number_formatting_locales.md)
- [זיהוי תרגומים חסרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/detecting_missing_translations.md)

## קובצי תרגום לעומת CMS

לבלוג או לאתר שיווקי, CMS כמו WordPress, ‏Wix או Drupal מטפל בדרך כלל בכמה שפות מהקופסה. באפליקציה עם לוגיקה עסקית, התוכן נוטה לשבת בקובצי תרגום בתוך ה-codebase, והוא מנוהל על ידי ספריית i18n.

לקובצי תרגום יש חיסרון אחד: שינוי תוכן מחייב שינוי קוד ו-deploy. העברת התוכן ל-headless CMS פותרת את זה, אבל מביאה עלויות משלה:

- לא כל CMS תומך היטב בכמה שפות, ולכן תוספים ופתרונות עוקפים מצטברים.
- הלוקאלים מוגדרים פעמיים, פעם ב-CMS ופעם באפליקציה.
- קשה יותר לשמור על עקביות כשהתוכן מפוצל בין ה-CMS לקוד.
- תוכניות CMS בתשלום ותוספי i18n עולים כסף.

בחרו לפי מי שעורך את התוכן. אם אלה המפתחים, קבצים ב-repo מספיקים. אם זה צוות תוכן, תכננו CMS או עורך שמחובר לקובצי התרגום שלכם.

## שאלות נפוצות

<FAQ>

<Question title="מה פירוש הקיצור i18n?">

Internationalization (בינאום). ה-"18" מחליף את 18 האותיות שבין ה-"i" הראשונה ל-"n" האחרונה.

</Question>

<Question title="איך מבטאים i18n?">

בדרך כלל קוראים את זה "i-eighteen-n" (איי-אייטין-אן). יש מי שפשוט אומרים "internationalization".

</Question>

<Question title="מה ההבדל בין i18n ל-l10n?">

i18n מכין את הקוד לתמוך בכל לוקאל. l10n (לוקליזציה) מתאים את המוצר ללוקאל ספציפי אחד, באמצעות תרגום הטקסט והחלת פורמטים מקומיים.

</Question>

<Question title="האם i18n זה אותו דבר כמו תרגום?">

לא. תרגום (t9n) הוא רק הטקסט. i18n כולל גם ריבוי, תאריכים, מספרים, מטבעות, כיוון טקסט ואת מבנה הקוד שמאפשר להחליף את כל אלה.

</Question>

<Question title="אפשר להוסיף i18n לאפליקציה קיימת בהמשך?">

כן, אבל זה עולה יותר מאשר להתחיל עם זה: צריך למצוא ולחלץ כל סטרינג מקודד, ו-layouts שנבנו לשפה אחת דורשים לעיתים קרובות עבודה מחדש עבור טקסט ארוך יותר או כתבים מימין לשמאל.

</Question>

</FAQ>
