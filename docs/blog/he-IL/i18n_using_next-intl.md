---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl ב-Next.js 16: מדריך הגדרה ל-App Router"
description: "הגדירו את next-intl ב-Next.js 16 שלב אחר שלב: getRequestConfig, ניתוב לוקאלים עם proxy.ts, ‏NextIntlClientProvider, ‏useTranslations מול getTranslations, ‏SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - בינאום
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# איך להגדיר את next-intl ב-Next.js 16 (App Router)

`next-intl` היא ספריית i18n שנבנתה עבור ה-App Router של Next.js. היא מטפלת בניתוב לפי לוקאל, בהודעות ICU ובתרגומים גם ב-Server Components וגם ב-Client Components.

המדריך הזה מגדיר אותה באפליקציית Next.js 16 עם הקוד של [תבנית next-intl](https://github.com/aymericzip/next-intl-template) ‏(Next.js 16, ‏next-intl 4). עדיין בוחרים ספרייה? קראו קודם את [next-i18next מול next-intl מול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next מול next-intl מול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md)

## תוכן עניינים

<TOC/>

## התחלה מהירה

1. התקינו את ה-package ‏`next-intl` מ-npm.
2. צרו את `src/i18n.ts` עם הלוקאלים שלכם, קונפיגורציית הבקשה (`getRequestConfig`) ופונקציות העזר לניתוב.
3. רשמו את הקובץ הזה ב-`next.config.ts` עם `createNextIntlPlugin("./src/i18n.ts")`.
4. ייצאו את ה-middleware של next-intl מ-`src/proxy.ts`. ב-Next.js 16, ‏`proxy.ts` מחליף את `middleware.ts`.
5. העבירו את הנתיבים שלכם אל `app/[locale]`, קראו ל-`setRequestLocale` ב-layout, ועטפו את ה-Client Components ב-`NextIntlClientProvider`.

## הגדרה שלב אחר שלב

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - כיצד לבצע בינאום לאפליקציה שלכם באמצעות Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

מבנה הפרויקט:

```bash
.
├── global.ts
├── next.config.ts
├── locales
│   ├── en
│   │  ├── common.json
│   │  └── about.json
│   ├── fr
│   │  ├── common.json
│   │  └── about.json
│   └── es
│      ├── common.json
│      └── about.json
└── src
    ├── i18n.ts
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       ├── (home) # / (Route Group, שומר את המשאבים של דף הבית מחוץ לדפים האחרים)
    │       │   ├── layout.tsx
    │       │   └── page.tsx
    │       └── about # /about
    │           ├── layout.tsx
    │           └── page.tsx
    └── components
        ├── ClientComponent.tsx
        └── ServerComponent.tsx
```

<Steps>
<Step number={1} title="התקנת next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

</Step>
<Step number={2} title="יצירת קונפיגורציית הבקשה עם getRequestConfig">

`src/i18n.ts` מחזיק את הלוקאלים, את טוען ההודעות ואת פונקציות העזר לניתוב. ה-export ברירת המחדל שלו הוא קונפיגורציית הבקשה: next-intl קורא לה בכל בקשה כדי לקבל את הלוקאל ואת ההודעות ש-Server Components יכולים לקרוא.

```tsx fileName="src/i18n.ts"
import { notFound } from "next/navigation";
import createMiddleware from "next-intl/middleware";
import { createNavigation } from "next-intl/navigation";

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isRTL(locale: Locale | (string & {})) {
  return /^(ar|fa|he|iw|ur|ps|sd|ug|yi|ckb|ku)(-|$)/i.test(locale);
}

// קובצי ה-JSON של כל לוקאל הופכים ל-chunk נפרד
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// בונה כתובות URL מתורגמות: /about ללוקאל ברירת המחדל, /fr/about בשאר המקרים
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// קונפיגורציית הבקשה: רצה בכל בקשה
export default async function getRequestConfig({
  requestLocale,
}: {
  requestLocale: Promise<string | undefined>;
}) {
  const requested: Locale = ((await requestLocale) as Locale) ?? defaultLocale;

  if (!locales.includes(requested)) notFound();

  return {
    locale: requested,
    messages: await loadMessages(requested),
  };
}

export function getCookie(locale: Locale) {
  return [
    `NEXT_LOCALE=${locale}`,
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 365}`, // שנה אחת
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about במקום /en/about
  // אופציונלי: נתיבים מתורגמים
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Link, redirect, usePathname ו-useRouter שמודעים ללוקאל
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> הגרסאות הנוכחיות של next-intl מסמנות את `requestLocale` ואת `setRequestLocale` כ-deprecated לטובת `next/root-params` של Next.js. שתיהן עדיין עובדות, והתבנית משתמשת בהן.

</Step>
<Step number={3} title="רישום הפלאגין ב-next.config.ts">

הפלאגין אומר ל-next-intl איפה נמצאת קונפיגורציית הבקשה. בלי נתיב, הוא מחפש את `i18n/request.ts` או את `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="ניתוב לוקאלים עם proxy.ts (createMiddleware)">

Next.js 16 הופך את `middleware.ts` ל-deprecated לטובת `proxy.ts`. הקובץ חייב לייצא פונקציה בשם `proxy` או פונקציית ברירת מחדל. ה-`proxy` שמיוצא מ-`src/i18n.ts` מגיע מ-`createMiddleware`. הוא לוקח את הלוקאל מהקידומת ב-URL, אחר כך מהעוגייה `NEXT_LOCALE`, אחר כך מה-header ‏`Accept-Language`, ולבסוף מלוקאל ברירת המחדל, ומנתב את הבקשה ללוקאל הזה. ב-Next.js 15, שימו את אותו קוד ב-`middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // דילוג על נתיבי API, על הקבצים הפנימיים של Next.js ועל קבצים עם סיומת
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="הוספת ה-layout של [locale]">

כל נתיב יושב תחת `app/[locale]`, כך שכל לוקאל מקבל מקטע URL משלו (`/about`, ‏`/fr/about`). ה-layout מגדיר `lang` ו-`dir` על `<html>` ומבצע רינדור מוקדם לכל הלוקאלים.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// רינדור מוקדם של כל לוקאל בזמן ה-build
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // מציין ל-getTranslations() באיזה לוקאל להשתמש ברינדור סטטי
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="יצירת קובצי התרגום">

קובץ JSON אחד לכל לוקאל ולכל namespace, כך שכל דף יכול לטעון רק את מה שהוא משתמש בו.

<Tabs group="locale">
 <Tab value='en' label='English'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='French'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='English'>

```json fileName="locales/en/about.json"
{
  "title": "About",
  "description": "About page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='French'>

```json fileName="locales/fr/about.json"
{
  "title": "À propos",
  "description": "Description de la page À propos",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

</Step>
<Step number={7} title="שליחת ההודעות הנחוצות בלבד עם NextIntlClientProvider">

Client Components קוראים את ההודעות שלהם מ-`NextIntlClientProvider`. כשה-provider מרונדר מתוך Server Component ולא מעבירים לו `messages`, הוא לוקח אותן מקונפיגורציית הבקשה, כלומר כל ה-namespaces נשלחים לדפדפן. במקום זה, העבירו תת-קבוצה עם `pick`. Server Components לא צריכים את ה-provider.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import pick from "lodash/pick";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

export default async function AboutLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  // רק ה-namespaces שה-Client Components של הנתיב הזה משתמשים בהם
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations מול getTranslations">

שני ה-APIs מחזירים את אותה פונקציית `t`. השתמשו בזה שמתאים לקומפוננטה:

- `getTranslations` (מ-`next-intl/server`) הוא אסינכרוני. השתמשו בו ב-Server Components אסינכרוניים כמו pages ו-layouts, ב-`generateMetadata` וב-Server Actions.
- `useTranslations` (מ-`next-intl`) הוא hook. השתמשו בו ב-Client Components שנמצאים בתוך `NextIntlClientProvider`, וב-Server Components שאינם אסינכרוניים.

`getFormatter` ו-`useFormatter` מתחלקים באותה צורה.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getFormatter, getTranslations } from "next-intl/server";
import ClientComponent from "@/components/ClientComponent";
import ServerComponent from "@/components/ServerComponent";

export default async function AboutPage() {
  const tAbout = await getTranslations("about");
  const tCounter = await getTranslations("about.counter");
  const format = await getFormatter();

  return (
    <main>
      <h1>{tAbout("title")}</h1>
      <ClientComponent />
      <ServerComponent
        formattedCount={format.number(0)}
        label={tCounter("label")}
        increment={tCounter("increment")}
      />
    </main>
  );
}
```

```tsx fileName="src/components/ClientComponent.tsx"
"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

const ClientComponent = () => {
  // קורא מ-NextIntlClientProvider, מוגבל למפתח מקונן
  const t = useTranslations("about.counter");
  const format = useFormatter();
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{format.number(count)}</p>
      <button aria-label={t("label")} onClick={() => setCount((c) => c + 1)}>
        {t("increment")}
      </button>
    </div>
  );
};

