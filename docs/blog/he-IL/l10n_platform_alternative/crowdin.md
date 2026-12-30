---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "חלופה בקוד פתוח ל-Crowdin לאפליקציות JavaScript"
description: "מחפשים חלופה זולה יותר ל-Crowdin? Intlayer הוא קוד פתוח, אפשר לארח אותו בעצמכם בחינם, והוא מתרגם עם מפתחות ה-AI שלכם."
keywords:
  - חלופה ל-crowdin
  - חלופות ל-crowdin
  - חלופה בקוד פתוח ל-crowdin
  - מחירי crowdin
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: גרסה ראשונית
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# חלופה בקוד פתוח ל-Crowdin לאפליקציות JavaScript

Crowdin היא מערכת לניהול תרגומים (TMS) בוגרת. היא קוראת כמעט כל פורמט קבצים, יש לה קהילת מתרגמים גדולה, והיא חינמית לפרויקטי קוד פתוח ציבוריים. אם אתם מבצעים לוקליזציה לאפליקציית מובייל, לבקאנד ב-PHP ולמרכז עזרה במקום אחד, קשה להחליף אותה.

העמוד הזה עוסק במקרה מצומצם יותר: אפליקציית JavaScript או TypeScript שבה מודל AI כבר מפיק את רוב התרגומים, והמפתחים בודקים אותם. במצב כזה, TMS מתארח מוסיף שלב סנכרון, חשבון לפי מילה ועותק שני של התוכן לצד הקוד.

## תוכן העניינים

<TOC/>

## תשובה קצרה

הישארו עם Crowdin אם:

- אתם מתרגמים גם תוכן שאינו JavaScript: Android XML, סטרינגים של iOS, PHP, מסמכי Office;
- מתרגמים מתנדבים או מסוכנות עובדים כל יום בעורך של Crowdin;
- הפרויקט שלכם ציבורי ובקוד פתוח, ותוכנית Free מכסה אותו.

שקלו את Intlayer אם:

- האפליקציה שלכם רצה על React, Next.js, Vue, Nuxt, Svelte, Angular, Solid או framework אחר של JavaScript;
- ה-AI עושה את רוב התרגום, ואתם מעדיפים לשלם לספק המודל ולא לפלטפורמה שגובה לפי מילה;
- אתם צריכים אירוח עצמי, או רוצים תוכן עם טיפוסים שנבדק בתוך ה-codebase.

## כמה עולה Crowdin

Crowdin גובה לפי hosted words: המילים בקובצי המקור כפול מספר שפות היעד. קובץ של 500 מילים בפרויקט עם 10 שפות יעד צורך 5,000 hosted words.

התוכניות שהופיעו בעמוד המחירים של Crowdin ב-10 בדצמבר 2026:

| תוכנית   | מחיר (חיוב שנתי) | Hosted words                               |
| :------- | :--------------- | :----------------------------------------- |
| Free     | ‎$0               | 40,000, פרויקט פרטי אחד, פרויקטים ציבוריים |
| Pro      | מ-‎$75 לחודש      | 80,000                                     |
| Team     | מ-‎$450 לחודש     | 500,000                                    |
| Business | לפי בקשה         | מותאם אישית                                |

אפליקציה עם 8,000 מילות מקור ב-10 שפות כבר ממלאת את תוכנית Pro, וכל locale חדש מוסיף שוב את כל המקור.

## Crowdin וספריות ה-i18n

Crowdin מממנת חלק ניכר מהאקוסיסטם של i18n ב-JavaScript:

- `next-intl` הציגה את Crowdin כשותפה ב-README שלה עד גרסה 4.15;
- ב-README של Lingui יש לוגו שותפות של Crowdin, ומבצע ה-commits השני הכי פעיל בפרויקט הוא engineering lead ב-Crowdin;
- Crowdin נותנת חסות למתחזק של `vue-i18n` ב-GitHub.

Crowdin לא קנתה את הפרויקטים האלה, והם נשארים תחת רישיון MIT. המימון שומר עליהם בחיים, והוא גם משפיע על ה-roadmap שלהם. Crowdin מרוויחה ממילים שנשמרות ומעובדות בפלטפורמה שלה, ולכן ספרייה שהייתה מתרגמת את האפליקציה שלכם בחינם, בתוך ה-repo שלכם ועם המודל שלכם, הייתה מתחרה במוצר המרכזי שלה.

