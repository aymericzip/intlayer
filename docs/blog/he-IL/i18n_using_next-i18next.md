---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next עם ה-App Router של Next.js 16: מדריך הגדרה"
description: "הגדירו את next-i18next v16 באפליקציית App Router של Next.js 16: proxy.ts, ‏getT ב-Server Components, ‏useT ב-Client Components, ‏namespaces ו-metadata ל-SEO."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - בינאום
  - בלוג
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - nextjs-internationalization-using-next-i18next
applicationTemplate: https://github.com/aymericzip/next-i18next-template
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# איך להגדיר את next-i18next עם ה-App Router של Next.js 16

## תוכן עניינים

<TOC/>

## מה זה next-i18next?

[next-i18next](https://github.com/i18next/next-i18next) היא שכבה דקה מעל `i18next` ו-`react-i18next` שמטפלת בחיבור ל-Next.js: זיהוי הלוקאל ב-proxy, ההפרדה בין שרת ללקוח, והעברת התרגומים שנטענו לדפדפן.

מגרסה 16 היא תומכת ב-App Router. Server Components קוראים ל-`await getT()`, ‏Client Components קוראים ל-`useT()`, ו-`createProxy()` מזהה את השפה ב-`proxy.ts`. ה-API של ה-Pages Router ‏(`appWithTranslation`, ‏`serverSideTranslations`) עדיין קיים תחת `next-i18next/pages`.

היא עובדת עם React Server Components: כל Server Component, ‏layout או `generateMetadata` יכולים לבצע `await getT("namespace")` ישירות, בלי להעביר את `t` כ-props.

עדיין בוחרים ספרייה? קראו את [next-i18next מול next-intl מול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md), או את [המדריך ל-next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_using_next-intl.md).

## הגדרת next-i18next ב-App Router של Next.js

המדריך משתמש ב-next-i18next 16 עם Next.js 16, כשהלוקאל נמצא ב-URL ‏(`/en/about`, ‏`/fr/about`). זה המבנה שתקבלו בסוף:

```bash
.
├── i18n.config.ts
├── proxy.ts
├── types
│   └── i18next.d.ts
├── components
│   ├── Counter.tsx
│   └── LanguageSwitcher.tsx
└── app
    ├── sitemap.ts
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── home.json
    │       └── fr
    │           ├── common.json
    │           └── home.json
    └── [lng]
        ├── layout.tsx
        └── page.tsx
```

<Steps>
<Step number={1} title="התקנת next-i18next, ‏i18next ו-react-i18next">

```bash packageManager="npm"
npm install next-i18next i18next react-i18next
```

```bash packageManager="pnpm"
pnpm add next-i18next i18next react-i18next
```

```bash packageManager="yarn"
yarn add next-i18next i18next react-i18next
```

</Step>
<Step number={2} title="יצירת קובצי תרגום לכל namespace">

כל לוקאל מקבל קובץ JSON אחד לכל namespace. דף טוען רק את ה-namespaces שהוא משתמש בהם.

<Tabs group="locale">
 <Tab value='en' label='English'>

```json fileName="app/i18n/locales/en/common.json"
{
  "appTitle": "Next.js i18n App"
}
```

```json fileName="app/i18n/locales/en/home.json"
{
  "title": "Home",
  "description": "Home page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='French'>

```json fileName="app/i18n/locales/fr/common.json"
{
  "appTitle": "Application Next.js i18n"
}
```

```json fileName="app/i18n/locales/fr/home.json"
{
  "title": "Accueil",
  "description": "Description de la page d'accueil",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

> גם קבצים ב-`public/locales/` עובדים, אבל רק על שרת Node רגיל. ב-Vercel או בפלטפורמות serverless אחרות, `public/` לא נמצא במערכת הקבצים בזמן ריצה, ולכן השאירו את הקבצים בתוך האפליקציה וטענו אותם עם `resourceLoader` (השלב הבא).

</Step>
<Step number={3} title="הגדרת next-i18next">

```ts fileName="i18n.config.ts"
import type { I18nConfig } from "next-i18next/proxy";

const i18nConfig: I18nConfig = {
  supportedLngs: ["en", "fr"],
  fallbackLng: "en",
  defaultNS: "common",
  ns: ["common", "home"],
  resourceLoader: (language, namespace) =>
    import(`./app/i18n/locales/${language}/${namespace}.json`),
};

export default i18nConfig;
```

ייבאו את הטיפוס מ-`next-i18next/proxy` כדי שאפשר יהיה לטעון את הקונפיגורציה בבטחה ב-proxy. הגדירו `hideDefaultLocale: true` אם שפת ברירת המחדל צריכה להיות בלי קידומת (`/about` במקום `/en/about`).

</Step>
<Step number={4} title="זיהוי הלוקאל ב-proxy.ts (ה-middleware של Next.js 16)">

ב-Next.js 16, ‏`proxy.ts` מחליף את `middleware.ts`:

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
```

ה-proxy קורא את השפה מהעוגייה, אחר כך מה-header ‏`Accept-Language`, ולבסוף מ-`fallbackLng`, ומפנה את `/about` אל `/en/about`. ב-Next.js 15 ומטה, השתמשו ב-`createMiddleware` מ-`next-i18next/middleware` בתוך `middleware.ts`.

</Step>
<Step number={5} title="טעינת התרגומים ב-root layout">

```tsx fileName="app/[lng]/layout.tsx"
import {
  initServerI18next,
  getT,
  getResources,
  generateI18nStaticParams,
} from "next-i18next/server";
import { I18nProvider } from "next-i18next/client";
import i18nConfig from "../../i18n.config";

initServerI18next(i18nConfig);

export async function generateStaticParams() {
  return generateI18nStaticParams();
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const { lng } = await params;
  const { i18n } = await getT();
  const resources = getResources(i18n, ["common", "home"], [lng, "en"]);

  return (
    <html lang={lng} dir={i18n.dir(lng)}>
      <body>
        <I18nProvider language={lng} resources={resources}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
```

`generateI18nStaticParams()` מרנדר מראש גרסה אחת של כל דף לכל שפה. `getResources()` מבצע serialization לתרגומים ש-Client Components צריכים. בלי הארגומנט השני והשלישי, הוא שולח ב-HTML את כל ה-namespaces של כל השפות הנתמכות, ולכן ציינו את ה-namespaces שה-Client Components שלכם משתמשים בהם, ואת השפה הנוכחית יחד עם שפת ה-fallback.

</Step>
<Step number={6} title="שימוש בתרגומים ב-Server Components עם getT">

```tsx fileName="app/[lng]/page.tsx"
import { getT } from "next-i18next/server";
import Counter from "../../components/Counter";

export default async function HomePage() {
  const { t } = await getT("home");

  return (
    <main>
      <h1>{t("title")}</h1>
      <Counter />
    </main>
  );
}
```

מ-Next.js 16.3 ואילך, `getT()` קורא את השפה מהמקטע `[lng]` בלי להפוך את הנתיב לדינמי, כך שרינדור סטטי מוקדם ממשיך לעבוד. ל-Route Handlers ול-Server Actions אין מקטע נתיב: העבירו את השפה בעצמכם עם `getT("home", { lng })`.

כדי להשתמש ב-`<Trans>` בתוך Server Component, ייבאו אותו מ-`react-i18next/TransWithoutContext` והעבירו גם את `t` וגם את `i18n`.

</Step>
<Step number={7} title="שימוש בתרגומים ב-Client Components עם useT">

```tsx fileName="components/Counter.tsx"
"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";

export default function Counter() {
  const { t, i18n } = useT("home");
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {t("counter.increment")}:{" "}
      {new Intl.NumberFormat(i18n.language).format(count)}
    </button>
  );
}
```

`useT` עובד כי ה-root layout עוטף את האפליקציה ב-`I18nProvider`. ה-`<Trans>` עבור Client Components מיוצא מ-`next-i18next/client`.

</Step>
<Step number={8} title="טיפוסים למפתחות התרגום">

הפנו את `i18next` לקבצים באנגלית שלכם. מעכשיו TypeScript בודק כל מפתח שמועבר ל-`t()`, בשרת ובלקוח.

```ts fileName="types/i18next.d.ts"
import "i18next";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof import("../app/i18n/locales/en/common.json");
      home: typeof import("../app/i18n/locales/en/home.json");
    };
  }
}
```

עם ההגדרה הזו, `t("counter.increment")` עובר קומפילציה ו-`t("counter.incremnt")` נכשל. TypeScript לא בודק שבקובץ הצרפתי יש את אותם מפתחות.

</Step>
<Step number={9} title="החלפת שפה" isOptional={true}>

כשהלוקאל נמצא ב-URL, החלפת שפה פירושה ניווט לאותו נתיב תחת קידומת אחרת:

```tsx fileName="components/LanguageSwitcher.tsx"
"use client";

