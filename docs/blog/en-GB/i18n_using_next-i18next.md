---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next with the Next.js 16 App Router: Setup Guide"
description: "Set up next-i18next v16 in a Next.js 16 App Router app: proxy.ts, getT in Server Components, useT in Client Components, namespaces and SEO metadata."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - Internationalisation
  - Blog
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

# How to set up next-i18next with the Next.js 16 App Router

## Table of Contents

<TOC/>

## What is next-i18next?

[next-i18next](https://github.com/i18next/next-i18next) is a thin layer over `i18next` and `react-i18next` that handles the Next.js wiring: locale detection in the proxy, the split between server and client, and passing loaded translations to the browser.

Since version 16 it supports the App Router. Server Components call `await getT()`, Client Components call `useT()`, and `createProxy()` detects the language in `proxy.ts`. The Pages Router API (`appWithTranslation`, `serverSideTranslations`) still exists under `next-i18next/pages`.

It works with React Server Components: any Server Component, layout or `generateMetadata` can `await getT("namespace")` directly, without passing `t` down as props.

Still choosing a library? Read [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md), or the [next-intl guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/i18n_using_next-intl.md).

## Set up next-i18next in the Next.js App Router

The guide uses next-i18next 16 with Next.js 16 and the locale in the URL (`/en/about`, `/fr/about`). Here is the structure you end up with:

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
<Step number={1} title="Install next-i18next, i18next and react-i18next">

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
<Step number={2} title="Create translation files per namespace">

Each locale gets one JSON file per namespace. A page loads only the namespaces it uses.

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

> Files in `public/locales/` also work, but only on a regular Node server. On Vercel or other serverless platforms, `public/` is not on the filesystem at runtime, so keep the files in the app and load them with `resourceLoader` (next step).

</Step>
<Step number={3} title="Configure next-i18next">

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

Import the type from `next-i18next/proxy` so the config stays safe to load in the proxy. Set `hideDefaultLocale: true` if the default language should have no prefix (`/about` instead of `/en/about`).

</Step>
<Step number={4} title="Detect the locale in proxy.ts (Next.js 16 middleware)">

Next.js 16 replaces `middleware.ts` with `proxy.ts`:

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

The proxy reads the language from the cookie, then the `Accept-Language` header, then `fallbackLng`, and redirects `/about` to `/en/about`. On Next.js 15 or earlier, use `createMiddleware` from `next-i18next/middleware` in `middleware.ts`.

</Step>
<Step number={5} title="Load translations in the root layout">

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

`generateI18nStaticParams()` prerenders one version of each page per language. `getResources()` serialises the translations Client Components need. Without the second and third arguments, it sends every namespace of every supported language in the HTML, so list the namespaces your Client Components use and the current language plus the fallback.

</Step>
<Step number={6} title="Use translations in Server Components with getT">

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

On Next.js 16.3 and later, `getT()` reads the language from the `[lng]` segment without making the route dynamic, so static prerendering still works. Route Handlers and Server Actions have no route segment: pass the language yourself with `getT("home", { lng })`.

For `<Trans>` in a Server Component, import it from `react-i18next/TransWithoutContext` and pass both `t` and `i18n`.

</Step>
<Step number={7} title="Use translations in Client Components with useT">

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

`useT` works because the root layout wraps the app in `I18nProvider`. `<Trans>` for Client Components is exported from `next-i18next/client`.

</Step>
<Step number={8} title="Type your translation keys">

Point `i18next` at your English files. TypeScript then checks every key passed to `t()`, on the server and on the client.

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

With this in place, `t("counter.increment")` compiles and `t("counter.incremnt")` fails. TypeScript does not check that the French file has the same keys.

</Step>
<Step number={9} title="Switch the language" isOptional={true}>

With the locale in the URL, switching language means navigating to the same path under another prefix:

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

The proxy stores the new language in a cookie for the next visit. Without the locale in the URL (`localeInPath: false`), use the `useChangeLanguage()` hook from `next-i18next/client` instead.

</Step>
<Step number={10} title="Translate metadata and add hreflang" isOptional={true}>

`getT` also works in `generateMetadata`. Add `alternates.languages` so Next.js renders the `hreflang` links:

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
<Step number={11} title="List every locale in the sitemap" isOptional={true}>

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

This is why the proxy matcher above excludes `sitemap.xml` and `robots.txt`: otherwise they would be redirected to `/en/sitemap.xml`. In `robots.txt`, disallow private routes under every prefix (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). The [i18n and SEO guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/internationalization_and_SEO.md) covers the rest.

</Step>
</Steps>

### Pages Router

Pages Router projects keep the v15 API from `next-i18next/pages`: `appWithTranslation` in `_app`, `serverSideTranslations` in `getStaticProps`. Both routers can live in the same app during a migration; the setup is described in the [next-i18next README](https://github.com/i18next/next-i18next).

## What the benchmark says about next-i18next

The [Next.js i18n benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/nextjs.md) builds the same 10-page, 10-locale Next.js app with each library and measures what reaches the browser. `next-i18next` was tested at version 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Setup (gzip)                      | Library size | Page JS avg | Other-locale leak | Other-page leak |
| :-------------------------------- | -----------: | ----------: | ----------------: | --------------: |
| Base (no i18n)                    |            - |    141.0 KB |              0.0% |            0.0% |
| `next-i18next`                    |      19.7 KB |    169.5 KB |             50.0% |           89.8% |
| `@intlayer/next-i18next` (compat) |       9.4 KB |    150.7 KB |              0.0% |            0.0% |
| `next-intlayer` (native Intlayer) |       5.5 KB |    141.3 KB |              0.0% |            0.0% |

What to take away:

- When every namespace is loaded at the root, 89.8% of the translated content a page receives belongs to other pages. Call `getT("namespace")` per page and pass only the namespaces your Client Components use to `getResources()`.
- To keep other locales out of the HTML, pass the current language and the fallback to `getResources()`, as in step 5.
- The provider and hook weigh about 19.7 KB gzip on every page, whatever the content.

## Already on next-i18next?

The [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/next-i18next.md) adapter swaps the runtime through a plugin in `next.config.ts` and keeps your next-i18next imports and components as they are. It is the "compat" row in the table above. For plain i18next code, there is [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/i18next.md). The [migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_next-i18next_to_intlayer.md) covers the switch step by step.

## Frequently Asked Questions

<FAQ>

<Question title="Does next-i18next support the Next.js App Router?">

Yes, since version 16. It provides `getT()` for Server Components, `useT()` for Client Components and `createProxy()` for locale detection. The Pages Router API moved to `next-i18next/pages`.

</Question>

<Question title="How do I use next-i18next in Server Components?">

Call `const { t } = await getT("namespace")` in any Server Component, layout or `generateMetadata`. Call `initServerI18next(config)` once in the root layout first. In Route Handlers and Server Actions, pass the language with `getT("namespace", { lng })`.

</Question>

<Question title="How do I load only the namespaces a page needs?">

On the server, `getT("home")` loads the `home` namespace for that page. For the client, pass the list of namespaces and languages to `getResources(i18n, namespaces, languages)`, otherwise it serialises all of them.

</Question>

<Question title="Should I use next-i18next or next-intl?">

Both support the App Router and Server Components. next-intl reads ICU messages. next-i18next keeps the i18next ecosystem: its plugins, backends and `_one` / `_other` plural keys. The [comparison](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md) goes through bundle size, types and routing.

</Question>

<Question title="Do I still need middleware.ts?">

On Next.js 16, use `proxy.ts` with `createProxy`. `createMiddleware` from `next-i18next/middleware` is kept for Next.js 15 and earlier.

</Question>

</FAQ>

## Going further

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md)
- [Set up next-intl in Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/i18n_using_next-intl.md)
- [Set up Intlayer in Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/i18next_vs_intlayer-i18next.md)
- [Next.js i18n benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/nextjs.md)
- [Internationalisation and SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/internationalization_and_SEO.md)
- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

Once you have namespaces like common.json and about.json typed through i18next's module augmentation, you've effectively defined a content schema. The next question is where that schema lives and who edits it. Sanity treats it as first-class: you model fields, references, and validation in code, and editors work against that same model in Sanity Studio instead of hand-editing JSON per locale.

Content lives in the Content Lake as structured JSON, queryable through GROQ and served via API, with locale as a field rather than a folder. For a Next.js App Router setup, you can fetch a namespace on the server, pass it into your i18n provider exactly as this pattern expects, and let the same source feed apps, emails, and agents. As locales and surfaces grow, the schema stays the contract; the delivery layer stays i18next.

</Sponsor>
