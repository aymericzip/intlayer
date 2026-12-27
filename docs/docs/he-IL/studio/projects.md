---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "ניהול פרויקטים ב-Intlayer Studio: סביבות, Git והגדרות"
description: "צרו פרויקט ב-Intlayer Studio, שנו את השפות ואת כתובת האפליקציה, הוסיפו סביבות, חברו מאגר Git, הגדירו AI ומחקו את הפרויקט."
keywords:
  - פרויקט
  - סביבות
  - מאגר Git
  - תצורה
  - Webhooks
  - Auto-fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# ניהול פרויקטים ב-Intlayer Studio

פרויקט מכיל את התוכן, מפתחות הגישה והתצורה של אפליקציה אחת.

פרויקט אחד לכל אפליקציה שומר על הפרדה בין אנליטיקה, feature flags ומפתחות גישה. פרויקטים יכולים [לשתף מילונים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md#projectids-string).

**איפה:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). הדף מציג את ההגדרות של הפרויקט שנבחר, כשהסעיפים שלהן בסרגל הצד, או את רשימת הפרויקטים אם לא נבחר פרויקט. לחצו על **חזרה לכל הפרויקטים** בסרגל הצד כדי לחזור לרשימה.

## תוכן עניינים

<TOC/>

## מציאת פרויקט

חפשו ברשימה לפי שם, ואז לחצו על פרויקט כדי לפתוח אותו. כדי להחליף פרויקט מדף אחר, פתחו את תפריט הפרויקט בסרגל העליון.

הלוגו ליד השם הוא ה-framework של הפרויקט. ב-TanStack Start זו ספריית ה-UI: ‏React או Solid. ‏Studio מזהה אותו, ומצלם את המסך של הפרויקט, כשמגדירים או משנים את ה-URL של האפליקציה. [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/configuration.md) קורא אותו מ-`package.json` במקום זאת. עד אז, Studio מציג את האות הראשונה של השם.

## יצירת פרויקט

לחצו על **יצירת פרויקט** ברשימה, או פתחו את תפריט הפרויקט בסרגל העליון ולחצו על **יצירת פרויקט חדש**. אחר כך:

- **ייבוא מאגר Git**: ‏Studio מוצא את `intlayer.config` ויוצר ממנו את הפרויקט.
- **התחלה עם פרויקט ריק**: הזינו שם.

