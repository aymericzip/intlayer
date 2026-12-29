---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "כלי לוקליזציה לתוכנה עבור אפליקציות JavaScript ‏(2027)"
description: "כלי הלוקליזציה שאפליקציית JavaScript צריכה: ספריית i18n, חילוץ סטרינגים, תרגום AI או תרגום מכונה, TMS או CMS, בדיקות CI וביקורת SEO."
keywords:
  - תוכנת לוקליזציה
  - כלי לוקליזציה
  - כלי לוקליזציה לתוכנה
  - פלטפורמת לוקליזציה
  - לוקליזציה לאפליקציות
  - כלי i18n
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# כלי לוקליזציה לתוכנה: ה-stack של אפליקציית JavaScript

"תוכנת לוקליזציה" מכסה דברים שונים מאוד: ספריית React, פקודה שמחלצת סטרינגים, פלטפורמת תרגום, API של תרגום מכונה, בדיקת CI. רשימות של כלי לוקליזציה בדרך כלל מערבבות ביניהם, ולכן קשה להשוות אותם.

המדריך הזה מחלק את העבודה לשש שכבות, מציין את הכלים הנפוצים בכל אחת, ומציג שלושה stacks שעובדים לאפליקציית JavaScript. הוא לא עוסק במובייל נייטיב, במשחקים או במסמכים, שבהם הכלים שונים.

## תוכן עניינים

<TOC/>

## שש השכבות

