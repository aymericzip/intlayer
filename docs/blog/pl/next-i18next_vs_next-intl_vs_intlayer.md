---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "next-intl vs next-i18next vs Intlayer (porównanie 2027)"
description: "next-intl, next-i18next 16 i Intlayer w Next.js 16 App Router: Server Components, proxy.ts, rozmiar bundle, wyciek treści i typowane klucze."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js i18n
  - Server Components
  - internacjonalizacja
  - blog
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer: którą bibliotekę i18n dla Next.js wybrać w 2027?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

Wszystkie trzy biblioteki tłumaczą aplikację Next.js 16 na App Router, łącznie z Server Components i `proxy.ts`. Różnią się tym, gdzie żyje treść, ile z niej trafia do przeglądarki oraz ile typowania i podziału musisz skonfigurować sam.

Pełną konfigurację opisują [poradnik next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/i18n_using_next-intl.md) i [poradnik next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/i18n_using_next-i18next.md).

- [Poradnik next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/i18n_using_next-intl.md)
- [Poradnik next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/i18n_using_next-i18next.md)

<TOC/>

## W skrócie

- **Już używasz next-i18next lub i18next**: zostań przy next-i18next. Wersja 16 obsługuje App Router (`getT()` w Server Components, `useT()` w Client Components, `createProxy()` dla `proxy.ts`) wraz z całym ekosystemem pluginów i18next.
- **Nowa aplikacja na App Router, najlepiej udokumentowana opcja**: next-intl. Jego `useTranslations` działa w Client Components i w Server Components, które nie są asynchroniczne, a komunikaty ICU czyta natywnie.
- **Wiele stron i locale, a zależy Ci na tym, co pobiera każda strona**: Intlayer. W benchmarku Next.js tylko `next-intlayer` i jego dwa adaptery kompatybilności utrzymały na każdej stronie 0% treści z innych stron i 0% z innych locale bez ręcznego dzielenia komunikatów. Przy komunikatach ładowanych w layoucie next-intl i next-i18next wysyłały około 90% treści należącej do innych stron.
- **Typowane klucze, których nie musisz utrzymywać**: Intlayer generuje typy z plików treści. next-intl (przez `AppConfig`) i i18next (przez `CustomTypeOptions`) typują klucze na podstawie deklaracji, którą musisz sam synchronizować.
- **Tłumaczenia dostarczane jako JSON ICU przez TMS lub agencję**: next-intl. next-i18next potrzebuje pluginu `i18next-icu`. Intlayer czyta ICU przez `format: "icu"`, ale jego pliki per komponent wymagają dodatkowych narzędzi, zanim tłumacz dostanie jeden katalog.

Ograniczenia Intlayer: wymaga pluginu do builda, ma mniejszy ekosystem, a treść rozproszoną po komponentach trudniej przekazać do TMS. Jego adaptery kompatybilności zachowują API next-intl lub next-i18next, więc migracja nie zaczyna się od przepisywania kodu (zobacz FAQ).

## Porównanie funkcji

| Funkcja                     | `next-intl`                                         | `next-i18next` 16                 | Intlayer (`next-intlayer`)                                  |
| :-------------------------- | :-------------------------------------------------- | :-------------------------------- | :---------------------------------------------------------- |
| Gdzie żyje treść            | Jeden JSON na locale                                | JSON na locale i namespace        | `.content.ts` (lub JSON, Markdown) obok komponentów         |
| Server Components           | `useTranslations` (sync), `getTranslations` (async) | `getT()` (z `await`)              | `useIntlayer` (sync)                                        |
| Client Components           | `useTranslations`                                   | `useT()`                          | `useIntlayer`, ten sam import co na serwerze                |
| Routing locale w `proxy.ts` | `createMiddleware(routing)`                         | `createProxy(config)`             | `intlayerProxy`                                             |
| Ładowanie treści per strona | Ręcznie: podzbiór komunikatów dla każdej trasy      | Ręcznie: namespace'y per strona   | Automatycznie, przez plugin do builda                       |
| Typowane klucze             | Opcjonalnie (`AppConfig`)                           | Opcjonalnie (`CustomTypeOptions`) | Generowane domyślnie                                        |
| Brakujące tłumaczenia       | Fallback w runtime                                  | Fallback w runtime                | Ostrzeżenia przy buildzie, `npx intlayer content test` w CI |
| Komunikaty ICU              | Natywnie                                            | Plugin `i18next-icu`              | `format: "icu"`                                             |
| Rich text                   | `t.rich`                                            | `<Trans>`                         | JSX, Markdown i HTML w treści                               |
| hreflang / sitemap          | Nagłówek `Link` z alternatywami, sitemap ręcznie    | Ręcznie                           | Helper `getMultilingualUrls`                                |
| Tłumaczenie AI              | Brak wbudowanego                                    | Brak wbudowanego                  | `intlayer fill` z Twoim własnym kluczem API                 |
| Edycja wizualna             | Przez zewnętrzny TMS                                | Przez zewnętrzny TMS              | Lokalny edytor wizualny, opcjonalny CMS                     |
| Ekosystem                   | Duży                                                | Największy (i18next)              | Mniejszy                                                    |

