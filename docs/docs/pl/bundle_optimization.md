---
createdAt: 2025-11-25
updatedAt: 2026-12-20
priority: 8
title: Optymalizacja Rozmiaru Paczki i Wydajności i18n
description: Zmniejsz rozmiar paczki swojej aplikacji, optymalizując treści umiędzynarodowienia (i18n). Dowiedz się, jak wykorzystać tree shaking i leniwe ładowanie (lazy loading) dla słowników dzięki Intlayer.
keywords:
  - Optymalizacja Paczki
  - Automatyzacja Treści
  - Dynamiczne Treści
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Użycie await z `getIntlayer`, aby tryb importu obejmował też treść odczytywaną poza komponentami"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Link do optymalizacji ładowania w sekcji trybu dynamicznego"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` i `minify` działają teraz w Next.js poprzez `@intlayer/swc`, plik `babel.config.js` nie jest wymagany"
  - version: 8.12.0
    date: 2026-06-24
    changes: "Wypisanie wtyczek Babel w wymaganej kolejności potoku (extract → purge → minify → optimize) w tabelach referencyjnych"
  - version: 8.12.0
    date: 2026-06-07
    changes: "Dodano `intlayerPurgeBabelPlugin` i `intlayerMinifyBabelPlugin` dla Babel/Webpack; wyjaśnienie działania przepływu wtyczek (pipeline)"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Dodano opcje `minify` i `purge` do konfiguracji budowania"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# Optymalizacja Rozmiaru Paczki i Wydajności i18n

<iframe title="Wszystko o i18n: kompletny przewodnik po internacjonalizacji stron" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Jednym z najczęstszych wyzwań w tradycyjnych rozwiązaniach i18n opartych na plikach JSON jest zarządzanie rozmiarem treści. Jeśli programiści nie rozdzielą treści na przestrzenie nazw (namespaces) ręcznie, użytkownicy często pobierają tłumaczenia dla każdej strony i potencjalnie każdego języka, tylko po to, aby wyświetlić pojedynczą stronę.

**Intlayer rozwiązuje ten problem poprzez optymalizację w czasie budowania.** Analizuje on Twój kod, aby wykryć, które słowniki są faktycznie używane w poszczególnych komponentach, i wprowadza do paczki (bundle) tylko niezbędne treści.

## Spis Treści

<TOC />

## Problemy, o których warto pamiętać

Rozwiązanie i18n zwiększa rozmiar paczki na pięć sposobów. Intlayer rozwiązuje każdy z nich:

1. **Kod biblioteki.** Intlayer dba o niewielki rozmiar swoich funkcji, współdzieli logikę między nimi i zapewnia pełną obsługę tree-shakingu: każda nieużywana funkcja jest usuwana przez bundler.

2. **Zawartość z innych stron i języków.** Przeciętna biblioteka i18n waży od 5 KB do 25 KB, podczas gdy zawartość tekstowa strony w chunku JS to od 20 KB do 60 KB. Prawdziwym kosztem jest wyciek treści (content leakage): aplikacja z 10 stronami w 10 językach może dostarczać zawartość 100 stron, podczas gdy potrzebna jest tylko **jedna**. Intlayer przekształca kod w czasie budowania (wtyczki Babel / SWC / Vite), aby ładować wyłącznie zawartość bieżącej strony w bieżącym języku.

   ![Teoretyczny wyciek treści w zależności od architektury](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

   Wykres szacuje ten koszt dla aplikacji od 1 do 10 stron w 1 do 10 językach, z około 30 KB tekstu na stronę. Dynamiczny import eliminuje oś języków, rozbicie treści na komponenty eliminuje oś stron, a tylko połączenie obu utrzymuje rozmiar paczki na stałym poziomie.

3. **Nieużywane funkcjonalności.** Pliki cookie, local storage, prefiksy URL, rezerwowy fallback treści, format wiadomości ICU: każda funkcja dokłada logikę. Zamiast generować kod do Twojej bazy kodu (jak robi to Paraglide), Intlayer wstrzykuje zmienne środowiskowe w czasie budowania z Twojej konfiguracji, dzięki czemu bundler może usunąć każdą nieużywaną funkcję.

4. **Nieużywana i rozwlekła treść.** W Vite i Next.js Intlayer [oczyszcza (purge)](#purging-usuwanie-nieużytych-przestrzeni) pola słownika, których Twój kod nigdy nie odczytuje, oraz [minifikuje](#minifikacja-zmienianie-nazw-kluczy) pozostałe klucze.

5. **Zduplikowana treść.** Słowniki współdzielące ten sam klucz – niezależnie od tego, czy pochodzą z wielu plików `.content`, czy ze źródeł lokalnych i zdalnych ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)) – są łączone w jeden słownik.

## Jak to Działa

Intlayer wykorzystuje **podejście per-komponent**. W przeciwieństwie do globalnych plików JSON, Twoje treści są definiowane obok komponentów lub wewnątrz nich. Podczas procesu budowania Intlayer wykonuje następujące czynności:

1. **Analizuje** Twój kod w celu znalezienia wywołań funkcji `useIntlayer`.
2. **Buduje** treść odpowiednich słowników.
3. **Zamienia** wywołanie `useIntlayer` na zoptymalizowany kod, zgodnie z Twoją konfiguracją.

Gwarantuje to, że:

- Jeśli komponent nie zostanie zaimportowany, jego treść nie zostanie dołączona do paczki (Dead Code Elimination).
- Jeśli komponent ładuje się leniwie (lazy-loaded), jego zawartość również ładuje się w ten sam sposób.

## Konfiguracja wg Platformy

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js wymaga wtyczki `@intlayer/swc`, ponieważ Next.js używa SWC do budowania. Od wersji **9.2.1** ten jeden pakiet obsługuje cały potok, optymalizację (przepisywanie importów), purge i minifikację.

> Ta wtyczka nie jest instalowana domyślnie, ponieważ wtyczki SWC dla Next.js mają wciąż charakter eksperymentalny. Może się to zmienić w przyszłości.

> **Wymagany jest Next.js 14.2.x albo 15.2.0 lub nowszy.** Wtyczka Wasm ładuje się tylko w wersji Next.js, której SWC rozumie jej format, dlatego `@intlayer/swc` zawiera osobny build dla każdego zakresu wersji, a `withIntlayer` wybiera właściwy. W pozostałych wersjach (poniżej 14.2, 15.0 i 15.1) wtyczka nie jest rejestrowana. Takie buildy nadal się udają, tylko bez optymalizacji bundla.

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

Po jej zainstalowaniu Intlayer automatycznie wykryje i wykorzysta tę wtyczkę.

Przebiegi **purge i minifikacji** (usuwanie i zmiana nazw pól) nie wymagają dodatkowego pakietu ani pliku `babel.config.js`. Owiń swoją konfigurację funkcją `withIntlayer` i włącz flagi w `intlayer.config.ts`:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* twoja konfiguracja */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // usuwa nieużywane pola treści z dołączonego JSON-a
    minify: true, // zmienia klucze pól treści na krótkie aliasy
  },
};

export default config;
```

