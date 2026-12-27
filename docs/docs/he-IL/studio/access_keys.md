---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "מפתחות גישה: יצירה וניהול של פרטי הגישה ל-Intlayer Studio"
description: "צרו מפתח גישה ל-Intlayer Studio, קבלו client ID ו-client secret, בחרו את ההרשאות שלו, ואז רעננו או מחקו אותו."
keywords:
  - מפתח גישה
  - Client ID
  - Client secret
  - API key
  - הרשאות
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# מפתחות גישה של Intlayer Studio

מפתח גישה הוא **client ID** ו-**client secret** שמחברים את האפליקציה, ה-CLI או ה-CI שלכם לפרויקט ב-Studio.

**איפה:** [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys), כשהפרויקט נבחר.

## תוכן עניינים

<TOC/>

## יצירת מפתח גישה

> הדרך המהירה ביותר: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/login.md) פותח את Studio ונותן לכם את פרטי הגישה.

באופן ידני:

<Steps>
<Step number={1} title="פתחו את מפתחות הגישה">

בחרו את הפרויקט, פתחו את [פרויקט > מפתחות גישה](https://studio.intlayer.org/projects#access-keys) ולחצו על **יצירת מפתח גישה**.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="תנו שם וקבעו מגבלות">

- **שם**: מפתח אחד לכל שימוש (`local`, `ci`, `production`) מקל על הטיפול בדליפה.
- **פג תוקף ב**: מיום אחד עד 3 שנים, תאריך מותאם אישית או ללא תפוגה.
- **הרשאות**: ראו [בחירת ההרשאות](#בחירת-ההרשאות).
- **היקף סביבות** ו**היקף שפות**: מגבילים את המפתח לחלק מהסביבות או מהשפות. כל אפשרות מופיעה רק אם יש בפרויקט יותר מאחת. מפתח שמוגבל לחלק מהשפות [לא יכול לכתוב מילונים](#בחירת-ההרשאות).
- **כתובות IP מורשות** (אופציונלי): ראו [הגבלת כתובות IP](#הגבלת-כתובות-ip).

</Step>
<Step number={3} title="העתיקו את פרטי הגישה">

העתיקו את ה-client ID ואת ה-client secret לקובץ `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="השתמשו בהם בהגדרות">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> ה-client secret יכול לתת גישת כתיבה לתוכן שלכם. שמרו אותו בשרת, לעולם אל תעשו לו commit ואל תחשפו אותו לדפדפן.

## בחירת ההרשאות

אפשר לתת למפתח רק הרשאות שיש לכם בעצמכם.

מפתח שמוגבל לחלק מהשפות יכול לקרוא מילונים אך לא לכתוב אותם, כי `intlayer push` שולח את כל השפות בבת אחת. זה נכון גם למפתחות של חבר שמוגבל לחלק מהשפות.

| קטגוריה    | הרשאה           | מסומן כברירת מחדל     | נדרש כדי                                                                                                                                    |
| ---------- | --------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| תוכן       | **מילונים**     | כן                    | לבצע push ו-pull למילונים                                                                                                                   |
| מסד נתונים | **טבלאות**      | לא                    | לקרוא טבלאות של [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_database.md) או לבצע להן push |
| מסד נתונים | **רשומות**      | לא                    | לקרוא או לכתוב רשומות                                                                                                                       |
| פיתוח      | **דגלי תכונות** | **קריאה** ו **כתיבה** | לקרוא [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/feature_flags.md) ולבצע להם push                     |
| תובנות     | **אנליטיקה**    | לא                    | לקרוא אנליטיקה, למשל עם [שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md)                           |
| הגדרות     | **פרויקט**      | כן                    | לבצע push להגדרות שלכם                                                                                                                      |

הקטגוריות **מסד נתונים**, **פיתוח** ו**תובנות** תואמות לסרגל הצד: אם האזור מוסתר שם, לחצו על **הצגת אפשרויות נוספות** כדי להציג את ההרשאות שלו. הרשאות שכבר מסומנות בקטגוריה מוסתרת מופיעות מתחת לכפתור.

## הגבלת כתובות IP

המגבלה הזאת אופציונלית: כברירת מחדל, מפתח עובד מכל כתובת. כדי להגדיר אותה, הזינו בשדה **כתובות IP מורשות** כתובת IPv4 או IPv6 אחת, או טווח CIDR אחד, בכל שורה:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

בקשות מכל כתובת אחרת נדחות עם השגיאה `ACCESS_KEY_IP_NOT_ALLOWED`, גם עם secret תקין.

- השתמשו בה עבור לקוחות עם כתובת יוצאת קבועה, כמו שרת production. הכתובת של רוב ה-runners של CI ושל חיבורים ביתיים משתנה.
- אם לשרת שלכם יש גם כתובת IPv6, הוסיפו גם אותה.
- הכתובות נקבעות בעת יצירת המפתח. כדי לשנות אותן, צרו מפתח חדש.
- שרת ה-MCP המתארח קורא ל-Studio מהכתובת שלו, ולכן מפתח מוגבל לא עובד איתו.

## מי יכול להשתמש במפתח

מפתח פועל בשם החבר שיצר אותו. רק החבר הזה יכול לראות את ה-client secret, לרענן את המפתח או למחוק אותו. חברי הפרויקט האחרים, כולל מנהלים, רואים את השם, ההרשאות ו-secret מוסתר.

## רענון מפתח

לחצו על **רענון** במפתח כדי ליצור client secret חדש. ה-secret הישן והסשנים שנפתחו איתו מפסיקים לעבוד מיד, לכן עדכנו כל מקום שמשתמש בו. ה-client ID לא משתנה.

<StudioView page="projects#access-keys" highlight="refresh" />

## מחיקת מפתח

לחצו על **מחיקה** במפתח, ואז החזיקו את הכפתור כדי לאשר. אי אפשר לבטל את הפעולה: אפליקציות שמשתמשות במפתח מאבדות את הגישה ל-Studio.

## שאלות נפוצות

<FAQ>

<Question title="למה ה-client secret מוסתר מאחורי כוכביות?">

חבר אחר יצר את המפתח, או שאין לכם גישת כתיבה לפרויקט. רק יוצר המפתח רואה את ה-secret המלא. צרו מפתח משלכם.

</Question>
<Question title="למה כפתור היצירה מושבת?">

נדרשת גישת כתיבה לפרויקט. בקשו ממנהל הפרויקט לשנות את התפקיד שלכם תחת [פרויקט > חברים](https://studio.intlayer.org/projects#members).

</Question>
<Question title="למה intlayer push נכשל עם שגיאת הרשאה?">

ייתכן שהמפתח מוגבל לחלק מהשפות, או שייך לחבר שמוגבל כך. צרו מפתח ללא הגבלת שפה, מחשבון שיש לו גישה לכל השפות.

</Question>
<Question title="למה מתקבלת השגיאה ACCESS_KEY_IP_NOT_ALLOWED?">

המפתח מוגבל לחלק מכתובות ה-IP והבקשה שלכם מגיעה מכתובת אחרת. בדקו את הכתובת היוצאת של השרת, ואז צרו מפתח שמאשר אותה.

</Question>
<Question title="ה-secret שלי דלף. מה לעשות?">

רעננו את המפתח, או מחקו אותו אם שום דבר כבר לא משתמש בו, ואז עדכנו את משתני הסביבה.

</Question>

</FAQ>

## קישורים שימושיים

- [איפה למצוא הכול ב-Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/navigation.md)
- [חברים ותפקידים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/login.md)
- [הגדרות אימות](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md#הגדרות-אימות-(auth)>)
