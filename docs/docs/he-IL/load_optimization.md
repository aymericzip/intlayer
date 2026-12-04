---
createdAt: 2026-12-03
updatedAt: 2026-12-03
priority: 8
title: "אופטימיזציית טעינה - הצגת תרגומים דינמיים ללא המתנה"
description: "למדו כיצד Intlayer טוען מילונים דינמיים מראש כדי להציג טקסט מיד בטעינה הראשונה, בניווט בצד הלקוח ובהחלפת locale, ללא fallback של טעינה."
keywords:
  - אופטימיזציית טעינה
  - מילונים דינמיים
  - Suspense
  - הידרציה
  - טעינה מראש
  - Intlayer
  - Next.js
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 9.10.0
    date: 2026-12-03
    changes: "מסמך ראשוני: קיבוץ chunks, טעינה מוקדמת, המתנה בניווט והעברה מהשרת ללקוח ב-Next.js"
author: aymericzip
---

# אופטימיזציית טעינה: הצגת תרגומים דינמיים ללא המתנה

[אופטימיזציית bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md) קובעת **מה** המשתמשים מורידים: רק תוכן של הדף הנוכחי ב-locale הנוכחי. אופטימיזציית טעינה קובעת **מתי** התוכן מגיע, כדי שהדף לא יצטרך להמתין לו.

- [אופטימיזציית bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/bundle_optimization.md)

**אין צורך להגדיר דבר.** כל המתואר כאן מוחל אוטומטית ב-builds של production. ממשיכים עם אותה קריאת `useIntlayer` מאותו import, ללא רשימת מילונים לכל דף.

## תוכן עניינים

<TOC />

## למה הטעינה חשובה במצב דינמי

עם `importMode: 'static'` (ברירת המחדל), תוכן הקומפוננטה מוטמע ב-chunk ה-JavaScript שלה. הטקסט כבר זמין בזמן הרינדור.

עם `importMode: 'dynamic'`, כל מילון מפוצל ל-chunk JSON קטן לכל locale. קוראי האתר באנגלית לא מורידים תוכן בצרפתית. מנגד, צריך להוריד את ה-chunk לפני הצגת הטקסט.

ללא אופטימיזציה, ההורדה מתחילה רק בזמן רינדור הקומפוננטה. הדף עובר את השלבים הבאים:

<Steps spacing="sm">
<Step number={1}>

ה-JavaScript של הנתיב יורד ומורץ.

</Step>
<Step number={2}>

הקומפוננטה מרונדרת ומבקשת את המילון שלה.

</Step>
<Step number={3}>

המילון עדיין לא זמין: הקומפוננטה מושהית ומוצג fallback של טעינה (או לא מוצג דבר).

</Step>
<Step number={4}>

המילון מגיע והקומפוננטה מרונדרת שוב, הפעם עם הטקסט.

</Step>
</Steps>

שלב 3 גלוי למשתמשים. ב-React 19 הוא עולה לפחות **300 ms**: לאחר הצגת fallback של Suspense, React מעכב את חשיפת התוכן ב-300 ms למניעת הבהוב, גם אם המילון מגיע אחרי 10 ms.

ההמתנה יכולה להופיע בשלושה מצבים:

| מועד                             | ללא אופטימיזציית טעינה                                                                                 |
| :------------------------------- | :----------------------------------------------------------------------------------------------------- |
| **טעינה ראשונה (SSR + הידרציה)** | השרת כבר רינדר טקסט ב-HTML, אך הדפדפן מוריד שוב את אותם מילונים לפני ההידרציה ומעכב את האינטראקטיביות. |
| **ניווט בצד הלקוח**              | לחיצה על קישור מרנדרת דף חדש לפני הגעת המילונים, ולכן מופיע fallback.                                  |
| **החלפת locale**                 | צריך להוריד את מילוני ה-locale החדש לפני שינוי הטקסט.                                                  |

האופטימיזציה מבטלת את שתי ההמתנות הראשונות ומקצרת ככל האפשר את השלישית.

## מה Intlayer עושה

בכל framework מיושמים שלושה עקרונות:

1. **להתחיל להוריד מוקדם**, ברגע שהקוד שצריך מילון נטען, ולא בזמן הרינדור.
2. **להמתין לתוכן לפני הצגת הדף**, כדי שלא ירונדר ללא טקסט.
3. **להשתמש מחדש במה שהשרת שלח**, ללא הורדה חוזרת.

הבסיס הוא הקבצים ש-Intlayer יוצר לכל מילון דינמי: קובץ JSON לכל locale וקובץ כניסה הממפה כל locale ל-loader שלו.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

בזמן build, קריאת `useIntlayer` משוכתבת לקריאת קובץ הכניסה:

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

