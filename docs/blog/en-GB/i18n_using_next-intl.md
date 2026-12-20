---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl in Next.js 16: App Router Setup Guide"
description: "Set up next-intl in Next.js 16 step by step: getRequestConfig, proxy.ts locale routing, NextIntlClientProvider, useTranslations vs getTranslations, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - Internationalisation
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

# How to set up next-intl in Next.js 16 (App Router)

`next-intl` is an i18n library built for the Next.js App Router. It handles locale routing, ICU messages, and translations in both Server and Client Components.

This guide sets it up in a Next.js 16 app with the code of the [next-intl template](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4). Still choosing a library? Read [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md) first.

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md)

## Table of Contents

<TOC/>

## Quick start

1. Install the `next-intl` package from npm.
2. Create `src/i18n.ts` with your locales, the request config (`getRequestConfig`) and the routing helpers.
3. Register that file in `next.config.ts` with `createNextIntlPlugin("./src/i18n.ts")`.
4. Export the next-intl middleware from `src/proxy.ts`. Next.js 16 replaces `middleware.ts` with `proxy.ts`.
5. Move your routes under `app/[locale]`, call `setRequestLocale` in the layout, and wrap Client Components in `NextIntlClientProvider`.

## Step-by-step setup

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalise your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Project structure:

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
    │       ├── (home) # / (Route Group, keeps home resources out of other pages)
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
<Step number={1} title="Install next-intl">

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
<Step number={2} title="Create the request config with getRequestConfig">

`src/i18n.ts` holds the locales, the messages loader and the routing helpers. Its default export is the request config: next-intl calls it on each request to get the locale and the messages that Server Components can read.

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

// Each locale's JSON files become their own chunk
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Builds localised URLs: /about for the default locale, /fr/about otherwise
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Request config: runs on every request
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
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 year
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about instead of /en/about
  // Optional: localised pathnames
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Locale-aware Link, redirect, usePathname and useRouter
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> Current next-intl releases mark `requestLocale` and `setRequestLocale` as deprecated in favour of Next.js `next/root-params`. Both still work, and the template uses them.

</Step>
<Step number={3} title="Register the plugin in next.config.ts">

The plugin tells next-intl where the request config lives. Without a path, it looks for `i18n/request.ts` or `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Route locales with proxy.ts (createMiddleware)">

Next.js 16 deprecates `middleware.ts` in favour of `proxy.ts`. The file must export a function named `proxy` or a default function. The `proxy` exported from `src/i18n.ts` comes from `createMiddleware`. It takes the locale from the URL prefix, then the `NEXT_LOCALE` cookie, then the `Accept-Language` header, then the default locale, and routes the request to that locale. On Next.js 15, put the same code in `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // Skip API routes, Next.js internals and files with an extension
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="Add the [locale] layout">

Every route lives under `app/[locale]`, so each locale gets its own URL segment (`/about`, `/fr/about`). The layout sets `lang` and `dir` on `<html>` and pre-renders every locale.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Pre-render every locale at build time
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

  // Tells getTranslations() which locale to use during static rendering
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Create your translation files">

One JSON file per locale and namespace, so each page can load only what it uses.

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
<Step number={7} title="Send only the needed messages with NextIntlClientProvider">

Client Components read their messages from `NextIntlClientProvider`. When the provider is rendered from a Server Component and you leave out `messages`, it takes them from the request config, which means every namespace goes to the browser. Pass a subset with `pick` instead. Server Components do not need the provider.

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

  // Only the namespaces this route's Client Components use
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations vs getTranslations">

The two APIs return the same `t` function. Use the one that fits the component:

- `getTranslations` (from `next-intl/server`) is async. Use it in async Server Components such as pages and layouts, in `generateMetadata` and in Server Actions.
- `useTranslations` (from `next-intl`) is a hook. Use it in Client Components inside `NextIntlClientProvider`, and in Server Components that are not async.

`getFormatter` and `useFormatter` follow the same split.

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
  // Reads from NextIntlClientProvider, scoped to a nested key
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
// Receives translated strings, so it needs no next-intl import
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

The template passes strings as props to `ServerComponent`. Since it is not async, it could also call `useTranslations("about.counter")` itself.

