---
createdAt: 2026-12-03
updatedAt: 2026-12-23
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
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "דפי Svelte, Lit, vanilla ו-Solid ממתינים למילונים שלהם לפני ההידרציה; אוספים ווריאנטים נטענים מראש"
  - version: 9.10.0
    date: 2026-12-03
    changes: "הוספת טעינה מראש של chunks שהשרת מכריז עליהם ב-TanStack Start, React Router, Nuxt ו-SolidStart. מסמך ראשוני: קיבוץ chunks, טעינה מוקדמת, המתנה בניווט והעברה מהשרת ללקוח ב-Next.js"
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

| מועד                             | ללא אופטימיזציית טעינה                                                                                        |
| :------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| **טעינה ראשונה (SSR + הידרציה)** | השרת כבר רינדר טקסט ב-HTML, אך הדפדפן מגלה את המילונים רק כשה-JavaScript שלו רץ, ואז ממתין להם לפני ההידרציה. |
| **ניווט בצד הלקוח**              | לחיצה על קישור מרנדרת דף חדש לפני הגעת המילונים, ולכן מופיע fallback.                                         |
| **החלפת locale**                 | צריך להוריד את מילוני ה-locale החדש לפני שינוי הטקסט.                                                         |

האופטימיזציה מבטלת את שתי ההמתנות הראשונות ומקצרת ככל האפשר את השלישית.

![ללא אופטימיזציית טעינה המילון יורד אחרי רינדור הקומפוננטה, ובינתיים מוצג fallback. עם האופטימיזציה הוא יורד במקביל ל-JavaScript של ה-route, בלי fallback](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/load_timeline.svg?raw=true)

## מה Intlayer עושה

בכל framework מיושמים שלושה עקרונות:

1. **להתחיל להוריד מוקדם**, ברגע שהקוד שצריך מילון נטען, ולא בזמן הרינדור.
2. **להמתין לתוכן לפני הצגת הדף**, כדי שלא ירונדר ללא טקסט.
3. **להשתמש במה שהשרת יודע**: הוא רינדר את הדף, ולכן יכול לשלוח את המילונים שקרא (Next.js) או לומר לדפדפן אילו מהם להוריד מיד (frameworks לשרת המבוססים על Vite).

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

**5. Svelte, Lit, vanilla ו-Solid ממתינים לפני הרינדור הראשון.** React, Preact ו-Vue משאירים את הטקסט של השרת על המסך בזמן שמילון נטען. שאר ה-frameworks היו מוחקים אותו, ולכן הקובץ הראשי ממתין למילוני הדף הראשון, שה-HTML כבר ביקש:

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

ההמתנה משתמשת ב-`await` ברמה העליונה, שנתמך ב-`build.target` ברירת המחדל של Vite. עם target ישן יותר (למשל `es2020`), הדף מתרנדר מיד והטקסט מופיע כשהמילונים מגיעים.

**6. גם אוספים ווריאנטים נטענים מראש.** לכל רשומה יש chunk משלה. באפליקציות Svelte, Lit, vanilla ו-Solid, ‏Intlayer טוען מראש את הרשומות שהקוד מציין, כמו `useIntlayer("hero", { variant: "promo" })`. כשה-selector ידוע רק בזמן ריצה, כמו `() => ({ variant })`, נטענים מראש:

- הווריאנט `default`, אם הוא קיים;
- אחרת כל הווריאנטים, עד חמישה;
- שום דבר עבור פריט באוסף, כדי שפריט אחד לעולם לא יוריד את כל האוסף.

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

**טעינה ראשונה.** השרת מרנדר דף עם טקסט, ומכריז ב-`<head>` על ה-chunks של המילונים שהדף קרא, ב-locale של המבקר:

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

הדפדפן מוריד אותם במקביל לקוד ה-route, כך שה-hydration מוצא אותם מוכנים: בלי round trip נוסף ובלי fallback. העלות היא תג HTML אחד לכל chunk, בלי JavaScript נוסף בדפדפן.

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router, Nuxt, SolidStart

ה-frameworks האלה מבוססים על Vite, ולכן מקבלים את אותן אופטימיזציות build מלשונית **Vite**: קיבוץ, והורדה שמתחילה ברגע שקוד הדף נטען.

**טעינה ראשונה.** כמו ב-TanStack Start, השרת מכריז על ה-chunks של המילונים שהדף קרא, ב-locale של המבקר, דרך מנגנון ה-head של ה-framework עצמו:

