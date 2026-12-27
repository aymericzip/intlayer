---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "ניהול הארגון ב-Intlayer Studio: תוכנית, חיוב ו-SSO"
description: "שנו את התוכנית ב-Intlayer Studio, מצאו את החשבוניות, עקבו אחר קרדיטים של AI ואחסון, הגדירו SSO או שירות דואר מותאם אישית ומחקו ארגון."
keywords:
  - ארגון
  - חיוב
  - תוכנית
  - חשבוניות
  - קרדיטים של AI
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# ניהול הארגון ב-Intlayer Studio

ארגון מרכז את החברים, הפרויקטים והתוכנית שלכם. רק מנהלי הארגון יכולים לשנות את ההגדרות שלו.

**איפה:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). הסעיפים שלו מופיעים בסרגל הצד כשפותחים את הדף.

## תוכן עניינים

<TOC/>

## יצירה או החלפה של ארגון

פתחו את תפריט הארגון בסרגל העליון. בחרו ארגון אחר, או לחצו על **יצירת ארגון חדש**. שם כמו `my-company` הופך ל-**My Company**.

כדי לשנות את שם הארגון הנוכחי, פתחו את [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## שינוי תוכנית ומציאת חשבוניות

**איפה:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **שדרוג**: פותח את [דף התמחור](https://studio.intlayer.org/pricing).
- **צפייה בחיובים**: מציג את החשבוניות ואת אמצעי התשלום. מופיע אחרי שנרשמתם למנוי.
- **ביטול התוכנית**: מסיים את המנוי.

למופע self-hosted אין תוכנית, ולכן הסעיף הזה מציג רק קרדיטים של AI.

<StudioView page="organization#plan" highlight="upgrade" />

## מעקב אחר קרדיטים של AI ואחסון

- [/organization#plan](https://studio.intlayer.org/organization#plan): הקרדיטים שנוצלו החודש והאחסון של הארגון.
- [/projects#usage](https://studio.intlayer.org/projects#usage): שימוש ב-AI לפי יום. מנהלי הארגון יכולים להעביר את התצוגה מ**פרויקט** ל**ארגון**. ראו [מעקב אחר השימוש בפרויקט](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/projects.md#מעקב-אחר-השימוש-בפרויקט).
- **שימוש אישי** מציג את ספק ה-AI, המודל והמפתח של הפרויקט הנוכחי, מרגע שיש לו מפתח משלו. מנהל פרויקט יכול ללחוץ על העיפרון ליד **מודל** כדי לשנות אותו.
- הטבעת בסרגל העליון מציגה כמה נשאר.

כשכל הקרדיטים נוצלו, תכונות ה-AI נעצרות עד לאיפוס החודשי. כדי להמשיך, שדרגו את התוכנית או [השתמשו במפתח AI משלכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/projects.md#הגדרת-ai-ו-auto-fill).

## הגדרת SSO

**איפה:** [/organization#security](https://studio.intlayer.org/organization#security)

1. הפעילו את **הפעלת SSO** ובחרו את סוג הספק: OIDC או SAML.
2. הזינו את דומייני האימייל של החברה. משתמשים מהדומיינים האלה יצטרכו להתחבר עם SSO.
3. הזינו את פרטי ספק הזהויות: issuer URL, ‏client ID ו-client secret עבור OIDC, או entity ID, ‏SSO URL ותעודה עבור SAML.
4. לחצו על **שמירת תצורת ה-SSO**.

## שליחת אימיילים מספק משלכם

**איפה:** [/organization#email](https://studio.intlayer.org/organization#email)

הפעילו את **שימוש בשירות דואר מותאם אישית** כדי לשלוח הזמנות והתראות דרך SMTP או Resend במקום שירות הדואר של Intlayer.

## מחיקת ארגון

> [!WARNING]
> אי אפשר לבטל את הפעולה. החשבונות של החברים נשמרים.

1. [מחקו קודם כל פרויקט](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/projects.md#מחיקת-פרויקט) של הארגון. אי אפשר למחוק ארגון שעדיין יש בו פרויקטים.
2. פתחו את [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), לחצו על **מחיקת ארגון**, ואז החזיקו את הכפתור כדי לאשר.

<StudioView page="organization#danger-zone" highlight="delete" />

## קישורים שימושיים

- [איפה למצוא הכול ב-Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/navigation.md)
- [חברים ותפקידים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/members.md)
- [אירוח עצמי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md)