import { usePathname, useRouter } from "next/navigation";

export default function LanguageSwitcher({
  supportedLngs,
}: {
  supportedLngs: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = (locale: string) => {
    const segments = pathname.split("/");
    segments[1] = locale;
    router.push(segments.join("/"));
  };

  return (
    <nav aria-label="Language selector">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

ה-proxy שומר את השפה החדשה בעוגייה לביקור הבא. בלי לוקאל ב-URL ‏(`localeInPath: false`), השתמשו במקום זאת ב-hook ‏`useChangeLanguage()` מ-`next-i18next/client`.

</Step>
<Step number={10} title="תרגום ה-metadata והוספת hreflang" isOptional={true}>

`getT` עובד גם ב-`generateMetadata`. הוסיפו `alternates.languages` כדי ש-Next.js ירנדר את קישורי ה-`hreflang`:

```tsx fileName="app/[lng]/page.tsx"
import type { Metadata } from "next";
import { getT } from "next-i18next/server";
import i18nConfig from "../../i18n.config";

const origin = "https://example.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const { lng } = await params;
  const { t } = await getT("home", { lng });

  const languages = Object.fromEntries(
    i18nConfig.supportedLngs.map((language) => [
      language,
      `${origin}/${language}`,
    ])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `${origin}/${lng}`,
      languages: {
        ...languages,
        "x-default": `${origin}/${i18nConfig.fallbackLng}`,
      },
    },
  };
}
```

</Step>
<Step number={11} title="הצגת כל הלוקאלים ב-sitemap" isOptional={true}>

```ts fileName="app/sitemap.ts"
import type { MetadataRoute } from "next";
import i18nConfig from "../i18n.config";

const origin = "https://example.com";
const paths = ["", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${origin}/${i18nConfig.fallbackLng}${path}`,
    lastModified: new Date(),
    alternates: {
      languages: Object.fromEntries(
        i18nConfig.supportedLngs.map((language) => [
          language,
          `${origin}/${language}${path}`,
        ])
      ),
    },
  }));
}
```

זו הסיבה שה-matcher של ה-proxy למעלה מחריג את `sitemap.xml` ואת `robots.txt`: אחרת הם היו מופנים אל `/en/sitemap.xml`. ב-`robots.txt`, חסמו נתיבים פרטיים תחת כל קידומת (`/dashboard`, ‏`/en/dashboard`, ‏`/fr/dashboard`). [המדריך ל-i18n ו-SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/internationalization_and_SEO.md) מכסה את השאר.

</Step>
</Steps>

### Pages Router

פרויקטים עם Pages Router שומרים על ה-API של v15 מ-`next-i18next/pages`: ‏`appWithTranslation` ב-`_app`, ו-`serverSideTranslations` ב-`getStaticProps`. שני ה-routers יכולים לחיות באותה אפליקציה במהלך מיגרציה; ההגדרה מתוארת ב-[README של next-i18next](https://github.com/i18next/next-i18next).

## מה ה-benchmark אומר על next-i18next

ה-[benchmark של i18n ב-Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md) בונה את אותה אפליקציית Next.js של 10 דפים ו-10 לוקאלים עם כל אחת מהספריות ומודד מה מגיע לדפדפן. `next-i18next` נבדקה בגרסה 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| הגדרה (gzip)                      | גודל הספרייה | ממוצע JS לדף | זליגת לוקאלים אחרים | זליגת דפים אחרים |
| :-------------------------------- | -----------: | -----------: | ------------------: | ---------------: |
| בסיס (בלי i18n)                   |            - |     141.0 KB |                0.0% |             0.0% |
| `next-i18next`                    |      19.7 KB |     169.5 KB |               50.0% |            89.8% |
| `@intlayer/next-i18next` (compat) |       9.4 KB |     150.7 KB |                0.0% |             0.0% |
| `next-intlayer` (Intlayer מקורי)  |       5.5 KB |     141.3 KB |                0.0% |             0.0% |

מה לקחת מזה:

- כשכל ה-namespaces נטענים ב-root, ‏89.8% מהתוכן המתורגם שדף מקבל שייך לדפים אחרים. קראו ל-`getT("namespace")` בכל דף, והעבירו ל-`getResources()` רק את ה-namespaces שה-Client Components שלכם משתמשים בהם.
- כדי להשאיר לוקאלים אחרים מחוץ ל-HTML, העבירו ל-`getResources()` את השפה הנוכחית ואת שפת ה-fallback, כמו בשלב 5.
- ה-provider וה-hook שוקלים כ-19.7 KB ב-gzip בכל דף, בלי קשר לתוכן.

## כבר עובדים עם next-i18next?

המתאם [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-i18next.md) מחליף את ה-runtime דרך פלאגין ב-`next.config.ts` ומשאיר את ה-imports והקומפוננטות של next-i18next כמו שהם. זו השורה "compat" בטבלה למעלה. לקוד i18next רגיל יש את [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/i18next.md). [מדריך המיגרציה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/migration_from_next-i18next_to_intlayer.md) מתאר את המעבר שלב אחר שלב.

## שאלות נפוצות

<FAQ>

<Question title="האם next-i18next תומכת ב-App Router של Next.js?">

כן, מגרסה 16. היא מספקת את `getT()` ל-Server Components, את `useT()` ל-Client Components ואת `createProxy()` לזיהוי הלוקאל. ה-API של ה-Pages Router עבר ל-`next-i18next/pages`.

</Question>

<Question title="איך משתמשים ב-next-i18next ב-Server Components?">

קראו ל-`const { t } = await getT("namespace")` בכל Server Component, ‏layout או `generateMetadata`. לפני כן, קראו פעם אחת ל-`initServerI18next(config)` ב-root layout. ב-Route Handlers וב-Server Actions, העבירו את השפה עם `getT("namespace", { lng })`.

</Question>

<Question title="איך טוענים רק את ה-namespaces שדף צריך?">

בשרת, `getT("home")` טוען את ה-namespace ‏`home` עבור הדף הזה. בצד הלקוח, העבירו את רשימת ה-namespaces והשפות ל-`getResources(i18n, namespaces, languages)`, אחרת הוא מבצע serialization לכולם.

</Question>

<Question title="להשתמש ב-next-i18next או ב-next-intl?">

שתיהן תומכות ב-App Router וב-Server Components. next-intl קוראת הודעות ICU. next-i18next שומרת על האקוסיסטם של i18next: הפלאגינים, ה-backends ומפתחות הריבוי `_one` / `_other`. [ההשוואה](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md) עוברת על גודל ה-bundle, הטיפוסים והניתוב.

</Question>

<Question title="האם עדיין צריך את middleware.ts?">

ב-Next.js 16, השתמשו ב-`proxy.ts` עם `createProxy`. ה-`createMiddleware` מ-`next-i18next/middleware` נשמר עבור Next.js 15 ומטה.

</Question>

</FAQ>

## להמשך קריאה

- [next-i18next מול next-intl מול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md)
- [הגדרת next-intl ב-Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_using_next-intl.md)
- [הגדרת Intlayer ב-Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)
- [i18next מול @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18next_vs_intlayer-i18next.md)
- [ה-benchmark של i18n ב-Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md)
- [בינאום ו-SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/internationalization_and_SEO.md)
- [ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

ברגע שהגדרתם namespaces כמו common.json ו-about.json עם טיפוסים באמצעות הרחבת המודול של i18next, הגדרתם למעשה סכמת תוכן. השאלה הבאה היא איפה הסכמה הזו חיה ומי עורך אותה. Sanity מתייחסת אליה כאל אזרחית ממדרגה ראשונה: אתם ממדלים שדות, הפניות ואימותים בקוד, והעורכים עובדים מול אותו מודל ב-Sanity Studio במקום לערוך ידנית קובצי JSON לכל לוקאל.

התוכן נשמר ב-Content Lake כ-JSON מובנה, ניתן לשאילתות דרך GROQ ומוגש דרך API, כשהלוקאל הוא שדה ולא תיקייה. בהגדרת App Router של Next.js, אפשר לשלוף namespace בשרת, להעביר אותו ל-provider של ה-i18n בדיוק כפי שהתבנית הזו מצפה, ולתת לאותו מקור להזין אפליקציות, אימיילים וסוכנים. ככל שמספר הלוקאלים והממשקים גדל, הסכמה נשארת החוזה, ושכבת המסירה נשארת i18next.

</Sponsor>