Intlayer לא מוכרת שום דבר לפי מילה. הפקודה `fill` קוראת למודל עם המפתח שלכם, וה-CMS באירוח עצמי הוא אותו קוד כמו גרסת הענן, בלי מגבלות.

## מה Intlayer עושה אחרת

<iframe title="עורך ויזואלי + CMS לאפליקציית הווב שלכם: Intlayer בהסבר" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer התחילה כספריית i18n, ומסביבה צמח CMS. החלקים שמחליפים TMS:

- כל קומפוננטה מצהירה על התוכן שלה בקובץ `.content.ts` או JSON שנמצא לידה. הטיפוסים נוצרים מהתוכן הזה, כך ש-locale חסר מכשיל את ה-build, ואין פרויקט מרוחק שצריך לסנכרן.
- `npx intlayer fill` מתרגם שדות חדשים או ששונו עם המפתח שלכם ל-OpenAI, Anthropic, Mistral או Gemini, או עם מודל מקומי דרך Ollama או LM Studio. אתם משלמים ישירות לספק.
- ה-CMS והעורך הוויזואלי מגיעים כאימג'ים של Docker, קונטיינר all-in-one אחד או stack של Compose. הכול תחת Apache-2.0 + Commons Clause, בלי מגבלת מושבים, מילים או פרויקטים.
- בעורך הוויזואלי לוחצים על טקסט באפליקציה הרצה ועורכים אותו. השינוי נכתב בחזרה לקובץ התוכן הנכון ועובר את ה-review הרגיל שלכם.
- ב-CI, `intlayer test` מציג את התרגומים החסרים, ו-`intlayer scan` בודק עמוד שפורסם: `hreflang`, קישורי canonical, `<html lang>`, וכמה תוכן של locales אחרים נשלח ב-JavaScript.
- מתאמי התאימות שומרים על ה-API של `next-intl`, `vue-i18n`, Lingui, `react-i18next` ו-`react-intl`, וקובצי ה-JSON או ה-PO שלכם נשארים במקומם.

- [מדריך אירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)
- [עורך ויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)
- [הפקודה scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/scan.md)
- [מתאמי תאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md)

## זה לצד זה

|                  | Crowdin                                       | Intlayer                                  |
| :--------------- | :-------------------------------------------- | :---------------------------------------- |
| רישיון           | פלטפורמה קניינית, CLI ו-SDK בקוד פתוח         | MIT (Studio: Apache 2.0 + Commons Clause) |
| אירוח            | הענן של Crowdin                               | אירוח עצמי בחינם, או הענן של Intlayer     |
| חיוב             | Hosted words, לפי תוכנית                      | חינם באירוח עצמי, רק חשבון המודל          |
| תרגום AI         | מובנה, לפי התוכניות של Crowdin                | המפתח שלכם או מודל מקומי                  |
| מקור האמת        | פרויקט Crowdin שמסונכרן עם ה-repo             | ה-repo, ואופציונלית ה-CMS                 |
| בטיחות טיפוסים   | תלוי בספריית ה-i18n שלכם                      | נוצרת מהתוכן                              |
| עריכה בהקשר      | כן                                            | כן, כותב בחזרה לקובצי התוכן               |
| פורמטי קבצים     | עשרות: JSON, XLIFF, PO, Android, iOS, Office… | JSON, PO, `.content.ts`, Markdown         |
| פלטפורמות        | הכול                                          | frameworks של JavaScript בלבד             |
| מתרגמים אנושיים  | שוק ספקים וקהילה                              | הבודקים שלכם                              |
| בדיקת i18n ו-SEO | לא                                            | `intlayer scan`, תוסף Chrome              |

## איפה Intlayer נופלת