Podczas `next build` `withIntlayer` analizuje Twoje źródła, przepisuje skompilowane słowniki i przekazuje wynikowe tablice zmiany nazw pól do `@intlayer/swc`, które aktualizuje odpowiadające odwołania do właściwości w Twoim kodzie.

> Używaj asynchronicznego `withIntlayer`, a nie `withIntlayerSync`. Wariant synchroniczny nie uruchamia potoku analizy, więc purge i minifikacja nie mają z nim żadnego efektu.

> Purge i minifikacja działają tylko przy `next build`, potok optymalizacji jest wyłączony podczas `next dev`.

**Wcześniejsze wersje (przed 9.2.1)** wymagały `@intlayer/babel` oraz pliku `babel.config.js` deklarującego `intlayerPurgeBabelPlugin` i `intlayerMinifyBabelPlugin`. Ten plik nie jest już potrzebny i można go usunąć.

 </Tab>
 <Tab value="vite">

### Vite

Vite wykorzystuje wtyczkę `@intlayer/babel`, która jest dostarczana jako zależność pakietu `vite-intlayer`. Pełen przepływ (pipeline) optymalizacji (przepisywanie importów, purge oraz minify) zostaje domyślnie uaktywniony i nie potrzebuje odrębnej instalacji wtyczek.

