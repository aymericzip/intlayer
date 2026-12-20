---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "Next.js 16 में next-intl: App Router सेटअप गाइड"
description: "Next.js 16 में next-intl को स्टेप बाय स्टेप सेट करें: getRequestConfig, proxy.ts से locale routing, NextIntlClientProvider, useTranslations बनाम getTranslations, SEO।"
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - अंतर्राष्ट्रीयकरण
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

# Next.js 16 (App Router) में next-intl कैसे सेट करें

`next-intl` Next.js App Router के लिए बनी एक i18n लाइब्रेरी है। यह locale routing, ICU मैसेज, और Server Components व Client Components दोनों में अनुवाद संभालती है।

यह गाइड इसे [next-intl template](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4) के कोड के साथ एक Next.js 16 ऐप में सेट करती है। अभी लाइब्रेरी चुन रहे हैं? पहले [next-i18next बनाम next-intl बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md) पढ़ें।

- [next-i18next बनाम next-intl बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md)

## विषय सूची

<TOC/>

## क्विक स्टार्ट

1. npm से `next-intl` पैकेज इंस्टॉल करें।
2. अपने locales, request config (`getRequestConfig`) और routing helpers के साथ `src/i18n.ts` बनाएँ।
3. उस फ़ाइल को `next.config.ts` में `createNextIntlPlugin("./src/i18n.ts")` से रजिस्टर करें।
4. `src/proxy.ts` से next-intl middleware export करें। Next.js 16 में `middleware.ts` की जगह `proxy.ts` आ गया है।
5. अपने routes को `app/[locale]` के अंदर ले जाएँ, layout में `setRequestLocale` कॉल करें, और Client Components को `NextIntlClientProvider` में wrap करें।

## स्टेप-बाय-स्टेप सेटअप

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="डेमो CodeSandbox - Intlayer का उपयोग करके अपने एप्लिकेशन को अंतरराष्ट्रीयकृत कैसे करें"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

प्रोजेक्ट संरचना:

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
    │       ├── (home) # / (Route Group, होम के resources को दूसरे पेजों से बाहर रखता है)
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
<Step number={1} title="next-intl इंस्टॉल करें">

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
<Step number={2} title="getRequestConfig से request config बनाएँ">

`src/i18n.ts` में locales, मैसेज loader और routing helpers रहते हैं। इसका default export request config है: next-intl हर request पर इसे कॉल करता है ताकि वह locale और वे मैसेज मिल सकें जिन्हें Server Components पढ़ सकते हैं।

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

// हर locale की JSON फ़ाइलें अपना अलग chunk बनती हैं
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// स्थानीयकृत URLs बनाता है: default locale के लिए /about, बाकी के लिए /fr/about
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Request config: हर request पर चलता है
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
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 साल
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /en/about की जगह /about
  // वैकल्पिक: स्थानीयकृत pathnames
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Locale-aware Link, redirect, usePathname और useRouter
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> next-intl की मौजूदा releases `requestLocale` और `setRequestLocale` को Next.js के `next/root-params` के पक्ष में deprecated मानती हैं। दोनों अभी भी काम करते हैं, और template इन्हीं का उपयोग करता है।

</Step>
<Step number={3} title="next.config.ts में plugin रजिस्टर करें">

Plugin next-intl को बताता है कि request config कहाँ है। Path न देने पर यह `i18n/request.ts` या `src/i18n/request.ts` खोजता है।

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="proxy.ts (createMiddleware) से locales को route करें">

Next.js 16 ने `proxy.ts` के पक्ष में `middleware.ts` को deprecated कर दिया है। इस फ़ाइल को `proxy` नाम का function या एक default function export करना होगा। `src/i18n.ts` से export होने वाला `proxy`, `createMiddleware` से आता है। यह locale को पहले URL prefix से, फिर `NEXT_LOCALE` cookie से, फिर `Accept-Language` header से, और आखिर में default locale से लेता है, और request को उसी locale पर route करता है। Next.js 15 पर यही कोड `middleware.ts` में रखें।

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // API routes, Next.js internals और extension वाली फ़ाइलों को छोड़ें
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="[locale] layout जोड़ें">