ה-framework קובע מתי לקרוא ל-loaders ומתי לרנדר את הדף. כאן הגישות נבדלות.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (אפליקציות דף יחיד)

חל על אפליקציות React, Vue, Svelte, Solid, Preact, Lit ו-vanilla שנבנות עם Vite.

**1. בקשה אחת לכל מקטע דף.** בזמן build, Intlayer מקבץ את מילוני כל דף שנטען באופן עצל ל-chunk אחד לכל locale. מילונים משותפים עוברים ל-chunk הראשי או ל-chunk שמשותף רק לדפים המשתמשים בהם. דף לא מוריד תוכן של דף אחר.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. ההורדה מתחילה עם קוד הדף.** כל מודול כניסה של מילון מתחיל לטעון את ה-locale של המבקר מיד עם הערכתו:

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. ה-router ממתין לתוכן.** Intlayer עוטף את קריאות `import()` באפליקציה: טעינת דף טוענת גם מילונים, וה-Promise מסתיים רק כשהם בזיכרון:

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

ה-chunks של המילונים מתבקשים יחד עם קוד הדף. כשהכול מוכן, הדף מרונדר ללא fallback. אם ה-router מבצע prefetch בריחוף, גם המילונים נשלפים מראש.

**4. הדף הראשון נטען מראש מה-HTML.** Intlayer מוסיף ל-`index.html` סקריפט קטן שמזהה locale וטוען את המילונים הראשוניים במקביל ל-JavaScript הראשי:

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start מבוסס Vite ולכן מקבל את האופטימיזציות מלשונית **Vite**: קיבוץ, הורדה יחד עם הקוד וקריאות `import()` הממתינות למילונים.

