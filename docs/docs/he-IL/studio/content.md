---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "ניהול תוכן ב-Intlayer Studio: מילונים ותרגומים"
description: "צרו, ערכו, תרגמו, מזגו ומחקו מילונים ב-Intlayer Studio, ערכו תוכן ישירות באתר, וארגנו אותו עם תגיות, אוספים ווריאנטים."
keywords:
  - מילונים
  - תרגומים
  - ניהול תוכן
  - עורך ויזואלי
  - תגיות
  - אוספים
  - וריאנטים
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# ניהול תוכן ב-Intlayer Studio

התוכן נמצא במילונים. אפשר לערוך אותם מתוך רשימה, לתרגם אותם זה לצד זה, או לערוך אותם ישירות באתר.

| דף                                                    | למה הוא משמש                       |
| ----------------------------------------------------- | ---------------------------------- |
| [/](https://studio.intlayer.org)                      | לראות את התקדמות התרגום ומה חסר    |
| [/dictionary](https://studio.intlayer.org/dictionary) | למצוא, ליצור, לערוך ולמחוק מילונים |
| [/translate](https://studio.intlayer.org/translate)   | לתרגם כמה מילונים בדף אחד          |
| [/editor](https://studio.intlayer.org/editor)         | לערוך תוכן באתר הפעיל שלכם         |

כל הארבעה משתמשים בסביבה שנבחרה בסרגל העליון. בדקו אותה לפני שאתם עורכים.

> חברי פרויקט יכולים ליצור ולערוך מילונים, אבל רק מנהלים יכולים למחוק אותם. סוקרים עורכים תרגומים, לא את שפת המקור. ראו [חברים ותפקידים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/members.md#תפקידים-בפרויקט).

## תוכן עניינים

<TOC/>

## הוספת מילונים

- **מהקוד**: הריצו [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/push.md).
- **מ-Studio**: פתחו את [/dictionary](https://studio.intlayer.org/dictionary), לחצו על **יצירה** והזינו מפתח. האפליקציה קוראת את המילון לפי המפתח הזה.

<StudioView page="dictionary" highlight="create" />

## עריכת מילון

לחצו על מילון [ברשימה](https://studio.intlayer.org/dictionary), או פתחו את `/dictionary/<dictionary-key>`. בדף יש את הלשוניות האלה:

- **תוכן**: השדות והתרגומים שלהם.
- **פרטים**: כותרת, תיאור, תגיות, מיקום וסוג.
- **מטא-נתונים**: נתונים נוספים כמו slug או תאריך.

ערכו את השדות ולחצו על **שמירת השינויים**. העבירו את העכבר מעל הכפתור כדי לסקור כל שינוי לפני השמירה. **ביטול השינויים** מחזיר לגרסה השמורה.

האתר מציג את התוכן החדש ב-build הבא, או מיד עם [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md).

## תרגום תוכן

- **מילון אחד**: בלשונית **תוכן**, סננו לפי **חסר**, ואז הקלידו את התרגומים או השתמשו בכפתורי ה-AI כדי למלא שורה או עמודה. סקרו את ערכי ה-AI לפני השמירה.
- **כמה מילונים**: פתחו את [/translate](https://studio.intlayer.org/translate), ערכו, ואז לחצו על **שמירת הכל**.
- **אוטומטית**: הפעילו [auto-fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/projects.md#הגדרת-ai-ו-auto-fill). אז מופיע בסרגל העליון הכפתור **סטטוס תרגום**, שמציג את המשימות הרצות.

תרגום ה-AI משתמש ב[קרדיטים של AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/organization.md#מעקב-אחר-קרדיטים-של-ai-ואחסון) של הארגון, אלא אם לפרויקט יש מפתח AI משלו.

<StudioView page="translate" />

## עריכת תוכן באתר

פתחו את [/editor](https://studio.intlayer.org/editor). ‏Studio מציג את האפליקציה שלכם: לחצו לחיצה ארוכה על טקסט, או `Ctrl`/`⌘` + לחיצה, כדי לערוך את המילון שלו.

הדף צריך את ה-URL של האפליקציה ב[תצורת הפרויקט](https://studio.intlayer.org/projects#configuration), ואת החבילה `@intlayer/editor` באפליקציה. ראו את [מדריך ההתקנה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md#התקנת-חבילות-העורך-והאנליטיקס).

<StudioView page="editor" />

## מחיקת מילונים

- **מילון אחד**: פתחו אותו ולחצו על **מחיקת מילון**, ואז החזיקו את הכפתור כדי לאשר.
- **כמה מילונים**: סמנו אותם [ברשימה](https://studio.intlayer.org/dictionary), לחצו על **מחיקה**, ואז החזיקו את הכפתור כדי לאשר.

מחיקת מילון ב-Studio לא מוחקת את קובץ ה-`.content` בקוד.

## מיזוג כפילויות

אם לשני מילונים יש אותו מפתח, מעל [הרשימה](https://studio.intlayer.org/dictionary) מופיע כפתור **מיזוג**. בחרו איזה לשמור: הערכים שלו גוברים, והשני נמחק.

## ארגון עם תגיות, אוספים ווריאנטים

| דף                                                    | למה הוא משמש                                                                                                                                            |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | לקבץ מילונים ולתת ל-AI הנחיות, כמו טון או glossary                                                                                                      |
| [/collection](https://studio.intlayer.org/collection) | לנהל רשימות של פריטים עם מפתח משותף. ראו [אוספים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | לנהל כמה גרסאות של אותו תוכן. ראו [וריאנטים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/variants.md)         |

אפשר להסתיר את הדפים האלה מסרגל הצד. ראו [הצגת אזור מוסתר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/navigation.md#הצגת-אזור-מוסתר).

## העלאת תמונות

פתחו את [/assets](https://studio.intlayer.org/assets), לחצו על **העלאת תמונה**, ואז על **העתקת URL** כדי להשתמש בתמונה בתוכן.

השתמשו בשורת החיפוש כדי למצוא תמונה לפי שם, וב**מצב תצוגה** כדי לעבור בין רשת לרשימה.

### תמונה שונה לכל שפה

בפרויקט רב־לשוני, **שפות** נפתח אחרי כל העלאה. לתמונה קיימת, לחצו על סמל **שפות** בכרטיס שלה. לחצו על **הוספת תמונה** ליד שפה כדי להגדיר את התמונה שלה.

לחצו על **הצגה בגדול** בתמונה כדי לעיין בגרסאות שלה: קודם תמונת ברירת המחדל, אחריה כל שפה, שאותה אפשר להחליף או להסיר משם.

ה-URL שבו אתם משתמשים בתוכן לא משתנה. התמונה נבחרת לפי הסדר הזה:

1. פרמטר החיפוש `locale`: `https://…/image.png?locale=fr`
2. ה-cookie `INTLAYER_LOCALE` של המבקר
3. תמונת ברירת המחדל

`fr-CA` משתמשת בתמונה של `fr` אם אין לה תמונה משלה. אם ה-URL כבר היה בשימוש לפני שהוספתם שפה, מטמונים עשויים להגיש את התמונה הקודמת עד שעה.

> הדפדפן שולח cookie רק לדומיין שעבורו הוגדר. אם האתר שלכם ו-Intlayer API נמצאים בדומיינים שונים (תמיד כך בגרסה המתארחת), הוסיפו `?locale=` ל-URL.

## שאלות נפוצות

<FAQ>

<Question title="למה המילון שלי לא ברשימה?">

בדקו את הפרויקט ואת הסביבה בסרגל העליון, ואחר כך את המסננים של הרשימה. אם המילון קיים רק בקוד, בצעו לו push קודם.

</Question>
<Question title="למה אי אפשר לערוך או לשמור מילון?">

יצירה ועריכה של מילונים דורשות את התפקיד **מנהל** או **חבר** בפרויקט. סוקרים יכולים לערוך רק תרגומים, לא את שפת המקור, וחבר שמוגבל לחלק מהשפות עורך רק אותן. חלק מהשדות הם לקריאה בלבד כי הם מגיעים מהקוד.

</Question>
<Question title="להשתמש במילון או בטבלה במסד נתונים?">

השתמשו במילונים לטקסטים של הממשק, וב[טבלאות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_database.md#מילון-או-טבלה?) לנתונים שלכם, כמו מוצרים או מאמרים.

</Question>

</FAQ>

## קישורים שימושיים

- [איפה למצוא הכול ב-Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/navigation.md)
- [הגדרת Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md)
- [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/feature_flags.md)