Aby uaktywnić flagi purge oraz minify, wskaż to za pomocą opcji w swoim `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // usuwa ze zgrubnych plików JSON te nieużywane pola treści
    minify: true, // zmienia aliasy kluczy dla tychże pól treści w aliasy skróceniowe
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (i Next.js z użyciem Babel)

Zainstaluj `@intlayer/babel`:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

Dopisz całą czwórkę wtyczek dla plików środowiska Webpack do `babel.config.js` w określonym, dobrym porządku:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: dokonuje kompilacji plików ze zbioru .content.ts → .intlayer/**/*.json
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: ucina niewykorzystane i zagubione przestrzenie w .intlayer/**/*.json
    //    (wykorzystuje flagi odczytane uprzednio z intlayer.config.ts)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: zastępuje dotychczasowe klucze literowymi ich krótkimi skrótami
    //    (wykorzystuje flagę pobraną pierwotnie z intlayer.config.ts)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: nadpisuje strukturę składni formy useIntlayer('key') → useDictionary(hash)
    //    Wymagane jest usytuowanie na samym końcu, bowiem kasuje powiązany oryginalny znak wywoławczy ze słownika.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## Informacje o Wtyczkach

Optymalizacja w trakcie budowania przez Intlayer podzielona jest na kilka niezależnych wtyczek, z których każda odpowiada za jedno zadanie. Zrozumienie roli poszczególnych wtyczek zapobiegnie nieporozumieniom podczas ich konfiguracji.

### Wtyczki Babel (`@intlayer/babel`)

Wtyczki te są wykorzystywane bezpośrednio w `babel.config.js` dla środowisk opartych na Webpacku (Next.js z Babel, CRA, własne konfiguracje Webpack itp.).

Poniższa tabela wymienia je w wymaganej kolejności potoku (tej samej, w jakiej muszą wystąpić w `babel.config.js`):

| Wtyczka                       | Działanie                                                                                                               |
| :---------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| `intlayerExtractBabelPlugin`  | Skanuje pliki `.content.ts` i zapisuje skompilowane słowniki w katalogu `.intlayer/`                                    |
| `intlayerPurgeBabelPlugin`    | Skanuje wszystkie pliki źródłowe, usuwając **nieużywane pola treści** ze skompilowanych słowników `.intlayer/**/*.json` |
| `intlayerMinifyBabelPlugin`   | **Zmienia nazwy kluczy pól treści** na krótkie, literowe aliasy (np. `title` → `a`) w plikach JSON i kodzie źródłowym   |
| `intlayerOptimizeBabelPlugin` | Przepisuje kod `useIntlayer('key')` → `useDictionary(hash)` i wstrzykuje import pasującego słownika                     |

> **Kolejność wtyczek ma znaczenie.** W Twoim `babel.config.js` wtyczki purge i minify muszą pojawić się **przed** wtyczką optimize. Krok optymalizacji zastępuje bowiem `useIntlayer('key')` nieprzejrzystym wywołaniem `useDictionary(hash)`, usuwając informację o kluczu słownika. Właśnie tej informacji potrzebują etapy purge i minify, aby móc określić, które pola są wykorzystywane.

Każda z wtyczek dla Babel ma swój dedykowany helper dla opcji, który odczytuje `intlayer.config.ts` tylko raz (podczas wczytywania konfiguracji) i zwraca wstępnie rozwiązane wartości:

| Helper opcji                 | Zastosowanie z wtyczką        |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Wtyczki Vite (`vite-intlayer`)

Użytkownicy Vite **nigdy nie konfigurują ich bezpośrednio**. Są one podłączane automatycznie po wywołaniu `withIntlayer()` w pliku `vite.config.ts`. Flagi `build.purge` i `build.minify` umieszczone w `intlayer.config.ts` przełączają ich zachowanie bez potrzeby dodatkowego rejestrowania wtyczek.

| Wewnętrzna wtyczka Vite | Odpowiednik zachowania                                                                           |
| :---------------------- | :----------------------------------------------------------------------------------------------- |
| Usage analyzer          | Działa jak etap skanowania wtyczki `intlayerPurgeBabelPlugin`                                    |
| Dictionary prune        | Działa jak etap zapisu JSON we wtyczce `intlayerPurgeBabelPlugin`                                |
| Dictionary minify       | Działa jak etap zapisu JSON we wtyczce `intlayerMinifyBabelPlugin`                               |
| Babel transform         | Działa jak etap zmiany nazewnictwa z `intlayerMinifyBabelPlugin` + `intlayerOptimizeBabelPlugin` |

### Wtyczka SWC (`@intlayer/swc`)

Użytkownicy Next.js również **nigdy nie konfigurują tego bezpośrednio**. Od wersji **9.2.1** `withIntlayer()` w `next.config.ts` uruchamia cały potok (purge, minifikację i przepisywanie importów) wyłącznie na podstawie flag `build.purge` i `build.minify`.

Praca jest podzielona na dwie części, ponieważ wtyczka Wasm SWC przekształca jeden plik naraz i nie ma dostępu do systemu plików:

| Przebieg                                               | Gdzie działa                    | Co robi                                                                                             |
| :----------------------------------------------------- | :------------------------------ | :-------------------------------------------------------------------------------------------------- |
| Analiza użycia + purge/minifikacja JSON                | Node, wewnątrz `withIntlayer()` | Czyta każdy plik źródłowy komponentu, przepisuje `.intlayer/**/*.json` i tworzy tablice zmiany nazw |
| Przepisywanie kodu źródłowego (`content.title` → `.a`) | `@intlayer/swc` (Wasm)          | Stosuje tablice zmiany nazw do odpowiadających odwołań do właściwości w Twoim kodzie                |
| Przepisywanie importów (`useIntlayer` → dict)          | `@intlayer/swc` (Wasm)          | Tak samo jak `intlayerOptimizeBabelPlugin`                                                          |

Ustalenie, _które_ pola są nieużywane i _jaki_ alias otrzyma każde z nich, wymaga stanu obejmującego wiele plików oraz operacji wejścia/wyjścia na plikach, więc ta połowa działa w Node; wtyczka SWC otrzymuje jedynie wynikowe tablice.

## Konfiguracja

Możesz kontrolować, w jaki sposób Intlayer optymalizuje Twoją paczkę poprzez propercję `build` w pliku `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Zamienia wywołania useIntlayer() na bezpośrednie importy ze słowników podczas budowania.
    // undefined = auto (włączone w produkcji), true = zawsze, false = nigdy.
    optimize: undefined,

    // Zmienia długie nazwy kluczy dla pól we wkompilowanych słownikach na ich krótkie,
    // jednoznakowe wersje alfabetyczne (np. title → a). Zmniejsza rozmiar pliku JSON; wymaga optymalizacji.
    minify: true,

    // Usuwa pola treści, do których kod źródłowy nie uzyskał w ogóle bezpośredniego dostępu.
    // Wymaga zdefiniowania optimize w pliku konfiguracyjnym.
    purge: true,
  },
};

