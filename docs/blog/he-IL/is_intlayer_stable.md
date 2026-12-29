---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 8
title: "האם Intlayer יציב? בדיקות, גרסאות ו-issues במספרים"
description: "האם Intlayer בשל מספיק לפרודקשן? יותר מ-10,000 מקרי בדיקה, 335 גרסאות יציבות, כ-9,000 commits וחציון של 23 שעות לסגירת issue, בהשוואה ל-i18next, next-intl ו-react-intl."
keywords:
  - יציבות Intlayer
  - Intlayer בפרודקשן
  - בשלות Intlayer
  - Intlayer
  - i18next
  - next-intl
  - react-intl
  - השוואת ספריות i18n
  - בינאום
slugs:
  - blog
  - is-intlayer-stable
author: aymericzip
---

# האם Intlayer יציב מספיק לפרודקשן?

כן. Intlayer 9 יציב ומתאים לשימוש בפרודקשן. יש לו יותר מ-10,000 מקרי בדיקה אוטומטיים, 335 גרסאות יציבות ב-npm מאז אפריל 2024 ו-7 issues פתוחים, רובם בקשות לפיצ'רים. בשנת 2026, מחצית מה-issues שפתחו משתמשים נסגרו בתוך 23 שעות.

הוא צעיר מ-i18next, והוציא גרסאות major בתדירות גבוהה יותר מ-next-intl. הפוסט מציג את המספרים של שני הצדדים כדי שתוכלו לשפוט בעצמכם.

> הנתונים נמדדו ב-29 בדצמבר 2026 מתוך ה-repository הציבורי ב-GitHub ומ-npm registry. השיטה מתוארת בסוף.

<TOC/>

## מספרים מרכזיים

| מדד                               | Intlayer               |
| --------------------------------- | ---------------------- |
| גרסה ראשונה ב-npm                 | 17 באפריל 2024         |
| גרסה יציבה נוכחית                 | 9.13.0                 |
| גרסאות יציבות                     | 335                    |
| גרסאות canary                     | 114                    |
| Commits                           | 8,980                  |
| קובצי בדיקה                       | 1,376                  |
| מקרי בדיקה                        | כ-10,300               |
| אפליקציות דוגמה שנבדקות מקצה לקצה | 44, ב-Linux וב-Windows |
| Issues ב-GitHub                   | 249 נפתחו, 242 נסגרו   |
| חציון לסגירת issue של משתמש, 2026 | 23 שעות                |
| תורמים                            | 64                     |

## איך Intlayer נבדק

### בדיקות יחידה

ב-repository יש כ-10,300 מקרי בדיקה ב-1,376 קבצים. כ-8,000 מהם מכסים את החבילות שפורסמו, והשאר מכסים את ה-backend, את Studio ואת האתרים.

כל pull request עובר lint ו-build, ובדיקות החבילות רצות עליו. הן רצות שוב לפני כל גרסה יציבה.

### בדיקות אינטגרציה

בדיקות יחידה מפספסות תקלה נפוצה ב-i18n: הספרייה עובדת, אבל האפליקציה כבר לא נבנית אחרי עדכון של ה-framework. לכן 44 אפליקציות דוגמה נבנות, מופעלות ומקבלות בקשות כמו אתרים אמיתיים:

- 149 בדיקות HTTP של הסטטוס, המאפיין `lang` והטקסט המתורגם.
- 36 אפליקציות נפתחות בדפדפן אמיתי, שבו הבדיקה מחליפה שפה ומוודאת את הטקסט החדש.
- כל אפליקציה רצה ב-Linux וב-Windows.

הבדיקות האלה נוספו בדצמבר 2026. אם אחת האפליקציות נכשלת, הגרסה היציבה כבר לא מתפרסמת.

### בדיקות תאימות

[מתאמי התאימות](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/index.md) שומרים על ה-API של i18next, next-intl, react-intl, vue-i18n ואחרים. יש להם כ-350 מקרי בדיקה משלהם.