</Step>
<Step number={9} title="Add a locale switcher and localised links" isOptional={true}>

The switcher links to the same path in another locale and stores the choice in the `NEXT_LOCALE` cookie.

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

  // Strip the locale prefix to get the base path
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

For links inside your pages, use the `Link` returned by `createNavigation` in `src/i18n.ts`. It adds the active locale prefix for you:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Read the locale in Server Actions" isOptional={true}>

`getLocale` from `next-intl/server` works in Server Actions and Route Handlers, for example to pick an email template.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="Localise metadata, sitemap and robots.txt" isOptional={true}>

Search engines need translated titles and descriptions, plus `hreflang` alternates that point to every locale version of the page.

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

// ... AboutLayout from step 7
```

The sitemap lists each page once, with its locale versions as alternates:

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

`robots.txt` has to block private routes in every locale, not only the default one:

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
<Step number={12} title="Type your keys" isOptional={true}>

Augment next-intl's `AppConfig` to get autocompletion and type errors on keys:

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

Every new JSON file has to be added to `loadMessages` and to this type.

</Step>
</Steps>

## What the benchmark says about next-intl

The [Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/nextjs.md) builds the same 10-page, 10-locale app with each setup (`next-intl` 4.14.2) and measures what ships to the browser.

- [Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Key figures (gzip):

| Setup                             | Library size | Page JS avg | Other-locale leak | Other-page leak |
| :-------------------------------- | -----------: | ----------: | ----------------: | --------------: |
| Base (no i18n)                    |            - |    141.0 KB |              0.0% |            0.0% |
| `next-intl`                       |      14.7 KB |    153.6 KB |              4.2% |           89.8% |
| `@intlayer/next-intl` (compat)    |       8.0 KB |    148.7 KB |              0.0% |            0.0% |
| `next-intlayer` (native Intlayer) |       5.5 KB |    141.3 KB |              0.0% |            0.0% |

- When every message loads in a shared layout, about 89.8% of the translated content sent to the browser belongs to other pages. A per-route `pick` (step 7) removes it, but you have to keep the namespace lists up to date by hand.
- The `next-intl` runtime adds about 14.7 KB to each page.

> If you already run next-intl, the [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/next-intl.md) compat adapter keeps `useTranslations`, `getTranslations`, `useFormatter` and `next-intl/navigation`, and replaces the runtime underneath. It needs `npx intlayer init` and one `next.config.ts` plugin. In the benchmark it weighs 8.0 KB with 0% leakage.

- [`@intlayer/next-intl` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/next-intl.md)

## Frequently Asked Questions

<FAQ>

<Question title="Does next-intl work with Next.js 16 and proxy.ts?">

Yes. Next.js 16 deprecates `middleware.ts` in favour of `proxy.ts`. Export the middleware created by `createMiddleware` from `src/proxy.ts`, as a default export or as a function named `proxy`, and keep the same `matcher`.

</Question>

<Question title="Do I need NextIntlClientProvider?">

Only for Client Components that call next-intl hooks such as `useTranslations` or `useFormatter`. Server Components read the request config directly. Rendered from a Server Component without a `messages` prop, the provider forwards every message of the request, so pass a `pick` of the namespaces you use.

</Question>

<Question title="Should I use useTranslations or getTranslations?">

`getTranslations` in async Server Components, `generateMetadata` and Server Actions. `useTranslations` in Client Components and in Server Components that are not async.

</Question>

<Question title="How do I load only the messages a page needs?">

Split your JSON into namespaces, then pass only the namespaces a route uses to `NextIntlClientProvider` with `pick`. Without it, the benchmark found that about 89.8% of the content shipped to the browser belongs to other pages.

</Question>

<Question title="next-intl or next-i18next?">

Both work with the App Router. next-intl uses ICU messages, next-i18next uses i18next's format and plugins. The [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md) comparison covers bundle size, types and Server Components.

</Question>

</FAQ>

## Going further

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-intl_vs_intlayer-next-intl.md)
- [Set up next-i18next in Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/i18n_using_next-i18next.md)
- [Intlayer with Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_16.md)
- [Internationalisation and SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/internationalization_and_SEO.md)
- [i18n benchmark suite](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md)
- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)
