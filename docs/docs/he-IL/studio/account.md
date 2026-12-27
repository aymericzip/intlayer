---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "ניהול החשבון ב-Intlayer Studio: סיסמה, 2FA ומחיקה"
description: "שנו את השם, האווטאר או הסיסמה ב-Intlayer Studio, הפעילו אימות דו-שלבי, הוסיפו passkey, חברו את GitHub או מחקו את החשבון."
keywords:
  - חשבון
  - פרופיל
  - סיסמה
  - אימות דו-שלבי
  - Passkey
  - מחיקת חשבון
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# ניהול החשבון ב-Intlayer Studio

כל ההגדרות האישיות נמצאות בדף אחד.

**איפה:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile), או לחצו על כתובת האימייל בתחתית סרגל הצד ואז על **מעבר לפרופיל**.

## תוכן עניינים

<TOC/>

## שינוי השם או האווטאר

- **שם**: לחצו על **עריכת פרופיל**.
- **אווטאר**: לחצו על התמונה הנוכחית ובחרו קובץ JPEG, ‏PNG, ‏WebP או GIF.

<StudioView page="profile" highlight="rename" />

## שינוי או איפוס הסיסמה

- **אתם יודעים את הסיסמה**: לחצו על **שינוי סיסמה** בפרופיל, או פתחו את [/auth/password/change](https://studio.intlayer.org/auth/password/change). סמנו **התנתקות מהמכשירים האחרים שלי** כדי לסגור את הסשנים האחרים.
- **עדיין אין לכם סיסמה**, כי נרשמתם עם GitHub, ‏Google או ספק אחר: אותו דף שולח לכם באימייל קישור להגדרת סיסמה.
- **שכחתם אותה**: פתחו את [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) והזינו את האימייל. אם הקישור פג, הדף מציע קישור חדש.

## הפעלת אימות דו-שלבי

1. תחת **אימות דו-שלבי**, לחצו על **הפעלת אימות דו-שלבי** והזינו את הסיסמה.
2. סרקו את קוד ה-QR באפליקציית האימות, או העתיקו אליה את המפתח, והזינו את הקוד בן 6 הספרות.
3. שמרו את קודי הגיבוי במקום בטוח. אם תאבדו את המכשיר, לחצו על **שימוש בקוד גיבוי** בזמן ההתחברות.

<StudioView page="profile" highlight="two-factor" />

## הוספת passkey

תחת **Passkeys**, הוסיפו passkey כדי להתחבר עם טביעת אצבע, זיהוי פנים או מפתח אבטחה במקום סיסמה.

## חיבור GitHub, ‏GitLab או חשבון אחר

תחת **חשבונות מקושרים**, לחצו על **חיבור** ליד הספק: Google, ‏GitHub, ‏GitLab, ‏Atlassian, ‏Codeberg, ‏Gitee, ‏LinkedIn או Microsoft.

כדי לקשר מאגר לפרויקט, ראו [חיבור מאגר Git](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/projects.md#חיבור-מאגר-git).

## שימוש בכמה חשבונות

לחצו על כתובת האימייל בתחתית סרגל הצד ואז על **הוספת חשבון נוסף**. מאותו תפריט אפשר לעבור בין חשבונות ולהתנתק מכל אחד מהם.

## מחיקת החשבון

> [!WARNING]
> אי אפשר לבטל את הפעולה. תוסרו גם מכל ארגון ופרויקט.

הארגונים והפרויקטים שלכם לא נמחקים עם החשבון. אם אתם המנהלים היחידים של ארגון, קודם [קדמו חבר אחר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/members.md#שינוי-תפקיד) או [מחקו את הארגון](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/organization.md#מחיקת-ארגון). אחרת אף אחד לא יוכל לנהל אותו.

1. פתחו את [הפרופיל שלכם](https://studio.intlayer.org/profile) וגללו אל האזור המסוכן בתחתית.
2. לחצו על **מחיקת חשבון**.
3. הקלידו את כתובת האימייל, ואז החזיקו את הכפתור כדי לאשר.

<StudioView page="profile" highlight="delete" />

## קישורים שימושיים

- [איפה למצוא הכול ב-Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/navigation.md)
- [חברים ותפקידים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/members.md)