export default ClientComponent;
```

```tsx fileName="src/components/ServerComponent.tsx"
// מקבל סטרינגים מתורגמים, ולכן לא צריך לייבא את next-intl
type ServerComponentProps = {
  formattedCount: string;
  label: string;
  increment: string;
};

const ServerComponent = ({
  formattedCount,
  label,
  increment,
}: ServerComponentProps) => (
  <div>
    <p>{formattedCount}</p>
    <button aria-label={label}>{increment}</button>
  </div>
);

export default ServerComponent;
```

התבנית מעבירה סטרינגים כ-props ל-`ServerComponent`. מכיוון שהוא לא אסינכרוני, הוא יכול גם לקרוא בעצמו ל-`useTranslations("about.counter")`.

</Step>
<Step number={9} title="הוספת בורר שפה וקישורים מתורגמים" isOptional={true}>

הבורר מקשר לאותו נתיב בלוקאל אחר ושומר את הבחירה בעוגייה `NEXT_LOCALE`.

```tsx fileName="src/components/LocaleSwitcher.tsx"
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { defaultLocale, getCookie, type Locale, locales } from "@/i18n";

const getLocaleLabel = (locale: Locale): string => {
  try {
    const displayNames = new Intl.DisplayNames([locale], { type: "language" });
    return displayNames.of(locale) ?? locale.toUpperCase();
  } catch {
    return locale.toUpperCase();
  }
};