export default config;
```

> Zaleca się na ogół pozostawienie wartości domyślnej (`undefined`) dla opcji `optimize`.

> Zobacz referencje dotyczące samej konfiguracji po resztę opcji: [Konfiguracja](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

- [Konfiguracja](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

### Opcje Budowania

| Właściwość     | Typ                   | Domyślnie   | Opis                                                                                                                                                                                                      |
| :------------- | :-------------------- | :---------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined` | Włącza przepisanie zajawek importowych. `undefined` = aktywne tylko w trybie produkcyjnym. Tryb `false` obali równomiernie opcje z flagi purge i minify.                                                  |
| **`minify`**   | `boolean`             | `false`     | Ucina klucze pól w zawartych strukturach opartych o plik w formatach JSON ze zwinnym przepisywaniem kodu o te same elementy alfabetyczne. Zyskuje na znaczeniu, kiedy opcja `optimize` gra swoją rolę.    |
| **`purge`**    | `boolean`             | `false`     | Eliminuje statyczne, niespotykane powiązania we wnętrzu w pełni poddanych analizie kodów źródłowych (eliminując fragmentację plików JSON). Zostaje odrzucone w wypadku, w którym `optimize` jest `false`. |

### Minifikacja (Zmienianie Nazw Kluczy)

Opcja `build.minify` **nie zminifikuje** ogólnej zawartości Twojego JavaScript, tym zajmie się odpowiedni silnik bundlera. Jej wiodącym atutem jest to, iż potrafi znacznie skurczyć same przekształcone tablice opatrzone zwięzłym JSON o krótkie litery wygenerowanego alfabetu:

```
// Przed użyciem Minifikacji
{ "title": "Witaj", "subtitle": "Świecie" }

// Po zastosowaniu Minifikacji
{ "a": "Witaj", "b": "Świecie" }
```