## Rozmiar bundle i wyciek treści

[Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md) buduje z każdą biblioteką tę samą aplikację App Router z 10 stronami i 10 locale i mierzy, co pobiera strona. Wersje w tym przebiegu: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

Kluczowe dane (gzip):

| Konfiguracja                       | Rozmiar biblioteki | Średni JS strony | Wyciek innych locale | Wyciek innych stron | Średnia komponentu |
| :--------------------------------- | -----------------: | ---------------: | -------------------: | ------------------: | -----------------: |
| Baza (bez i18n)                    |                  - |         141.0 KB |                 0.0% |                0.0% |             0.9 KB |
| `next-intl` (statyczny)            |            14.7 KB |         153.6 KB |                 4.2% |               89.8% |            21.8 KB |
| `next-intl` (dynamiczny)           |            14.7 KB |         153.6 KB |                 9.7% |               89.9% |            21.8 KB |
| `@intlayer/next-intl` (compat)     |             8.0 KB |         148.7 KB |                 0.0% |                0.0% |             8.1 KB |
| `next-i18next` (statyczny)         |            19.7 KB |         218.5 KB |                 0.0% |               89.8% |            78.5 KB |
| `next-i18next` (dynamiczny)        |            19.7 KB |         169.5 KB |                50.0% |               89.8% |            26.1 KB |
| `@intlayer/next-i18next` (compat)  |             9.4 KB |         150.7 KB |                 0.0% |                0.0% |             9.7 KB |
| `next-intlayer` (natywny Intlayer) |             5.5 KB |         141.3 KB |                 0.0% |                0.0% |             6.9 KB |

"Wyciek innych stron" to udział przetłumaczonej treści na stronie, który należy do innych tras. "Wyciek innych locale" to udział treści napisanej w innych językach. W aplikacji z 10 stronami i 10 locale wysyłanie wszystkiego oznacza, że jedna wizyta pobiera nawet 100 razy więcej treści, niż renderuje.

