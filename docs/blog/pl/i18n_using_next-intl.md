---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl w Next.js 16: przewodnik konfiguracji App Router"
description: "Skonfiguruj next-intl w Next.js 16 krok po kroku: getRequestConfig, routing locale w proxy.ts, NextIntlClientProvider, useTranslations vs getTranslations, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - internacjonalizacja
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

# Jak skonfigurować next-intl w Next.js 16 (App Router)

`next-intl` to biblioteka i18n stworzona dla Next.js App Router. Obsługuje routing locale, komunikaty ICU oraz tłumaczenia zarówno w Server Components, jak i w Client Components.

Ten przewodnik konfiguruje ją w aplikacji Next.js 16 na podstawie kodu [szablonu next-intl](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4). Wciąż wybierasz bibliotekę? Najpierw przeczytaj [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md)

## Spis treści

<TOC/>

## Szybki start

1. Zainstaluj package `next-intl` z npm.
2. Utwórz `src/i18n.ts` z listą locale, konfiguracją żądania (`getRequestConfig`) i helperami routingu.
3. Zarejestruj ten plik w `next.config.ts` przez `createNextIntlPlugin("./src/i18n.ts")`.
4. Wyeksportuj middleware next-intl z `src/proxy.ts`. Next.js 16 zastępuje `middleware.ts` plikiem `proxy.ts`.
5. Przenieś trasy do `app/[locale]`, wywołaj `setRequestLocale` w layoucie i opakuj Client Components w `NextIntlClientProvider`.

## Konfiguracja krok po kroku

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Jak internacjonalizować swoją aplikację za pomocą Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Struktura projektu:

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
    │       ├── (home) # / (Route Group, trzyma zasoby strony głównej z dala od innych stron)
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
<Step number={1} title="Zainstaluj next-intl">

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
<Step number={2} title="Utwórz konfigurację żądania z getRequestConfig">

`src/i18n.ts` zawiera listę locale, loader komunikatów i helpery routingu. Jego domyślny eksport to konfiguracja żądania: next-intl wywołuje ją przy każdym żądaniu, aby uzyskać locale i komunikaty, które mogą odczytać Server Components.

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

// Pliki JSON każdego locale trafiają do osobnego chunka
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Buduje zlokalizowane URL-e: /about dla domyślnego locale, /fr/about dla pozostałych
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Konfiguracja żądania: uruchamia się przy każdym żądaniu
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
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 rok
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about zamiast /en/about
  // Opcjonalnie: zlokalizowane ścieżki
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Link, redirect, usePathname i useRouter świadome locale
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> Aktualne wersje next-intl oznaczają `requestLocale` i `setRequestLocale` jako deprecated na rzecz `next/root-params` z Next.js. Oba nadal działają, a szablon ich używa.

</Step>
<Step number={3} title="Zarejestruj plugin w next.config.ts">

Plugin mówi next-intl, gdzie znajduje się konfiguracja żądania. Bez podanej ścieżki szuka `i18n/request.ts` lub `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Routing locale z proxy.ts (createMiddleware)">

Next.js 16 oznacza `middleware.ts` jako deprecated na rzecz `proxy.ts`. Plik musi eksportować funkcję o nazwie `proxy` albo funkcję domyślną. `proxy` eksportowane z `src/i18n.ts` pochodzi z `createMiddleware`. Pobiera locale z prefiksu URL, potem z ciasteczka `NEXT_LOCALE`, potem z nagłówka `Accept-Language`, a na końcu przyjmuje domyślny locale, i kieruje żądanie do tego locale. W Next.js 15 umieść ten sam kod w `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // Pomija trasy API, wewnętrzne pliki Next.js i pliki z rozszerzeniem
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="Dodaj layout [locale]">

Każda trasa znajduje się w `app/[locale]`, więc każdy locale dostaje własny segment URL (`/about`, `/fr/about`). Layout ustawia `lang` i `dir` na `<html>` i prerenderuje każdy locale.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Prerenderuje każdy locale podczas builda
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

  // Mówi getTranslations(), którego locale użyć podczas renderowania statycznego
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Utwórz pliki tłumaczeń">

Jeden plik JSON na locale i namespace, dzięki czemu każda strona ładuje tylko to, czego używa.

<Tabs group="locale">
 <Tab value='en' label='Angielski'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='Francuski'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='Angielski'>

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
 <Tab value='fr' label='Francuski'>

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
<Step number={7} title="Wysyłaj tylko potrzebne komunikaty przez NextIntlClientProvider">

Client Components odczytują komunikaty z `NextIntlClientProvider`. Gdy provider jest renderowany z Server Component i pominiesz `messages`, pobiera je z konfiguracji żądania, co oznacza, że do przeglądarki trafia każdy namespace. Zamiast tego przekaż podzbiór przez `pick`. Server Components nie potrzebują providera.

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

  // Tylko namespace'y używane przez Client Components tej trasy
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

Oba API zwracają tę samą funkcję `t`. Użyj tego, które pasuje do komponentu:

- `getTranslations` (z `next-intl/server`) jest asynchroniczne. Używaj go w asynchronicznych Server Components, takich jak strony i layouty, w `generateMetadata` oraz w Server Actions.
- `useTranslations` (z `next-intl`) to hook. Używaj go w Client Components wewnątrz `NextIntlClientProvider` oraz w Server Components, które nie są asynchroniczne.

`getFormatter` i `useFormatter` dzielą się w ten sam sposób.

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
  // Czyta z NextIntlClientProvider, z zakresem zawężonym do zagnieżdżonego klucza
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
// Dostaje przetłumaczone stringi, więc nie potrzebuje importu z next-intl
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