हर route `app/[locale]` के अंदर रहता है, इसलिए हर locale को अपना URL segment मिलता है (`/about`, `/fr/about`)। Layout `<html>` पर `lang` और `dir` सेट करता है और हर locale को pre-render करता है।

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// build के समय हर locale को pre-render करें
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

  // static rendering के दौरान getTranslations() को बताता है कि कौन सा locale इस्तेमाल करना है
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="अपनी अनुवाद फ़ाइलें बनाएँ">

हर locale और namespace के लिए एक JSON फ़ाइल, ताकि हर पेज केवल वही लोड करे जिसका वह उपयोग करता है।

<Tabs group="locale">
 <Tab value='en' label='अंग्रेज़ी'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='फ़्रेंच'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='अंग्रेज़ी'>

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
 <Tab value='fr' label='फ़्रेंच'>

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
<Step number={7} title="NextIntlClientProvider से केवल ज़रूरी मैसेज भेजें">

Client Components अपने मैसेज `NextIntlClientProvider` से पढ़ते हैं। जब provider किसी Server Component से render होता है और आप `messages` नहीं देते, तो वह उन्हें request config से ले लेता है, यानी हर namespace ब्राउज़र तक पहुँच जाता है। इसके बजाय `pick` से एक subset पास करें। Server Components को provider की ज़रूरत नहीं होती।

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

  // केवल वे namespaces जिनका इस route के Client Components उपयोग करते हैं
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations बनाम getTranslations">

दोनों APIs एक ही `t` function लौटाती हैं। जो कंपोनेंट के अनुकूल हो, उसका उपयोग करें:

- `getTranslations` (`next-intl/server` से) async है। इसे pages और layouts जैसे async Server Components में, `generateMetadata` में और Server Actions में इस्तेमाल करें।
- `useTranslations` (`next-intl` से) एक hook है। इसे `NextIntlClientProvider` के अंदर के Client Components में, और उन Server Components में इस्तेमाल करें जो async नहीं हैं।

`getFormatter` और `useFormatter` भी इसी बँटवारे का पालन करते हैं।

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
  // NextIntlClientProvider से पढ़ता है, एक nested key तक सीमित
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
// अनुवादित strings props के रूप में पाता है, इसलिए इसे next-intl import की ज़रूरत नहीं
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

Template `ServerComponent` को strings props के रूप में पास करता है। चूँकि यह async नहीं है, यह खुद भी `useTranslations("about.counter")` कॉल कर सकता है।

</Step>
<Step number={9} title="Locale switcher और स्थानीयकृत links जोड़ें" isOptional={true}>

Switcher दूसरे locale में उसी path पर link करता है और चुनाव को `NEXT_LOCALE` cookie में सेव करता है।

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

  // base path पाने के लिए locale prefix हटाएँ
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
    <nav aria-label="भाषा चयनकर्ता">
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

अपने पेजों के अंदर के links के लिए `src/i18n.ts` में `createNavigation` से मिलने वाले `Link` का उपयोग करें। यह active locale का prefix अपने आप जोड़ देता है:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Server Actions में locale पढ़ें" isOptional={true}>

`next-intl/server` का `getLocale` Server Actions और Route Handlers में काम करता है, उदाहरण के लिए ईमेल template चुनने के लिए।

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="Metadata, sitemap और robots.txt को स्थानीयकृत करें" isOptional={true}>

सर्च इंजनों को अनुवादित titles और descriptions चाहिए, साथ ही `hreflang` alternates जो पेज के हर locale वर्शन की ओर इशारा करें।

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