| שכבה            | תפקיד                                             | כלים נפוצים                                                                 |
| :-------------- | :------------------------------------------------ | :-------------------------------------------------------------------------- |
| 1. ספריית i18n  | להציג את הטקסט הנכון, צורות רבים, תאריכים ומספרים | `react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui, Intlayer    |
| 2. חילוץ        | להוציא סטרינגים קשיחים מהקומפוננטות               | `i18next-cli`, `formatjs extract`, `lingui extract`, `intlayer extract`     |
| 3. תרגום        | להפיק את שאר ה-locales                            | מתרגמים, DeepL, Google Translate, מודלי LLM ‏(OpenAI, Anthropic, Mistral)    |
| 4. ניהול        | לאפשר לאנשים לערוך ולסקור תרגומים                 | TMS ‏(Crowdin, Lokalise, Phrase, Tolgee, Weblate, Locize), CMS, עורך ויזואלי |
| 5. בדיקות איכות | לתפוס תרגומים חסרים או שבורים לפני ה-release      | טיפוסים, בדיקות מפתחות חסרים, pseudo-locales, ולידציית ICU                  |
| 6. מסירה ו-SEO  | להגיש את ה-locale הנכון למשתמשים ולסורקים         | ניתוב לפי locale, `hreflang`, sitemaps מתורגמים, ביקורת bundle              |

שכבה 4 מקבלת את רוב תשומת הלב, כי מאחוריה עומדים צוותי מכירות. מהניסיון שלי, באגים בפרודקשן מגיעים משכבות 1, 5 ו-6.

## 1. ספריית ה-i18n

הספרייה קובעת איפה התוכן חי וכמה ממנו מגיע לדפדפן. ב[בנצ'מרק של TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md), רוב הספריות שלחו את התוכן של כל שאר העמודים (כ-90% מהתוכן המתורגם ב-bundle) עד שה-namespaces פוצלו ידנית. בחרו לפי זה, לא לפי מספר ההורדות. [המדריך ל-React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_react_i18n_library.md) עובר על הבחירה.

- [הבנצ'מרק של TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md)
- [המדריך ל-React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_react_i18n_library.md)

## 2. חילוץ

<iframe title="הכול על i18n: המדריך המלא לבינאום ווב" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

כלי חילוץ עובדים בשלוש רמות. כלי חילוץ מפתחות (`formatjs extract`, `i18next-cli extract`) אוספים את המפתחות שכבר עטפתם בפונקציה וכותבים אותם לקטלוג. כלי חילוץ הודעות (`lingui extract`) משתמשים בטקסט המקור כמפתח, כך שאתם עוטפים את הטקסט במאקרו במקום להמציא מפתח. כלים שכותבים מחדש את הקוד מוצאים טקסט קשיח בעצמם: `i18next-cli localize` עוטף אותו ב-`t()` ומחבר את הפרויקט ל-Locize, והקומפיילר של Intlayer מעביר אותו לקבצי תוכן ליד כל קומפוננטה, בתוך ה-repo שלכם.

- [הקומפיילר של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md)
- [קומפיילר מול i18n דקלרטיבי](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/compiler_vs_declarative_i18n.md)

## 3. תרגום

שלושה מקורות, לרוב בשילוב:

- מתרגמים אנושיים, בתוך החברה או דרך סוכנות, הם הכי מתאימים לטקסט שיווקי ומשפטי, וגם האפשרות האיטית והיקרה ביותר.
- תרגום מכונה (DeepL, Google Translate) מהיר וזול, אבל עובד משפט אחרי משפט ולא יודע כלום על המוצר שלכם.
- מודלי שפה גדולים מקבלים הקשר: הקומפוננטה, הטון, המונחים שצריך לשמור. לכן הרבה צוותים מתחילים היום את תרגום ה-UI מטיוטה של LLM.

המקום שבו מתבצעת הקריאה למודל משפיע על החשבון. בתוך TMS, תרגום AI מחויב לפי תנאי הפלטפורמה. מה-CLI שלכם, אתם משלמים ישירות לספק המודל.

## 4. ניהול

זו השכבה שאנשים מתכוונים אליה כשהם אומרים "פלטפורמת לוקליזציה". שני מודלים:

- TMS מחזיק עותק של כל סטרינג ומסנכרן אותו עם ה-repo. מתאים כשמתרגמים או סוכנויות עושים את רוב העבודה. ראו [מה עושה מערכת לניהול תרגומים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/translation_management_system.md).
- ה-repo נשאר מקור האמת, ומעליו עורך ויזואלי או CMS למי שלא כותב קוד. מתאים כשמפתחים ו-AI עושים את רוב העבודה.

- [מה עושה מערכת לניהול תרגומים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/translation_management_system.md)

## 5. בדיקות איכות

באגים בתרגום מגיעים לפרודקשן כי אף אחד לא בודק אותם. ארבע בדיקות תופסות את רובם:

- טיפוסים על המפתחות, כך ש-`t("checkout.totl")` יכשיל את ה-build.
- בדיקת תרגומים חסרים ב-CI, כך ש-locale לא ייצא מתורגם רק בחצי.
- ולידציה של placeholders וצורות רבים, כך ש-`{count}` לא יתורגם ל-`{מספר}`.
- pseudo-locale, כדי לאתר סטרינגים קשיחים ו-layouts שנשברים עם טקסט ארוך יותר.

- [איתור תרגומים חסרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/detecting_missing_translations.md)
- [בדיקת תרגומים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_testing_strategies.md)

## 6. מסירה ו-SEO

עמוד מתורגם שמנועי חיפוש לא מוצאים, או שמעביר בתוך ה-JavaScript שלו תשע שפות נוספות, גמור רק בחצי. בדקו את ה-locale ב-URL, את `<html lang>`, חלופות `hreflang` שמפנות זו לזו, sitemap מתורגם, וכמה תוכן של locales אחרים מגיע ל-bundle. [סורק ה-SEO ל-i18n](https://intlayer.org/i18n-seo-scanner) מריץ את הבדיקות האלה על כל URL ציבורי, ו-`npx intlayer scan` מריץ אותן מה-CI.

- [סורק ה-SEO ל-i18n](https://intlayer.org/i18n-seo-scanner)
- [פקודת scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/scan.md)
- [מדריך hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/hreflang_guide_multilingual_seo.md)

## שלושה stacks שעובדים

<Tabs defaultTab="classic">
  <Tab label="סביב TMS" value="classic">

למוצר עם מתרגמים או סוכנויות, ועם כמה פלטפורמות.

- ספרייה: `react-i18next`, `next-intl` או `vue-i18n`
- חילוץ: כלי החילוץ של הספרייה עצמה
- תרגום: מתרגמים בתוך ה-TMS, תרגום מכונה כטיוטה
- ניהול: Crowdin, Lokalise או Phrase, מסונכרנים דרך האינטגרציה שלהם עם GitHub
- בדיקות: סקריפט מפתחות חסרים ב-CI

ה-stack הזה מוכח ומתועד היטב. אתם משלמים לפי מילה או לפי מושב, וה-repo והפלטפורמה יכולים להתרחק זה מזה בין סנכרון לסנכרון.

  </Tab>
  <Tab label="סביב ה-repo" value="repo">

לאפליקציית JavaScript שבה המפתחים אחראים על הטקסטים וה-AI כותב את הטיוטה הראשונה.

- ספרייה וחילוץ: Intlayer, עם הקומפיילר או קבצי `.content.ts`
- תרגום: `intlayer fill` עם מפתח ה-AI שלכם או מודל מקומי
- ניהול: pull requests, ועוד העורך הוויזואלי או ה-CMS באירוח עצמי
- בדיקות: טיפוסים שנוצרים אוטומטית, `intlayer test` ו-`intlayer scan` ב-CI

יש לכם מקור אמת אחד ואין חשבון לפי מילה, אבל ה-stack מוגבל ל-frameworks של JavaScript ואין בו זיכרון תרגום.

  </Tab>
  <Tab label="היברידי" value="hybrid">

לצוות עם ספרייה קיימת ו-TMS שמשמש את השיווק.

- ספרייה: השאירו את הנוכחית, דרך מתאם תאימות של Intlayer או פלאגין הסנכרון של JSON
- תרגום: `intlayer fill` לאפליקציה, ה-TMS לעמודי השיווק
- ניהול: ה-TMS למתרגמים, העורך הוויזואלי למפתחים
- בדיקות: `intlayer test` ב-CI

זה מקטין את החשבון לפי מילה על סטרינגים של האפליקציה בלי לשכתב קוד.

- [מתאמי תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)
- [כללי תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/content_rules.md)

  </Tab>

</Tabs>

## שאלות נפוצות

<FAQ>

<Question title="מהי תוכנת לוקליזציה?">

תוכנה שמתאימה מוצר לשפות ולאזורים אחרים. עבור אפליקציה, הכוונה לספריית i18n בקוד, ועוד כלים לחילוץ, תרגום, סקירה, בדיקה ומסירה של הטקסט. מערכת לניהול תרגומים היא אחד הכלים האלה, לא כל ה-stack.

</Question>

<Question title="האם יש תוכנת לוקליזציה בחינם?">

כן. ספריות ה-i18n הן קוד פתוח. לניהול תרגומים, Weblate ו-Intlayer חינמיות באירוח עצמי, וה-CLI של Intlayer מתרגם עם מפתח ה-AI שלכם. מערכות TMS מתארחות בדרך כלל מציעות תוכנית חינמית קטנה.

</Question>

<Question title="האם AI יכול להחליף את כלי הלוקליזציה?">

AI מחליף את רוב שלב התרגום, לא את השאר. אתם עדיין צריכים ספרייה שמציגה את הטקסט, בדיקות שתופסות את מה שהמודל פספס, ודרך שבה אנשים יכולים לסקור ולתקן.

</Question>

</FAQ>

## לקריאה נוספת

- [מהי מערכת לניהול תרגומים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/translation_management_system.md)
- [איך לתרגם את האפליקציה שלכם לכמה שפות](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_translate_an_app.md)
- [חלופה ל-Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/crowdin.md)
- [חלופה ל-Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/Lokalise.md)
- [חלופה ל-Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/phrase.md)
- [בנצ'מרק של ספריות i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)
