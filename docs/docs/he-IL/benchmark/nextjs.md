---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: "פתרון ה-i18n הטוב ביותר עבור Next.js בשנת 2027, דוח בנצ'מרק"
description: "השוו בין ספריות בינאום (i18n) עבור Next.js כגון next-intl, next-i18next ו-Intlayer. דוח ביצועים מפורט על גודל חבילה, זליגת תוכן ותגובתיות."
keywords:
  - בנצ'מרק
  - i18n
  - intl
  - nextjs
  - ביצועים
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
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

# ספריות i18n עבור Next.js, דוח בנצ'מרק 2027

בניתי את אותה אפליקציית Next.js (10 דפים, 10 שפות) עם כל ספריית i18n, ומדדתי מה הדפדפן מוריד.

## תוכן עניינים

<Toc/>

## בנצ'מרק אינטראקטיבי

<I18nBenchmark framework="nextjs" vertical/>

## הפניה לתוצאות:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [צפו בנתוני הבנצ'מרק המלאים](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 בדצמבר 2026)
- [צפו במאגר הבנצ'מרק המלא](https://github.com/intlayer-org/benchmark-i18n)

## מבוא

לספריות בינאום יש השפעה כבדה על האפליקציה שלכם. הסיכון המרכזי הוא טעינת תוכן עבור כל דף וכל שפה כאשר המשתמש מבקר רק בדף בודד.

לדוגמה, במקרים הגרועים ביותר, לאחר הוספת בינאום הדף שלכם עלול להיות גדול פי 2 כמעט.

השפעה נוספת של ספריות i18n היא האטה בקצב הפיתוח. הפיכת רכיבים לבעלי תוכן רב-לשוני על פני שפות שונות גוזלת זמן רב.

מכיוון שהבעיה מורכבת, קיימים פתרונות רבים, חלקם מתמקדים ב-DX (חוויית מפתח), אחרים בביצועים או בסקלאביליות וכדומה. Intlayer מנסה לבצע אופטימיזציה על פני כל הממדים הללו.

> כדי להבין מהיכן הגיעו הספריות הללו, קראו את ההיסטוריה של JavaScript i18n.

- [ההיסטוריה של JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

## תקציר (TL;DR)

- **הדפים הקלים ביותר**: `next-intlayer` ו-`next-translate` מוסיפות 1 עד 2 KB לאפליקציה ללא i18n.
- **הטרנדית ביותר**: `next-intl`. היא כבדה (פי ~2.6 מהגודל של `next-intlayer`) ומורכבת לאופטימיזציה באפליקציה גדולה.
- **פופולרית, עם הרבה פלאגינים**: `next-i18next`. גם הספרייה הזו כבדה (פי ~4.1 מ-`next-intlayer`).
- **להימנע מ**: `gt-next` ו-`lingo.dev`, בשל בעיות ביצועים חמורות, vendor lock-in ובאגים ששוברים את ה-build.

![כמות ה-JavaScript שיורדת לכל דף ב-13 תצורות i18n של Next.js, ב-static וב-scoped dynamic: מ-145.2 KB עם next-intlayer ועד 281.4 KB עם tolgee, לעומת 144.3 KB ללא i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## בדקו את האפליקציה שלכם

[סורק ה-SEO ל-i18n](https://intlayer.org/i18n-seo-scanner) החינמי בודק את הבעיות האלה בדפים שלכם.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## הבעיה

ישנן שתי דרכים עיקריות להגביל את ההשפעה של אפליקציה רב-לשונית על גודל ה-bundle שלכם:

- פיצול ה-JSON (או התוכן) על פני קבצים / משתנים / מרחבי שמות (namespaces) כדי שה-bundler יוכל לבצע tree-shaking לתוכן שאינו בשימוש עבור דף נתון
- טעינה דינמית של תוכן הדף רק בשפת הדף הנצפית

מגבלות טכניות עבור גישות אלו:

**טעינה דינמית**

Next.js לא מתייחס ל-`locale` כקבוע בזמן ה-build, גם עם `[locale]/page.tsx` ו-`generateStaticParams`. הדרך העיקרית להגביל זאת היא ייבוא דינמי (למשל `import(`./locales/${locale}.json`)`).

Next.js מייצר אז קובץ JS אחד לכל שפה, והדפדפן מביא אותו בבקשת HTTP נוספת.

> גם `Tolgee` (`fetch()` על קובצי JSON ב-`/public`) ו-`next-translate` (`getStaticProps`) עולות בקשה נוספת אחת.

**פיצול תוכן**

עם `t('my-object.my-key')`, הספרייה בדרך כלל צריכה את כל ה-JSON כדי למצוא את המפתח, ולכן נשלח גם תוכן שאינו בשימוש.

כדי להקל על כך, חלק מהספריות מבקשות מכם להצהיר לכל דף אילו מרחבי שמות לטעון, לדוגמה `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international`.

לעומת זאת, `Paraglide` מוסיפה שלב נוסף לפני ה-build כדי להפוך JSON לסמלים שטוחים כגון `const en_my_var = () => 'my value'`. בתיאוריה הדבר מאפשר tree-shaking של תוכן שאינו בשימוש בדף. כפי שנראה, לשיטה זו עדיין יש פשרות (trade-offs).

לבסוף, `Intlayer` מיישמת אופטימיזציה בזמן ה-build כך ש-`useIntlayer('my-key')` מוחלף בתוכן המתאים ישירות.

## מתודולוגיה

עבור בנצ'מרק זה, השווינו בין הספריות הבאות:

- `Base App` (ללא ספריית i18n)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/packages/next-intlayer/exports.md) (גרסה 9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-intl.md) (גרסה 9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-i18next.md) (גרסה 9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (גרסה 16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (גרסה 4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (גרסה 6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (גרסה 3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (גרסה 1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (גרסה 2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (גרסה 7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (גרסה 0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (גרסה 0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (גרסה 11.1.24)

אלה הגרסאות שסקרתי. הדוח מדצמבר מדד גרסאות חדשות יותר.

האפליקציה רצה על Next.js `16.5.0` עם App Router.

בניתי אפליקציה רב-לשונית עם **10 דפים** ו-**10 שפות**.

השווינו **ארבע אסטרטגיות טעינה**:

| אסטרטגיה         | ללא מרחבי שמות (גלובלי)             | עם מרחבי שמות (scoped)                                     |
| :--------------- | :---------------------------------- | :--------------------------------------------------------- |
| **טעינה סטטית**  | **סטטי**: הכל בזיכרון בזמן העלייה.  | **סטטי מתוחם**: מפוצל לפי מרחב שמות; הכל נטען בזמן העלייה. |
| **טעינה דינמית** | **דינמי**: טעינה לפי דרישה לכל שפה. | **דינמי מתוחם**: טעינה פרטנית לכל מרחב שמות ולכל שפה.      |

![זליגת תוכן תיאורטית עבור 10 דפים ב-10 שפות: 30 KB כשהתוכן scoped ודינמי, 300 KB עם רק אחד מהשניים, 3000 KB ללא אף אחד מהם](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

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
- **גודל חבילה ממוצע לרכיב (Average component bundle size)**: רכיבי ממשק משתמש נפוצים נמדדים **אחד אחד** במקום להסתתר בתוך מספר ענק אחד של האפליקציה כולה. זה מראה האם בינאום מנפח בשקט רכיבים יומיומיים. לדוגמה, אם הרכיב שלכם מרנדר מחדש, הוא יטען את כל הנתונים הללו מהזיכרון.
- **זמן תגובה בהחלפת שפה**: החלפתי את השפה באמצעות הפקד של האפליקציה עצמה ומדדתי כמה זמן לוקח עד שהדף התחלף בבירור, מה שמבקר היה מבחין בו, ולא שלב מעבדה מיקרוסקופי.
- **עבודת רינדור לאחר שינוי שפה**: מעקב ממוקד יותר: כמה מאמץ נדרש מהממשק כדי לצייר מחדש (repaint) את השפה החדשה ברגע שההחלפה מתבצעת. שימושי כאשר הזמן "המורגש" ועלות ה-framework מתפצלים.
- **זמן טעינת דף ראשוני (Initial page load time)**: מרגע הניווט ועד שהדפדפן מחשיב את הדף כטעון במלואו עבור התרחישים שנבדקו.
- **זמן הידרציה (Hydration time)**: כאשר האפליקציה חושפת זאת, כמה זמן הקליינט משקיע בהפיכת ה-HTML מהשרת למשהו שניתן ללחוץ עליו. מקף בטבלאות פירושו שאותו מימוש לא סיפק נתון הידרציה אמין בבנצ'מרק זה.

## כוכבי GitHub

כוכבי GitHub הם אינדיקטור חזק לפופולריות של פרויקט, אמון הקהילה ורלוונטיות לטווח ארוך. למרות שאינם מדד ישיר לאיכות טכנית, הם משקפים כמה מפתחים מוצאים את הפרויקט שימושי, עוקבים אחר התקדמותו ונוטים לאמץ אותו.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## פעילות Commits

כוכבים מעידים על פופולריות. Commits מראים כמה עבודה מושקעת בפרויקט. נכון למועד כתיבת שורות אלו, Intlayer מונה כ-8,700 קומיטים, יותר מרוב הספריות המושוות כאן, וכפי 5 יותר מ-`next-intl` או `next-i18next`.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer הוא מונו-ריפו (monorepo), כך שהספירה שלו כוללת כל חבילת framework, את ה-CLI ואת התיעוד. קראו קומיטים כסימן לפעילות, לא כמדד יחיד לאיכות.

## הורדות npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

ההורדות מיטיבות עם הספריות הוותיקות ביותר, שעדיין מותקנות בכל פרויקט שבחר בהן לפני שנים ובכל הרצת CI.

עוזרי AI מגבירים זאת: הם מציעים את `next-intl` או את `i18next` כברירת מחדל, כי אותן ראו הכי הרבה באימון. השוו לפי הבנצ'מרק ולא לפי ההורדות.

## תוצאות בפירוט

### 1 - פתרונות שכדאי להימנע מהם

פתרונות מסוימים, כגון `gt-next` או `lingo.dev`, עדיף בבירור להימנע מהם. הם משלבים נעילת ספק עם זיהום בסיס הקוד שלכם. למרות שעות רבות של ניסיונות להטמיע אותם, מעולם לא הצלחתי לגרום להם לעבוד ב-TanStack Start או ב-Next.js.

בעיות שנתקלתי בהן:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- מוסיפה כ-55 KB לדף של 144 KB.
- שגיאת `Quota Exceeded, please upgrade your plan` כבר ב-build הראשון עם General Translation.
- התרגומים אינם מרונדרים: `Error: <T> used on the client-side outside of <GTProvider>`, מה שנראה כבאג בספרייה.
- האפליקציה נשברה עם `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. המתחזק תיקן זאת תוך 24 שעות מ[הדיווח שלי](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- חוסמת רינדור סטטי של דפי Next.js.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- חריגה ממכסת ה-AI חוסמת את ה-build, כך שאי אפשר לעלות לפרודקשן בלי לשלם.
- הקומפיילר פספס כמעט 40% מהתוכן. נאלצתי לשכתב כל `.map` לבלוקים שטוחים של קומפוננטות.
- ה-CLI עמוס באגים ונהג לאפס את קובץ ההגדרות ללא סיבה.
- הוספת תוכן מחקה את קובצי ה-JSON שנוצרו ב-build: קומץ מפתחות חדשים יכול היה למחוק יותר מ-300 מפתחות קיימים.

</Tab>
</Tabs>

### 2 - פתרונות ניסיוניים

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

הרעיון מעניין אך עדיין לא ישים. נתקלתי בבעיות ריאקטיביות ונאלצתי לכפות רינדור מחדש של ה-provider. התיעוד די לא ברור, מה שמקשה על ההתחלה. בדוח אין נתוני Next.js עבורה.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

הגישה חדשנית ומחושבת היטב, אבל ה-tree-shaking המפורסם לא עבד בתצורות ה-Next.js וה-TanStack Start שלי. גם תהליך העבודה מורכב יותר מאפשרויות אחרות, ונראה שהכלי ממוקד ב-Vite יותר מאשר ב-Next.js.

אני לא אוהב את הצורך לייצר מחדש את קובצי ה-JS לפני כל push: זה סיכון קבוע ל-merge conflicts.

כל השפות נשארות ב-bundle, ואין דרך לטעון אותן ב-lazy loading, כך שהדפים גדלים עם כל שפה שמוסיפים.

אין store (כמו React context) עבור ה-locale הנוכחי. כל node קורא אותו מה-cookie או מה-localStorage, עבודה מיותרת שפוגעת בריאקטיביות של הקומפוננטות.

> גודל הספרייה קרוב לאפס כי הקוד נוצר בתוך ה-codebase שלכם, רק עם הלוגיקה שבשימוש. Intlayer מגיעה לתוצאה דומה באמצעות משתני סביבה שמוזרקים בזמן ה-build. בסופו של דבר שתיהן קלות פי 2.6 עד 9 מ-`next-intl` ומ-`next-i18next`.

</Tab>
</Tabs>

### 3 - פתרונות סבירים

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

פותרת רבות מהבעיות שלמעלה, אבל היה לי קשה יותר לאמץ אותה לעומת כלים דומים. אין type safety: נאלצתי לעטוף את הפונקציות שלה כדי לזהות מפתחות חסרים. הספרייה כבדה יחסית (14.3 KB, פי ~2.8 מ-`next-intlayer`).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

האפשרות הטרנדית ביותר וזו שסוכני AI מקדמים הכי הרבה, לדעתי שלא בצדק. קל להתחיל, אבל להגביל את הזליגה זה מורכב: שילוב של טעינה דינמית, namespaces וטיפוסי TypeScript מאט מאוד את הפיתוח. `NextIntlClientProvider` ו-`useTranslations` שוקלים 13.2 KB (פי ~2.6 מ-`next-intlayer`). בעבר היא חסמה רינדור סטטי. נראה שה-helper `setRequestLocale()` פותר זאת עבור קבצים מרוכזים כמו `en.json`, אבל הרינדור הסטטי עדיין נשבר כשהתוכן מפוצל ל-namespaces כמו `en/shared.json`.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

כנראה האפשרות הפופולרית ביותר, כי הייתה בין הראשונות, עם הרבה פלאגינים של הקהילה. יש לה אותם חסרונות עיקריים כמו ל-`next-intl`, ו-`I18nProvider` עם `useTranslation` שוקלים 21.3 KB (פי ~4.1 מ-`next-intlayer`).

פורמטי ההודעות שונים גם הם: `next-intl` משתמשת ב-ICU MessageFormat, בעוד ש-`i18next` משתמשת בפורמט משלה.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

לא שונה בהרבה מ-`next-intl` או מ-`next-i18next`. לפונקציה `scopedT()`, המיועדת לתרגומים של namespace אחד, כמעט אין השפעה על גודל ה-bundle.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

זוכה לשבחים רבים. תהליך העבודה `lingui extract` / `lingui compile` היה בעיניי מורכב יותר מהחלופות, בלי יתרון ברור. גם התחבירים הלא עקביים (`t()`, `t''`, `i18n.t()`, `<Trans>`) מבלבלים כלי AI.

</Tab>
</Tabs>

### 4 - המלצות

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

ההמלצה העיקרית שלי אם אתם אוהבים API בסגנון `t()`, ואחת הספריות הקלות ביותר (3.2 KB). `next-translate-plugin` טוען את ה-namespaces דרך `getStaticProps`. ההצהרה עליהם לכל דף ב-config קלה יותר לתחזוקה מאשר ב-`next-intl` או ב-`next-i18next`. בגרסה `3.1.2` הרינדור הסטטי לא עבד: Next.js חזר לרינדור דינמי.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

זה הפתרון שלי, ולכן לא אסקור אותו.

</Tab>
</Tabs>

### הערה אישית

הערה זו היא אישית ואינה משפיעה על תוצאות הבנצ'מרק. רוב ספריות ה-i18n מסכימות על `const t = useTranslation('xx')` ועל `<>{t('xx.xx')}</>`.

ב-React, הזרקת פונקציה כ-`ReactNode` היא לדעתי anti-pattern. היא מוסיפה מורכבות שאפשר להימנע ממנה וקצת הרצת JavaScript, גם אם בקושי מורגשת.

## שאלות נפוצות

<FAQ>

<Question title="מהי ספריית ה-i18n הטובה ביותר ל-Next.js App Router?">

זה תלוי במה שאתם מבקשים לייעל. בדוח של דצמבר 2026, `next-intlayer` ו-`next-translate` מפיקות את הדפים הקלים ביותר, ומוסיפות 1 עד 2 KB לאותה אפליקציה ללא i18n. `next-translate` היא בחירה טובה ל-API בסגנון `t()`. `next-intl` ו-`next-i18next` פופולריות, אבל הספריות שלהן כבדות בערך פי 2.6 ופי 4.1 מ-`next-intlayer`. שימו לב שאני המחבר של Intlayer.

</Question>

<Question title="מה ההבדל בין next-intl ל-next-i18next?">

שתיהן חושפות פונקציית `t()` ומסתמכות על namespaces שאתם מצהירים עליהם בכל דף כדי להגביל תוכן שאינו בשימוש. ההבדלים העיקריים הם פורמט ההודעות והמשקל: `next-intl` משתמשת ב-ICU MessageFormat, ואילו `next-i18next` משתמשת בפורמט של i18next. ה-provider וה-hook שלהן שוקלים 13.2 KB ב-`next-intl` ו-21.3 KB ב-`next-i18next` במדד הזה.

</Question>

<Question title="למה דף ה-Next.js שלי טוען תרגומים לכל השפות?">

Next.js לא מתייחס ל-`locale` כקבוע בזמן build, גם עם `[locale]/page.tsx` ו-`generateStaticParams`, ולכן Webpack או Turbopack יכולים לארוז כל שפה בכל דף. טענו את ההודעות באמצעות dynamic import של ה-locale הנוכחי, במחיר של בקשה נוספת אחת. עם Intlayer, הגדירו את `dictionary.importMode` ל-`'dynamic'` והתקינו `@intlayer/swc`. ראו [אופטימיזציה של ה-bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md).

</Question>

</FAQ>