// ... स्टेप 7 का AboutLayout
```

Sitemap हर पेज को एक बार सूचीबद्ध करता है, उसके locale वर्शन alternates के रूप में:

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

`robots.txt` को private routes हर locale में block करने होंगे, केवल default locale में नहीं:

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
<Step number={12} title="अपनी keys को type करें" isOptional={true}>

Keys पर autocompletion और type errors पाने के लिए next-intl के `AppConfig` को augment करें:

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

हर नई JSON फ़ाइल को `loadMessages` में और इस type में जोड़ना होगा।

</Step>
</Steps>

## next-intl के बारे में बेंचमार्क क्या कहता है

[Next.js बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md) हर सेटअप (`next-intl` 4.14.2) के साथ एक ही 10-पेज, 10-locale ऐप बनाता है और मापता है कि ब्राउज़र तक क्या पहुँचता है।

- [Next.js बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

मुख्य आँकड़े (gzip):

| सेटअप                              | लाइब्रेरी साइज़ | पेज JS औसत | दूसरे locale का leak | दूसरे पेज का leak |
| :-------------------------------- | -----------: | --------: | -----------------: | -------------: |
| बेस (i18n के बिना)                  |            - |  141.0 KB |               0.0% |           0.0% |
| `next-intl`                       |      14.7 KB |  153.6 KB |               4.2% |          89.8% |
| `@intlayer/next-intl` (compat)    |       8.0 KB |  148.7 KB |               0.0% |           0.0% |
| `next-intlayer` (native Intlayer) |       5.5 KB |  141.3 KB |               0.0% |           0.0% |

- जब हर मैसेज एक shared layout में लोड होता है, तो ब्राउज़र को भेजी गई अनुवादित सामग्री का लगभग 89.8% हिस्सा दूसरे पेजों का होता है। हर route पर `pick` (स्टेप 7) इसे हटा देता है, लेकिन namespace सूचियों को आपको हाथ से अप-टू-डेट रखना पड़ता है।
- `next-intl` runtime हर पेज में लगभग 14.7 KB जोड़ता है।

> अगर आप पहले से next-intl चला रहे हैं, तो [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-intl.md) compat adapter `useTranslations`, `getTranslations`, `useFormatter` और `next-intl/navigation` को बनाए रखता है, और नीचे का runtime बदल देता है। इसके लिए `npx intlayer init` और एक `next.config.ts` plugin चाहिए। बेंचमार्क में इसका वज़न 8.0 KB है और leakage 0% है।

- [`@intlayer/next-intl` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-intl.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या next-intl, Next.js 16 और proxy.ts के साथ काम करता है?">

हाँ। Next.js 16 ने `proxy.ts` के पक्ष में `middleware.ts` को deprecated कर दिया है। `createMiddleware` से बने middleware को `src/proxy.ts` से default export के रूप में या `proxy` नाम के function के रूप में export करें, और वही `matcher` रखें।

</Question>

<Question title="क्या मुझे NextIntlClientProvider की ज़रूरत है?">

केवल उन Client Components के लिए जो `useTranslations` या `useFormatter` जैसे next-intl hooks कॉल करते हैं। Server Components request config को सीधे पढ़ते हैं। किसी Server Component से `messages` prop के बिना render होने पर, provider request के हर मैसेज को आगे भेज देता है, इसलिए जिन namespaces का आप उपयोग करते हैं उनका `pick` पास करें।

</Question>

<Question title="मुझे useTranslations इस्तेमाल करना चाहिए या getTranslations?">

async Server Components, `generateMetadata` और Server Actions में `getTranslations`। Client Components में और उन Server Components में जो async नहीं हैं, `useTranslations`।

</Question>

<Question title="किसी पेज के लिए केवल ज़रूरी मैसेज कैसे लोड करें?">

अपने JSON को namespaces में बाँटें, फिर `pick` से केवल वही namespaces `NextIntlClientProvider` को पास करें जिनका कोई route उपयोग करता है। इसके बिना, बेंचमार्क में पाया गया कि ब्राउज़र को भेजी गई सामग्री का लगभग 89.8% हिस्सा दूसरे पेजों का होता है।

</Question>

<Question title="next-intl या next-i18next?">

दोनों App Router के साथ काम करती हैं। next-intl ICU मैसेज का उपयोग करती है, next-i18next i18next के फ़ॉर्मैट और plugins का। [next-i18next बनाम next-intl बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md) तुलना bundle साइज़, types और Server Components को कवर करती है।

</Question>

</FAQ>

## आगे पढ़ें

- [next-i18next बनाम next-intl बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl बनाम @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-intl_vs_intlayer-next-intl.md)
- [Next.js में next-i18next सेट करें](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18n_using_next-i18next.md)
- [Next.js 16 के साथ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)
- [अंतर्राष्ट्रीयकरण और SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/internationalization_and_SEO.md)
- [i18n बेंचमार्क सूट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)
- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)
