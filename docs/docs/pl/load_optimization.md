---
createdAt: 2026-12-03
updatedAt: 2026-12-03
priority: 8
title: "Optymalizacja ładowania - Dynamiczne tłumaczenia bez czekania"
description: "Dowiedz się, jak Intlayer ładuje dynamiczne słowniki z wyprzedzeniem, by pokazywać tekst przy pierwszym wejściu, nawigacji i zmianie locale bez ekranu ładowania."
keywords:
  - Optymalizacja ładowania
  - Dynamiczne słowniki
  - Suspense
  - Hydratacja
  - Wstępne ładowanie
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
    changes: "Nowy dokument: grupowanie chunków, wstępne ładowanie, oczekiwanie przy nawigacji i przesyłanie z serwera do klienta w Next.js"
author: aymericzip
---

# Optymalizacja ładowania: dynamiczne tłumaczenia bez czekania

[Optymalizacja bundla](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md) określa, **co** pobierają użytkownicy: tylko treść bieżącej strony w bieżącym locale. Optymalizacja ładowania określa, **kiedy** ta treść dociera, aby strona nie musiała czekać.

- [Optymalizacja bundla](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)

**Nie trzeba nic konfigurować.** Wszystko opisane tutaj działa automatycznie w buildach produkcyjnych. Wywołanie `useIntlayer` i jego import pozostają te same. Nie trzeba wymieniać słowników potrzebnych stronie.

## Spis treści

<TOC />

## Dlaczego ładowanie ma znaczenie w trybie dynamicznym

Przy `importMode: 'static'` (domyślnie) treść komponentu jest osadzona w jego chunku JavaScript. Podczas renderowania tekst jest już dostępny.

Przy `importMode: 'dynamic'` słownik dzieli się na mały chunk JSON dla każdego locale. Czytelnik angielskiej wersji nie pobiera treści francuskiej. Trzeba jednak pobrać chunk przed pokazaniem tekstu.

Bez optymalizacji pobieranie zaczyna się dopiero przy renderowaniu komponentu. Strona przechodzi takie kroki:

<Steps spacing="sm">
<Step number={1}>

JavaScript trasy jest pobierany i wykonywany.

</Step>
<Step number={2}>

Komponent renderuje się i żąda słownika.

</Step>
<Step number={3}>

Słownika jeszcze nie ma: komponent zostaje wstrzymany i pojawia się fallback ładowania (lub nic).

</Step>
<Step number={4}>

Słownik dociera, a komponent renderuje się ponownie, tym razem z tekstem.

</Step>
</Steps>

Krok 3 jest widoczny. W React 19 kosztuje co najmniej **300 ms**: po pokazaniu fallbacku Suspense React opóźnia odsłonięcie treści o 300 ms, aby uniknąć migotania, nawet gdy słownik dociera po 10 ms.

Oczekiwanie może wystąpić w trzech momentach:

| Moment                                  | Bez optymalizacji ładowania                                                                                                       |
| :-------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------- |
| **Pierwsze wejście (SSR + hydratacja)** | Serwer wyrenderował tekst w HTML, ale przeglądarka ponownie pobiera te same słowniki przed hydratacją, opóźniając interaktywność. |
| **Nawigacja po stronie klienta**        | Kliknięcie renderuje nową stronę przed dotarciem słowników, więc pojawia się fallback.                                            |
| **Zmiana locale**                       | Przed zmianą tekstu trzeba pobrać słowniki nowego locale.                                                                         |

Optymalizacja usuwa dwa pierwsze oczekiwania i maksymalnie skraca trzecie.

## Co robi Intlayer

Niezależnie od frameworka stosuje trzy zasady:

1. **Rozpocząć pobieranie wcześniej**, wraz z załadowaniem kodu używającego słownika, zamiast czekać na renderowanie.
2. **Poczekać na treść przed pokazaniem strony**, aby zawsze miała tekst.
3. **Wykorzystać dane już wysłane przez serwer**, bez ponownego pobierania.

Punktem wyjścia są pliki generowane dla słownika dynamicznego: JSON na locale i plik wejściowy mapujący locale na loadery.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

Podczas builda wywołanie `useIntlayer` jest przepisywane tak, aby odczytywało ten plik wejściowy:

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

Framework decyduje, kiedy wywołać loadery i wyrenderować stronę. Tu podejścia się różnią.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (aplikacje jednostronicowe)