![Teoretyczny wyciek treści w zależności od architektury](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl i next-i18next**: przy komunikatach ładowanych w layoucie około 90% treści, którą dostaje strona, należy do innych stron. Zawężenie per trasa to usuwa (`pick` przed `NextIntlClientProvider`, namespace'y w next-i18next), ale nic go nie wymusza. Wspólny komponent, który czyta klucz z `common`, robi z `common` zależność każdej trasy.
- **next-i18next z dynamicznym ładowaniem** w tym przebiegu nadal wysyłał 50% treści z innych locale. W layoucie wywołuj `getResources(i18n, namespaces, languages)` z jawnymi argumentami: bez nich każdy język jest serializowany do HTML.
- **Intlayer** rozwiązuje treść per komponent w czasie builda, więc strona niesie tylko własną treść we własnym locale. Kosztem jest plugin do builda (`@intlayer/swc` lub `@intlayer/babel`) i `importMode: "dynamic"` w konfiguracji.

Surowe wyniki są w [repozytorium benchmarku](https://github.com/intlayer-org/benchmark-i18n).

## Server Components i proxy.ts

Wszystkie trzy biblioteki natywnie obsługują Server Components w App Router. Różnią się kształtem API:

- **next-intl**: `useTranslations` działa w Server Components, które nie są asynchroniczne. `getTranslations` obsługuje te asynchroniczne oraz `generateMetadata`.
- **next-i18next 16**: na `getT()` z `next-i18next/server` czekasz przez `await` w Server Components, a `useT()` z `next-i18next/client` obsługuje Client Components. Komponent używany w obu drzewach musi wybrać jedno z nich.
- **Intlayer**: `useIntlayer` jest synchroniczny na serwerze. Od wersji 9.4 ten sam import z `next-intlayer` działa w komponentach serwerowych i klienckich.

Ten sam komponent serwerowy w każdej bibliotece:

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
    label: t({ pl: "Licznik", en: "Counter", fr: "Compteur" }),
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

Next.js 16 zmienił nazwę `middleware.ts` na `proxy.ts`. Wykrywanie locale i przekierowania w każdej bibliotece:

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

Locale i tryb routingu ustawia się w `intlayer.config.ts`.

  </Tab>
</Tabs>

## Organizacja treści i praca z TMS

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

Centralne katalogi (next-intl, next-i18next) łatwo wyeksportować do TMS, takiego jak Crowdin, Phrase czy Lokalise, a integracje już istnieją. Koszt widać, gdy aplikacja rośnie: jeden wspólny plik na locale, klucze, których nikt nie odważy się usunąć, i zawężanie per trasa utrzymywane ręcznie.

Intlayer umieszcza każdy słownik obok jego komponentu, więc treść przenosi się i znika razem z kodem. Ceną jest TMS: narzędzie, które oczekuje jednego płaskiego JSON na locale, wymaga kroku eksportu. Intlayer sam obsługuje ten proces przez `intlayer fill` (tłumaczenie AI z Twoim własnym kluczem), edytor wizualny i CLI, które zgłasza brakujące tłumaczenia w CI.

## Popularność i aktywność

[![Wykres Star History](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer to monorepo, więc jego liczba commitów obejmuje każdy package frameworka, CLI i dokumentację. Traktuj ją jako sygnał aktywności, a nie jakości.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

Pobrania faworyzują biblioteki, które pojawiły się pierwsze: każdy projekt, który wybrał je lata temu, nadal instaluje je przy każdym uruchomieniu CI. Asystenci AI to wzmacniają, bo podpowiadają biblioteki, które najczęściej widzieli podczas treningu.

## Podsumowanie

Wszystkie trzy biblioteki obsługują App Router. next-i18next zachowuje ekosystem i18next i nawyki zespołu, które się z nim wiążą. next-intl pozostaje najprostszym dobrze udokumentowanym wyborem, gdy aplikacja jest mała lub średnia, a katalogi są centralne. Intlayer sam zajmuje się podziałem per strona, typami kluczy i wykrywaniem brakujących tłumaczeń, kosztem pluginu do builda i młodszego ekosystemu.

## Najczęściej zadawane pytania

<FAQ>

<Question title="next-intl czy i18next dla Next.js App Router?">

Oba działają. next-intl zaprojektowano z myślą o App Router: jedna konfiguracja żądania, `useTranslations` po obu stronach i komunikaty ICU. i18next, przez next-i18next 16, wnosi większy ekosystem pluginów i to samo API co `react-i18next`. Wybierz go, jeśli Twój zespół lub inne Twoje aplikacje już używają i18next.

</Question>

<Question title="Czy next-i18next obsługuje Server Components?">

Tak, natywnie od wersji 16. Używaj `getT()` z `next-i18next/server` w Server Components, `useT()` i `I18nProvider` z `next-i18next/client` w Client Components oraz `createProxy()` z `next-i18next/proxy` do routingu. API Pages Router przeniesiono do `next-i18next/pages`. Poradniki napisane przed wersją 16 konfigurują `i18next` i `react-i18next` ręcznie, co nie jest już potrzebne.

</Question>

<Question title="Która biblioteka ma najmniejszy bundle?">

W powyższym benchmarku runtime i18n ważył 5.5 KB dla `next-intlayer`, 14.7 KB dla next-intl i 19.7 KB dla next-i18next (gzip). Strony ważyły średnio, w najlepszym wariancie, 141.3 KB, 153.6 KB i 169.5 KB, wobec 141.0 KB bez i18n. Zawężenie treści liczy się bardziej niż rozmiar runtime: sprawdź kolumny wycieku.

</Question>

<Question title="Czy mogę przejść z next-intl lub next-i18next bez przepisywania komponentów?">

W większości tak. `@intlayer/next-intl` zachowuje `useTranslations` i `getTranslations`, a `@intlayer/next-i18next` zachowuje `getT`, `useT` i `createProxy`. Oba czytają Twoje istniejące komunikaty, a w benchmarku oba osiągnęły 0% wycieku przy mniejszym runtime niż oryginalna biblioteka.

- [Adapter kompatybilności `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-intl.md)
- [Adapter kompatybilności `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-i18next.md)

</Question>

<Question title="Które biblioteki obsługują proxy.ts z Next.js 16?">

Wszystkie trzy. `createMiddleware` z next-intl eksportuje się z `proxy.ts` bez zmian. next-i18next 16 udostępnia `createProxy` i zachowuje `createMiddleware` dla Next.js 15 i starszych. Intlayer eksportuje `intlayerProxy`.

</Question>

</FAQ>

## Co dalej

<iframe title="Wszystko o i18n: kompletny przewodnik po internacjonalizacji stron" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Przegląd benchmarków i18n, wszystkie frameworki](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)
- [Konfiguracja Intlayer w Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/i18next_vs_intlayer.md)
- [Jak wybrać bibliotekę i18n dla React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_react_i18n_library.md)
- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)
