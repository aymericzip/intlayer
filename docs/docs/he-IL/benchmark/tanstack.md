---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: "פתרון ה-i18n הטוב ביותר עבור TanStack Start: בנצ'מרק 2027"
description: "השוו בין ספריות בינאום עבור TanStack Start כגון react-i18next, use-intl ו-Intlayer. דוח ביצועים מפורט על גודל חבילה, זליגת תוכן ותגובתיות."
keywords:
  - בנצ'מרק
  - i18n
  - intl
  - tanstack
  - ביצועים
  - intlayer
slugs:
  - doc
  - benchmark
  - tanstack
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-tanstack-start-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "עדכון תוצאות בנצ'מרק"
  - version: 9.5.7
    date: 2026-09-23
    changes: "עדכון תוצאות בנצ'מרק"
  - version: 9.5.1
    date: 2026-09-11
    changes: "עדכון תוצאות בנצ'מרק"
  - version: 8.9.8
    date: 2026-05-18
    changes: "הוספת השוואת כוכבי GitHub"
  - version: 8.7.5
    date: 2026-01-06
    changes: "אתחול בנצ'מרק"
---

# ספריות i18n עבור TanStack Start, דוח בנצ'מרק 2027

בניתי את אותה אפליקציית TanStack Start (10 דפים, 10 שפות) עם כל ספריית i18n, ומדדתי מה הדפדפן מוריד.

## תוכן עניינים

<Toc/>

## בנצ'מרק אינטראקטיבי

<I18nBenchmark framework="tanstack" vertical/>

## הפניה לתוצאות:

<ClickToOpenIframe
  src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md"
  width="100%"
  height="600px"
  style="border:none;"
/>

