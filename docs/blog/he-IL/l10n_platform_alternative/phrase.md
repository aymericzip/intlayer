---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "חלופה בקוד פתוח ל-Phrase Strings לאפליקציות JS"
description: "השוואה בין Phrase Strings ל-Intlayer לאפליקציות JavaScript: מודל תמחור, תהליך העבודה של המפתח, תרגום AI עם המפתחות שלכם, אירוח עצמי ומגבלות."
keywords:
  - חלופה ל-phrase
  - חלופה ל-phrase strings
  - חלופה ל-memsource
  - phrase tms
  - tms בקוד פתוח
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - phrase
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: גרסה ראשונית
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
---

# חלופה בקוד פתוח ל-Phrase Strings לאפליקציות JavaScript

Phrase הם שני מוצרים תחת מותג אחד. Memsource, מערכת לניהול תרגומים (TMS) למסמכים, קנתה בינואר 2021 את Phrase, כלי מבוסס מפתחות לסטרינגים בתוכנה. בספטמבר 2022 המותגים התאחדו: Memsource הפכה ל-Phrase TMS, והמוצר המקורי הפך ל-Phrase Strings.

ההיסטוריה הזו מסבירה למי Phrase נבנתה: צוותי לוקליזציה שמנהלים את התרגום כמחלקה, עם סוכנויות, זיכרונות תרגום, ציוני איכות ותהליכי עבודה שחוצים מסמכים, אפליקציות ותוכן שיווקי. הרבה צוותים לא נראים ככה בכלל: כמה מפתחים משיקים אפליקציית JavaScript ומתרגמים את רובה עם AI.

## תוכן העניינים

<TOC/>

## תשובה קצרה

הישארו עם Phrase אם:

- צוות לוקליזציה מנהל סוכנויות ומתרגמים פרילנסרים, עם זיכרון תרגום וציוני איכות;
- אתם מתרגמים מסמכים, קובצי InDesign או כתוביות לצד האפליקציה;
- מחלקת הרכש דורשת ספק enterprise עם SSO, יומני ביקורת וחוזה תמיכה.

שקלו את Intlayer אם:

- המפתחים אחראים לתרגומים, ואין מחלקת לוקליזציה שצריך לצייד;
- האפליקציה שלכם רצה על React, Next.js, Vue, Nuxt, Svelte, Angular או framework אחר של JavaScript;
- אתם רוצים שספק המודל יחייב אתכם ישירות על תרגום ה-AI, ואת האפשרות לארח הכול בעצמכם.

## איך Phrase מרוויחה

Phrase מוכרת את התוכניות שלה בשלושה מסלולים: עסקים, מפתחים ומעצבים, ופרילנסרים ו-LSP. עמוד המחירים שלה מוכר גם תרגום מקצועי דרך הפלטפורמה, החל מ-0.06 דולר למילה (נבדק ב-10 בדצמבר 2026).

זה עסק לגיטימי, והפלטפורמה בנויה סביבו: טיוטות AI, ציוני איכות שמסמנים מקטעים לבדיקה אנושית, וספקים במרחק קליק. אם האפליקציה שלכם צריכה רק תרגום AI שנבדק על ידי המפתח שכתב את הפיצ'ר, אתם משלמים על pipeline שאתם לא משתמשים בו.

## תהליך העבודה של המפתח, בהשוואה

ב-Phrase Strings הקוד מחזיק את המפתחות והפלטפורמה מחזיקה את הטקסט. מחזור טיפוסי:

1. מפתח מוסיף מפתחות לקובץ JSON או YAML ודוחף אותם עם ה-CLI של Phrase או עם הסנכרון ל-GitHub.
2. מתרגמים או ה-AI ממלאים את שאר ה-locales ב-Phrase.
3. לפני הריליס, המפתח מושך את התרגומים בחזרה.

ב-Intlayer המחזור נשאר בתוך ה-repo:

1. מפתח כותב את הקומפוננטה ואת קובץ ה-`.content.ts` שלה, או נותן ל-`npx intlayer extract` לשלוף את הסטרינגים מהקומפוננטה.
2. `npx intlayer fill` מתרגם את ה-locales החסרים עם מפתח ה-AI שלכם.
3. `npx intlayer test` מכשיל את ה-CI אם עדיין חסר locale.

<iframe title="כיצד לבצע אוטומציה של תרגומי ה-JSON של next-intl באמצעות Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

בלי שלב סנכרון אין קונפליקט בין ה-repo לפלטפורמה, ואין ריליס שנתקע בגלל pull שאף אחד לא הריץ. מי שלא מפתח עדיין מקבל ממשק: העורך הוויזואלי עורך את האפליקציה הרצה וכותב בחזרה לקובצי התוכן, וה-CMS עורך תוכן שמשתנה בלי deploy.

- [הפקודה extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/extract.md)
- [הפקודה fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/fill.md)
- [הפקודה test](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/test.md)
- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)