Dotyczy aplikacji React, Vue, Svelte, Solid, Preact, Lit i vanilla budowanych z Vite.

**1. Jedno żądanie na sekcję strony.** Podczas builda Intlayer grupuje słowniki każdej leniwie ładowanej strony w jeden chunk na locale. Wspólne słowniki trafiają do głównego chunka lub chunka współdzielonego tylko przez odpowiednie strony. Żadna strona nie pobiera cudzej treści.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. Pobieranie rusza z kodem strony.** Moduł wejściowy słownika zaczyna ładować locale odwiedzającego natychmiast po ewaluacji:

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. Router czeka na treść.** Intlayer opakowuje wywołania `import()` aplikacji: ładowanie strony pobiera też słowniki i kończy się dopiero, gdy są w pamięci:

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

Chunki słowników są żądane równolegle z kodem. Strona renderuje się po przygotowaniu obu, bez fallbacku. Jeśli router pobiera strony przy najechaniu kursorem, pobiera też słowniki.

**4. Pierwsza strona ładuje się wstępnie z HTML.** Intlayer dodaje do `index.html` mały skrypt wykrywający locale i pobierający początkowe słowniki równolegle z głównym JavaScript:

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

TanStack Start bazuje na Vite i otrzymuje optymalizacje z karty **Vite**: grupowanie, pobieranie wraz z kodem i `import()` czekający na słowniki.

TanStack Router wydziela trasę do osobnego chunka i ładuje przez `import()`. Intlayer opakowuje go, aby trasa była gotowa dopiero po załadowaniu słowników:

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