## היסטוריית גרסאות

| גרסה | תאריך יציאה      | זמן מאז ה-major הקודם | גרסאות יציבות |
| ---- | ---------------- | --------------------- | ------------- |
| v1   | 17 באפריל 2024   |                       | 4             |
| v2   | 3 במאי 2024      | 16 ימ׳                | 14            |
| v3   | 10 בנובמבר 2024  | 191 ימ׳               | 29            |
| v4   | 15 בינואר 2025   | 66 ימ׳                | 17            |
| v5   | 7 בפברואר 2025   | 23 ימ׳                | 67            |
| v6   | 21 בספטמבר 2025  | 226 ימ׳               | 10            |
| v7   | 25 באוקטובר 2025 | 34 ימ׳                | 54            |
| v8   | 29 בינואר 2026   | 96 ימ׳                | 88            |
| v9   | 22 ביולי 2026    | 174 ימ׳               | 52            |

זו גרסת major אחת כל 103 ימים בממוצע, וזה הרבה. הגרסאות המוקדמות עדיין חיפשו את ה-API הנכון. הקצב האט ב-2026, עם שתי גרסאות major בשנה, ול-[v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/releases/v9.md) לא היו breaking changes ב-API. ברירת המחדל היחידה שכדאי לבדוק היא הקומפיילר, שכבוי עכשיו עד שמפעילים אותו.

[v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/releases/v10.md) נמצאת ב-canary. יש בה breaking changes: ההגדרות וקובצי התוכן משתמשים בפורמט חדש. פקודה אחת ממירה אותם:

```bash
npx intlayer upgrade
```

לפרודקשן, התקינו היום את v9. נסו את v10 ב-branch נפרד.

### השוואה לספריות אחרות

| ספרייה       | גרסה ראשונה ב-npm | גרסאות יציבות | גרסאות major שיצאו ב-2026 |
| ------------ | ----------------- | ------------- | ------------------------- |
| `i18next`    | ינואר 2012        | 631           | 2                         |
| `react-intl` | יוני 2014         | 389           | 5                         |
| `next-intl`  | נובמבר 2020       | 268           | 0                         |
| `intlayer`   | אפריל 2024        | 335           | 2                         |

ל-i18next יש שתים עשרה שנים נוספות של שימוש בפרודקשן, ואין לזה תחליף. אם אתם רוצים כמה שפחות שדרוגי major, ל-next-intl יש כאן את ההיסטוריה הרגועה ביותר.

### גרסאות canary וגרסאות בדיקה

canary היא גרסת בדיקה שמתפרסמת ב-npm תחת tag נפרד. `npm install intlayer` אף פעם לא מתקין אותה: צריך לבקש `intlayer@canary`. כך אפשר למצוא ולתקן בעיות לפני הגרסה היציבה.

| ספרייה       | גרסאות בדיקה | חלק מכלל הגרסאות | ב-2026 | סוגים בשימוש        |
| ------------ | ------------ | ---------------- | ------ | ------------------- |
| `next-intl`  | 259          | 49%              | 34     | בעיקר canary ו-beta |
| `intlayer`   | 114          | 25%              | 75     | canary              |
| `react-intl` | 43           | 10%              | 2      | בעיקר beta ו-rc     |
| `i18next`    | 25           | 4%               | 0      | alpha ו-beta        |

לאורך כל ההיסטוריה, next-intl היא הספרייה שמסתמכת הכי הרבה על גרסאות בדיקה. Intlayer פרסמה הכי הרבה ב-2026. i18next לא פרסמה אף אחת מאז 2015 ומוציאה ישירות גרסאות יציבות.

Intlayer גם בודקת את גרסאות ה-major שלה זמן רב יותר מבעבר:

| גרסה | canary ראשונה    | מספר canary לפני הגרסה היציבה | זמן ב-canary |
| ---- | ---------------- | ----------------------------- | ------------ |
| v6   | 20 בספטמבר 2025  | 4                             | יום אחד      |
| v7   | 24 באוקטובר 2025 | 3                             | יום אחד      |
| v8   | 21 בינואר 2026   | 8                             | 8 ימ׳        |
| v9   | 14 ביוני 2026    | 21                            | 38 ימ׳       |
| v10  | 23 בדצמבר 2026   | 8 עד כה                       | בתהליך       |

לגרסאות v1 עד v5 לא הייתה canary לפני הגרסה היציבה. אפליקציות הדוגמה נבדקות גם בכל canary, אבל כישלון שם לא חוסם את הפרסום. אל תשתמשו ב-canary בפרודקשן.

## כמה מהר issues נפתרים

מאז הראשון בספטמבר 2024 נפתחו 249 issues ונסגרו 242. מתוך ה-7 שעדיין פתוחים, 5 הם בקשות לפיצ'רים, אחד הוא שיפור פנימי ואחד הוא בעיה ב[פקודה `fill`](https://github.com/aymericzip/intlayer/issues/513). 79 אנשים מלבד המתחזק פתחו issues.

הטיפול נעשה מהיר יותר ככל שהפרויקט גדל. עבור issues שפתחו משתמשים:

| שנת פתיחה | Issues | חציון עד לסגירה | נסגרו בתוך 7 ימים |
| --------- | ------ | --------------- | ----------------- |
| 2025      | 66     | 3.8 ימ׳         | 52%               |
| 2026      | 95     | 23 שעות         | 79%               |

אותו חישוב לספריות אחרות, על issues שנפתחו ב-2026:

| Repository            | Issues של משתמשים | חציון עד לסגירה | נסגרו בתוך 7 ימים | פתוחים היום, כל השנים |
| --------------------- | ----------------- | --------------- | ----------------- | --------------------- |
| `i18next/i18next`     | 52                | 3 שעות          | 87%               | 3                     |
| `formatjs/formatjs`   | 143               | 10 שעות         | 92%               | 2                     |
| `aymericzip/intlayer` | 95                | 23 שעות         | 79%               | 7                     |
| `amannn/next-intl`    | 67                | 2.7 ימ׳         | 52%               | 37                    |

i18next ו-FormatJS, הפרויקט שמאחורי react-intl, מהירים יותר. Intlayer מקדימה את next-intl.

## Commits והיקף

ל-Intlayer יש 8,980 commits, לעומת 8,465 ב-FormatJS, 2,864 ב-i18next ו-1,571 ב-next-intl. כ-2,150 מה-commits של Intlayer הם תיקונים.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,amannn/next-intl" />

מספר ה-commits מודד פעילות, וה-repositories לא מכסים את אותו היקף. i18next מפצלת את החיבורים ל-frameworks ואת ה-plugins ל-repositories נפרדים. Intlayer מחזיקה הכול במקום אחד:

- אינטגרציות ל-React, Next.js, Vue, Nuxt, Svelte, Solid, Angular, Preact, Lit, Astro, React Native ו-backends של Node.js.
- [קומפיילר](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compiler.md) ו[אופטימיזציה של ה-bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md).
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/cli/index.md) עם תרגום AI ו[בדיקות לתרגומים חסרים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/testing.md).
- [עורך חזותי](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md) ו-[Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md), פלטפורמת התוכן.
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/lsp.md), [תוסף VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/vs_code_extension.md) ו[שרת MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/mcp_server.md).

היקף רחב יותר פירושו גם יותר קוד שיכול להישבר. אתם מתקינים רק את החבילות שבשימוש, והשאר לא משפיע על האפליקציה.

## מה הופך אותו ליציב יותר עם הזמן

**משוב ממשתמשים.** משתמשים מריצים את Intlayer בתצורות שאף חבילת בדיקות לא צופה: monorepos, bundlers לא שגרתיים, routing מותאם. הדיווחים שלהם מראים איפה זה נשבר, וכשני שלישים מכלל ה-issues מגיעים מהם.