Podobnie powiela to swój udział na polu kodu źródłowego, aby w toku procesów budowlanych komenda pokroju `content.title` zamieniła się nieoczekiwanie w formę typu `content.a` zachowując idealny ekosystem bezbłędnej relacyjności.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> Minifikacja jest pomijana, gdy `optimize` ma wartość `false`. Gdy `editor.enabled` ma wartość `true`, nadal działa, ale bez etapu zmiany nazw pól, wizualny edytor odwzorowuje edycje za pomocą `keyPath`, więc oryginalne nazwy pól muszą zostać zachowane.

> W Next.js minifikacja jest również pomijana, gdy `@intlayer/swc` nie jest zainstalowany albo nie może zostać załadowany (Next.js < 14.2, 15.0, 15.1). Wtyczka to ta połowa, która przepisuje odwołania w kodzie źródłowym, więc zmiana nazw w słownikach bez niej pozostawiłaby kod odczytujący nazwy pól, które już nie istnieją.

> Ten sam manewr odłożenia ma miejsce w słownikach przywoływanych jako typ opcji z użyciem `importMode: 'fetch'`, gdzie zawarte odpowiedzi napływają niezwłocznie dzięki połączonemu formatowi JSON. Gdyby zastosowano sztuczne przeinaczenie ze stron zewnętrznych, serwer stałby się bezużyteczny z perspektywy klienta i połącznie zostałoby połamane.

### Purging (Usuwanie Nieużytych Przestrzeni)

Moduł oznaczający się słowem `build.purge` dba za to nad śledzeniem rzeczywistego obłożenia zawartych zmiennych i parametrów w paczkach JSON, ucinając puste lub zbyteczne zapytania.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Przykład:** Jeden pospolity słownik wyposażony chociażby o cztery kluczowe pola niepotrzebnego balastu.

```
// Przed aktywacją "purge"
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// Po jej zapoczątkowaniu, ostaną się wyłącznie title oraz np. subtitle, połączone więzami skryptu.
{ "title": "…", "subtitle": "…" }
```

> Purge jest pomijany, gdy `optimize` ma wartość `false`. Pozostaje aktywny, gdy `editor.enabled` ma wartość `true`, usunięte pole nie jest odczytywane przez żaden komponent, więc edytor nigdy go nie renderuje. W Next.js jest dodatkowo pomijany, gdy `@intlayer/swc` jest niedostępny oraz gdy skonfigurowano wywołujących z adapterów kompatybilności.

> Co rzadsze zjawiska również tyczą się tego obejścia - dla niemożności sprawdzenia wycinka czy pospolitych struktur dla `useIntlayer` - silnik bezbłędnie zablokuje akcję. Przykładowo dla wywołań w niejednoznacznych tablicach powiązanych metod bez destrukturyzacji by zachować słownikową formę naturalną.

### Tryby Importowania Słownika

Dla zaawansowanych ekosystemów skategoryzowanych opcją mnogości języków i pokaźną objętościowo rzeszą podstron Twoje tablice JSON mogą mocno oddziaływać na bazowy wyciąg i jego rozmiar końcowy. Aplikując `importMode` możemy opanować zapytania pobraniowe by temu zapobiegać.

### Globalne Zarządzanie Opcją

Możesz w zupełności operować trybem importowania globalnym parametrem skrytym pod przykrywką w Twoim nowym `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // Wybranym trybem domyślnym staje się "static"
  },
};

export default config;
```

### Tryby w Indywidualnych Odłamach Słownikowych

Możesz ustrzec się opcji dla ogólnego użycia poprzez dopisywanie warunkowych ułożeń we wkompilowanych od siebie osobnych elementach `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}`.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Tutaj nadpiszemy dominujący import oparty domyślną strukturą.
  content: {
    // ...
  },
};

