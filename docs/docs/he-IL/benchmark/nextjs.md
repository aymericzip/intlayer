---
createdAt: 2026-04-20
updatedAt: 2026-12-23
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

## TL;DR

- **הדפים הקלים ביותר**: `next-intlayer` ו-`next-translate` מוסיפות 1 עד 2 KB לאפליקציה ללא i18n.
- **הטרנדית ביותר**: `next-intl`. היא כבדה (פי ~2.6 מהגודל של `next-intlayer`) ומורכבת לאופטימיזציה באפליקציה גדולה.
- **פופולרית, עם הרבה פלאגינים**: `next-i18next`. גם הספרייה הזו כבדה (פי ~4.1 מ-`next-intlayer`).
- **להימנע מ**: `gt-next` ו-`lingo.dev`, בשל בעיות ביצועים חמורות, vendor lock-in ובאגים ששוברים את ה-build.

![כמות ה-JavaScript שיורדת לכל דף ב-13 תצורות i18n של Next.js, ב-static וב-scoped dynamic: מ-145.2 KB עם next-intlayer ועד 281.4 KB עם tolgee, לעומת 144.3 KB ללא i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## תוכן עניינים

<Toc/>

## בנצ'מרק אינטראקטיבי

<I18nBenchmark framework="nextjs" vertical/>

הנתונים מהדוח של 5 בדצמבר 2026: [הנתונים המלאים](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [קוד המקור](https://github.com/intlayer-org/benchmark-i18n).

## למה i18n מכבידה על הדפים

דף צריך רק את הטקסט שלו, בשפה של המבקר. שני סוגי טקסט נוספים זולגים לעיתים קרובות ל-bundle שלו:

- **שפות אחרות**: התוכן של `/fr/about` כשפותחים את `/en/about`.
- **דפים אחרים**: התוכן של `/en/contact` כשפותחים את `/en/about`.

במקרה הגרוע ביותר, הדף גדל כמעט פי 2. כמות הזליגה תלויה באסטרטגיית הטעינה:

| אסטרטגיה           | התוכן שיורד              | הפשרה                                      |
| :----------------- | :----------------------- | :----------------------------------------- |
| **Static**         | כל הדפים, כל השפות       | פשוט, ללא בקשה נוספת, ה-bundle הגדול ביותר |
| **Dynamic**        | כל הדפים, השפה הנוכחית   | בקשה נוספת אחת, מתאים לשפות רבות           |
| **Scoped static**  | הדף הנוכחי, כל השפות     | תוכן מפוצל לפי namespace, ללא בקשה נוספת   |
| **Scoped dynamic** | הדף הנוכחי, השפה הנוכחית | ההורדה הקטנה ביותר, בקשה נוספת אחת         |

![זליגת תוכן תיאורטית עבור 10 דפים ב-10 שפות: 30 KB כשהתוכן scoped ודינמי, 300 KB עם רק אחד מהשניים, 3000 KB ללא אף אחד מהם](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### פיצול לפי שפה

Next.js לא מתייחס ל-`locale` כקבוע בזמן ה-build, גם עם `[locale]/page.tsx` ו-`generateStaticParams`. לכן Webpack ו-Turbopack עלולים להכניס את כל השפות לכל דף. dynamic import מונע זאת:

```ts
const messages = await import(`./locales/${locale}.json`);
```

Next.js מייצר אז קובץ JS אחד לכל שפה, והדפדפן מביא אותו בבקשת HTTP נוספת. גם `Tolgee` (`fetch()` על קובצי JSON ב-`/public`) ו-`next-translate` (`getStaticProps`) עולות בקשה נוספת אחת.

### פיצול לפי דף

עם `t('my-object.my-key')`, הספרייה בדרך כלל צריכה את כל ה-JSON כדי למצוא את המפתח, ולכן נשלח גם תוכן שאינו בשימוש. הספריות פותרות זאת בשלוש דרכים:

| גישה                                                                             | ספריות                                                                        |
| :------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| אתם מצהירים על ה-namespaces שכל דף טוען                                          | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| כל מפתח הופך לפונקציה לפני ה-build, כך שה-bundler יכול להסיר את אלה שאינם בשימוש | `Paraglide`                                                                   |
| ה-build מחליף את `useIntlayer('my-key')` בתוכן שלו                               | `Intlayer`                                                                    |

## סקירת הספריות

אלה הדעות שלי אחרי שהטמעתי כל ספרייה, בגרסה שמופיעה בכותרת. הגדלים לקוחים מהדוח האחרון.

### פתרונות שכדאי להימנע מהם

שתיהן משלבות vendor lock-in עם זיהום ה-codebase שלכם. אחרי שעות רבות, מעולם לא הצלחתי לגרום להן לעבוד ב-Next.js או ב-TanStack Start.

#### gt-next (11.1.24)

- מוסיפה כ-55 KB לדף של 144 KB.
- `Quota Exceeded, please upgrade your plan` כבר ב-build הראשון.
- התרגומים אינם מרונדרים: `Error: <T> used on the client-side outside of <GTProvider>`, מה שנראה כבאג בספרייה.
- האפליקציה נשברה עם `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. המתחזק תיקן זאת תוך 24 שעות מ[הדיווח שלי](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- חוסמת רינדור סטטי של דפי Next.js.

#### @lingo.dev/compiler (0.4.12)

- חריגה ממכסת ה-AI חוסמת את ה-build, כך שאי אפשר לעלות לפרודקשן בלי לשלם.
- הקומפיילר פספס כמעט 40% מהתוכן. נאלצתי לשכתב כל `.map` לבלוקים שטוחים של קומפוננטות.
- ה-CLI עמוס באגים ונהג לאפס את קובץ ההגדרות ללא סיבה.
- הוספת תוכן מחקה את קובצי ה-JSON שנוצרו ב-build: קומץ מפתחות חדשים יכול היה למחוק יותר מ-300 מפתחות קיימים.

### פתרונות ניסיוניים

#### wuchale (0.26.6)

הרעיון מעניין אך עדיין לא ישים. נתקלתי בבעיות ריאקטיביות ונאלצתי לכפות רינדור מחדש של ה-provider. התיעוד די לא ברור, מה שמקשה על ההתחלה.

#### @inlang/paraglide-js (2.15.1)

הגישה חדשנית ומחושבת היטב, אבל ה-tree-shaking המפורסם לא עבד בתצורות ה-Next.js וה-TanStack Start שלי. גם תהליך העבודה מורכב יותר מאפשרויות אחרות, ונראה שהכלי ממוקד ב-Vite יותר מאשר ב-Next.js.

- כל השפות נשארות ב-bundle, ואין דרך לטעון אותן ב-lazy loading, כך שהדפים גדלים עם כל שפה שמוסיפים.
- אין store (כמו React context) עבור ה-locale הנוכחי. כל node קורא אותו מה-cookie או מה-localStorage, עבודה מיותרת שפוגעת בריאקטיביות של הקומפוננטות.
- אני לא אוהב את הצורך לייצר מחדש את קובצי ה-JS לפני כל push: זה סיכון קבוע ל-merge conflicts.

גודל הספרייה קרוב לאפס כי הקוד נוצר בתוך ה-codebase שלכם, רק עם הלוגיקה שבשימוש. Intlayer מגיעה לתוצאה דומה באמצעות משתני סביבה שמוזרקים בזמן ה-build. בסופו של דבר שתיהן קלות פי 2.6 עד 9 מ-`next-intl` ומ-`next-i18next`. ראו [האם Intlayer קלה יותר מ-Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/is_intlayer_lighter_than_paraglide.md)

### פתרונות סבירים

#### @tolgee/react (7.2.0)

פותרת רבות מהבעיות שלמעלה, אבל היה לי קשה יותר לאמץ אותה לעומת כלים דומים. אין type safety: נאלצתי לעטוף את הפונקציות שלה כדי לזהות מפתחות חסרים. הספרייה כבדה יחסית (14.3 KB, פי ~2.8 מ-`next-intlayer`).

#### next-intl (4.14.2)

האפשרות הטרנדית ביותר וזו שסוכני AI מקדמים הכי הרבה, לדעתי שלא בצדק. קל להתחיל, אבל להגביל את הזליגה זה מורכב: שילוב של טעינה דינמית, namespaces וטיפוסי TypeScript מאט מאוד את הפיתוח. `NextIntlClientProvider` ו-`useTranslations` שוקלים 13.2 KB (פי ~2.6 מ-`next-intlayer`).

בעבר היא חסמה רינדור סטטי. נראה שה-helper `setRequestLocale()` פותר זאת עבור קבצים מרוכזים כמו `en.json`, אבל הרינדור הסטטי עדיין נשבר כשהתוכן מפוצל ל-namespaces כמו `en/shared.json`.

#### next-i18next (16.3.0)

כנראה האפשרות הפופולרית ביותר, כי הייתה בין הראשונות, עם הרבה פלאגינים של הקהילה. יש לה אותם חסרונות עיקריים כמו ל-`next-intl`, ו-`I18nProvider` עם `useTranslation` שוקלים 21.3 KB (פי ~4.1 מ-`next-intlayer`). היא משתמשת בפורמט הודעות משלה, בעוד `next-intl` משתמשת ב-ICU MessageFormat.

#### next-international (1.3.1)

לא שונה בהרבה מ-`next-intl` או מ-`next-i18next`. לפונקציה `scopedT()`, המיועדת לתרגומים של namespace אחד, כמעט אין השפעה על גודל ה-bundle.

#### @lingui/core (6.6.0)

זוכה לשבחים רבים. תהליך העבודה `lingui extract` / `lingui compile` היה בעיניי מורכב יותר מהחלופות, בלי יתרון ברור. גם התחבירים הלא עקביים (`t()`, `t''`, `i18n.t()`, `<Trans>`) מבלבלים כלי AI.

### המלצות

#### next-translate (3.2.0)

ההמלצה העיקרית שלי אם אתם אוהבים API בסגנון `t()`, ואחת הספריות הקלות ביותר (3.2 KB). `next-translate-plugin` טוען את ה-namespaces דרך `getStaticProps`. ההצהרה עליהם לכל דף ב-config קלה יותר לתחזוקה מאשר ב-`next-intl` או ב-`next-i18next`.

בגרסה `3.1.2` הרינדור הסטטי לא עבד: Next.js חזר לרינדור דינמי.

#### next-intlayer (9.5.10)

זה הפתרון שלי, ולכן לא אסקור אותו.

### הערה אישית על t()

רוב ספריות ה-i18n מסכימות על `const t = useTranslation('xx')` ועל `<>{t('xx.xx')}</>`. ב-React, הזרקת פונקציה כ-`ReactNode` היא לדעתי anti-pattern. היא מוסיפה מורכבות שאפשר להימנע ממנה וקצת הרצת JavaScript, גם אם בקושי מורגשת.

## פופולריות ופעילות

### כוכבי GitHub

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Commits

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer היא monorepo: הספירה שלה כוללת את החבילות של כל הפריימוורקים, את ה-CLI ואת התיעוד.

### הורדות npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

ההורדות מיטיבות עם הספריות הוותיקות ביותר, שעדיין מותקנות בכל פרויקט שבחר בהן לפני שנים ובכל הרצת CI. עוזרי AI מגבירים זאת: הם מציעים את `next-intl` או את `i18next` כברירת מחדל, כי אותן ראו הכי הרבה באימון. השוו לפי הבנצ'מרק ולא לפי ההורדות.

## מתודולוגיה

האפליקציה רצה על Next.js `16.5.0` עם App Router. כל דף נפתח בדפדפן אמיתי, והגדלים הם ב-gzip. גודל הספרייה הוא העלות של ה-provider וה-hooks בקומפוננטה ריקה, לפני כל תרגום.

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

`wuchale` נסקרת למעלה, אבל אין לה נתוני Next.js בדוח. זמן hydration חסר פירושו שהספרייה לא סיפקה ערך אמין.

## בדקו את האפליקציה שלכם

[סורק ה-SEO ל-i18n](https://intlayer.org/i18n-seo-scanner) החינמי בודק את הבעיות האלה בדפים שלכם.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

בנצ'מרקים נוספים: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/svelte.md). כדי להבין מאיפה הגיעו הספריות האלה, קראו את [ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md).
