---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "מהי מערכת לניהול תרגומים (TMS)? מדריך 2027"
description: "מה עושה מערכת לניהול תרגומים, איך מערכות TMS מתמחרות, אילו מהן קוד פתוח, ומתי צוות פיתוח שמתרגם עם AI יכול להסתדר בלעדיה."
keywords:
  - מערכת לניהול תרגומים
  - TMS
  - מה זה TMS
  - מערכת לניהול תרגומים בקוד פתוח
  - תוכנה לניהול תרגומים
  - מערכת לניהול תרגומים בחינם
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# מהי מערכת לניהול תרגומים, והאם אתם עדיין צריכים אחת?

מערכת לניהול תרגומים (TMS, translation management system) היא תוכנה ששומרת את הטקסט של מוצר בכל השפות, שולחת אותו למתרגמים או לתרגום מכונה, ומחזירה את הקבצים המתורגמים למוצר. היא יושבת בין הקוד, שבו משתמשים בסטרינגים, לבין האנשים שמתרגמים אותם.

במשך עשרים שנה השכבה הזו הייתה הכרחית: מתרגמים לא יכלו לעבוד בתוך ריפוזיטורי Git, ותרגום היה איטי ויקר מספיק כדי להצדיק workflow נפרד. מאז, מודלי שפה גדולים הפכו את התרגום למהיר וזול, וזה מבטל חלק גדול מהסיבה לקיומו של ה-workflow הזה. בהמשך: מה TMS עושה היום, איך הוא מתומחר, אילו מערכות הן קוד פתוח, ומתי צוות פיתוח יכול לוותר עליה.

## תוכן עניינים

<TOC/>

## מה TMS עושה

רוב מערכות ה-TMS מכסות את אותן משימות:

- סנכרון עם הקוד: CLI או אינטגרציה עם Git דוחפים את סטרינגי המקור לפלטפורמה ומושכים את התרגומים בחזרה כקבצים או כ-pull requests.
- עורך למתרגמים: סטרינג אחד בכל פעם, עם טקסט המקור, הערות, צילומי מסך או תצוגה מקדימה חיה של העמוד.
- זיכרון תרגום ומילון מונחים: משפטים שכבר תורגמו משמשים שוב, ומונחים מוסכמים נאכפים.
- תרגום מכונה ו-AI: טיוטה ראשונה מ-DeepL, מ-Google או ממודל שפה גדול.
- Workflow: הקצאת שפות, סקירה, אישור, מעקב אחר ההתקדמות לכל locale.
- בדיקות איכות: placeholders חסרים, מגבלות אורך, מונחים לא עקביים.
- מסירה: קבצים ב-repo, או עדכוני over-the-air דרך CDN לאפליקציות מובייל.

## איך מערכות TMS מתמחרות

שלושה מונים, לרוב בשילוב:

| מונה            | מה נספר                                           | דוגמה                                                  |
| :-------------- | :------------------------------------------------ | :----------------------------------------------------- |
| Hosted words    | מילות מקור כפול שפות היעד, כל עוד הן מאוחסנות     | Crowdin: ‏500 מילים ב-10 שפות צורכות 5,000 hosted words |
| Processed words | כל מילה שנוצרה או עודכנה, על ידי אדם, ייבוא או AI | Lokalise: מעבר AI על טקסט שהשתנה נספר שוב              |
| מושבים          | אנשים עם גישה, לפעמים לפי תפקיד                   | מושבי מפתח, מתרגם וסוקר במחירים שונים                  |

מעבר לפלטפורמה, חלק מהספקים מוכרים תרגום אנושי לפי מילה. Phrase מציגה תרגום מקצועי החל מ-0.06 דולר למילה.

כדי להשוות מחירים, הקרינו אותם על הצמיחה שלכם: ה-hosted words עולות עם כל locale חדש, ה-processed words עם כל עריכה (כולל עריכות של AI), והמושבים יחד עם הצוות.

## מפת מערכות ה-TMS

המחירים נלקחו מעמוד התמחור של כל ספק ב-10 בדצמבר 2026.

| TMS      | רישיון                                    | אירוח עצמי          | בסיס התמחור                                |
| :------- | :---------------------------------------- | :------------------ | :----------------------------------------- |
| Crowdin  | קנייני                                    | לא                  | Hosted words, ‏Pro מ-75$ לחודש (שנתי)       |
| Lokalise | קנייני                                    | לא                  | Processed words, מ-149$ לחודש              |
| Phrase   | קנייני                                    | לא                  | תוכניות פלטפורמה, ועוד תרגום לפי מילה      |
| Locize   | קנייני, מבית צוות i18next                 | לא                  | מילים ושפות, תוכנית חינמית ואז מ-7$ לחודש  |
| Tolgee   | Open core: ‏Apache-2.0 ועוד רישיון EE      | כן                  | ענן מ-59 אירו לחודש (שנתי), מפתח רישיון EE |
| Weblate  | GPL-3.0                                   | כן                  | אירוח עצמי בחינם, אירוח מנוהל בתשלום       |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | כן, ללא מגבלת שימוש | אירוח עצמי בחינם, תוכניות ענן              |

