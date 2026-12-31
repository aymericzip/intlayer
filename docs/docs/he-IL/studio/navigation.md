---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "ניווט ב-Intlayer Studio: איפה נמצאים כל דף והגדרה"
description: "מצאו את ה-URL המתאים ב-Intlayer Studio לכל משימה: יצירת מפתח גישה, הוספת חברים, ניהול מילונים, החלפת סביבה, שינוי תוכנית או מחיקת החשבון."
keywords:
  - Intlayer Studio
  - ניווט
  - Dashboard
  - מפתחות גישה
  - חברים
  - מילונים
  - הגדרות חשבון
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# ניווט ב-Intlayer Studio

ה-URL הישיר לכל משימה ב-[Intlayer Studio](https://studio.intlayer.org).

באירוח עצמי? החליפו את `https://studio.intlayer.org` בכתובת שלכם. הנתיבים זהים.

## תוכן עניינים

<TOC/>

## לפני שמתחילים: ארגון, פרויקט, סביבה

ל-Studio יש שלוש רמות:

- **ארגון** מכיל את החברים, התוכנית והפרויקטים.
- **פרויקט** מכיל את התוכן, מפתחות הגישה והתצורה של אפליקציה אחת.
- **סביבה** (`production`, `staging`…) מחזיקה גרסה משלה של התוכן של פרויקט.

כתובות ה-URL של Studio לא מכילות את שם הפרויקט. **כל דף מציג את הארגון, הפרויקט והסביבה שנבחרו בסרגל העליון**: אם קישור פותח תוכן לא נכון, בדקו אותם קודם.

<StudioView page="overview" highlight="projects" />

## מציאת דף לפי משימה

### חשבון

| אני רוצה…                        | עברו אל                                                                         |
| -------------------------------- | ------------------------------------------------------------------------------- |
| להתחבר                           | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| ליצור חשבון                      | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| לאפס סיסמה שנשכחה                | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| לשנות שם, אווטאר או סיסמה        | [/profile](https://studio.intlayer.org/profile)                                 |
| להפעיל 2FA או להוסיף passkey     | [/profile](https://studio.intlayer.org/profile)                                 |
| לחבר את GitHub, ‏GitLab או Google | [/profile](https://studio.intlayer.org/profile), **חשבונות מקושרים**            |
| למחוק את החשבון                  | [/profile](https://studio.intlayer.org/profile), **מחיקת חשבון** בתחתית         |

ראו [ניהול החשבון](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/account.md).

### פרויקט

| אני רוצה…                              | עברו אל                                                                       |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| ליצור, לפתוח או לשנות שם של פרויקט     | [/projects](https://studio.intlayer.org/projects)                             |
| ליצור, לרענן או למחוק מפתח גישה        | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| להוסיף חבר לפרויקט ולהגביל את גישתו    | [/projects#members](https://studio.intlayer.org/projects#members)             |
| לשנות את השפות או את URL האפליקציה     | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| ליצור, להעביר או למחוק סביבה           | [/projects#general](https://studio.intlayer.org/projects#general)             |
| להשתמש במפתח AI משלי, להפעיל auto-fill | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| לחבר מאגר Git, ‏CI או webhooks          | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| לראות שימוש יומי ב-AI ואחסון           | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| למחוק פרויקט                           | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

ראו [ניהול פרויקטים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/projects.md) ו[מפתחות גישה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/access_keys.md).

### ארגון

| אני רוצה…                        | עברו אל                                                                           |
| -------------------------------- | --------------------------------------------------------------------------------- |
| לשנות את שם הארגון               | [/organization#general](https://studio.intlayer.org/organization#general)         |
| להזמין או להסיר חבר, לשנות תפקיד | [/organization#members](https://studio.intlayer.org/organization#members)         |
| לשנות תוכנית, לראות חשבוניות     | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| לראות קרדיטים של AI ואחסון       | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| להגדיר SSO                       | [/organization#security](https://studio.intlayer.org/organization#security)       |
| לשלוח אימיילים מספק משלי         | [/organization#email](https://studio.intlayer.org/organization#email)             |
| למחוק את הארגון                  | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

ראו [חברים ותפקידים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/members.md) ו[ניהול הארגון](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/organization.md).

### תוכן

| אני רוצה…                               | עברו אל                                               |
| --------------------------------------- | ----------------------------------------------------- |
| לראות את התקדמות התרגום                 | [/](https://studio.intlayer.org), הדף **סקירה כללית** |
| ליצור, לערוך או למחוק מילון             | [/dictionary](https://studio.intlayer.org/dictionary) |
| לפתוח מילון אחד                         | `/dictionary/<dictionary-key>`                        |
| לתרגם כמה מילונים זה לצד זה             | [/translate](https://studio.intlayer.org/translate)   |
| לערוך תוכן ישירות באתר                  | [/editor](https://studio.intlayer.org/editor)         |
| לנהל אוספים                             | [/collection](https://studio.intlayer.org/collection) |
| לנהל וריאנטים                           | [/variants](https://studio.intlayer.org/variants)     |
| לתת ל-AI הנחיות באמצעות תגיות           | [/tags](https://studio.intlayer.org/tags)             |
| להגדיר את מילון המונחים שה-AI פועל לפיו | [/glossary](https://studio.intlayer.org/glossary)     |
| להעלות תמונות                           | [/assets](https://studio.intlayer.org/assets)         |
| לעיין בטבלאות וברשומות                  | [/database](https://studio.intlayer.org/database)     |
| לייבא או לייצא רשומות                   | `/database/<table>`                                   |
| לייבא או לייצא כל רשימה אחרת ב-JSON     | **ייבוא JSON** ו-**ייצוא JSON** בסרגל הכלים שלה       |
| לקרוא את הסכמה של טבלה                  | `/database/<table>/schema`                            |
| לרוקן או למחוק טבלה                     | `/database/<table>/settings`                          |

ראו [ניהול תוכן](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/content.md) ו-[Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_database.md).

### שחרור ומדידה

| אני רוצה…                       | עברו אל                                                                     | מדריך                                                                                                         |
| ------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| להפעיל או לכבות feature flag    | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/feature_flags.md)            |
| לראות או להתחיל בדיקת A/B       | [/experiments](https://studio.intlayer.org/experiments)                     | [בדיקות A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/ab_testing.md)                  |
| ליצור בדיקת A/B                 | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [בדיקות A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/ab_testing.md)                  |
| לראות מבקרים, דפים ושפות        | [/analytics](https://studio.intlayer.org/analytics)                         | [אנליטיקה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/analytics.md)                     |
| לראות יעדים שנשלחו עם `track()` | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [אנליטיקה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/analytics.md)                     |
| לבנות משפך המרה                 | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [אנליטיקה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/analytics.md#משפכים)              |
| למחוק את נתוני האנליטיקה        | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [אנליטיקה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/analytics.md#מחיקת-הנתונים)       |
| לאפס את התוצאות של מבחן A/B     | `/experiments/<experiment-key>/setup`                                       | [בדיקות A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/ab_testing.md#שינוי-ניסוי-פעיל) |
| לסרוק את האתר לבעיות i18n SEO   | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                               |
| לערוך את מאגר GitHub אונליין    | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                               |

## התמצאות בממשק

### סרגל עליון

- **תפריטי ארגון, פרויקט וסביבה**: עברו ביניהם, או צרו ארגון או פרויקט. תפריט הסביבה נפתח רק אם לפרויקט יש כמה סביבות.
- **תפריט האפליקציות**: מופיע כאשר `auth.applicationURL` מכיל כמה כתובות. הוא בוחר את הכתובת שהעורך החזותי, הסורק וקישור הביקור פותחים. ל-Analytics יש סינון דומיינים משלו.
- **חיפוש** (`Ctrl + K` או `⌘ K`): פותח כל דף, מילון, טבלה במסד הנתונים או תגית, ומשנה את ערכת הנושא.
- **טבעת השימוש**: קרדיטים של AI ואחסון שנשארו.
- **עוזר AI**: עונה על שאלות על הפרויקט ויכול לבצע שינויים, שאותם אתם מאשרים קודם.

לחצו על סמל המידע ליד כותרת הדף (**על העמוד הזה**) כדי לראות למה הדף משמש ולפתוח את המדריך שלו.

השפה וערכת הנושא של Studio נמצאות בתחתית הדף.

<StudioView page="assistant" />

### סרגל צד

סרגל הצד מקבץ את הדפים תחת **תוכן**, **פיתוח**, **תובנות** ו**הגדרות**.

- לחצו על **חזרה לכל הפרויקטים** כדי לצאת מהפרויקט הנוכחי ולראות את הרשימה. משם, **חזרה לכל הארגונים** מציג את הארגונים שלכם.
- לחצו על כתובת האימייל בתחתית כדי לפתוח את הפרופיל, להוסיף חשבון נוסף או להתנתק.
- העבירו את העכבר מעל דף של מילון, תגית, טבלה או עורך ופתחו **פעולות נוספות** כדי להצמיד אותו או לשנות את שמו. גררו פריטים כדי לשנות את הסדר.
- פתחו מילון, תגית, טבלה או רשומה במסד הנתונים ולחצו על סמל הנעץ (**הצמדה לסרגל הצד**) כדי להשאיר אותם בסרגל הצד.
- לחצו `Alt + ←` כדי לכווץ את סרגל הצד.

<StudioView page="dictionary" />

### הצגת אזור מוסתר

מוסתרים כברירת מחדל:

| אזור                                         | איך להציג אותו                                                                                                                                          |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| מסד נתונים, וריאנטים, דגלי תכונות, מבחני A/B | מוצגים מרגע שהם מוצהרים בתצורה ששלחתם ב-push. כדי להציג אותם קודם, לחצו על סמל ההגדרות (**מקטעים גלויים**).                                             |
| אוספים, תגיות                                | מוצגים מרגע שמילון משתמש בהם. כדי להציג אותם קודם, השתמשו ב**מקטעים גלויים**.                                                                           |
| מילון מונחים                                 | תמיד מוסתר בהתחלה. כדי להציג אותו, השתמשו ב**מקטעים גלויים**.                                                                                           |
| עורך                                         | מוצג מרגע ש-`editor.enabled` הוא `true` בתצורה ששלחתם ב-push. כדי להציג אותו קודם, השתמשו ב**מקטעים גלויים**.                                           |
| IDE                                          | מוצג מרגע שמאגר GitHub מחובר ב-[/projects#repository](https://studio.intlayer.org/projects#repository). כדי להציג אותו קודם, השתמשו ב**מקטעים גלויים**. |
| נכסים                                        | מוצג מרגע שלפרויקט יש נכס. כדי להעלות את הראשון, השתמשו ב**מקטעים גלויים**.                                                                             |
| סורק                                         | מוצג מרגע שכתובת האפליקציה של הפרויקט ציבורית. אי אפשר לסרוק כתובת `localhost`.                                                                         |
| אנליטיקה                                     | מוצג מרגע ש-`@intlayer/analytics` מופעל בתצורה ששלחתם ב-push, או שנאספים ביקורים. כדי להציג אותו קודם, השתמשו ב**מקטעים גלויים**.                       |

**מילונים** ו**תרגום** מוצגים כברירת מחדל. כדי להסתיר אחד מהם, בטלו את הסימון שלו ב**מקטעים גלויים**.

הריצו `npx intlayer config push` כדי לעדכן את ברירות המחדל האלה מתוך `intlayer.config.ts`. עדיין אפשר לסמן כל אזור או לבטל את הסימון שלו ב**מקטעים גלויים**: הדפדפן זוכר את הבחירות שלכם, עד ש-push משנה את ברירות המחדל.

גם התפקיד שלכם יכול להסתיר אזור: מסד נתונים, דגלי תכונות ומבחני A/B דורשים את הרשאת הקריאה המתאימה.

## שאלות נפוצות

<FAQ>

<Question title="למה /projects פותח את ההגדרות של פרויקט אחד במקום את הרשימה?">

פרויקט מסוים נבחר. לחצו על **חזרה לכל הפרויקטים** בראש סרגל הצד כדי לראות את הרשימה.

</Question>
<Question title="למה אני מגיע לדף הפרויקט או הארגון כשאני פותח קישור?">

הדף צריך פרויקט, ואף פרויקט לא נבחר. בחרו ארגון, אחר כך פרויקט, ופתחו שוב את הקישור.

</Question>
<Question title="למה כפתור מושבת או אזור חסר?">

התפקיד שלכם לא מאפשר את הפעולה. מחיקת פרויקט, למשל, מוצגת רק למנהלי הפרויקט. ראו [חברים ותפקידים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/members.md).

</Question>

</FAQ>