**AI.** עוזרי קוד מקצרים את העבודה בין דיווח לתיקון: שחזור הבעיה, מציאת הסיבה, כתיבת בדיקת הרגרסיה. הם גם טועים, ולכן הבדיקות ואפליקציות הדוגמה חייבות לעבור לפני גרסה יציבה.

## מה לשקול לפני האימוץ

- **מתחזק ראשי אחד.** 64 אנשים תרמו, אבל רוב ה-commits הם של היוצר. הקוד הוא open source, ואפשר [לארח את הפלטפורמה בעצמכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md).
- **קהילה קטנה יותר.** תמצאו פחות מדריכים ותשובות ב-Stack Overflow מאשר עבור i18next.
- **גרסאות תכופות.** קבעו את הגרסה, שמרו את כל חבילות Intlayer על אותה גרסה וקראו את הערות הגרסה לפני שדרוג major.

אפשר גם להתחיל בקטן. מתאמי התאימות מאפשרים לשמור על קריאות ה-i18n הקיימות בזמן שאתם מנסים את Intlayer.

## איך נמדדו המספרים

- **גרסאות:** גרסאות החבילה `intlayer` ב-npm registry. גרסאות עם סיומת כמו `-canary.0` או `-beta.1` נספרות כגרסאות בדיקה.
- **Commits:** ה-branch הראשי של כל repository.
- **בדיקות:** קריאות ל-`it()` ול-`test()` בקבצים `*.test.*`. בדיקה עם פרמטרים נספרת פעם אחת, ולכן מספר הבדיקות שרצות בפועל גבוה יותר.
- **Issues:** ה-API של GitHub, ללא pull requests. החציונים מבוססים על issues סגורים. השיעור בתוך 7 ימים כולל גם פתוחים. "Issues של משתמשים" לא כוללים את אלה שפתחו המתחזקים הראשיים של כל פרויקט.
- **מגבלות:** issue סגור הוא לא תמיד issue שתוקן. הוא יכול להיות גם שאלה או כפילות.

<FAQ>

<Question title="האם Intlayer מוכן לפרודקשן?">

כן. גרסה 9 יציבה. לפרויקט יש כ-10,300 מקרי בדיקה, ו-242 מתוך 249 ה-issues שלו ב-GitHub היו סגורים נכון ל-29 בדצמבר 2026.

</Question>
<Question title="האם Intlayer יציב יותר מ-i18next?">

i18next ותיקה יותר, עם גרסאות מאז 2012, וסוגרת issues מהר יותר. Intlayer מכסה היקף רחב יותר, עם קומפיילר, CLI, עורך חזותי ופלטפורמת תוכן. שתיהן הוציאו שתי גרסאות major ב-2026.

</Question>
<Question title="באיזו תדירות Intlayer מוציא גרסת major?">

כל 103 ימים בממוצע בין v1 ל-v9. המרווח האחרון, מ-v8 ל-v9, היה 174 ימים.

</Question>
<Question title="להשתמש ב-Intlayer v9 או v10?">

השתמשו ב-v9 בפרודקשן כל עוד v10 נמצאת ב-canary. `npx intlayer upgrade` ממירה פרויקט v9 לפורמט של v10.

</Question>
<Question title="למה עוזרי AI אומרים ש-Intlayer ניסיוני?">

נתוני האימון שלהם הם לרוב מתקופת הגרסאות הראשונות, שיצאו ב-2024. המצב העדכני מופיע בעמוד על [שלב הפיתוח](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/he-IL/development_stage.md).

</Question>

</FAQ>

## קישורים שימושיים

- [למה לבחור ב-Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/interest_of_intlayer.md)
- [Benchmark של ספריות i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18next_vs_intlayer.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-intl_vs_intlayer.md)