שם בסגנון של מאגר הופך לשם קריא: `intlayer-vite-react-template` יוצר את **Intlayer Vite React Template**. כדי לשנות את שם הפרויקט, פתחו את [/projects#general](https://studio.intlayer.org/projects#general).

מספר הפרויקטים תלוי ב[תוכנית](https://studio.intlayer.org/pricing) שלכם. בשלב הבא, [צרו מפתח גישה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/access_keys.md) כדי לחבר את האפליקציה.

## שינוי התצורה

**איפה:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

הסעיף הזה מכיל את השפות, כתובות האפליקציה והגדרות ה-AI של הפרויקט. כדי לעדכן אותם:

- בצעו push מהקוד עם [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/configuration.md).
- כמנהלי פרויקט, השתמשו בכפתורים של הסעיף: **עריכת התצורה**, **העלאת קובץ תצורה** או **ייבוא ממאגר**. הם מופיעים מרגע שיש לפרויקט תצורה.

<StudioView page="projects#configuration" highlight="locales" />

ה[עורך הוויזואלי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/content.md#עריכת-תוכן-באתר) צריך את ה-URL של האפליקציה.

## שימוש בסביבות

**איפה:** [/projects#general](https://studio.intlayer.org/projects#general), תחת **סביבות**

לכל סביבה יש תוכן משלה. `production` תמיד קיימת ואי אפשר למחוק אותה. רק מנהלי הפרויקט יכולים ליצור, להעביר או למחוק סביבה.

- **יצירה**: לחצו על **הוספת סביבה**, הזינו שם כמו `staging` ולחצו על **יצירה**.
- **מעבר**: בחרו אותה ברשימה, או השתמשו בתפריט הסביבה בסרגל העליון.
- **הגדרת URL**: לחצו על סמל העיפרון והזינו את הכתובת שבה האפליקציה רצה, למשל `https://my-app-staging.vercel.app`. אנליטיקה, העורך הוויזואלי ובקשות מהדפדפן עם המפתח הציבורי עובדים אז בדומיין הזה. בלי URL, הסביבה משתמשת בזה של הפרויקט.
- **העתקת תוכן**: לחצו על **העברה**, בחרו מקור ויעד ואז מה להעתיק. **מילוי החסרים בלבד** שומר על התוכן הקיים ביעד, ו**דריסת הכל** מחליף אותו.
- **מחיקה**: לחצו על סמל הפח, ואז החזיקו את הכפתור כדי לאשר. התוכן וההגדרות של הסביבה יאבדו.

ב-CLI, ‏`--env staging` טוען את `.env.staging`:

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` שומר את התצורה בסביבה, כולל `auth.applicationURL`. ההגדרות של הפרויקט לא משתנות.

<StudioView page="projects#general" highlight="environments" />

## הגדרת AI ו-auto-fill

**איפה:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **שימוש ב-OpenRouter**: הריצו את תכונות ה-AI עם מפתח ומודל OpenRouter משלכם. הן מפסיקות להשתמש בקרדיטים של AI שבתוכנית.
- **מילוי אוטומטי בעת דחיפה**: תוכן חסר מתורגם אוטומטית כשמילון משתנה.

<StudioView page="projects#ai" highlight="auto-fill" />

ראו [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/autoFill.md) כדי לתרגם מה-codebase שלכם.

## חיבור מאגר Git

**איפה:** [/projects#repository](https://studio.intlayer.org/projects#repository)

‏Studio תומך ב-GitHub, ‏GitLab (כולל self-hosted), ‏Bitbucket, ‏Codeberg ו-Gitee. לחצו על ספק: אם החשבון עדיין לא מחובר, דף ההרשאה שלו נפתח מיד. אחר כך בחרו את המאגר. אם יש בו קובץ תצורה אחד של Intlayer, ‏Studio משתמש בו בלי לשאול.

אחרי החיבור, חלון מציע ליצור [מפתח גישה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/access_keys.md) אם לפרויקט אין כזה.

אפשר גם:

- **לשנות ענף**: ערכו את **ענף** במאגר המחובר ולחצו על **שמירה**. בענף חייב להיות קובץ התצורה.
- **שמירת עריכות ה-Studio במאגר (commit)**: כשעורכים ב-Studio מילון עם המיקום `hybrid`, קובץ ה-`.content` שלו מתעדכן ונעשה לו commit.
- **שימוש בקוד הרכיבים כהקשר לתרגום**: כש-Studio מתרגם מילון שחולץ על ידי ה-[compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md), ה-AI מקבל את קוד הרכיב מהמאגר, וכך יודע איפה כל טקסט מוצג. מחלקות CSS מוסרות וסודות שזוהו מצונזרים. מופעל כברירת מחדל.
- **הגדרת CI**: בדקו אם יש במאגר workflow של CI, והוסיפו כזה שעושה build לאפליקציה כשהתוכן משתנה.
- **הוספת Webhook**: קראו ל-Vercel, ל-Netlify או ל-pipeline שלכם כשהתוכן משתנה.

<StudioView page="projects#repository" highlight="provider" />

ראו [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/CI_CD.md).

## מעקב אחר השימוש בפרויקט

**איפה:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **שימוש ב-AI**: קרדיטים, tokens ובקשות ב-7, 30 או 90 הימים האחרונים, יום אחר יום. קריאות עם מפתח AI משלכם נספרות ב-tokens, לא בקרדיטים.
- **תכונות**, **מודלים** ו**מפתחות גישה** מפלחים את השימוש. חברים רואים רק את מפתחות הגישה שהם יצרו.
- **חברים** מציג את השימוש של כל חבר, למנהלים בלבד.
- **אחסון**: הגודל של טבלאות מסד הנתונים והנכסים של הפרויקט, וכמה נשאר בתוכנית של הארגון. למופע self-hosted אין מגבלת אחסון, ולכן הוא מוסתר.

מנהלי הארגון יכולים לעבור מ**פרויקט** ל**ארגון** כדי לראות את כל הפרויקטים יחד.

<StudioView page="projects#usage" />

## מחיקת פרויקט

> [!WARNING]
> אי אפשר לבטל את הפעולה. כל מה שבפרויקט נמחק, בכל סביבה: מילונים, תגיות, נכסים והקבצים שלהם, טבלאות מסד הנתונים, feature flags, ניסויים, אנליטיקה, מפתחות גישה והגדרות.

רק מנהלי הפרויקט רואים את הסעיף הזה.

1. פתחו את [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) ולחצו על **מחיקת פרויקט**.
2. בדקו את רשימת מה שנמחק יחד עם הפרויקט.
3. הקלידו את שם הפרויקט, או העתיקו אותו עם הכפתור והדביקו.
4. החזיקו את **מחיקה** כדי לאשר.

מילון ששותף עם פרויקטים אחרים נשמר, ומוסר רק מהפרויקט הזה. גם החשבונות של חברי הפרויקט נשמרים.

<StudioView page="projects#danger-zone" highlight="delete" />

## קישורים שימושיים

- [איפה למצוא הכול ב-Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/navigation.md)
- [מפתחות גישה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/access_keys.md)
- [חברים ותפקידים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/studio/members.md)
- [תיעוד התצורה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/configuration.md)