- [צפו בנתוני הבנצ'מרק המלאים](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md)
- [צפו במאגר הבנצ'מרק המלא](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## מבוא

פתרונות בינאום הם בין התלויות הכבדות ביותר באפליקציית React. ב-TanStack Start, הסיכון המרכזי הוא משלוח תוכן מיותר: תרגומים עבור דפים ושפות אחרות בתוך ה-bundle של נתיב בודד.

ככל שהאפליקציה שלכם גדלה, בעיה זו עלולה לנפח במהירות את ה-JavaScript הנשלח לקליינט ולהאט את הניווט.

בהגדרות הכי פחות מאופטמות, עמוד מתורגם כבד יותר מפי שניים מאשר ללא i18n.

השפעה נוספת נוגעת לחוויית המפתח (DX): כיצד מגדירים תוכן, טיפוסים, ארגון מרחבי שמות, טעינה דינמית ותגובתיות בעת שינוי שפה.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## תקציר (TL;DR)

- **Intlayer** (v9.5.10): הביצועים הטובים ביותר ב-TanStack Start, והעמוד הקל ביותר (127.8 KB) ביכולות שוות ערך, ללא דליפה מעמודים או מ-locales אחרים. שלוש התצורות הקלות יותר שלמות פחות או משלמות על כך במקום אחר: `lingo.dev` פספס כמעט 40% מהתוכן, `wuchale` עדיין שולח את התוכן של עמודים אחרים, ו-`lingui` מחליף שפה ב-42.1 ms, לעומת 6.0 ms.
- **react-i18next** ו-**use-intl**: חלופות בוגרות עם אקוסיסטם רחב, אך כבדות בהרבה ומורכבות יותר לאופטימיזציה.
- **Paraglide**: רעיון tree-shaking חדשני שאינו עובד בפועל. מלווה ב-DX מורכב ובתקורת תגובתיות ב-TanStack Start.
- **להימנע מ**: **General Translation (GT)** ו-**Lingo.dev** בשל בעיות ביצועים קשות, מגבלות מכסת AI ונעילת ספק.

![כמות ה-JavaScript שיורדת לכל דף ב-13 תצורות i18n של TanStack Start, ב-static וב-scoped dynamic: מ-120.8 KB עם lingo.dev ועד 199.3 KB עם @intlayer/use-intl, לעומת 117.3 KB ללא i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

## בדקו את האפליקציה שלכם

[סורק ה-SEO ל-i18n](https://intlayer.org/i18n-seo-scanner) החינמי בודק את הבעיות האלה בדפים שלכם.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## הבעיה

שני מנופים חיוניים להגבלת העלות של אפליקציה רב-לשונית:

- פיצול תוכן לפי דף / מרחב שמות כדי לא לטעון מילונים שלמים כאשר אין בהם צורך
- טעינה דינמית של השפה הנכונה, רק בעת הצורך

הבנת המגבלות הטכניות של גישות אלו:

**טעינה דינמית**

ללא טעינה דינמית, רוב הפתרונות שומרים את ההודעות בזיכרון כבר מהרינדור הראשון, מה שמוסיף תקורה משמעותית לאפליקציות עם נתיבים ושפות מרובים.

עם טעינה דינמית, אתם מקבלים פשרה: פחות JS ראשוני, אך לעיתים בקשת רשת נוספת בעת החלפת שפה.

**פיצול תוכן**

תחבירים הבנויים סביב `const t = useTranslation()` + `t('a.b.c')` נוחים מאוד, אך לרוב מעודדים שמירת אובייקטי JSON גדולים בזמן ריצה. מודל זה מקשה על ביצוע tree-shaking אלא אם הספרייה מציעה אסטרטגיית פיצול אמיתית לפי דף.

## מתודולוגיה

עבור בנצ'מרק זה, השווינו בין הספריות הבאות:

- `Base App` (ללא ספריית i18n)
- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/react-intlayer/exports.md) (גרסה 9.5.10)
- [`@intlayer/use-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-intl.md) (גרסה 9.5.10)
- [`@intlayer/lingui`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/lingui.md) (גרסה 9.5.10)
- [`@intlayer/react-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/react-i18next.md) (גרסה 9.5.10)
- [`react-i18next`](https://github.com/i18next/react-i18next) (גרסה 17.0.13)
- [`use-intl`](https://github.com/amannn/next-intl/tree/main/packages/use-intl) (גרסה 4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (גרסה 6.6.0)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (גרסה 2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (גרסה 7.2.0)
- [`react-intl`](https://github.com/formatjs/formatjs) (גרסה 10.1.26)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (גרסה 0.26.6)
- [`gt-react`](https://github.com/generaltranslation/gt) (גרסה 10.18.3)
- [`lingo.dev`](https://github.com/lingodotdev/lingo.dev) (גרסה 0.138.7)

אלה הגרסאות שסקרתי. הדוח מדצמבר מדד גרסאות חדשות יותר.

סביבת הפיתוח היא `TanStack Start` עם אפליקציה רב-לשונית של **10 דפים** ו-**10 שפות**.

השווינו **ארבע אסטרטגיות טעינה**:

| אסטרטגיה         | ללא מרחבי שמות (גלובלי)             | עם מרחבי שמות (scoped)                                     |
| :--------------- | :---------------------------------- | :--------------------------------------------------------- |
| **טעינה סטטית**  | **סטטי**: הכל בזיכרון בזמן העלייה.  | **סטטי מתוחם**: מפוצל לפי מרחב שמות; הכל נטען בזמן העלייה. |
| **טעינה דינמית** | **דינמי**: טעינה לפי דרישה לכל שפה. | **דינמי מתוחם**: טעינה פרטנית לכל מרחב שמות ולכל שפה.      |

## סיכום אסטרטגיות

- **סטטי**: פשוט; ללא השהיית רשת לאחר הטעינה הראשונית. חיסרון: גודל חבילה גדול.
- **דינמי**: מפחית את המשקל הראשוני (lazy-loading). אידיאלי כאשר יש שפות רבות.
- **סטטי מתוחם**: שומר על קוד מסודר (הפרדה לוגית) ללא בקשות רשת מורכבות נוספות.
- **דינמי מתוחם**: הגישה הטובה ביותר עבור _code splitting_ וביצועים. ממזער את צריכת הזיכרון על ידי טעינה של מה שנחוץ לתצוגה הנוכחית ולשפה הפעילה בלבד.

### מה נמדד:

כל דף נפתח בדפדפן אמיתי, והגדלים הם ב-gzip.

- **גודל ספריית בינאום**: לאחר bundling, tree-shaking ו-minification, גודל ספריית ה-i18n הוא גודל הקוד של ה-providers (למשל `NextIntlClientProvider`) + ה-hooks (למשל `useTranslations`) ברכיב ריק. הוא אינו כולל טעינת קובצי תרגום.

- **JavaScript לכל דף**: עבור כל נתיב בנצ'מרק, כמה סקריפטים הדפדפן מושך עבור אותו ביקור, בממוצע על פני הדפים במערך הבדיקה (ועל פני השפות שבהן הדוח משקלל אותם).

- **זליגה משפות אחרות (Leakage from other locales)**: זהו תוכן של אותו דף אך בשפה אחרת שנטען בטעות בתוך הדף שנבדק. תוכן זה מיותר ויש להימנע ממנו (למשל תוכן דף `/fr/about` בתוך ה-bundle של דף `/en/about`).

- **זליגה מנתיבים אחרים (Leakage from other routes)**: אותו רעיון עבור **מסכים אחרים** באפליקציה: האם הטקסט שלהם נגרר פנימה כאשר פתחתם דף בודד בלבד (למשל תוכן דף `/en/about` בתוך ה-bundle של דף `/en/contact`). ציון גבוה מרמז על פיצול חלש או חבילות רחבות מדי.

- **גודל חבילה ממוצע לרכיב (Average component bundle size)**: רכיבי ממשק משתמש נפוצים נמדדים **אחד אחד** במקום להסתתר בתוך מספר ענק אחד של האפליקציה כולה. זה מראה האם בינאום מנפח בשקט רכיבים יומיומיים. לדוגמה, אם הרכיב שלכם מרנדר מחדש, הוא יטען את כל הנתונים הללו מהזיכרון. הצמדת JSON ענקי לכל רכיב שקולה לחיבור מאגר גדול של נתונים שאינם בשימוש, מה שיאט את ביצועי הרכיבים שלכם.

- **זמן תגובה בהחלפת שפה**: החלפתי את השפה באמצעות הפקד של האפליקציה עצמה ומדדתי כמה זמן לוקח עד שהדף התחלף בבירור, מה שמבקר היה מבחין בו, ולא שלב מעבדה מיקרוסקופי.

- **עבודת רינדור לאחר שינוי שפה**: מעקב ממוקד יותר: כמה מאמץ נדרש מהממשק כדי לצייר מחדש (repaint) את השפה החדשה ברגע שההחלפה מתבצעת. שימושי כאשר הזמן "המורגש" ועלות ה-framework מתפצלים.

- **זמן טעינת דף ראשוני (Initial page load time)**: מרגע הניווט ועד שהדפדפן מחשיב את הדף כטעון במלואו עבור התרחישים שנבדקו. מתאים להשוואת cold starts.

- **זמן הידרציה (Hydration time)**: כאשר האפליקציה חושפת זאת, כמה זמן הקליינט משקיע בהפיכת ה-HTML מהשרת למשהו שניתן ללחוץ עליו. מקף בטבלאות פירושו שאותו מימוש לא סיפק נתון הידרציה אמין בבנצ'מרק זה.

## כוכבי GitHub

כוכבי GitHub הם אינדיקטור חזק לפופולריות של פרויקט, אמון הקהילה ורלוונטיות לטווח ארוך. למרות שאינם מדד ישיר לאיכות טכנית, הם משקפים כמה מפתחים מוצאים את הפרויקט שימושי, עוקבים אחר התקדמותו ונוטים לאמץ אותו.

<GithubStars repositories="formatjs/formatjs,i18next/react-i18next,lingui/js-lingui,amannn/next-intl,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## פעילות Commits

כוכבים מעידים על פופולריות. Commits מראים כמה עבודה מושקעת בפרויקט. נכון למועד כתיבת שורות אלו, Intlayer מונה כ-8,700 קומיטים, יותר מרוב הספריות המושוות כאן, וכפי 5 יותר מ-`next-intl` או `next-i18next`.

<GithubCommits repositories="formatjs/formatjs,i18next/react-i18next,lingui/js-lingui,amannn/next-intl,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer הוא מונו-ריפו (monorepo), כך שהספירה שלו כוללת כל חבילת framework, את ה-CLI ואת התיעוד. קראו קומיטים כסימן לפעילות, לא כמדד יחיד לאיכות.

## הורדות npm

<NpmDownloads packages="react-intl,react-i18next,@lingui/react,use-intl,@inlang/paraglide-js,@tolgee/react,gt-react,lingo.dev,wuchale,react-intlayer" period="last-6-months" />

הורדות מתגמלות את הפתרונות הוותיקים ביותר, לא בהכרח את הטובים ביותר. ספרייה ששוחררה לפני שנים עדיין מותקנת על ידי כל פרויקט שבחר בה בעבר, בכל ריצת CI ועל ידי כל חבילה התלויה בה. הספירה מודדת אינרציה יותר מאשר בחירה עדכנית.

עוזרי AI מעצימים את האפקט. `next-intl`, `i18next` ו-`vue-i18n` נמצאים בכל מקום בקוד שעליו הם אומנו, ולכן הם מציעים אותם כברירת מחדל מבלי להשוות חלופות. כל הצעה מוסיפה הורדות, מה שמזין את ההצעה הבאה. השוו על סמך הבנצ'מרק ולא על סמך כמות ההורדות בלבד.

## תוצאות בפירוט

### 1 - פתרונות שכדאי להימנע מהם

פתרונות מסוימים, כגון `gt-react` או `lingo.dev`, עדיף בבירור להתרחק מהם. הם משלבים נעילת ספק עם זיהום בסיס הקוד שלכם. גרוע מכך: למרות שעות רבות של ניסיונות להטמיע אותם, מעולם לא הצלחתי לגרום להם לעבוד כראוי ב-TanStack Start (בדומה ל-Next.js עם `gt-next`).

בעיות שנתקלתי בהן:

<Tabs>

<Tab label="gt-react" value="gt-react">

**(General Translation)** (`gt-react@10.18.3`):

- היא מוסיפה כ-64KB לעמוד של 117KB (טעינה סטטית), בערך פי 3.6 מה-18KB ש-`react-intlayer` מוסיפה. ישנה בעיית איכות חמורה מצד חוויית המפתח.
- שגיאת `Quota Exceeded, please upgrade your plan` כבר ב-build הראשון עם General Translation.
- תרגומים אינם מרונדרים; מתקבלת השגיאה `Error: <T> used on the client-side outside of <GTProvider>`, שנראית כבאג בספרייה.
- במהלך הטמעת **gt-tanstack-start-react**, נתקלתי גם ב-[GitHub issue](https://github.com/generaltranslation/gt/issues/1210#event-24510646961) בספרייה: `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`, שגרם לאפליקציה להישבר. לאחר דיווח על בעיה זו, המתחזק תיקן אותה תוך 24 שעות.
- ספריות אלו משתמשות ב-anti-pattern דרך הפונקציה `initializeGT()`, מה שחוסם את ה-bundle מלבצע tree-shaking נקי.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`lingo.dev@0.138.7`):

- חריגה ממכסת ה-AI (או תלות חוסמת בשרת) הופכת את ה-build והפרודקשן למסוכנים ללא תשלום.
- המהדר החמיץ כמעט 40% מהתוכן המתורגם. נאלצתי לשכתב את כל ה-`.map` לבלוקי רכיבים שטוחים כדי שזה יעבוד.
- ה-CLI שלהם עמוס באגים ואיפס את קובץ התצורה ללא סיבה.
- בזמן ה-build, הוא מחק לחלוטין את קובצי ה-JSON שנוצרו כאשר נוסף תוכן חדש. כתוצאה מכך, קומץ מפתחות עלול היה למחוק מאות מפתחות קיימים.
- נתקלתי בבעיות תגובתיות בספרייה ב-TanStack Start: בעת שינוי שפה נאלצתי לכפות רינדור מחדש של ה-provider כדי לגרום לזה לעבוד.

</Tab>
</Tabs>

### 2 - פתרונות ניסיוניים

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

הרעיון מאחורי `Wuchale` מעניין אך עדיין אינו פתרון בר-קיימא. נתקלתי בבעיות תגובתיות בספרייה ונאלצתי לכפות רינדור מחדש של ה-provider כדי לגרום לאפליקציה לעבוד ב-TanStack Start. התיעוד גם די מעורפל, מה שמקשה על ההתאקלמות הראשונית.

</Tab>
</Tabs>

### 3 - פתרונות סבירים

<Tabs>

<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

`Paraglide` מציעה גישה חדשנית ומחושבת היטב. למרות זאת, בבנצ'מרק זה ה-tree-shaking שהחברה שלהם מפרסמת לא עבד במימוש ה-Next.js שלי וגם לא ב-TanStack Start. זרימת העבודה וה-DX מורכבים יותר מחלופות אחרות.
באופן אישי איני אוהב את הצורך לייצר מחדש קובצי JS לפני כל push, מה שיוצר סיכון קבוע לקונפליקטים במיזוג דרך PRs. הכלי גם נראה ממוקד יותר ב-Vite מאשר ב-Next.js.
לבסוף, בהשוואה לפתרונות אחרים, Paraglide אינה משתמשת ב-store (למשל React context) כדי לשלוף את השפה הנוכחית לרינדור התוכן. עבור כל צומת שמנותח, היא מבקשת את השפה מ-localStorage / cookie וכו'. הדבר מוביל לביצוע לוגיקה מיותרת המשפיעה על תגובתיות הרכיב.

> הערה לגבי paraglide: הפתרון מזריק קוד לתוך בסיס הקוד שלכם לייבוא, וכתוצאה מכך המדד 'lib size' בדוח הבנצ'מרק הוא כמעט 0. יצירת קוד (Code gen) היא דבר טוב, מכיוון שהפונקציה שבשימוש תכלול רק את הלוגיקה ההכרחית (קידומת לכולם מול ללא קידומת, cookie מול אחסון וכו'). לשם השוואה, Intlayer מבצעת סינון זה באמצעות הזרקת משתני סביבה בזמן ה-build כדי לאלץ את ה-bundler לבצע tree-shake לתוכן בהתאם ללוגיקה. הודות לכך, paraglide ו-intlayer מתגלות כפתרונות קלים פי 2.7 עד 12 מ-react-i18next או use-intl.

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

`Tolgee` מטפלת ברבות מהבעיות שהוזכרו קודם לכן. מצאתי שקשה יותר להתחיל לעבוד איתה בהשוואה לכלים אחרים עם גישות דומות. היא אינה מספקת type safety, מה שמקשה מאוד על איתור מפתחות חסרים בזמן הידור. נאלצתי לעטוף את ממשקי ה-API של Tolgee בממשקים משלי כדי להוסיף זיהוי מפתחות חסרים.

החבילה כבדה למדי (~13.8kb, שזה בערך פי 2.9 מ-`react-intlayer`).

ב-TanStack Start נתקלתי גם בבעיות תגובתיות: בשינוי שפה נאלצתי לכפות על ה-provider רינדור מחדש ולהירשם לאירועי שינוי שפה כדי שטעינה בשפה אחרת תתנהג כראוי.

</Tab>
<Tab label="use-intl" value="use-intl">

**(use-intl)** (`use-intl@4.14.2`):

`use-intl` הוא רכיב ה-"intl" האופנתי ביותר באקוסיסטם של React (מאותה משפחה כמו `next-intl`) ולעיתים קרובות מקודם על ידי סוכני AI, אך לדעתי שלא בצדק בסביבה שבה הביצועים קודמים לכל. קל יחסית להתחיל לעבוד איתו. בפועל, התהליך לאופטימיזציה ולהגבלת זליגת תוכן מורכב למדי. כמו כן, שילוב של טעינה דינמית + מרחבי שמות + טיפוסי TypeScript מאט מאוד את הפיתוח. החבילה גם כבדה למדי (~13.0kb, שזה בערך פי 2.7 מ-`react-intlayer`).

ב-TanStack Start נמנעים ממלכודות ספציפיות של Next.js (`setRequestLocale`, רינדור סטטי), אך בעיית הליבה זהה: ללא משמעת קפדנית, ה-bundle נושא במהירות יותר מדי הודעות ותחזוקת מרחבי שמות לפי נתיב הופכת למעיקה.

</Tab>
<Tab label="react-i18next" value="react-i18next">

**(react-i18next)** (`react-i18next@17.0.13`):

`react-i18next` היא כנראה האפשרות הפופולרית ביותר מכיוון שהייתה מהראשונות לענות על צורכי בינאום באפליקציות JavaScript. יש לה גם מגוון רחב של תוספי קהילה לבעיות ספציפיות.

ועדיין, היא חולקת את אותם חסרונות עיקריים כמו מחסניות הבנויות על `t('a.b.c')`: אופטימיזציות אפשריות אך גוזלות זמן רב, ובפרויקטים גדולים יש סיכון לדפוסים בעייתיים (מרחבי שמות + טעינה דינמית + טיפוסים).

החבילה כבדה במיוחד (~20.0kb, שזה בערך פי 4.2 מ-`react-intlayer`).

פורמטי ההודעות גם הם שונים: `use-intl` משתמשת ב-ICU MessageFormat, בעוד ש-`i18next` משתמשת בפורמט משלה, מה שמסבך כלים או הגירות אם משלבים ביניהם.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

`Lingui` זוכה לעתים קרובות לשבחים. באופן אישי מצאתי שזרימת העבודה סביב `lingui extract` / `lingui compile` מורכבת יותר מגישות אחרות, ללא יתרון ברור בבנצ'מרק זה של TanStack Start. הבחנתי גם בתחבירים לא עקביים שמבלבלים כלי AI (למשל `t()`, `t''`, `i18n.t()`, `<Trans>`).

</Tab>
<Tab label="react-intl" value="react-intl">

**(react-intl)** (`react-intl@10.1.26`):

`react-intl` היא מימוש בעל ביצועים טובים מצוות Format.js. ה-DX נשאר מילולי: `const intl = useIntl()` + `intl.formatMessage({ id: "xx.xx" })` מוסיף מורכבות, עבודת JavaScript נוספת, וקושר את מופע ה-i18n הגלובלי לצמתים רבים בעץ ה-React.

החבילה כבדה גם היא (~15.8kb, שזה בערך פי 3.3 מ-`react-intlayer`).

</Tab>
</Tabs>

### 4 - המלצות

בבנצ'מרק זה של TanStack Start אין מקבילה ישירה ל-`next-translate` (תוסף Next.js + `getStaticProps`). עבור צוותים שממש מעוניינים ב-API מסוג `t()` עם אקוסיסטם בוגר, `react-i18next` ו-`use-intl` נותרות בחירות "סבירות", אך צפו להשקיע זמן רב באופטימיזציה כדי למנוע זליגת תוכן.

<Tabs>

<Tab label="react-intlayer" value="react-intlayer">

**(Intlayer)** (`react-intlayer@9.5.10`):

לא אשפוט באופן אישי את `react-intlayer` למען האובייקטיביות, מכיוון שזהו הפתרון שלי עצמי.

</Tab>
</Tabs>

### הערה אישית

הערה זו היא אישית ואינה משפיעה על תוצאות הבנצ'מרק. ועדיין, בעולם ה-i18n רואים לעתים קרובות קונצנזוס סביב תבנית כמו `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` עבור תוכן מתורגם.

באפליקציות React, הזרקת פונקציה כ-`ReactNode` היא, לדעתי, anti-pattern. היא גם מוסיפה מורכבות מיותרת ותקורת ביצוע של JavaScript (גם אם היא בקושי מורגשת).

## שאלות נפוצות

<FAQ>

<Question title="באיזו ספריית i18n כדאי להשתמש עם TanStack Start?">

בדוח של דצמבר 2026, כשהתוכן מפוצל לפי דף ולפי שפה, הדפים שוקלים 127.8 KB עם `react-intlayer`, 130.5 KB עם `use-intl` ו-137.0 KB עם `react-i18next`, לעומת 117.3 KB ללא i18n. `react-i18next` ו-`use-intl` הן בחירות בשלות עם ecosystem גדול, אבל דורשות יותר עבודה כדי לבצע אופטימיזציה. `react-intlayer` היא הספרייה שלי, אז שקלו את ההמלצה שלי בהתאם.

</Question>

<Question title="מה ההבדל בין react-i18next ל-use-intl ב-TanStack Start?">

`use-intl` משתמשת ב-ICU MessageFormat, ואילו `react-i18next` משתמשת בפורמט של i18next, וזה משנה אם אתם עוברים ביניהן. `use-intl` גם קלה יותר: בערך 13.0 KB לעומת 20.0 KB עבור הספרייה. שתיהן משתמשות בפונקציית `t()` ודורשות namespaces יחד עם טעינה דינמית, שמתוחזקים ידנית, כדי להשאיר דפים ו-locales אחרים מחוץ ל-bundle של route.

</Question>

<Question title="איך טוענים תרגומים בטעינה עצלה לפי locale ב-TanStack Start?">

עם Intlayer, הגדירו את `dictionary.importMode` ל-`'dynamic'` בקובץ `intlayer.config.ts`. כל מילון נטען אז רק עבור ה-locale הנוכחי. עם ספרייה בסגנון `t()`, פצלו את ההודעות לקובץ אחד לכל locale ו-namespace, ואז ייבאו אותן דינמית לכל route.

```ts
dictionary: {
  importMode: "dynamic";
}
```

ראו [אופטימיזציה של ה-bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md).

</Question>

</FAQ>