Szablon przekazuje stringi jako propsy do `ServerComponent`. Ponieważ nie jest on asynchroniczny, mógłby też sam wywołać `useTranslations("about.counter")`.

</Step>
<Step number={9} title="Dodaj przełącznik języka i zlokalizowane linki" isOptional={true}>

Przełącznik linkuje do tej samej ścieżki w innym locale i zapisuje wybór w ciasteczku `NEXT_LOCALE`.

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

  // Usuń prefiks locale, aby uzyskać ścieżkę bazową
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
    <nav aria-label="Wybór języka">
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

Do linków wewnątrz stron używaj `Link` zwracanego przez `createNavigation` w `src/i18n.ts`. Sam dodaje prefiks aktywnego locale:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Odczytaj locale w Server Actions" isOptional={true}>

`getLocale` z `next-intl/server` działa w Server Actions i Route Handlers, na przykład do wyboru szablonu e-maila.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="Zlokalizuj metadane, sitemap i robots.txt" isOptional={true}>

Wyszukiwarki potrzebują przetłumaczonych tytułów i opisów oraz alternatyw `hreflang` wskazujących na każdą wersję językową strony.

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

// ... AboutLayout z kroku 7
```

Sitemap wymienia każdą stronę raz, z jej wersjami językowymi jako alternatywami:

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

`robots.txt` musi blokować prywatne trasy w każdym locale, a nie tylko w domyślnym:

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
<Step number={12} title="Typuj swoje klucze" isOptional={true}>

Rozszerz `AppConfig` z next-intl, aby uzyskać autouzupełnianie i błędy typów dla kluczy:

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

Każdy nowy plik JSON trzeba dodać do `loadMessages` i do tego typu.

</Step>
</Steps>

## Co benchmark mówi o next-intl

[Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md) buduje tę samą aplikację z 10 stronami i 10 locale w każdej konfiguracji (`next-intl` 4.14.2) i mierzy, co trafia do przeglądarki.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Kluczowe dane (gzip):

| Konfiguracja                       | Rozmiar biblioteki | Średni JS strony | Wyciek innych locale | Wyciek innych stron |
| :--------------------------------- | -----------------: | ---------------: | -------------------: | ------------------: |
| Baza (bez i18n)                    |                  - |         141.0 KB |                 0.0% |                0.0% |
| `next-intl`                        |            14.7 KB |         153.6 KB |                 4.2% |               89.8% |
| `@intlayer/next-intl` (compat)     |             8.0 KB |         148.7 KB |                 0.0% |                0.0% |
| `next-intlayer` (natywny Intlayer) |             5.5 KB |         141.3 KB |                 0.0% |                0.0% |

- Gdy wszystkie komunikaty są ładowane we wspólnym layoucie, około 89.8% przetłumaczonej treści wysyłanej do przeglądarki należy do innych stron. `pick` na każdej trasie (krok 7) to usuwa, ale listy namespace'ów musisz aktualizować ręcznie.
- Runtime `next-intl` dodaje około 14.7 KB do każdej strony.

> Jeśli już używasz next-intl, adapter kompatybilności [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-intl.md) zachowuje `useTranslations`, `getTranslations`, `useFormatter` i `next-intl/navigation`, a podmienia runtime pod spodem. Wymaga `npx intlayer init` i jednego pluginu w `next.config.ts`. W benchmarku waży 8.0 KB przy 0% wycieku.

- [Adapter kompatybilności `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-intl.md)

## Najczęściej zadawane pytania

<FAQ>

<Question title="Czy next-intl działa z Next.js 16 i proxy.ts?">

Tak. Next.js 16 oznacza `middleware.ts` jako deprecated na rzecz `proxy.ts`. Wyeksportuj middleware utworzony przez `createMiddleware` z `src/proxy.ts`, jako eksport domyślny albo jako funkcję o nazwie `proxy`, i zachowaj ten sam `matcher`.

</Question>

<Question title="Czy potrzebuję NextIntlClientProvider?">

Tylko dla Client Components, które wywołują hooki next-intl, takie jak `useTranslations` czy `useFormatter`. Server Components odczytują konfigurację żądania bezpośrednio. Renderowany z Server Component bez propsa `messages` provider przekazuje wszystkie komunikaty żądania, więc przekaż mu `pick` z namespace'ami, których używasz.

</Question>

<Question title="Czy używać useTranslations, czy getTranslations?">

`getTranslations` w asynchronicznych Server Components, w `generateMetadata` i w Server Actions. `useTranslations` w Client Components i w Server Components, które nie są asynchroniczne.

</Question>

<Question title="Jak załadować tylko komunikaty potrzebne danej stronie?">

Podziel JSON na namespace'y, a potem przekaż do `NextIntlClientProvider` przez `pick` tylko te namespace'y, których używa trasa. Bez tego benchmark wykazał, że około 89.8% treści wysyłanej do przeglądarki należy do innych stron.

</Question>

<Question title="next-intl czy next-i18next?">

Oba działają z App Router. next-intl używa komunikatów ICU, next-i18next używa formatu i pluginów i18next. Porównanie [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md) omawia rozmiar bundle, typy i Server Components.

</Question>

</FAQ>

## Co dalej

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-intl_vs_intlayer-next-intl.md)
- [Konfiguracja next-i18next w Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/i18n_using_next-i18next.md)
- [Intlayer z Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)
- [Internacjonalizacja i SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/internationalization_and_SEO.md)
- [Zestaw benchmarków i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)
- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)
