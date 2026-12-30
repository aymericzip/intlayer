---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "חלופה בקוד פתוח ל-Lokalise לאפליקציות JavaScript"
description: "Lokalise גובה עכשיו לפי מילים מעובדות, כולל AI. Intlayer היא חלופה בקוד פתוח לאפליקציות JS: אירוח עצמי, מפתחות AI משלכם, תוכן עם טיפוסים."
keywords:
  - חלופה ל-lokalise
  - מתחרים של lokalise
  - מחירי lokalise
  - חלופה בקוד פתוח ל-lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: גרסה ראשונית
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# חלופה בקוד פתוח ל-Lokalise לאפליקציות JavaScript

Lokalise עשתה לעצמה שם כמערכת לניהול תרגומים (TMS) שמפתחים לא סלדו ממנה: עורך נקי, API יציב, פלאגין ל-Figma ועדכוני over-the-air לאפליקציות מובייל. לצוות מוצר שמשיק ווב, iOS ו-Android מאותו סט מפתחות, היא עדיין עושה את זה טוב.

Lokalise גובה עכשיו לפי processed words, ותרגום AI נספר בתוכן. אם ה-AI מפיק את רוב התרגומים שלכם, אתם משלמים את התעריף למילה של התוכנית על עבודה שאצל ספק המודל עולה הרבה פחות.

## תוכן העניינים

<TOC/>

## תשובה קצרה

הישארו עם Lokalise אם:

- אתם משיקים אפליקציות iOS ו-Android נייטיב ונשענים על עדכוני סטרינגים over-the-air;
- מעצבים עובדים על הטקסטים ב-Figma לפני שהמפתחים כותבים קוד;
- אתם רוצים פלטפורמה מתארחת בלי תשתית לתחזק.

שקלו את Intlayer אם:

- המוצר שלכם הוא אפליקציית ווב שבנויה על React, Next.js, Vue, Nuxt, Svelte, Angular או framework אחר של JavaScript;
- ה-AI עושה את רוב התרגום, ובפועל אתם משלמים על מכסת ה-processed words;
- אתם רוצים תוכן עם טיפוסים בתוך ה-codebase, או שאתם צריכים אירוח עצמי.

## איך Lokalise גובה היום

התוכניות של Lokalise מבוססות על processed words, לא על מפתחות או מושבים. לפי מרכז העזרה שלה, מילה נספרת כשפעולה יוצרת או מעדכנת תוכן בשפת הבסיס או בשפת יעד, בין אם ידנית, בייבוא, ב-AI או בתרגום מכונה. מפתח שנמחק ומיובא שוב נספר שוב.

התוכניות שהופיעו בעמוד המחירים של Lokalise ב-10 בדצמבר 2026:

| תוכנית     | מחיר         |
| :--------- | :----------- |
| Explorer   | ‎$149 לחודש   |
| Growth     | ‎$379 לחודש   |
| Advanced   | ‎$1,049 לחודש |
| Enterprise | לפי בקשה     |

בצוות שמתרגם קודם כול עם AI, כל עריכה של טקסט המקור שמפעילה סבב AI חדש סופרת שוב את המילים, ומחיר תרגום ה-AI נקבע לפי התוכנית ולא לפי העלות האמיתית של המודל.

## אותו מחזור עם Intlayer

<iframe title="עורך ויזואלי + CMS לאפליקציית הווב שלכם: Intlayer בהסבר" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer משאירה את המחזור בתוך ה-repo וה-CI שלכם:

- לכל קומפוננטה יש קובץ `.content.ts` או JSON עם כל ה-locales. הטיפוסים נוצרים אוטומטית, כך ש-`tsc` תופס מפתח חסר וה-build תופס locale חסר.
- `npx intlayer fill` שולח רק שדות חדשים או ששונו לספק שלכם (OpenAI, Anthropic, Mistral, Gemini) או למודל מקומי דרך Ollama או LM Studio. קובץ journal רושם מה כבר תורגם, כך שטקסט שלא השתנה לעולם לא נשלח פעמיים.
- מי שלא מפתח עורך טקסט בעורך הוויזואלי, שרץ מעל האפליקציה שלכם וכותב את השינויים בחזרה לקובצי התוכן. ה-CMS מטפל בתוכן שצריך להשתנות בלי deploy.
- אפשר להשתמש בענן של Intlayer, או לארח בעצמכם את ה-CMS והעורך עם Docker. הגרסה באירוח עצמי היא Apache-2.0 + Commons Clause, בלי מגבלת מושבים, מילים או פרויקטים.
- `intlayer scan` בודק עמוד שפורסם: `hreflang`, קישורי canonical, `<html lang>` ותוכן של locales אחרים שדולף ל-bundle של ה-JavaScript. TMS לא בודק את זה.