export default appContent;
```

| Opcja            | Pula Formatów                      | Podstawowo | Informacja Ogólna                                                                                       |
| :--------------- | :--------------------------------- | :--------- | :------------------------------------------------------------------------------------------------------ |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | **Przestarzałe**: Przełącz swój ekosystem by móc opierać zapytania stricte pod `dictionary.importMode`. |

Opcja bazująca z formy poleceń pod szyldem `importMode` dyktuje polecenia operujące mechanikami w Twoim powiązanym komponencie. Może to wpłynąć na tryb globalny i wpisy ze zbiorów poszczególnych dla `dictionary`.

### 1. Tryb Zastosowań Statycznych (`default`)

W ramach trybu użytego dla form static Intlayer podmieni i przekształci naturalne skrótowce `useIntlayer` wykończonymi formułami słownymi od `useDictionary`, tym samym ładując bezpośrednio skompilowany ciąg zdarzeniowy.

- **Korzyści:** Ekspresowe podpięcie od zera. Bezpośrednia relacja nie odpytująca ponownych pobrań w asyście przy trybie nawadniania środowiskowego.
- **Mankamenty:** Podłączona pod aplikację końcową baza staje się mocno skondensowana. Pobierasz **wszystkie dostępne klucze pakietów**, ignorując aktualnie wymagane przez dany obszar wytyczne.
- **Kiedy Najlepiej Zastosować:** Systemy powiązane pod wariant tak zwanej Jednej Strony Aplikacji (SpA).

**Przykład Transformacji Skryptowej:**

```tsx
// Skrypt Przykładowy Twórcy
const content = useIntlayer("my-key");

// Tak prezentuje się optymalna struktura oparta pod Tryb (Statyczny)
// Skrypt poglądowy odzwierciedla w pełni model bazowy i może wybiegać ze swoich skrajności
const content = useDictionary({
  key: "my-key",
  content: {
    nodeType: "translation",
    translation: {
      en: "My title",
      pl: "Mój tytuł",
    },
  },
});
```

### 2. Tryb Obiektowo Dynamiczny

Podejmując wyzwania trybu Dynamic, Intlayer operuje na zapleczu poleceń `useDictionaryAsync`, ignorując swego poprzednika by przenieść ciężar zapytania przez typ lazy z mechanizmem przypominającym środowisko `import()` uodparniając specyficznie wymogi dla pliku językowego pod pożądane żądanie lokalne z odpowiednim JSON.

- **Korzyści:** **Skupienie na lokalizacji względem wagi i jej usunięciu (Tree-Shaking).** Typowy entuzjasta spolszczonego wariantu otrzyma spójną i pożądaną wyłącznie tablicę z wgranym językiem. Inne wersje nie zostaną użyte dla odciążeń.
- **Mankamenty:** Aktywuje ułamek żądań na serwer, prosząc sieć o asystę podczas uwadniania strony.
- **Kiedy Najlepiej Zastosować:** Potężne objętości tekstu, opasłe publikacje tudzież platformy łączące setki państw z prężnym budżetem optymalizacyjnym pakietów.

**Przykład Skompresowanego Zastosowania W Wyniku Zdarzeń:**

```tsx
// Przed rozpoczęciem działania
const content = useIntlayer("my-key");

// Wizualizacja form po obrabianiu ze skryptem docelowym (Pamięciowy tryb dynamiczny)
const content = useDictionaryAsync({
  en: () =>
    import(".intlayer/dynamic_dictionary/my-key/en.json").then(
      (mod) => mod.default
    ),
  pl: () =>
    import(".intlayer/dynamic_dictionary/my-key/pl.json").then(
      (mod) => mod.default
    ),
});
```

> W buildach produkcyjnych Intlayer rozpoczyna pobieranie wcześniej i czeka na jego zakończenie przed pokazaniem strony. Dzięki temu tryb dynamiczny renderuje bez fallbacku ładowania. Zobacz [Optymalizacja ładowania](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/load_optimization.md).

> Mając na karku włączone systemowe rozwiązanie ukierunkowane opcją pod `importMode: 'dynamic'`, pamiętaj, że na jednej powiązanej karcie strony mającej np. ok 100 powiązanych żądań typu odniesieniowego i wzywających formułę `useIntlayer` strona posiłkująca się wybranym standardem wyleje żale w liczbie dokładnie tych samych 100 wywołań. Reaguj zawczasu. Postaraj się sprytnie redukować poszczególne tablice plikami np. ograniczając je w jedną, spójniejszą formułę typu podzbioru dla np. mniejszych wycinków danej strony. Istnieje opcja dodania atutów w postać nadpisywanych wycinków operujących nad tym samym imieniem, które w późniejszym etapie łączą wywołania w postać i strukturę połączonego spoiwa.

### 3. Zastosowania W Formule Fetch

Kolejny z bliźniaczych w budowie form importowania. Jego nieprzeniknione różnice to typowy pościg powiązany oparty od Live Content API serwowanym wektorami we wrotach Intlayera, i gdyby napotkał się w trudzie awaryjnym (Błąd Odpowiedzi itd.) by przerzucić resztkę pod standard powiązań od swojego zapasowego formatu dynamicznych form podążających.

**Twór Opracowany W Końcowej Generacji Na Poczet Zapytania Z Sieci:**

```tsx
// Początek skryptowania przed zoptymalizowaniem
const content = useIntlayer("my-key");