export default function LocaleSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();

  // הסרת קידומת הלוקאל כדי לקבל את נתיב הבסיס
  const getBasePath = (path: string) => {
    for (const locale of locales) {
      if (path.startsWith(`/${locale}`)) {
        return path.slice(locale.length + 1) || "/";
      }
    }
    return path;
  };

  const basePath = getBasePath(pathname);

  return (
    <nav aria-label="Language selector">
      {(locales as readonly Locale[]).map((locale) => {
        const href =
          locale === defaultLocale ? basePath : `/${locale}${basePath}`;
        return (
          <Link
            key={locale}
            href={href}
            aria-current={locale === activeLocale ? "page" : undefined}
            onClick={() => {
              document.cookie = getCookie(locale);
            }}
          >
            {getLocaleLabel(locale)}
          </Link>
        );
      })}
    </nav>
  );
}
```

לקישורים בתוך הדפים שלכם, השתמשו ב-`Link` שמוחזר מ-`createNavigation` ב-`src/i18n.ts`. הוא מוסיף בשבילכם את הקידומת של הלוקאל הפעיל:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="קריאת הלוקאל ב-Server Actions" isOptional={true}>

`getLocale` מ-`next-intl/server` עובד ב-Server Actions וב-Route Handlers, למשל כדי לבחור תבנית אימייל.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="לוקליזציה של metadata, sitemap ו-robots.txt" isOptional={true}>

מנועי חיפוש צריכים כותרות ותיאורים מתורגמים, וגם חלופות `hreflang` שמפנות לכל גרסאות הלוקאל של הדף.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locales, localizedPath } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  const url = "/about";
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, localizedPath(locale, url)])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: localizedPath(locale, url),
      languages: { ...languages, "x-default": url },
    },
  };
}

// ... ה-AboutLayout משלב 7
```

ה-sitemap מציג כל דף פעם אחת, עם גרסאות הלוקאל שלו כחלופות:

```tsx fileName="src/app/sitemap.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

const formatterLocalizedPath = (locale: string, path: string) =>
  locale === defaultLocale ? `${origin}${path}` : `${origin}/${locale}${path}`;

// { en: "https://example.com/about", fr: "https://example.com/fr/about", ..., "x-default": ... }
const getLocalizedMap = (path: string) =>
  Object.fromEntries([
    ...locales.map((locale) => [locale, formatterLocalizedPath(locale, path)]),
    ["x-default", formatterLocalizedPath(defaultLocale, path)],
  ]);

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about"].map((path) => ({
    url: formatterLocalizedPath(defaultLocale, path),
    lastModified: new Date(),
    alternates: { languages: getLocalizedMap(path) },
  }));
}
```

`robots.txt` צריך לחסום נתיבים פרטיים בכל הלוקאלים, לא רק בלוקאל ברירת המחדל:

```tsx fileName="src/app/robots.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

// /admin, /fr/admin, /es/admin
const withAllLocales = (path: string) => [
  path,
  ...locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => `/${locale}${path}`),
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [...withAllLocales("/dashboard"), ...withAllLocales("/admin")],
    },
    host: origin,
    sitemap: `${origin}/sitemap.xml`,
  };
}
```

</Step>
<Step number={12} title="טיפוסים למפתחות" isOptional={true}>

הרחיבו את `AppConfig` של next-intl כדי לקבל השלמה אוטומטית ושגיאות טיפוס על המפתחות:

