---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next z App Router w Next.js 16: przewodnik konfiguracji"
description: "Skonfiguruj next-i18next v16 w aplikacji Next.js 16 z App Router: proxy.ts, getT w Server Components, useT w Client Components, namespace'y i metadane SEO."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - internacjonalizacja
  - blog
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

# Jak skonfigurować next-i18next z App Router w Next.js 16

## Spis treści

<TOC/>

## Czym jest next-i18next?

[next-i18next](https://github.com/i18next/next-i18next) to cienka warstwa nad `i18next` i `react-i18next`, która zajmuje się integracją z Next.js: wykrywaniem locale w proxy, podziałem na serwer i klienta oraz przekazywaniem załadowanych tłumaczeń do przeglądarki.

Od wersji 16 obsługuje App Router. Server Components wywołują `await getT()`, Client Components wywołują `useT()`, a `createProxy()` wykrywa język w `proxy.ts`. API Pages Router (`appWithTranslation`, `serverSideTranslations`) nadal istnieje w `next-i18next/pages`.

Działa z React Server Components: każdy Server Component, layout czy `generateMetadata` może bezpośrednio wywołać `await getT("namespace")`, bez przekazywania `t` w dół jako propsa.

Wciąż wybierasz bibliotekę? Przeczytaj [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md) albo [przewodnik next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/i18n_using_next-intl.md).

## Konfiguracja next-i18next w Next.js App Router

Przewodnik używa next-i18next 16 z Next.js 16 i locale w URL (`/en/about`, `/fr/about`). Oto struktura, którą otrzymasz:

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
<Step number={1} title="Zainstaluj next-i18next, i18next i react-i18next">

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
<Step number={2} title="Utwórz pliki tłumaczeń per namespace">

Każdy locale dostaje jeden plik JSON na namespace. Strona ładuje tylko te namespace'y, których używa.

<Tabs group="locale">
 <Tab value='en' label='Angielski'>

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
 <Tab value='fr' label='Francuski'>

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

> Pliki w `public/locales/` też działają, ale tylko na zwykłym serwerze Node. Na Vercel i innych platformach serverless `public/` nie jest dostępny w systemie plików w runtime, więc trzymaj pliki w aplikacji i ładuj je przez `resourceLoader` (następny krok).

</Step>
<Step number={3} title="Skonfiguruj next-i18next">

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

Importuj typ z `next-i18next/proxy`, aby konfigurację można było bezpiecznie ładować w proxy. Ustaw `hideDefaultLocale: true`, jeśli domyślny język ma nie mieć prefiksu (`/about` zamiast `/en/about`).

</Step>
<Step number={4} title="Wykrywanie locale w proxy.ts (middleware w Next.js 16)">

Next.js 16 zastępuje `middleware.ts` plikiem `proxy.ts`:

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

Proxy odczytuje język z ciasteczka, potem z nagłówka `Accept-Language`, a na końcu z `fallbackLng`, i przekierowuje `/about` na `/en/about`. W Next.js 15 lub starszym użyj `createMiddleware` z `next-i18next/middleware` w `middleware.ts`.

</Step>
<Step number={5} title="Załaduj tłumaczenia w głównym layoucie">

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

`generateI18nStaticParams()` prerenderuje jedną wersję każdej strony na język. `getResources()` serializuje tłumaczenia potrzebne Client Components. Bez drugiego i trzeciego argumentu wysyła w HTML każdy namespace każdego obsługiwanego języka, więc podaj namespace'y używane przez Twoje Client Components oraz bieżący język wraz z fallbackiem.

</Step>
<Step number={6} title="Używaj tłumaczeń w Server Components z getT">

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

W Next.js 16.3 i nowszych `getT()` odczytuje język z segmentu `[lng]` nie czyniąc trasy dynamiczną, więc statyczny prerendering nadal działa. Route Handlers i Server Actions nie mają segmentu trasy: przekaż język samodzielnie przez `getT("home", { lng })`.

Aby użyć `<Trans>` w Server Component, zaimportuj go z `react-i18next/TransWithoutContext` i przekaż zarówno `t`, jak i `i18n`.

</Step>
<Step number={7} title="Używaj tłumaczeń w Client Components z useT">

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

`useT` działa, ponieważ główny layout opakowuje aplikację w `I18nProvider`. `<Trans>` dla Client Components jest eksportowany z `next-i18next/client`.

</Step>
<Step number={8} title="Typuj klucze tłumaczeń">

Wskaż `i18next` Twoje angielskie pliki. TypeScript sprawdzi wtedy każdy klucz przekazany do `t()`, na serwerze i w kliencie.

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

Dzięki temu `t("counter.increment")` się kompiluje, a `t("counter.incremnt")` zwraca błąd. TypeScript nie sprawdza, czy plik francuski ma te same klucze.

</Step>
<Step number={9} title="Zmiana języka" isOptional={true}>

Gdy locale jest w URL, zmiana języka oznacza przejście do tej samej ścieżki pod innym prefiksem:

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
    <nav aria-label="Wybór języka">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

Proxy zapisuje nowy język w ciasteczku na następną wizytę. Bez locale w URL (`localeInPath: false`) użyj zamiast tego hooka `useChangeLanguage()` z `next-i18next/client`.

</Step>
<Step number={10} title="Przetłumacz metadane i dodaj hreflang" isOptional={true}>

`getT` działa także w `generateMetadata`. Dodaj `alternates.languages`, aby Next.js wyrenderował linki `hreflang`:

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
<Step number={11} title="Wymień każdy locale w sitemap" isOptional={true}>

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

Dlatego matcher proxy powyżej wyklucza `sitemap.xml` i `robots.txt`: w przeciwnym razie zostałyby przekierowane na `/en/sitemap.xml`. W `robots.txt` zablokuj prywatne trasy pod każdym prefiksem (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). Resztę omawia [przewodnik po i18n i SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/internationalization_and_SEO.md).

</Step>
</Steps>

### Pages Router

Projekty na Pages Router zachowują API v15 z `next-i18next/pages`: `appWithTranslation` w `_app`, `serverSideTranslations` w `getStaticProps`. Podczas migracji oba routery mogą współistnieć w tej samej aplikacji; konfigurację opisuje [README next-i18next](https://github.com/i18next/next-i18next).

## Co benchmark mówi o next-i18next

[Benchmark i18n dla Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md) buduje tę samą aplikację Next.js z 10 stronami i 10 locale z każdą biblioteką i mierzy, co trafia do przeglądarki. `next-i18next` testowano w wersji 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Konfiguracja (gzip)                | Rozmiar biblioteki | Średni JS strony | Wyciek innych locale | Wyciek innych stron |
| :--------------------------------- | -----------------: | ---------------: | -------------------: | ------------------: |
| Baza (bez i18n)                    |                  - |         141.0 KB |                 0.0% |                0.0% |
| `next-i18next`                     |            19.7 KB |         169.5 KB |                50.0% |               89.8% |
| `@intlayer/next-i18next` (compat)  |             9.4 KB |         150.7 KB |                 0.0% |                0.0% |
| `next-intlayer` (natywny Intlayer) |             5.5 KB |         141.3 KB |                 0.0% |                0.0% |

Co z tego wynika:

- Gdy wszystkie namespace'y są ładowane w głównym layoucie, 89.8% przetłumaczonej treści, którą dostaje strona, należy do innych stron. Wywołuj `getT("namespace")` na każdej stronie i przekazuj do `getResources()` tylko namespace'y używane przez Client Components.
- Aby inne locale nie trafiały do HTML, przekaż do `getResources()` bieżący język i fallback, jak w kroku 5.
- Provider i hook ważą około 19.7 KB gzip na każdej stronie, niezależnie od treści.

## Już używasz next-i18next?

Adapter [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-i18next.md) podmienia runtime przez plugin w `next.config.ts` i zostawia Twoje importy oraz komponenty next-i18next bez zmian. To wiersz "compat" w tabeli powyżej. Dla zwykłego kodu i18next istnieje [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/i18next.md). [Przewodnik migracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-i18next_to_intlayer.md) opisuje przejście krok po kroku.

## Najczęściej zadawane pytania

<FAQ>

<Question title="Czy next-i18next obsługuje Next.js App Router?">

Tak, od wersji 16. Udostępnia `getT()` dla Server Components, `useT()` dla Client Components i `createProxy()` do wykrywania locale. API Pages Router przeniesiono do `next-i18next/pages`.

</Question>

<Question title="Jak używać next-i18next w Server Components?">

Wywołaj `const { t } = await getT("namespace")` w dowolnym Server Component, layoucie lub `generateMetadata`. Najpierw wywołaj raz `initServerI18next(config)` w głównym layoucie. W Route Handlers i Server Actions przekaż język przez `getT("namespace", { lng })`.

</Question>

<Question title="Jak załadować tylko namespace'y potrzebne danej stronie?">

Na serwerze `getT("home")` ładuje namespace `home` dla tej strony. Dla klienta przekaż listę namespace'ów i języków do `getResources(i18n, namespaces, languages)`, w przeciwnym razie zserializuje je wszystkie.

</Question>

<Question title="next-i18next czy next-intl?">

Oba obsługują App Router i Server Components. next-intl czyta komunikaty ICU. next-i18next zachowuje ekosystem i18next: jego pluginy, backendy i klucze liczby mnogiej `_one` / `_other`. [Porównanie](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md) omawia rozmiar bundle, typy i routing.

</Question>

<Question title="Czy nadal potrzebuję middleware.ts?">

W Next.js 16 używaj `proxy.ts` z `createProxy`. `createMiddleware` z `next-i18next/middleware` zostaje dla Next.js 15 i starszych.

</Question>

</FAQ>

## Co dalej

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md)
- [Konfiguracja next-intl w Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/i18n_using_next-intl.md)
- [Konfiguracja Intlayer w Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/i18next_vs_intlayer-i18next.md)
- [Benchmark i18n dla Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md)
- [Internacjonalizacja i SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/internationalization_and_SEO.md)
- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

Gdy masz już namespace'y takie jak common.json i about.json otypowane przez module augmentation i18next, w praktyce zdefiniowałeś schemat treści. Następne pytanie brzmi: gdzie ten schemat żyje i kto go edytuje. Sanity traktuje go jako pełnoprawny element: modelujesz pola, referencje i walidację w kodzie, a redaktorzy pracują na tym samym modelu w Sanity Studio, zamiast ręcznie edytować JSON dla każdego locale.

Treści żyją w Content Lake jako ustrukturyzowany JSON, odpytywany przez GROQ i serwowany przez API, a locale jest polem, a nie folderem. W konfiguracji Next.js z App Router możesz pobrać namespace na serwerze, przekazać go do swojego providera i18n dokładnie tak, jak oczekuje tego ten wzorzec, i zasilać z tego samego źródła aplikacje, e-maile i agentów. Gdy przybywa locale i kanałów, schemat pozostaje kontraktem, a warstwą dostarczania pozostaje i18next.

</Sponsor>
