---
createdAt: 2026-12-03
updatedAt: 2026-12-23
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
    changes: "Strony Svelte, Lit, vanilla i Solid czekają na słowniki przed hydratacją; kolekcje i warianty są ładowane wstępnie"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Dodano wstępne ładowanie chunków ogłaszanych przez serwer dla TanStack Start, React Router, Nuxt i SolidStart. Nowy dokument: grupowanie chunków, wstępne ładowanie, oczekiwanie przy nawigacji i przesyłanie z serwera do klienta w Next.js"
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

| Moment                                  | Bez optymalizacji ładowania                                                                                                                            |
| :-------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pierwsze wejście (SSR + hydratacja)** | Serwer wyrenderował tekst w HTML, ale przeglądarka odkrywa słowniki dopiero po uruchomieniu swojego JavaScript, a potem czeka na nie przed hydratacją. |
| **Nawigacja po stronie klienta**        | Kliknięcie renderuje nową stronę przed dotarciem słowników, więc pojawia się fallback.                                                                 |
| **Zmiana locale**                       | Przed zmianą tekstu trzeba pobrać słowniki nowego locale.                                                                                              |

Optymalizacja usuwa dwa pierwsze oczekiwania i maksymalnie skraca trzecie.

![Bez optymalizacji ładowania słownik pobiera się po renderze komponentu, a w tym czasie widać fallback. Z optymalizacją pobiera się razem z JavaScriptem trasy, bez fallbacku](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/load_timeline.svg?raw=true)

## Co robi Intlayer

Niezależnie od frameworka stosuje trzy zasady:

1. **Rozpocząć pobieranie wcześniej**, wraz z załadowaniem kodu używającego słownika, zamiast czekać na renderowanie.
2. **Poczekać na treść przed pokazaniem strony**, aby zawsze miała tekst.
3. **Wykorzystać wiedzę serwera**: to on wyrenderował stronę, więc może wysłać odczytane słowniki (Next.js) lub wskazać przeglądarce, które pobrać od razu (frameworki serwerowe na Vite).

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

**5. Svelte, Lit, vanilla i Solid czekają przed pierwszym renderem.** React, Preact i Vue zostawiają tekst serwera na ekranie podczas ładowania słownika. Pozostałe frameworki by go wyczyściły, więc główny plik czeka na słowniki pierwszej strony, o które HTML już poprosił:

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

To oczekiwanie używa `await` najwyższego poziomu, który obsługuje domyślny `build.target` Vite. Ze starszym targetem (na przykład `es2020`) strona renderuje się od razu, a tekst pojawia się po nadejściu słowników.

**6. Kolekcje i warianty też są ładowane wstępnie.** Każdy wpis ma własny chunk. W aplikacjach Svelte, Lit, vanilla i Solid Intlayer ładuje wstępnie wpisy nazwane w kodzie, na przykład `useIntlayer("hero", { variant: "promo" })`. Gdy selektor jest znany dopiero w runtime, na przykład `() => ({ variant })`, ładuje wstępnie:

- wariant `default`, jeśli istnieje;
- w przeciwnym razie wszystkie warianty, najwyżej pięć;
- nic dla elementu kolekcji, aby jeden element nigdy nie pobierał całej kolekcji.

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

**Pierwsze wejście.** Serwer renderuje stronę z tekstem i ogłasza w `<head>` chunki słowników odczytane przez stronę, w locale odwiedzającego:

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

Przeglądarka pobiera je równolegle z kodem trasy, więc hydratacja ma je już na miejscu: bez dodatkowego round trip i bez fallbacku. Koszt to jeden tag HTML na chunk i zero JavaScriptu w przeglądarce.

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router, Nuxt, SolidStart

Te frameworki bazują na Vite, więc otrzymują te same optymalizacje builda co karta **Vite**: grupowanie i pobieranie rozpoczynane, gdy tylko załaduje się kod strony.

**Pierwsze wejście.** Podobnie jak w TanStack Start serwer ogłasza chunki słowników odczytane przez stronę, w locale odwiedzającego, przez mechanizm head danego frameworka:

| Framework        | Kanał                                                           |
| :--------------- | :-------------------------------------------------------------- |
| **React Router** | `preloadModule` z React 19, przeniesione do `<head>`            |
| **Nuxt**         | Menedżer head Nuxt, z uwzględnieniem `cdnURL` lub `app.baseURL` |
| **SolidStart**   | Zasoby serwerowe Solid, wstrzykiwane do `<head>`                |

Przeglądarka pobiera chunki razem z JavaScript strony, więc hydratacja na nie nie czeka.

**Nawigacja po stronie klienta.** Nuxt i SolidStart ładują każdą stronę przez `import()` opakowany przez Intlayer, więc strona renderuje się razem ze słownikami. React Router ładuje moduły tras z własnego runtime, więc słowniki są pobierane dopiero po uruchomieniu modułu trasy. To dodaje jeden round trip, podczas którego na ekranie zostaje poprzednia strona: bez fallbacku.

> Astro buduje serwer przed klientem, więc serwer nie zna nazw chunków klienta: jego strony hydratują jak dotąd, pobierając słowniki po uruchomieniu kodu wyspy. SvelteKit nie ma jeszcze ogłaszania po stronie serwera, ale jego strony czekają na słowniki przed hydratacją: kosztuje to jeden dodatkowy round trip, a tekst zostaje na ekranie.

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

> Te optymalizacje wymagają Next.js 15 z webpackiem albo Next.js 16 z webpackiem lub Turbopackiem. Next.js 14 oraz Next.js 15 z Turbopackiem nie dostają żadnej z nich.

 </Tab>
</Tabs>

## Wsparcie frameworków

| Framework                                                  | Grupowanie | Wczesne pobieranie | Nawigacja bez fallbacku | Pierwsze wejście bez czekania  |
| :--------------------------------------------------------- | :--------: | :----------------: | :---------------------: | :----------------------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |     ✅     |         ✅         |           ✅            |               ➖               |
| **TanStack Start**                                         |     ✅     |         ✅         |           ✅            | ✅ (wstępne ładowanie chunków) |
| **React Router**                                           |     ✅     |         ✅         |   ✅ (+1 round trip)    | ✅ (wstępne ładowanie chunków) |
| **Nuxt**                                                   |     ✅     |         ✅         |           ✅            | ✅ (wstępne ładowanie chunków) |
| **SolidStart**                                             |     ✅     |         ✅         |           ✅            | ✅ (wstępne ładowanie chunków) |
| **Astro**                                                  |     ✅     |         ✅         |           ➖            |               ❌               |
| **Next.js 16** (Turbopack i webpack)                       |     ➖     |         ✅         |           ✅            |       ✅ (treść w HTML)        |
| **Next.js 15** (webpack)                                   |     ➖     |         ✅         |           ✅            |       ✅ (treść w HTML)        |
| **Next.js 14** oraz **15** z Turbopackiem                  |     ➖     |         ❌         |           ❌            |               ❌               |

- ➖: nie dotyczy. SPA Vite nie mają renderowania serwerowego, strony Astro nawigują między pełnymi stronami, a Next.js sam grupuje chunki.
- SvelteKit otrzymuje optymalizacje builda z karty **Vite**, a jego strony hydratują, gdy słowniki są już w pamięci. Czas, jaki to zajmuje, nie został jeszcze zmierzony.
- **Wstępne ładowanie chunków**: serwer ogłasza chunki słowników strony, które przeglądarka pobiera razem z JavaScript strony. **Treść w HTML**: serwer wysyła samą treść, więc przeglądarka nie wykonuje żadnego żądania.

## Wyniki pomiarów

Pomiar buildów produkcyjnych przy opóźnieniu sieci 50 ms:

| Scenariusz                        | Przed                          | Po                          |
| :-------------------------------- | :----------------------------- | :-------------------------- |
| Next.js 16, nawigacja klienta     | 307 ms, z fallbackiem          | 4–10 ms, bez fallbacku      |
| Next.js 16, hydratacja strony SSR | ~345 ms, z żądaniami słowników | ~262 ms, bez żądań          |
| SPA Vite, nawigacja klienta       | 361 ms, z fallbackiem          | 58 ms, bez fallbacku        |
| TanStack Start, hydratacja        | 210 ms                         | 168 ms (statycznie: 170 ms) |
| React Router, hydratacja          | 181 ms                         | 137 ms (statycznie: 135 ms) |
| Nuxt, hydratacja                  | 241 ms                         | 185 ms (statycznie: 184 ms) |
| SolidStart, hydratacja            | 192 ms                         | 133 ms (statycznie: 128 ms) |

Hydratację frameworków serwerowych na Vite mierzono przez HTTP/2. Koszt wykonania to około **100–170 bajtów** JavaScript na stronę w trybie dynamicznym i **zero** w statycznym. Wstępne ładowanie chunków we frameworkach serwerowych na Vite nie dodaje żadnego JavaScript, tylko jeden tag `<link>` na chunk w HTML.

## Zmiana locale

Po zmianie locale Intlayer pobiera słowniki nowego locale dla bieżącej strony, jednym żądaniem na sekcję, i aktualizuje tekst.

Inne locale nie są pobierane wcześniej. Większość odwiedzających nie zmienia języka. Pobranie wszystkich zniwelowałoby główną zaletę trybu dynamicznego: pobieranie wyłącznie locale odwiedzającego.

W Next.js treść przesłana dla poprzedniej locale zostaje w HTML, ale nigdy nie jest wyświetlana: każdy słownik jest zapisany pod kluczem **i** locale (`about-page.fr`, `about-page.es`), więc komponent po hiszpańsku czyta tylko hiszpańską treść.

## Dobre praktyki

- **Grupuj według sekcji, nie małych komponentów.** Słownik na sekcję (header, cennik, FAQ) ogranicza żądania i tworzy sensowne chunki. Intlayer łączy pliki `.content` o wspólnym kluczu.
- **Małe wspólne treści pozostaw statyczne.** Nawigacja i footer niewiele zyskują na trybie dynamicznym. Użyj `importMode: 'static'` dla nich, a `'dynamic'` dla długich treści i wielu locale.
- **Pozwól routerowi na prefetching.** Pobieranie przy najechaniu lub pojawieniu się strony w widoku obejmuje też słowniki, więc kliknięcie renderuje natychmiast.
- **Sprawdź kartę sieci.** W produkcji chunki słowników powinny pobierać się z JavaScript strony podczas nawigacji. Serwerowo renderowana strona Next.js powinna hydratować bez żądań słowników, a strona TanStack Start, React Router, Nuxt lub SolidStart powinna wymieniać swoje chunki słowników jako `<link rel="modulepreload">` w HTML.
- **Serwuj przez HTTP/2.** W HTTP/1.1 przeglądarki otwierają sześć połączeń na host. Strona, która już wstępnie ładuje sześć skryptów (jak często Nuxt), opóźnia siódme żądanie, jakiekolwiek by było, o jeden round trip.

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
<Question title="Dlaczego moja strona Nuxt lub TanStack Start nadal żąda słowników przy pierwszym wejściu?">

Serwer je zapowiada, ale nie wysyła ich treści. Pobierają się razem z JavaScriptem strony, więc hydratacja na nie nie czeka. Wysłanie treści w HTML, jak robi to Next.js, wymagałoby, aby serwer miał dokładnie ten chunk, który czyta przeglądarka, a serwerowe buildy Vite czytają pełny słownik.

</Question>
<Question title="Czy to to samo co `getStaticProps`?">

Zasada jest podobna: serwer przekazuje użyte dane przeglądarce, aby uniknąć ponownego pobrania. Nie trzeba jednak pisać kodu. Intlayer wykrywa odczytane przy renderowaniu słowniki i wysyła dokładnie je.

</Question>
<Question title="Czy pomaga w trybie statycznym?">

Tryb statyczny tego nie potrzebuje: treść jest już w JavaScript komponentu, bez czekania. Optymalizacja sprawia, że tryb dynamiczny wygląda jak statyczny, zachowując mniejsze pobierane pliki.

</Question>

</FAQ>