**Nawigacja klienta.** Przy `defaultPreload: "intent"` najechanie na link pobiera kod trasy i słowniki. Kliknięcie pokazuje stronę od razu.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**Pierwsze wejście.** Serwer renderuje stronę z tekstem. Router przeglądarki ładuje pasujące chunki tras przed hydratacją, a te czekają na słowniki. Hydratacja nie pokazuje fallbacku. Przeglądarka nadal pobiera słowniki równolegle z kodem: treść wyrenderowana przez serwer nie jest jeszcze przekazywana klientowi.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` konfiguruje wszystko. Niczego nie trzeba dodawać do komponentów ani layoutów.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. Nawigacja klienta.** Tylko w bundlu przeglądarki każdy moduł wejściowy słownika czeka na bieżące locale przed zakończeniem ładowania:

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js czeka na moduły następnej strony przed jej pokazaniem, także przy prefetchingu. Strona renderuje się z tekstem, bez fallbacku. Prefetching `<Link>` pobiera słowniki przed kliknięciem.

**2. Pierwsze wejście (przesyłanie z serwera do klienta).** Serwer czyta słowniki komponentów klienckich, aby wygenerować HTML. Intlayer wysyła je w strumieniu HTML, unikając ponownego pobierania:

1. Przy renderowaniu na serwerze Intlayer rejestruje każdy słownik dynamiczny czytany przez komponent kliencki w bieżącym locale.
2. Zapisuje je w małym skrypcie inline przed używającym ich markupem.
3. W przeglądarce komponenty czytają treść z tego skryptu. Hydratacja zaczyna się bez żądań słowników.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

Skrypt zawiera tylko rzeczywiście odczytaną treść bieżącego locale. Słowniki komponentów serwerowych są pomijane, bo ich tekst jest już w HTML. Oszczędzasz żądania, nie bajty.

> W Next.js 14 i 15 potrzebny jest webpack. Turbopack obsługuje używane przez Intlayer reguły wyłącznie dla przeglądarki od Next.js 16.

 </Tab>
</Tabs>

## Wsparcie frameworków

| Framework                                                  | Grupowanie | Wczesne pobieranie | Nawigacja bez fallbacku | Przesyłanie serwer-klient |
| :--------------------------------------------------------- | :--------: | :----------------: | :---------------------: | :-----------------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |     ✅     |         ✅         |           ✅            |            ➖             |
| **TanStack Start**                                         |     ✅     |         ✅         |           ✅            |            ❌             |
| **Next.js 16** (Turbopack i webpack)                       |     ➖     |         ✅         |           ✅            |            ✅             |
| **Next.js 14 i 15** (webpack)                              |     ➖     |         ✅         |           ✅            |            ✅             |
| **Next.js 14 i 15** (Turbopack)                            |     ➖     |         ❌         |           ❌            |            ❌             |

- ➖: nie dotyczy. SPA Vite nie mają renderowania serwerowego, a Next.js sam grupuje chunki.
- Inne frameworki serwerowe na Vite (Nuxt, SvelteKit, SolidStart) dostają te same optymalizacje nawigacji klienta. Jak TanStack Start, przy hydratacji nadal pobierają słowniki wykorzystane wcześniej przez serwer.

## Wyniki pomiarów

Pomiar buildów produkcyjnych przy opóźnieniu sieci 50 ms:

| Scenariusz                        | Przed                          | Po                     |
| :-------------------------------- | :----------------------------- | :--------------------- |
| Next.js 16, nawigacja klienta     | 307 ms, z fallbackiem          | 4–10 ms, bez fallbacku |
| Next.js 16, hydratacja strony SSR | ~345 ms, z żądaniami słowników | ~262 ms, bez żądań     |
| SPA Vite, nawigacja klienta       | 361 ms, z fallbackiem          | 58 ms, bez fallbacku   |

Koszt wykonania to około **100–170 bajtów** JavaScript na stronę w trybie dynamicznym i **zero** w statycznym.

## Zmiana locale

Po zmianie locale Intlayer pobiera słowniki nowego locale dla bieżącej strony, jednym żądaniem na sekcję, i aktualizuje tekst.

Inne locale nie są pobierane wcześniej. Większość odwiedzających nie zmienia języka. Pobranie wszystkich zniwelowałoby główną zaletę trybu dynamicznego: pobieranie wyłącznie locale odwiedzającego.

W Next.js treść przesłana dla poprzedniego locale pozostaje w HTML, ale nie jest pokazywana po zmianie. Słownik jest przechowywany według klucza **i** locale (`about-page.fr`, `about-page.es`), więc komponent po hiszpańsku czyta tylko hiszpańską treść.

## Dobre praktyki

- **Grupuj według sekcji, nie małych komponentów.** Słownik na sekcję (header, cennik, FAQ) ogranicza żądania i tworzy sensowne chunki. Intlayer łączy pliki `.content` o wspólnym kluczu.
- **Małe wspólne treści pozostaw statyczne.** Nawigacja i footer niewiele zyskują na trybie dynamicznym. Użyj `importMode: 'static'` dla nich, a `'dynamic'` dla długich treści i wielu locale.
- **Pozwól routerowi na prefetching.** Pobieranie przy najechaniu lub pojawieniu się strony w widoku obejmuje też słowniki, więc kliknięcie renderuje natychmiast.
- **Sprawdź kartę sieci.** W produkcji chunki słowników powinny pobierać się z JavaScript strony podczas nawigacji. Serwerowo renderowana strona Next.js powinna hydratować bez żądań słowników.

## FAQ

<FAQ>

<Question title="Czy trzeba zmieniać kod lub konfigurację?">

Nie. Wywołuj `useIntlayer` z tego samego pakietu. W Next.js wystarczy opakować konfigurację w `withIntlayer`, aby skonfigurować wszystko opisane tutaj.

</Question>
<Question title="Czy działa to w trybie deweloperskim?">

Nie. Optymalizacje działają w buildach produkcyjnych. Przy rozwoju słowniki ładują się na żądanie, by przebudowy były szybkie.

</Question>
<Question title="Czy przesyłanie z serwera do klienta zwiększa HTML?">

Nieznacznie, o treść, którą przeglądarka i tak by pobrała. Dołączane są tylko dynamiczne słowniki bieżącego locale odczytane przez komponenty klienckie podczas renderowania na serwerze. Słowniki komponentów serwerowych Next.js są pomijane: tekst jest już w HTML.

</Question>
<Question title="Czy to to samo co `getStaticProps`?">

Zasada jest podobna: serwer przekazuje użyte dane przeglądarce, aby uniknąć ponownego pobrania. Nie trzeba jednak pisać kodu. Intlayer wykrywa odczytane przy renderowaniu słowniki i wysyła dokładnie je.

</Question>
<Question title="Czy pomaga w trybie statycznym?">

Tryb statyczny tego nie potrzebuje: treść jest już w JavaScript komponentu, bez czekania. Optymalizacja sprawia, że tryb dynamiczny wygląda jak statyczny, zachowując mniejsze pobierane pliki.

</Question>

</FAQ>