- [הפקודה fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)
- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [מדריך אירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)
- [הפקודה scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/scan.md)

## זה לצד זה

|                  | Lokalise                           | Intlayer                                  |
| :--------------- | :--------------------------------- | :---------------------------------------- |
| רישיון           | קנייני                             | MIT (Studio: Apache 2.0 + Commons Clause) |
| אירוח            | הענן של Lokalise                   | אירוח עצמי בחינם, או הענן של Intlayer     |
| חיוב             | Processed words, לפי תוכנית        | חינם באירוח עצמי, רק חשבון המודל          |
| תרגום AI         | מובנה, נספר כ-processed words      | המפתח שלכם או מודל מקומי                  |
| מקור האמת        | פרויקט Lokalise שמסונכרן עם ה-repo | ה-repo, ואופציונלית ה-CMS                 |
| בטיחות טיפוסים   | תלוי בספריית ה-i18n שלכם           | נוצרת מהתוכן                              |
| כלי עיצוב        | פלאגין Figma                       | אין                                       |
| מובייל           | SDK ל-iOS ול-Android, over-the-air | React Native ו-Expo בלבד                  |
| פלטפורמות        | הכול                               | frameworks של JavaScript בלבד             |
| בדיקת i18n ו-SEO | לא                                 | `intlayer scan`, תוסף Chrome              |

## איפה Intlayer נופלת

- היא מכסה רק frameworks של JavaScript: אין iOS או Android נייטיב, אין PHP, Ruby, Python, Java או ‏.NET.
- אין אינטגרציה עם כלי עיצוב, כך שטקסט שנכתב ב-Figma צריך לעבור ידנית.
- אין זיכרון תרגום ואין מנהל מילונים. מונחים וטון נכתבים בפרומפט `applicationContext`.
- אירוח עצמי דורש זמן תפעול. אם אתם לא רוצים לתפעל כלום, השתמשו בגרסת הענן או הישארו עם TMS מתארח.

## שאלות נפוצות

<FAQ>

<Question title="ספריית i18n בקוד פתוח או TMS: מה עדיף לצוות שהמפתחים מובילים?">

בצוות שבו המפתחים כותבים ובודקים את הטקסטים, ספרייה עם תרגום AI ב-CLI בדרך כלל מנצחת: מקור אמת אחד, בלי סנכרון, וטיפוסים על כל מפתח. TMS מצדיק את עצמו כשמי שלא מפתח מתרגם את רוב התוכן, או כשהמוצר חוצה פלטפורמות שהספרייה לא מכסה.

</Question>

<Question title="מי המתחרים העיקריים של Lokalise?">

מערכות TMS מתארחות: Crowdin, Phrase, Transifex, Smartling. קוד פתוח: Weblate תחת GPL, ו-Tolgee שהיא open core. לאפליקציות JavaScript שמתרגמות עם AI, Intlayer מחליפה את ה-TMS בספרייה, ב-CLI וב-CMS שאפשר לארח בעצמכם.

</Question>

<Question title="איזו פלטפורמת תרגום מתאימה לסטארטאפ בלי צוות ops?">

פלטפורמה מתארחת. עם Intlayer זה אומר את גרסת הענן, או רק את ה-CLI: `fill` ו-`test` רצים ב-CI הקיים שלכם בלי שרת. אירוח עצמי הוא בחינם, אבל אז הגיבויים והשדרוגים באחריותכם.

</Question>

<Question title="אפשר לעבור מ-Lokalise בלי לשכתב את הקומפוננטות?">

כן. הורידו את הקבצים שלכם מ-Lokalise, ואז השתמשו במתאם התאימות של הספרייה שלכם (`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui) או בפלאגין הסנכרון של JSON. הקומפוננטות שומרות על ה-API הנוכחי שלהן.

- [מתאמי תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)
- [פלאגין sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)

</Question>

</FAQ>

## לקריאה נוספת

- [חלופה ל-Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/crowdin.md)
- [חלופה ל-Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/phrase.md)
- [אוטומציה של תרגומים ב-CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_in_ci_cd_pipelines.md)
- [זיהוי תרגומים חסרים](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/detecting_missing_translations.md)