| Framework        | ערוץ                                                   |
| :--------------- | :----------------------------------------------------- |
| **React Router** | `preloadModule` של React 19, מועלה ל-`<head>`          |
| **Nuxt**         | מנהל ה-head של Nuxt, עם `cdnURL` או `app.baseURL` שלכם |
| **SolidStart**   | ה-assets של השרת ב-Solid, מוזרקים ל-`<head>`           |

הדפדפן מוריד את ה-chunks יחד עם ה-JavaScript של הדף, ולכן ההידרציה לא ממתינה להם.

**ניווט בצד הלקוח.** Nuxt ו-SolidStart טוענים כל דף עם `import()` ש-Intlayer עוטף, כך שהדף מרונדר יחד עם המילונים שלו. React Router טוען מודולי route מה-runtime שלו, ולכן המילונים מתבקשים כשמודול ה-route רץ. זה מוסיף round trip אחד, שבמהלכו הדף הקודם נשאר על המסך: בלי fallback.

> Astro בונה את השרת לפני הלקוח, ולכן השרת לא יכול לדעת את שמות ה-chunks של הלקוח: הדפים שלו עוברים הידרציה כמו קודם, ומורידים את המילונים רק כשקוד ה-island רץ. ל-SvelteKit עדיין אין הכרזה בצד השרת, אבל הדפים שלו ממתינים למילונים לפני ההידרציה: זה עולה round trip נוסף, והטקסט נשאר על המסך.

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

> האופטימיזציות האלה דורשות Next.js 15 עם webpack, או Next.js 16 עם webpack או Turbopack. Next.js 14, וכן Next.js 15 עם Turbopack, לא מקבלים אף אחת מהן.

 </Tab>
</Tabs>

## תמיכה לפי framework

| Framework                                                  | קיבוץ | הורדה מוקדמת | ניווט ללא fallback | טעינה ראשונה ללא המתנה |
| :--------------------------------------------------------- | :---: | :----------: | :----------------: | :--------------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |  ✅   |      ✅      |         ✅         |           ➖           |
| **TanStack Start**                                         |  ✅   |      ✅      |         ✅         | ✅ (preload של chunks) |
| **React Router**                                           |  ✅   |      ✅      | ✅ (+1 round trip) | ✅ (preload של chunks) |
| **Nuxt**                                                   |  ✅   |      ✅      |         ✅         | ✅ (preload של chunks) |
| **SolidStart**                                             |  ✅   |      ✅      |         ✅         | ✅ (preload של chunks) |
| **Astro**                                                  |  ✅   |      ✅      |         ➖         |           ❌           |
| **Next.js 16** (Turbopack ו-webpack)                       |  ➖   |      ✅      |         ✅         |    ✅ (תוכן ב-HTML)    |
| **Next.js 15** (webpack)                                   |  ➖   |      ✅      |         ✅         |    ✅ (תוכן ב-HTML)    |
| **Next.js 14**, וכן **15** עם Turbopack                    |  ➖   |      ❌      |         ❌         |           ❌           |

- ➖: לא רלוונטי. ל-SPA של Vite אין רינדור בשרת, אתרי Astro מנווטים בין דפים מלאים, ו-Next.js מקבץ chunks בעצמו.
- SvelteKit מקבל את אופטימיזציות ה-build של לשונית **Vite**, והדפים שלו עוברים הידרציה כשהמילונים שלהם בזיכרון. הזמן שזה לוקח עוד לא נמדד.
- **preload של chunks**: השרת מכריז על ה-chunks של מילוני הדף, והדפדפן מוריד אותם עם ה-JavaScript של הדף. **תוכן ב-HTML**: השרת שולח את התוכן עצמו, ולכן הדפדפן לא שולח שום בקשה.

## תוצאות מדידה

נמדד ב-builds של production עם השהיית רשת של 50 ms:

| תרחיש                         | לפני                      | אחרי                     |
| :---------------------------- | :------------------------ | :----------------------- |
| Next.js 16, ניווט לקוח        | 307 ms, עם fallback       | 4 עד 10 ms, ללא fallback |
| Next.js 16, הידרציה של דף SSR | ~345 ms, עם בקשות מילונים | ~262 ms, ללא בקשה        |
| SPA של Vite, ניווט לקוח       | 361 ms, עם fallback       | 58 ms, ללא fallback      |
| TanStack Start, הידרציה       | 210 ms                    | 168 ms (סטטי: 170 ms)    |
| React Router, הידרציה         | 181 ms                    | 137 ms (סטטי: 135 ms)    |
| Nuxt, הידרציה                 | 241 ms                    | 185 ms (סטטי: 184 ms)    |
| SolidStart, הידרציה           | 192 ms                    | 133 ms (סטטי: 128 ms)    |

