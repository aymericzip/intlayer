---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "מילונים דינמיים: קולקציות ו-Variants"
description: "סקירה של תכונות המילונים הדינמיים של Intlayer, קולקציות ו-variants, לבניית תוכן i18n גמיש המונע בזמן ריצה."
keywords:
  - מילונים דינמיים
  - קולקציות
  - Variants
  - וריאציות
  - Intlayer
  - בינאום
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "הוספת אופטימיזציית build והתנהגות טעינה"
  - version: 9.1.0
    date: 2026-06-26
    changes: "מיזוג רשומות דינמיות לתוך variants, כעת `variant` מקבל מחרוזת או אובייקט"
  - version: 9.0.0
    date: 2026-06-12
    changes: "שחרור תכונת המילונים הדינמיים"
author: aymericzip
---

# מילונים דינמיים (Dynamic Dictionaries)

שני שדות מטא-דאטה ברמה העליונה מאפשרים למפתח להחזיק יותר ממילון סטטי אחד. מצהירים עליהם בקובץ התוכן, ללא פונקציית עטיפה.

| תכונה                                                                                                                          | שדה מטא-דאטה                            | בורר (Selector) ב-`useIntlayer`                 |
| :----------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------- | :---------------------------------------------- |
| [קולקציות (Collections)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/collections.md) | `item: N`                               | `{ item: N }`                                   |
| [וריאציות (Variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/variants.md)       | `variant: "name"` _או_ `variant: { … }` | `{ variant: "name" }` _או_ `{ variant: { … } }` |

שניהם משתלבים עם ארגומנט השפה ותומכים בטעינה עצלה דרך `importMode`.

## מתי להשתמש בכל אחד

- **קולקציות (Collections)**: רשימה סדורה של פריטים המנוהלים בקבצים נפרדים (שאלות נפוצות, פוסטים בבלוג, מוצרים).
- **וריאציות (Variants)**: חלופות תוכן בעלות שם או מבנה מוגדר:
  - וריאציית **מחרוזת** עבור מבחני A/B, באנרים עונתיים או feature flags;
  - וריאציית **אובייקט** עבור רשומות Studio, ניסוח מותאם משתמש, או כל תוכן הממוען באמצעות קבוצת שדות (מה שנקרא בעבר "dynamic records").

> השדה הקודם `meta` לתוכן לפי רשומות הוא כעת חלק מ-`variant`: העבירו **אובייקט** ל-`variant`.

## יישוב אי-בהירות בבורר (Selector Disambiguation)

מפתח יכול להצהיר על שניהם (למשל אוסף שלכל פריט בו יש וריאנט). סדר הפענוח:

```
variant → item
```

לפיכך, `{ variant: "promo" }` על מפתח המשלב variant × item יחזיר כל פריט promo כמערך, והוספת `{ item: 2 }` תצמצם אותו לרשומה בודדת.

## שאלות נפוצות

<FAQ>

<Question title="האם כמה קובצי תוכן יכולים לחלוק את אותו מפתח מילון?">

כן. קבצים רגילים עם אותו `key` ממוזגים למילון אחד, ו-`priority` מחליט איזה ערך מנצח בהתנגשות. הוספת `item` או `variant` שומרת במקום זאת את הקבצים בנפרד: `item` בונה רשימה שקוראים בשלמותה או רשומה אחת בכל פעם, ו-`variant` נותן חלופות שאחת מהן נבחרת.

</Question>

<Question title="איך טוענים תוכן מתורגם לפי ID של מסד נתונים ב-React או Next.js?">

שני השדות עובדים. השתמשו ב-`item: "<record id>"` כשהרשומות יוצרות רשימה, כמו מוצרים או פוסטים, וקראו אחת עם `useIntlayer("products", { item: id })`. השתמשו ב-`variant` מסוג אובייקט כשכמה שדות מזהים רשומה, כמו `{ id, userId }`. ID לא ידוע מחזיר `null`. ראו [collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/collections.md).

</Question>

</FAQ>