## זה לצד זה

|                  | Phrase Strings                            | Intlayer                                  |
| :--------------- | :---------------------------------------- | :---------------------------------------- |
| מיועד ל          | צוותי לוקליזציה, סוכנויות, ארגונים גדולים | מפתחים שמשיקים אפליקציות JavaScript       |
| רישיון           | קנייני                                    | MIT (Studio: Apache 2.0 + Commons Clause) |
| אירוח            | הענן של Phrase                            | אירוח עצמי בחינם, או הענן של Intlayer     |
| תרגום AI         | מובנה, לפי התוכניות של Phrase             | המפתח שלכם או מודל מקומי                  |
| תרגום אנושי      | נמכר בפלטפורמה, מ-0.06 דולר למילה         | הבודקים שלכם                              |
| זיכרון תרגום, QA | כן                                        | לא                                        |
| מקור האמת        | פרויקט Phrase שמסונכרן עם ה-repo          | ה-repo, ואופציונלית ה-CMS                 |
| בטיחות טיפוסים   | תלוי בספריית ה-i18n שלכם                  | נוצרת מהתוכן                              |
| סוכני AI         | שרת MCP                                   | שרת MCP, Agent Skills, LSP                |
| מסמכים           | כן, דרך Phrase TMS                        | Markdown בלבד (`intlayer doc translate`)  |
| פלטפורמות        | הכול                                      | frameworks של JavaScript בלבד             |
| בדיקת i18n ו-SEO | לא                                        | `intlayer scan`, תוסף Chrome              |

## איפה Intlayer נופלת

- אין בה אף אחד מהכלים שצוות לוקליזציה נשען עליהם: לא זיכרון תרגום, לא מנהל מילונים, לא ציוני איכות ולא ניהול ספקים. מונחים וטון נכתבים בפרומפט `applicationContext`.
- Markdown הוא פורמט המסמכים היחיד. Word, InDesign וכתוביות לא נתמכים.
- היא מכסה רק frameworks של JavaScript: אין PHP, Ruby, Python, Java, ‏.NET, iOS נייטיב או Android נייטיב. React Native ו-Expo נתמכים.
- אם אתם מארחים בעצמכם, הגיבויים, השדרוגים וחשבון המודל עליכם.

## מה כולל "חינם"

Intlayer תחת MIT (Studio: Apache 2.0 + Commons Clause) מקצה לקצה: הספרייה, ה-CLI, העורך הוויזואלי, הבקאנד של ה-CMS והדשבורד. במצב אירוח עצמי, הבקאנד מכבה את החיוב לגמרי: בלי מגבלת מושבים, פרויקטים או אחסון, וה-AI רץ על הגדרות הספק שלכם. לענן המתארח של Intlayer יש תוכניות בתשלום לצוותים שמעדיפים לא לנהל שרתים.

עדיין תשלמו על שני דברים: המכונה שעליה הוא רץ, וה-tokens שהמודל שלכם צורך.

- [מדריך אירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

## שאלות נפוצות

<FAQ>

<Question title="האם Phrase ו-Memsource הם אותו דבר?">

Memsource קנתה את Phrase בינואר 2021, ושני המותגים התאחדו בספטמבר 2022. Memsource TMS הפכה ל-Phrase TMS, ומוצר Phrase המקורי הפך ל-Phrase Strings.

</Question>

<Question title="האם יש חלופה בקוד פתוח ל-Phrase?">

לאפליקציות JavaScript, Intlayer מחליפה את Phrase Strings ואפשר לארח אותה בעצמכם תחת Apache-2.0 + Commons Clause. לתרגום מסמכים ולתהליכי TMS קלאסיים, Weblate היא קוד פתוח מלא תחת GPL. Tolgee היא open core: רוב הקוד תחת Apache-2.0, ותכונות הארגונים דורשות מפתח רישיון.

</Question>

<Question title="האם Intlayer משתלבת ב-stack קיים?">

כן, אם ה-stack הוא JavaScript. מתאמי התאימות שומרים על ה-API של `next-intl`, `vue-i18n`, `react-i18next`, `react-intl` ו-Lingui, ופלאגיני הסנכרון משאירים את קובצי ה-JSON או ה-PO שלכם כמו שהם.

- [מתאמי תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)

</Question>

<Question title="אפשר להשתמש ב-Phrase וב-Intlayer יחד?">

כן. Intlayer יכולה לכתוב את התוכן שלה לקובצי JSON או PO, ש-Phrase Strings מייבאת. אפשר להשאיר את Phrase למסמכי שיווק ולתת למפתחים לנהל את האפליקציה עם Intlayer.

</Question>

</FAQ>

## לקריאה נוספת

- [חלופה ל-Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/crowdin.md)
- [חלופה ל-Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/Lokalise.md)
- [אוטומציה של תרגומים ב-CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
