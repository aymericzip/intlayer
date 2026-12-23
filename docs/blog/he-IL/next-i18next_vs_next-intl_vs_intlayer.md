---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "next-intl מול next-i18next מול Intlayer (השוואה 2027)"
description: "next-intl, ‏next-i18next 16 ו-Intlayer ב-App Router של Next.js 16: ‏Server Components, ‏proxy.ts, גודל ה-bundle, זליגת תוכן ומפתחות עם טיפוסים."
keywords:
  - next-intl vs i18next
  - next-intl מול next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js i18n
  - Server Components
  - בינאום
  - בלוג
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl מול next-i18next מול Intlayer: איזו ספריית i18n ל-Next.js ב-2027?

![next-intl מול next-i18next מול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

שלוש הספריות מתרגמות אפליקציית App Router של Next.js 16, כולל Server Components ו-`proxy.ts`. ההבדלים ביניהן הם איפה התוכן נמצא, כמה ממנו מגיע לדפדפן, וכמה מהטיפוסים והפיצול אתם מחברים בעצמכם.

להגדרה מלאה, עקבו אחרי [המדריך ל-next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_using_next-intl.md) או [המדריך ל-next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_using_next-i18next.md).

- [המדריך ל-next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_using_next-intl.md)
- [המדריך ל-next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_using_next-i18next.md)

<TOC/>

## בקצרה

- **כבר עובדים עם next-i18next או i18next**: הישארו עם next-i18next. גרסה 16 תומכת ב-App Router ‏(`getT()` ב-Server Components, ‏`useT()` ב-Client Components, ‏`createProxy()` עבור `proxy.ts`), יחד עם כל האקוסיסטם של הפלאגינים של i18next.
- **אפליקציית App Router חדשה, האפשרות המתועדת ביותר**: next-intl. ה-`useTranslations` שלה עובד ב-Client Components וב-Server Components שאינם אסינכרוניים, והיא קוראת הודעות ICU באופן מובנה.
- **הרבה דפים ולוקאלים, וחשוב לכם מה כל דף מוריד**: Intlayer. ב-benchmark של Next.js, רק `next-intlayer` ושני מתאמי התאימות שלה שמרו על כל דף עם 0% תוכן מדפים אחרים ו-0% מלוקאלים אחרים, בלי לפצל הודעות ידנית. כשההודעות נטענו ב-layout, ‏next-intl ו-next-i18next שלחו כ-90% תוכן ששייך לדפים אחרים.
- **מפתחות עם טיפוסים שלא צריך לתחזק**: Intlayer מייצרת את הטיפוסים שלה מקובצי התוכן. next-intl (דרך `AppConfig`) ו-i18next (דרך `CustomTypeOptions`) מגדירות טיפוסים למפתחות מתוך הצהרה שאתם צריכים לשמור מסונכרנת.
- **תרגומים שמגיעים כ-JSON בפורמט ICU מ-TMS או מסוכנות תרגום**: next-intl. ‏next-i18next צריכה את הפלאגין `i18next-icu`. ‏Intlayer קוראת ICU עם `format: "icu"`, אבל הקבצים שלה, אחד לכל קומפוננטה, דורשים tooling לפני שמתרגם יכול לקבל קטלוג אחד.

המגבלות של Intlayer: היא דורשת פלאגין build, האקוסיסטם שלה קטן יותר, ותוכן שמפוזר בין קומפוננטות קשה יותר להעביר ל-TMS. מתאמי התאימות שלה שומרים על ה-API של next-intl או של next-i18next, כך שמיגרציה לא מתחילה בשכתוב (ראו את השאלות הנפוצות).

## השוואת תכונות

| תכונה                      | `next-intl`                                                 | `next-i18next` 16               | Intlayer (`next-intlayer`)                        |
| :------------------------- | :---------------------------------------------------------- | :------------------------------ | :------------------------------------------------ |
| איפה התוכן נמצא            | JSON אחד לכל לוקאל                                          | JSON לכל לוקאל ולכל namespace   | `.content.ts` (או JSON, ‏Markdown) לצד הקומפוננטות |
| Server Components          | `useTranslations` (סינכרוני), `getTranslations` (אסינכרוני) | `getT()` (עם await)             | `useIntlayer` (סינכרוני)                          |
| Client Components          | `useTranslations`                                           | `useT()`                        | `useIntlayer`, אותו import כמו בשרת               |
| ניתוב לוקאלים ב-`proxy.ts` | `createMiddleware(routing)`                                 | `createProxy(config)`           | `intlayerProxy`                                   |
| טעינת תוכן לפי דף          | ידנית: העברת תת-קבוצה של הודעות לכל נתיב                    | ידנית: namespaces לכל דף        | אוטומטית, על ידי פלאגין ה-build                   |
| מפתחות עם טיפוסים          | אופציונלי (`AppConfig`)                                     | אופציונלי (`CustomTypeOptions`) | נוצרים כברירת מחדל                                |
| תרגומים חסרים              | fallback בזמן ריצה                                          | fallback בזמן ריצה              | אזהרות build, ‏`npx intlayer content test` ב-CI    |
| הודעות ICU                 | מובנה                                                       | הפלאגין `i18next-icu`           | `format: "icu"`                                   |
| טקסט עשיר                  | `t.rich`                                                    | `<Trans>`                       | JSX, ‏Markdown ו-HTML בתוך התוכן                   |
| hreflang / sitemap         | header ‏`Link` עם חלופות, sitemap ידני                       | ידני                            | פונקציית העזר `getMultilingualUrls`               |
| תרגום AI                   | לא מובנה                                                    | לא מובנה                        | `intlayer fill` עם מפתח API משלכם                 |
| עריכה ויזואלית             | דרך TMS חיצוני                                              | דרך TMS חיצוני                  | עורך ויזואלי מקומי, CMS אופציונלי                 |
| אקוסיסטם                   | גדול                                                        | הגדול ביותר (i18next)           | קטן יותר                                          |

## גודל ה-bundle וזליגת תוכן

ה-[benchmark של Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md) בונה את אותה אפליקציית App Router של 10 דפים ו-10 לוקאלים עם כל אחת מהספריות ומודד מה דף מוריד. הגרסאות בהרצה הזו: Next.js 16.3.4, ‏`next-intl` 4.14.2, ‏`next-i18next` 16.3.0, ‏Intlayer 9.5.10.

- [ה-benchmark של Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

נתונים מרכזיים (gzip):

| הגדרה                             | גודל הספרייה | ממוצע JS לדף | זליגת לוקאלים אחרים | זליגת דפים אחרים | ממוצע לקומפוננטה |
| :-------------------------------- | -----------: | -----------: | ------------------: | ---------------: | ---------------: |
| בסיס (בלי i18n)                   |            - |     141.0 KB |                0.0% |             0.0% |           0.9 KB |
| `next-intl` (static)              |      14.7 KB |     153.6 KB |                4.2% |            89.8% |          21.8 KB |
| `next-intl` (dynamic)             |      14.7 KB |     153.6 KB |                9.7% |            89.9% |          21.8 KB |
| `@intlayer/next-intl` (compat)    |       8.0 KB |     148.7 KB |                0.0% |             0.0% |           8.1 KB |
| `next-i18next` (static)           |      19.7 KB |     218.5 KB |                0.0% |            89.8% |          78.5 KB |
| `next-i18next` (dynamic)          |      19.7 KB |     169.5 KB |               50.0% |            89.8% |          26.1 KB |
| `@intlayer/next-i18next` (compat) |       9.4 KB |     150.7 KB |                0.0% |             0.0% |           9.7 KB |
| `next-intlayer` (Intlayer מקורי)  |       5.5 KB |     141.3 KB |                0.0% |             0.0% |           6.9 KB |

"זליגת דפים אחרים" היא החלק מהתוכן המתורגם בדף ששייך לנתיבים אחרים. "זליגת לוקאלים אחרים" היא החלק שכתוב בשפות אחרות. באפליקציה של 10 דפים ו-10 לוקאלים, שליחה של הכול פירושה שביקור מוריד עד פי 100 מהתוכן שהוא מציג.

![זליגת תוכן תיאורטית לפי ארכיטקטורה](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl ו-next-i18next**: כשההודעות נטענות ב-layout, כ-90% מהתוכן שדף מקבל שייך לדפים אחרים. הגבלה לפי נתיב מסירה את זה (`pick` לפני `NextIntlClientProvider`, ‏namespaces ב-next-i18next), אבל שום דבר לא אוכף אותה. קומפוננטה משותפת שקוראת מפתח מ-`common` הופכת את `common` לתלות של כל הנתיבים.
- **next-i18next עם טעינה דינמית** עדיין שלחה בהרצה הזו 50% תוכן מלוקאלים אחרים. ב-layout, קראו ל-`getResources(i18n, namespaces, languages)` עם ארגומנטים מפורשים: בלעדיהם, כל השפות עוברות serialization לתוך ה-HTML.
- **Intlayer** פותרת את התוכן לפי קומפוננטה בזמן ה-build, כך שדף נושא רק את התוכן שלו בלוקאל שלו ותו לא. המחיר הוא פלאגין ה-build ‏(`@intlayer/swc` או `@intlayer/babel`) ו-`importMode: "dynamic"` בקונפיגורציה.

התוצאות הגולמיות נמצאות ב-[מאגר ה-benchmark](https://github.com/intlayer-org/benchmark-i18n).

## Server Components ו-proxy.ts

שלוש הספריות תומכות ב-Server Components של ה-App Router באופן מובנה. ההבדל הוא בצורת ה-API:

- **next-intl**: ‏`useTranslations` עובד ב-Server Components שאינם אסינכרוניים. `getTranslations` מכסה את האסינכרוניים ואת `generateMetadata`.
- **next-i18next 16**: על `getT()` מ-`next-i18next/server` מבצעים await ב-Server Components, ו-`useT()` מ-`next-i18next/client` משרת את ה-Client Components. קומפוננטה שמשותפת לשני העצים צריכה לבחור אחד מהם.
- **Intlayer**: ‏`useIntlayer` סינכרוני בשרת. מגרסה 9.4, אותו import מ-`next-intlayer` עובד בקומפוננטות שרת ולקוח.

אותה קומפוננטת שרת בכל אחת מהספריות:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ "he-IL": "מונה", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

Next.js 16 שינה את השם של `middleware.ts` ל-`proxy.ts`. זיהוי הלוקאל וההפניות בכל אחת מהספריות:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

הלוקאלים ומצב הניתוב מוגדרים ב-`intlayer.config.ts`.

  </Tab>
</Tabs>

## ארגון התוכן ותהליך העבודה עם TMS

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

קטלוגים מרכזיים (next-intl, ‏next-i18next) קל לייצא ל-TMS כמו Crowdin, ‏Phrase או Lokalise, והאינטגרציות כבר קיימות. המחיר מורגש ככל שהאפליקציה גדלה: קובץ משותף אחד לכל לוקאל, מפתחות שאף אחד לא מעז למחוק, והגבלה לפי נתיב שמתוחזקת ידנית.

Intlayer שמה כל מילון לצד הקומפוננטה שלו, כך שהתוכן זז ונמחק יחד עם הקוד. הפשרה היא ה-TMS: כלי שמצפה ל-JSON שטוח אחד לכל לוקאל צריך שלב ייצוא. Intlayer מכסה את תהליך העבודה הזה בעצמה עם `intlayer fill` (תרגום AI עם מפתח משלכם), עורך ויזואלי ו-CLI שמדווח על תרגומים חסרים ב-CI.

## פופולריות ופעילות

[![גרף היסטוריית הכוכבים](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer הוא monorepo, ולכן מספר ה-commits שלו כולל את כל ה-packages של הפריימוורקים, את ה-CLI ואת התיעוד. קראו אותו כסימן לפעילות, לא לאיכות.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

ההורדות מעדיפות את הספריות שיצאו ראשונות: כל פרויקט שבחר בהן לפני שנים עדיין מתקין אותן בכל הרצת CI. גם עוזרי AI מוסיפים לזה, כי הם מציעים את הספריות שראו הכי הרבה באימון.

## סיכום

שלוש הספריות מכסות את ה-App Router. ‏next-i18next שומרת על האקוסיסטם של i18next ועל ההרגלים של הצוות שמגיעים איתו. next-intl נשארת הבחירה הפשוטה והמתועדת היטב כשהאפליקציה קטנה או בינונית והקטלוגים מרכזיים. Intlayer מבצעת בעצמה את הפיצול לפי דף, את הטיפוסים של המפתחות ואת בדיקות התרגומים החסרים, במחיר של פלאגין build ואקוסיסטם צעיר יותר.

## שאלות נפוצות

<FAQ>

<Question title="next-intl או i18next עבור ה-App Router של Next.js?">

שתיהן עובדות. next-intl תוכננה עבור ה-App Router: קונפיגורציית בקשה אחת, `useTranslations` בשני הצדדים והודעות ICU. ‏i18next, דרך next-i18next 16, מביאה אקוסיסטם פלאגינים גדול יותר ואת אותו API כמו `react-i18next`. בחרו בה אם הצוות שלכם או האפליקציות האחרות שלכם כבר משתמשים ב-i18next.

</Question>

<Question title="האם next-i18next תומכת ב-Server Components?">

כן, באופן מובנה מגרסה 16. השתמשו ב-`getT()` מ-`next-i18next/server` ב-Server Components, ב-`useT()` וב-`I18nProvider` מ-`next-i18next/client` ב-Client Components, וב-`createProxy()` מ-`next-i18next/proxy` לניתוב. ה-API של ה-Pages Router עבר ל-`next-i18next/pages`. מדריכים שנכתבו לפני גרסה 16 מחברים את `i18next` ו-`react-i18next` ידנית, ואין בזה יותר צורך.

</Question>

<Question title="לאיזו מהן יש את ה-bundle הקטן ביותר?">

ב-benchmark שלמעלה, ה-runtime של ה-i18n שקל 5.5 KB עבור `next-intlayer`, ‏14.7 KB עבור next-intl ו-19.7 KB עבור next-i18next (gzip). הדפים שקלו בממוצע 141.3 KB, ‏153.6 KB ו-169.5 KB במקרה הטוב, לעומת 141.0 KB בלי i18n. הגבלת התוכן חשובה יותר מגודל ה-runtime: בדקו את עמודות הזליגה.

</Question>

<Question title="אפשר לעבור מ-next-intl או מ-next-i18next בלי לשכתב קומפוננטות?">

ברובו. `@intlayer/next-intl` שומר על `useTranslations` ו-`getTranslations`, ו-`@intlayer/next-i18next` שומר על `getT`, ‏`useT` ו-`createProxy`. שניהם קוראים את ההודעות הקיימות שלכם, וב-benchmark שניהם הגיעו ל-0% זליגה עם runtime קטן יותר מזה של הספרייה המקורית.

- [מתאם התאימות `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-intl.md)
- [מתאם התאימות `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-i18next.md)

</Question>

<Question title="אילו ספריות תומכות ב-proxy.ts של Next.js 16?">

שלושתן. את `createMiddleware` של next-intl מייצאים מ-`proxy.ts` כמו שהוא. next-i18next 16 מספקת את `createProxy`, ושומרת את `createMiddleware` עבור Next.js 15 ומטה. Intlayer מייצאת את `intlayerProxy`.

</Question>

</FAQ>

## להמשך קריאה

<iframe title="הכול על i18n: המדריך המלא לבינאום ווב" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [סקירת ה-benchmark של i18n, כל הפריימוורקים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)
- [הגדרת Intlayer ב-Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)
- [next-intl מול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-intl_vs_intlayer.md)
- [i18next מול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18next_vs_intlayer.md)
- [איך לבחור ספריית i18n ל-React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/how_to_pick_react_i18n_library.md)
- [ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)