כמה ספקי TMS מממנים גם ספריות i18n. ה-README של i18next מציג את Locize כשירות הרשמי של יוצריו. Crowdin נתנה חסות ל-`next-intl`, ל-Lingui ול-`vue-i18n`. Paraglide הצטרפה ל-General Translation בנובמבר 2026. לספרייה שממומנת על ידי פלטפורמה שגובה לפי מילה אין הרבה סיבות להפוך את התרגום בתוך ה-repo שלכם לחינמי.

## מערכות TMS בקוד פתוח

אם הפלטפורמה צריכה להיות בבעלותכם, בדקו את שלוש אלה:

- Weblate היא קוד פתוח מלא תחת GPL וקוראת את רוב פורמטי הקבצים. זו החלופה בקוד פתוח הקרובה ביותר ל-TMS מתארח קלאסי, כולל זיכרון תרגום.
- Tolgee בנויה במודל open core. רוב הקוד תחת Apache-2.0, אבל הבינאריים הרשמיים כוללים מודולי enterprise ברישיון נפרד, שנפתחים באמצעות מפתח.
- Intlayer תחת MIT (Studio: Apache 2.0 + Commons Clause) מקצה לקצה: ספרייה, CLI, עורך ויזואלי, backend של ה-CMS ודשבורד. במצב אירוח עצמי אין ל-backend מגבלת מושבים, מילים או פרויקטים, וה-AI רץ דרך הספק שלכם. היא מכוונת רק ל-frameworks של JavaScript, ואין בה זיכרון תרגום.

- [מדריך האירוח העצמי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)

## האם אתם עדיין צריכים TMS?

<iframe title="הכול על i18n: המדריך המלא לבינאום ווב" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

TMS מניח קטלוג מרכזי אחד לכל locale, שנערך מחוץ לקוד על ידי אנשים שלא משתמשים ב-Git. כשזה המצב, זה הכלי הנכון.

כנראה שאתם צריכים אחד אם:

- מתרגמים או סוכנויות עושים את רוב העבודה, וצריכים זיכרון תרגום ומילוני מונחים;
- המוצר פרוס על כמה פלטפורמות: ווב, iOS ו-Android נייטיב, מיילים מה-backend, מסמכים;
- בדיקה משפטית או של המותג חייבת לאשר כל סטרינג לפני ה-release.

כנראה שאפשר לוותר עליו אם:

- המפתחים כותבים את הטקסטים וסוקרים את התרגומים ב-pull requests;
- מודל AI מפיק את הטיוטה הראשונה של כל locale;
- האפליקציה בנויה עם framework אחד של JavaScript.

במקרה השני, המשימות של ה-TMS עוברות לתוך ה-repo. התוכן יושב ליד הקומפוננטה, ה-CLI ממלא locales חסרים עם מפתח ה-AI שלכם, ה-CI נכשל כשחסר תרגום, ועורך ויזואלי או CMS משרתים את מי שלא כותב קוד. סביב המבנה הזה בנוי [Intlayer TMS](https://intlayer.org/tms).

- [Intlayer TMS](https://intlayer.org/tms)
- [אוטומציה של תרגומים ב-CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_in_ci_cd_pipelines.md)
- [i18n לפי קומפוננטה או מרוכז](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/per-component_vs_centralized_i18n.md)

## שאלות נפוצות

<FAQ>

<Question title="מה ההבדל בין TMS לכלי CAT?">

כלי CAT (תרגום בעזרת מחשב) הוא העורך שבו המתרגם עובד, עם זיכרון תרגום והצעות מונחים. TMS מנהל את כל הזרימה סביבו: פרויקטים, קבצים, אנשים, דדליינים ומסירה. רוב מערכות ה-TMS המודרניות כוללות עורך CAT.

</Question>

<Question title="מה ההבדל בין TMS ל-CMS?">

CMS מנהל תוכן: עמודים, מאמרים, נתוני מוצר, בדרך כלל קודם בשפה אחת. TMS מנהל את התרגום של תוכן שנמצא במקום אחר. מערכות CMS מסוג headless עם לוקליזציה מובנית, כמו Intlayer Studio, מטשטשות את הגבול הזה עבור תוכן של אפליקציות.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)

</Question>

<Question title="האם יש מערכת לניהול תרגומים בחינם?">

Weblate ו-Intlayer חינמיות באירוח עצמי, ללא מגבלת שימוש. גרסת האירוח העצמי של Tolgee חינמית בחלק שתחת Apache-2.0. Crowdin חינמית לפרויקטי קוד פתוח ציבוריים, ולכמה מערכות TMS מתארחות יש תוכנית חינמית קטנה.

</Question>

<Question title="איזו מערכת TMS הכי מתאימה למפתחים?">

זה תלוי במי שמתרגם. אם מתרגמים, בחרו את ה-TMS עם האינטגרציה הטובה ביותר ל-Git עבור ה-stack שלכם ועם מונה שמתאים לקצב ה-releases שלכם. אם המפתחים וה-AI, ספרייה עם תרגום AI בתוך ה-CLI מבטלת לגמרי את שלב הסנכרון. [עמודי החלופות](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/crowdin.md) משווים בין האפשרויות העיקריות.

- [עמודי החלופות](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## לקריאה נוספת

- [חלופה ל-Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/crowdin.md)
- [חלופה ל-Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/Lokalise.md)
- [חלופה ל-Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/l10n_platform_alternative/phrase.md)
- [כלי לוקליזציה לתוכנה עבור אפליקציות JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/software_localization_tools.md)
- [מהו בינאום](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/what_is_internationalization.md)