// Powołany wynikowy tryb od zoptymalizowania Fetch'em
const content = useDictionaryAsync({
  en: () =>
    fetch("https://intlayer.my-domain.com/dictionary/my-key/en").then((res) =>
      res.json()
    ),
  pl: () =>
    fetch("https://intlayer.my-domain.com/dictionary/my-key/pl").then((res) =>
      res.json()
    ),
});
```

> Zaglądnij do źródeł, jeżeli brakuje Tobie stosownej wiedzy operującej opcjami dla Studio: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

> W środowisku opartym modelem o formy z API o parametrze fetch całkowicie ominięte obłożone procesy z grupy eliminowania (purge) i ukrywania z modyfikacjami optycznymi (minify) kluczy tablicy ulegają trwałemu przeistoczeniu, z powodem opartym m.in. użyciu zapytania przez wektor o relacje klucza zachowującego swoje parametry oryginału.

### Odczyt treści poza komponentami

Aby zoptymalizować treść ładowaną przez funkcje po stronie klienta, zamień `getIntlayer("my-key", locale)` na wywołanie async, `await getIntlayer("my-key", locale)`. W trybach `dynamic` i `fetch` ładowana jest wtedy tylko potrzebna treść.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/getIntlayer.md#oczekiwanie-na-tresc-przez-await)

## Tabelaryczne Oświadczenie - Statyczny oraz Formuła Dynamiki

| Rodzaj Użytkowej Opcji     | Tryb Zapytania (Statyczny)                      | Typ Zapytania Sieciowego (Dynamiczny)                       |
| :------------------------- | :---------------------------------------------- | :---------------------------------------------------------- |
| **Rozmiary Ekosystemu**    | Rozdmuchane dla opcji wariantów lokalnych.      | Skondensowany format pakietowy na tip-top.                  |
| **Wstępne Skalowanie**     | Momentalny czas reakcyjny z zasobów bundla.     | Posiadający zwłoki ułamka od JSON-ów.                       |
| **Asysty Pobrań z Sieci**  | Wolny od błagania o pobrania w locie z sieci.   | Standard to zawsze stosunek 1 klucza.                       |
| **Warianty Oddzielania**   | Stricte ukierunkowany formą Komponentowych rel. | Łączący wektory z wariantów lokalizacji.                    |
| **Zalety Po Zastosowaniu** | Drobne platformy z lekkim wymogiem na front.    | Giganty publikujące wpisy z tytanicznym formatem językowym. |

## Przeanalizuj swoją paczkę

Analiza paczki jest najbardziej bezpośrednim sposobem na zidentyfikowanie "ciężkich" plików JSON i możliwości dzielenia kodu (code-splitting). Narzędzia te generują wizualną mapę drzewa (treemap) skompilowanego kodu aplikacji, co pozwala precyzyjnie zobaczyć, które biblioteki zajmują najwięcej miejsca.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite pod maską korzysta z Rollup. Wtyczka `rollup-plugin-visualizer` generuje interaktywny plik HTML, który pokazuje rozmiar każdego modułu w grafie.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Automatycznie otwórz raport w przeglądarce
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

Dla projektów korzystających z App Routera i Turbopack, Next.js oferuje wbudowany, eksperymentalny analizator, który nie wymaga dodatkowych zależności.

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

Jeśli w Next.js korzystasz z domyślnego bundlera Webpack, użyj oficjalnego bundle analyzera. Aktywuje się go, ustawiając odpowiednią zmienną środowiskową w trakcie budowania.

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // Twoja konfiguracja Next.js
});
```

**Użycie:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Standardowy Webpack

Dla Create React App (po wykonaniu eject), Angular lub niestandardowych konfiguracji Webpack użyj branżowego standardu `webpack-bundle-analyzer`.

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>