TanStack Router מפצל כל נתיב ל-chunk נפרד וטוען אותו עם `import()`. Intlayer עוטף את הקריאה כדי שהנתיב יהיה מוכן רק לאחר טעינת המילונים:

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**ניווט בצד הלקוח.** עם `defaultPreload: "intent"`, ריחוף על קישור טוען מראש את קוד הנתיב ואת המילונים. הלחיצה מציגה את הדף מיד.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**טעינה ראשונה.** השרת מרנדר דף עם טקסט. ה-router בדפדפן טוען את ה-chunks של הנתיבים המתאימים לפני ההידרציה, והם ממתינים למילונים. לכן אין fallback בהידרציה. הדפדפן עדיין מוריד מילונים במקביל לקוד: התוכן שרונדר בשרת עדיין לא מועבר ללקוח.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` מגדיר הכול. אין צורך להוסיף דבר לקומפוננטות או ל-layouts.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. ניווט בצד הלקוח.** רק ב-bundle של הדפדפן, Intlayer גורם לכל מודול כניסה של מילון להמתין ל-locale הנוכחי לפני סיום הטעינה:

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js ממתין למודולים של הדף הבא לפני הצגתו, גם ב-prefetch. הדף מרונדר עם טקסט וללא fallback. עם prefetch של `<Link>`, המילונים יורדים לפני הלחיצה.

**2. טעינה ראשונה (העברה מהשרת ללקוח).** השרת קורא את מילוני קומפוננטות הלקוח כדי לייצר HTML. Intlayer שולח אותם בזרם ה-HTML כדי למנוע הורדה חוזרת בדפדפן:

1. בזמן רינדור בשרת, Intlayer מתעד כל מילון דינמי שקוראת קומפוננטת לקוח ב-locale הנוכחי.
2. כותב אותם בסקריפט inline קטן לפני ה-markup שמשתמש בהם.
3. בדפדפן, הקומפוננטות קוראות תוכן מהסקריפט. ההידרציה מתחילה ללא בקשות למילונים.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

הסקריפט מכיל רק תוכן שהדף קרא בפועל ב-locale הנוכחי. מילוני קומפוננטות שרת לא נכללים, כי הטקסט כבר ב-HTML. חוסכים בקשות, לא בתים.

> ב-Next.js 14 ו-15 נדרש webpack. Turbopack תומך בכללים המיועדים לדפדפן בלבד שעליהם Intlayer מסתמך החל מ-Next.js 16.

 </Tab>
</Tabs>

## תמיכה לפי framework

| Framework                                                  | קיבוץ | הורדה מוקדמת | ניווט ללא fallback | העברה מהשרת ללקוח |
| :--------------------------------------------------------- | :---: | :----------: | :----------------: | :---------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |  ✅   |      ✅      |         ✅         |        ➖         |
| **TanStack Start**                                         |  ✅   |      ✅      |         ✅         |        ❌         |
| **Next.js 16** (Turbopack ו-webpack)                       |  ➖   |      ✅      |         ✅         |        ✅         |
| **Next.js 14 ו-15** (webpack)                              |  ➖   |      ✅      |         ✅         |        ✅         |
| **Next.js 14 ו-15** (Turbopack)                            |  ➖   |      ❌      |         ❌         |        ❌         |

- ➖: לא רלוונטי. ל-SPA של Vite אין רינדור בשרת, ו-Next.js מקבץ chunks בעצמו.
- frameworks אחרים לשרת המבוססים על Vite (Nuxt, SvelteKit, SolidStart) מקבלים את אותן אופטימיזציות לניווט הלקוח. כמו TanStack Start, הם עדיין מורידים בהידרציה מילונים שכבר שימשו את השרת.

## תוצאות מדידה

נמדד ב-builds של production עם השהיית רשת של 50 ms:

| תרחיש                         | לפני                      | אחרי                     |
| :---------------------------- | :------------------------ | :----------------------- |
| Next.js 16, ניווט לקוח        | 307 ms, עם fallback       | 4 עד 10 ms, ללא fallback |
| Next.js 16, הידרציה של דף SSR | ~345 ms, עם בקשות מילונים | ~262 ms, ללא בקשה        |
| SPA של Vite, ניווט לקוח       | 361 ms, עם fallback       | 58 ms, ללא fallback      |

עלות זמן הריצה היא כ-**100 עד 170 בתים** של JavaScript לדף במצב דינמי, ו**אפס** במצב סטטי.

## החלפת locale

בעת החלפת locale, Intlayer מוריד את מילוני ה-locale החדש עבור הדף הנוכחי, בבקשה אחת לכל מקטע, ואז מעדכן את הטקסט.

Intlayer לא טוען מראש locales אחרים. רוב המבקרים לא מחליפים שפה. טעינת כולם מראש תבטל את היתרון העיקרי של המצב הדינמי: הורדת ה-locale של המבקר בלבד.

ב-Next.js, התוכן שהועבר עבור ה-locale הקודם נשאר ב-HTML, אך לא מוצג אחרי ההחלפה. כל מילון נשמר לפי מפתח **וגם** locale (`about-page.fr`, `about-page.es`), ולכן קומפוננטה בספרדית קוראת רק תוכן בספרדית.

## המלצות

- **קבצו לפי מקטע דף, לא לפי קומפוננטה קטנה.** מילון לכל מקטע (header, טבלת מחירים, FAQ) מצמצם בקשות ויוצר chunks שימושיים. Intlayer ממזג קובצי `.content` בעלי אותו מפתח.
- **שמרו תוכן קטן ומשותף במצב סטטי.** ניווט ו-footer שמופיעים בכל דף מרוויחים מעט ממצב דינמי. השתמשו ב-`importMode: 'static'` עבורם וב-`'dynamic'` לתוכן ארוך ולאפליקציות מרובות locales.
- **אפשרו ל-router לבצע prefetch.** טעינה בריחוף או בהופעה במסך מורידה גם מילונים, כדי שהלחיצה תרנדר מיד.
- **בדקו את לשונית הרשת.** ב-production, chunks של מילונים צריכים לרדת עם JavaScript הדף בניווט. דף Next.js שרונדר בשרת צריך לעבור הידרציה ללא בקשת מילון.

## שאלות נפוצות

<FAQ>

<Question title="האם צריך לשנות את הקוד או ההגדרות?">

לא. המשיכו לקרוא ל-`useIntlayer` מאותו package. ב-Next.js מספיק לעטוף את ההגדרות ב-`withIntlayer` כדי להתקין את כל המתואר כאן.

</Question>
<Question title="האם זה חל גם בפיתוח?">

לא. האופטימיזציות פועלות ב-builds של production. בפיתוח, המילונים נטענים לפי דרישה כדי לשמור על rebuild מהיר.

</Question>
<Question title="האם ההעברה מהשרת ללקוח מגדילה את ה-HTML?">

מעט, בגודל התוכן שהדפדפן היה מוריד ממילא. נכללים רק מילונים דינמיים ב-locale הנוכחי שקראו קומפוננטות לקוח בזמן רינדור השרת. מילוני קומפוננטות שרת של Next.js לא נכללים כי הטקסט כבר ב-HTML.

</Question>
<Question title="האם זה כמו `getStaticProps`?">

ברעיון כן: השרת מוסר לדפדפן את הנתונים שהשתמש בהם כדי למנוע שליפה חוזרת. אבל אין צורך לכתוב קוד. Intlayer מזהה אילו מילונים נקראו בזמן הרינדור ושולח בדיוק אותם.

</Question>
<Question title="האם זה עוזר במצב סטטי?">

המצב הסטטי לא צריך זאת: התוכן כבר ב-JavaScript של הקומפוננטה, ללא המתנה. אופטימיזציית הטעינה גורמת למצב הדינמי להיראות כמו סטטי תוך שמירה על הורדות קטנות יותר.

</Question>

</FAQ>