- היא מכסה רק frameworks של JavaScript. אין תמיכה ב-PHP, Ruby, Python, Java, ‏.NET, iOS נייטיב או Android נייטיב. React Native ו-Expo נתמכים.
- אין זיכרון תרגום, מנהל מילונים או שוק ספקים. מונחים וטון נכתבים בפרומפט `applicationContext` של הגדרות ה-AI.
- אירוח עצמי לא עולה כלום ברישיונות, אבל גיבויים, שדרוגים, שרת הדואר וחשבון המודל עליכם.
- האקוסיסטם קטן יותר. ל-Crowdin יש שנים של אינטגרציות עם כלי עיצוב, מרכזי עזרה וסוכנויות תרגום.

## מעבר מ-Crowdin

<Steps>
<Step number={1} title="הורידו את התרגומים בפעם האחרונה">

הריצו `crowdin download` כדי שב-repo תהיה הגרסה האחרונה של כל locale.

</Step>
<Step number={2} title="השאירו את הספרייה הנוכחית">

התקינו את מתאם התאימות של הספרייה שלכם, או את פלאגין הסנכרון של JSON או PO. הקומפוננטות וקובצי ההודעות נשארים כמו שהם.

- [פלאגין sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-json.md)
- [פלאגין sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/plugins/sync-po.md)

</Step>
<Step number={3} title="תרגמו מהמחשב שלכם, ואחר כך מה-CI">

הוסיפו ספק AI ב-`intlayer.config.ts`, הריצו `npx intlayer fill` ובדקו את ה-diff. אחר כך הריצו את אותה פקודה ב-CI בכל pull request.

- [מדריך CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md)

</Step>
<Step number={4} title="תנו עורך למי שלא מפתח, אם צריך">

הפעילו את העורך הוויזואלי לתוכן שבאחריות המפתחים, או ארחו את ה-CMS בעצמכם לתוכן של צוות השיווק.

</Step>
</Steps>

<iframe title="כיצד לבצע אוטומציה של תרגומי ה-JSON של next-intl באמצעות Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## שאלות נפוצות

<FAQ>

<Question title="האם Crowdin בקוד פתוח?">

לא. הפלטפורמה קניינית. ה-CLI שלה וכמה SDK פתוחים ב-GitHub, ופרויקטי קוד פתוח ציבוריים יכולים להשתמש בפלטפורמה בחינם.

</Question>

<Question title="האם יש חלופה חינמית ל-Crowdin?">

לאפליקציות JavaScript, Intlayer באירוח עצמי חינמית ובלי מגבלת שימוש, ואתם משלמים רק לספק ה-AI. לכל פורמט קבצים, Weblate היא TMS בקוד פתוח מלא תחת GPL, קרובה יותר לאופן שבו Crowdin עובדת. Tolgee היא open core: רוב הקוד תחת Apache-2.0, ותכונות הארגונים דורשות מפתח רישיון.

</Question>

<Question title="האם יש חלופה זולה יותר ל-Crowdin שמשתמשת ב-AI במקום מתרגמים אנושיים?">

כן. עם Intlayer, הקריאה ל-AI יוצאת ישירות מהמחשב או מה-CI שלכם אל הספק, כך שתרגום עולה בדיוק מה שהמודל גובה על ה-tokens, בלי תוספת לפי מילה.

</Question>

<Question title="Crowdin או Lokalise?">

שתיהן מערכות TMS מתארחות שגובות לפי מילים, עם מונה שונה. Crowdin סופרת hosted words, כלומר מילים שמורות כפול שפות היעד. Lokalise סופרת processed words, כל מילה שנוצרה או עודכנה, כולל על ידי AI או תרגום מכונה. תוכן יציב משתלם יותר במודל של Lokalise, ועדכונים תכופים במודל של Crowdin. ראו את [החלופה ל-Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/Lokalise.md).

- [החלופה ל-Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="אפשר להשאיר את next-intl, Lingui או vue-i18n?">

כן. מתאמי התאימות שומרים על ה-API שלהן, כך שאפשר לאמץ קודם את ה-CLI, העורך וה-CMS, ולהעביר קומפוננטות מאוחר יותר אם תרצו.

</Question>

</FAQ>

## לקריאה נוספת

- [חלופה ל-Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/phrase.md)
- [חלופה ל-Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/Lokalise.md)
- [אוטומציה של תרגומים ב-CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [ספריית ה-i18n הטובה ביותר ל-React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_react_i18n_library.md)