ההידרציה של frameworks לשרת המבוססים על Vite נמדדה ב-HTTP/2. עלות זמן הריצה היא כ-**100 עד 170 בתים** של JavaScript לדף במצב דינמי, ו**אפס** במצב סטטי. ה-preload של chunks ב-frameworks לשרת המבוססים על Vite לא מוסיף JavaScript כלל, רק תגית `<link>` אחת לכל chunk ב-HTML.

## החלפת locale

בעת החלפת locale, Intlayer מוריד את מילוני ה-locale החדש עבור הדף הנוכחי, בבקשה אחת לכל מקטע, ואז מעדכן את הטקסט.

Intlayer לא טוען מראש locales אחרים. רוב המבקרים לא מחליפים שפה. טעינת כולם מראש תבטל את היתרון העיקרי של המצב הדינמי: הורדת ה-locale של המבקר בלבד.

ב-Next.js התוכן שהועבר עבור ה-locale הקודם נשאר ב-HTML אך לעולם אינו מוצג: כל מילון נשמר תחת המפתח **וגם** ה-locale שלו (`about-page.fr`, `about-page.es`), כך שקומפוננטה בספרדית קוראת רק תוכן בספרדית.

## המלצות

- **קבצו לפי מקטע דף, לא לפי קומפוננטה קטנה.** מילון לכל מקטע (header, טבלת מחירים, FAQ) מצמצם בקשות ויוצר chunks שימושיים. Intlayer ממזג קובצי `.content` בעלי אותו מפתח.
- **שמרו תוכן קטן ומשותף במצב סטטי.** ניווט ו-footer שמופיעים בכל דף מרוויחים מעט ממצב דינמי. השתמשו ב-`importMode: 'static'` עבורם וב-`'dynamic'` לתוכן ארוך ולאפליקציות מרובות locales.
- **אפשרו ל-router לבצע prefetch.** טעינה בריחוף או בהופעה במסך מורידה גם מילונים, כדי שהלחיצה תרנדר מיד.
- **בדקו את לשונית הרשת.** ב-production, chunks של מילונים צריכים לרדת עם JavaScript הדף בניווט. דף Next.js שרונדר בשרת צריך לעבור הידרציה ללא בקשת מילון, ודף TanStack Start, React Router, Nuxt או SolidStart צריך להציג ב-HTML שלו את ה-chunks של המילונים כ-`<link rel="modulepreload">`.
- **הגישו דרך HTTP/2.** ב-HTTP/1.1 דפדפנים פותחים שישה חיבורים לכל host. דף שכבר טוען מראש שישה סקריפטים (כפי ש-Nuxt עושה לעיתים קרובות) מעכב את הבקשה השביעית, תהיה אשר תהיה, ב-round trip אחד.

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
<Question title="למה דף Nuxt או TanStack Start שלי עדיין מבקש את המילונים שלו בטעינה הראשונה?">

השרת מכריז עליהם אך לא שולח את תוכנם. הם יורדים במקביל ל-JavaScript של הדף, ולכן ה-hydration לא ממתין להם. שליחת התוכן ב-HTML, כמו ב-Next.js, הייתה מחייבת שלשרת יהיה בדיוק אותו chunk שהדפדפן קורא, בעוד ש-builds של שרת Vite קוראים את המילון המלא.

</Question>
<Question title="האם זה כמו `getStaticProps`?">

ברעיון כן: השרת מוסר לדפדפן את הנתונים שהשתמש בהם כדי למנוע שליפה חוזרת. אבל אין צורך לכתוב קוד. Intlayer מזהה אילו מילונים נקראו בזמן הרינדור ושולח בדיוק אותם.

</Question>
<Question title="האם זה עוזר במצב סטטי?">

המצב הסטטי לא צריך זאת: התוכן כבר ב-JavaScript של הקומפוננטה, ללא המתנה. אופטימיזציית הטעינה גורמת למצב הדינמי להיראות כמו סטטי תוך שמירה על הורדות קטנות יותר.

</Question>

</FAQ>