```ts fileName="global.ts"
import type { locales } from "@/i18n";

type Messages = {
  common: typeof import("./locales/en/common.json");
  home: typeof import("./locales/en/home.json");
  about: typeof import("./locales/en/about.json");
};

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof locales)[number];
    Messages: Messages;
  }
}
```

כל קובץ JSON חדש צריך להתווסף ל-`loadMessages` ולטיפוס הזה.

</Step>
</Steps>

## מה ה-benchmark אומר על next-intl

ה-[benchmark של Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md) בונה את אותה אפליקציה של 10 דפים ו-10 לוקאלים עם כל אחת מההגדרות (`next-intl` 4.14.2) ומודד מה נשלח לדפדפן.

- [ה-benchmark של Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

נתונים מרכזיים (gzip):

| הגדרה                            | גודל הספרייה | ממוצע JS לדף | זליגת לוקאלים אחרים | זליגת דפים אחרים |
| :------------------------------- | -----------: | -----------: | ------------------: | ---------------: |
| בסיס (בלי i18n)                  |            - |     141.0 KB |                0.0% |             0.0% |
| `next-intl`                      |      14.7 KB |     153.6 KB |                4.2% |            89.8% |
| `@intlayer/next-intl` (compat)   |       8.0 KB |     148.7 KB |                0.0% |             0.0% |
| `next-intlayer` (Intlayer מקורי) |       5.5 KB |     141.3 KB |                0.0% |             0.0% |

- כשכל ההודעות נטענות ב-layout משותף, כ-89.8% מהתוכן המתורגם שנשלח לדפדפן שייך לדפים אחרים. `pick` לכל נתיב (שלב 7) מסיר את זה, אבל צריך לעדכן ידנית את רשימות ה-namespaces.
- ה-runtime של `next-intl` מוסיף כ-14.7 KB לכל דף.

> אם אתם כבר עובדים עם next-intl, מתאם התאימות [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-intl.md) שומר על `useTranslations`, ‏`getTranslations`, ‏`useFormatter` ו-`next-intl/navigation`, ומחליף את ה-runtime שמתחת. הוא דורש `npx intlayer init` ופלאגין אחד ב-`next.config.ts`. ב-benchmark הוא שוקל 8.0 KB עם 0% זליגה.

- [מתאם התאימות `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/compat/next-intl.md)

## שאלות נפוצות

<FAQ>

<Question title="האם next-intl עובד עם Next.js 16 ועם proxy.ts?">

כן. Next.js 16 הופך את `middleware.ts` ל-deprecated לטובת `proxy.ts`. ייצאו את ה-middleware שנוצר על ידי `createMiddleware` מ-`src/proxy.ts`, כ-export ברירת מחדל או כפונקציה בשם `proxy`, והשאירו את אותו `matcher`.

</Question>

<Question title="האם צריך את NextIntlClientProvider?">

רק עבור Client Components שקוראים ל-hooks של next-intl כמו `useTranslations` או `useFormatter`. Server Components קוראים את קונפיגורציית הבקשה ישירות. כשה-provider מרונדר מתוך Server Component בלי prop ‏`messages`, הוא מעביר את כל ההודעות של הבקשה, ולכן העבירו `pick` של ה-namespaces שאתם משתמשים בהם.

</Question>

<Question title="להשתמש ב-useTranslations או ב-getTranslations?">

`getTranslations` ב-Server Components אסינכרוניים, ב-`generateMetadata` וב-Server Actions. `useTranslations` ב-Client Components וב-Server Components שאינם אסינכרוניים.

</Question>

<Question title="איך טוענים רק את ההודעות שדף צריך?">

פצלו את ה-JSON שלכם ל-namespaces, ואז העבירו ל-`NextIntlClientProvider` עם `pick` רק את ה-namespaces שהנתיב משתמש בהם. בלי זה, ה-benchmark מצא שכ-89.8% מהתוכן שנשלח לדפדפן שייך לדפים אחרים.

</Question>

<Question title="next-intl או next-i18next?">

שתיהן עובדות עם ה-App Router. next-intl משתמשת בהודעות ICU, ו-next-i18next משתמשת בפורמט ובפלאגינים של i18next. ההשוואה [next-i18next מול next-intl מול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md) מכסה את גודל ה-bundle, הטיפוסים ו-Server Components.

</Question>

</FAQ>

## להמשך קריאה

- [next-i18next מול next-intl מול Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl מול @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/next-intl_vs_intlayer-next-intl.md)
- [הגדרת next-i18next ב-Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/i18n_using_next-i18next.md)
- [Intlayer עם Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md)
- [בינאום ו-SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/internationalization_and_SEO.md)
- [חבילת ה-benchmarks של i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/benchmark/index.md)
- [ההיסטוריה של i18n ב-JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/history_of_i18n.md)
