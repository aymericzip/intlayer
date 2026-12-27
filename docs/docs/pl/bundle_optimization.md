---
createdAt: 2025-11-25
updatedAt: 2026-12-26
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
    changes: "Wypisanie wtyczek Babel w wymaganej kolejności potoku (extract → purge → minify → optimize) w tabelach referencyjnych. Dodano `intlayerPurgeBabelPlugin` i `intlayerMinifyBabelPlugin` dla Babel/Webpack; wyjaśnienie działania przepływu wtyczek (pipeline)"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Dodano opcje `minify` i `purge` do konfiguracji budowania"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# Optymalizacja Rozmiaru Paczki i Wydajności i18n

<iframe title="Wszystko o i18n: kompletny przewodnik po internacjonalizacji stron" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

W bibliotekach i18n opartych na plikach JSON, jeśli nie podzielisz treści ręcznie na namespaces, użytkownicy często pobierają tłumaczenia wszystkich stron, a czasem wszystkich języków, żeby zobaczyć jedną stronę.

**Intlayer rozwiązuje to na etapie budowania.** Wykrywa, których słowników używa każdy komponent, i wstrzykuje do paczki tylko tę treść.

## Spis Treści

<TOC />

## Problemy, o których warto pamiętać

Rozwiązanie i18n powiększa paczkę na pięć sposobów. Intlayer zajmuje się każdym z nich:

1. **Kod biblioteki.** Funkcje Intlayer są małe, współdzielą logikę i podlegają tree-shakingowi: bundler usuwa te, których nie używasz.

2. **Treść z innych stron i locale.** Przeciętna biblioteka i18n waży od 5 KB do 25 KB, a tekst jednej strony w chunku JS od 20 KB do 60 KB. Prawdziwym kosztem jest wyciek treści: aplikacja z 10 stronami w 10 locale może wysłać treść 100 stron, gdy potrzebna jest **jedna**. Na etapie budowania (wtyczki Babel / SWC / Vite) Intlayer ładuje tylko treść bieżącej strony, a w trybie importu `dynamic` tylko bieżące locale.

   ![Teoretyczny wyciek treści w zależności od architektury](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   Wykres szacuje ten koszt dla 1 do 10 stron w 1 do 10 locale, przy około 30 KB tekstu na stronę. Importy dynamiczne usuwają oś locale, treść per komponent usuwa oś stron, a dopiero połączenie obu utrzymuje stały rozmiar payloadu.

3. **Nieużywane funkcje.** Cookies, local storage, prefiksy URL, fallback treści, format wiadomości ICU: każda dodaje logikę. Zamiast generować kod w twoim codebase (jak Paraglide), Intlayer na etapie budowania wstrzykuje zmienne środowiskowe z konfiguracji, więc bundler usuwa funkcje, których nie używasz.

4. **Nieużywana i rozwlekła treść.** W Vite i Next.js Intlayer może [usuwać (purge)](#purging-usuwanie-nieużytych-przestrzeni) pola słowników, których twój kod nigdy nie czyta, oraz [minifikować](#minifikacja-zmienianie-nazw-kluczy) pozostałe klucze.

5. **Zduplikowana treść.** Słowniki o tym samym kluczu, pochodzące z wielu plików `.content` albo ze źródeł lokalnych i zdalnych ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)), są scalane w jeden słownik.

## Jak to Działa

Intlayer stosuje **podejście per komponent**. W przeciwieństwie do globalnych plików JSON treść jest definiowana obok komponentów lub w nich. Podczas budowania Intlayer:

1. **Analizuje** kod w poszukiwaniu wywołań `useIntlayer`.
2. **Buduje** odpowiednią treść słownika.
3. **Zastępuje** wywołanie `useIntlayer` zoptymalizowanym kodem zgodnie z konfiguracją.

Dzięki temu:

- Jeśli komponent nie jest importowany, jego treść nie trafia do paczki (Dead Code Elimination).
- Jeśli komponent jest ładowany leniwie (lazy loading), jego treść również.

## Konfiguracja wg Platformy

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js wymaga wtyczki `@intlayer/swc`, ponieważ buduje przy użyciu SWC. Od **v9.2.1** ten jeden pakiet obejmuje cały pipeline: optimize (przepisywanie importów), purge i minify.

> Ta wtyczka nie jest instalowana domyślnie, ponieważ wtyczki SWC w Next.js są nadal eksperymentalne. Może się to zmienić.

> **Wymagany jest Next.js 14.2.x albo 15.2.0 lub nowszy.** Wtyczka Wasm ładuje się tylko w wersji Next.js, której SWC obsługuje jej format, dlatego `@intlayer/swc` zawiera osobny build dla każdego zakresu wersji, a `withIntlayer` wybiera właściwy. W pozostałych wersjach (poniżej 14.2, 15.0 i 15.1) wtyczka nie jest rejestrowana. Takie buildy nadal się udają, tylko bez optymalizacji paczki.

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

Po instalacji Intlayer automatycznie wykrywa wtyczkę i jej używa.

Przebiegi **purge i minify** (usuwanie i zmiana nazw pól) nie wymagają dodatkowych pakietów ani `babel.config.js`. Opakuj konfigurację w `withIntlayer` i włącz flagi w `intlayer.config.ts`:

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

Podczas `next build` `withIntlayer` analizuje źródła, przepisuje skompilowane słowniki i przekazuje tabele zmian nazw pól do `@intlayer/swc`, która aktualizuje odpowiednie odwołania do właściwości w kodzie.

> Używaj asynchronicznego `withIntlayer`, a nie `withIntlayerSync`. Wariant synchroniczny nie uruchamia analizy, więc purge i minify nie działają.

> Purge i minify działają tylko przy `next build`, pipeline optymalizacji jest wyłączony podczas `next dev`.

**Wcześniejsze wersje (przed 9.2.1)** wymagały `@intlayer/babel` i pliku `babel.config.js` z `intlayerPurgeBabelPlugin` i `intlayerMinifyBabelPlugin`. Ten plik nie jest już potrzebny i można go usunąć.

 </Tab>
 <Tab value="vite">

### Vite

Vite korzysta z `@intlayer/babel`, zależności `vite-intlayer`, więc nie trzeba rejestrować żadnej wtyczki. Przepisywanie importów działa domyślnie w buildach produkcyjnych. Purge i minify są wyłączone, dopóki ich nie włączysz.

Włącz purge i minify, ustawiając odpowiednie flagi w `intlayer.config.ts`:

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

Dodaj wszystkie cztery wtyczki do `babel.config.js` w poprawnej kolejności:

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
    // Extract: przenieś zahardkodowaną treść do słowników (jeśli compiler.enabled)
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

Optymalizacja budowania w Intlayer jest podzielona na osobne wtyczki, każda z jedną odpowiedzialnością. Wiedza o tym, co robi każda z nich, ułatwia ich poprawne podłączenie.

### Wtyczki Babel (`@intlayer/babel`)

Używa się ich bezpośrednio w `babel.config.js` w konfiguracjach opartych na Webpack (Next.js z Babel, CRA, własny Webpack itd.).

Tabela poniżej wymienia je w wymaganej kolejności pipeline (takiej samej, w jakiej muszą wystąpić w `babel.config.js`):

| Wtyczka                       | Działanie                                                                                                                                     |
| :---------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayerExtractBabelPlugin`  | Compiler: wyodrębnia zahardkodowaną treść z komponentów do słowników (tylko gdy ustawiono `compiler.enabled`)                                 |
| `intlayerPurgeBabelPlugin`    | Skanuje wszystkie pliki źródłowe i usuwa **nieużywane pola treści** ze skompilowanych słowników `.intlayer/**/*.json`                         |
| `intlayerMinifyBabelPlugin`   | **Zmienia nazwy kluczy pól treści** na krótkie aliasy alfabetyczne (`title` → `a`) w kodzie źródłowym (w plikach JSON robi to przebieg purge) |
| `intlayerOptimizeBabelPlugin` | Przepisuje `useIntlayer('key')` → `useDictionary(hash)` i wstrzykuje `import` odpowiedniego słownika                                          |

> **Kolejność wtyczek ma znaczenie.** W `babel.config.js` wtyczki purge i minify muszą występować **przed** wtyczką optimize. Przebieg optimize zastępuje `useIntlayer('key')` nieczytelnym wywołaniem `useDictionary(hash)`, usuwając klucz słownika, którego purge i minify potrzebują do ustalenia używanych pól.

Każda wtyczka Babel ma helper opcji, który raz, przy ładowaniu konfiguracji, czyta `intlayer.config.ts` i zwraca gotowe wartości:

| Helper opcji                 | Zastosowanie z wtyczką        |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Wtyczki Vite (`vite-intlayer`)

Użytkownicy Vite **nigdy nie konfigurują ich bezpośrednio**. Są podłączane automatycznie po wywołaniu `intlayer()` w `vite.config.ts`. Flagi `build.purge` i `build.minify` w `intlayer.config.ts` włączają odpowiednie działanie bez rejestrowania dodatkowych wtyczek.

| Wewnętrzna wtyczka Vite | Odpowiednik zachowania                                                                            |
| :---------------------- | :------------------------------------------------------------------------------------------------ |
| Usage analyzer          | To samo co przebieg analizy `intlayerPurgeBabelPlugin`                                            |
| Dictionary prune        | To samo co przebieg zapisu JSON `intlayerPurgeBabelPlugin`                                        |
| Dictionary minify       | To samo co przebieg zmiany nazw w JSON `intlayerPurgeBabelPlugin`                                 |
| Babel transform         | To samo co zmiana nazw w kodzie przez `intlayerMinifyBabelPlugin` + `intlayerOptimizeBabelPlugin` |

### Wtyczka SWC (`@intlayer/swc`)

Użytkownicy Next.js również **nigdy nie konfigurują ich bezpośrednio**. Od **v9.2.1** `withIntlayer()` w `next.config.ts` uruchamia cały pipeline (purge, minify i przepisywanie importów) na podstawie samych flag `build.purge` i `build.minify`.

Praca jest podzielona na dwie części, ponieważ wtyczka SWC Wasm przekształca jeden plik naraz, bez dostępu do systemu plików:

| Przebieg                                      | Gdzie działa                    | Co robi                                                                                                 |
| :-------------------------------------------- | :------------------------------ | :------------------------------------------------------------------------------------------------------ |
| Analiza użycia + purge/minify JSON            | Node, wewnątrz `withIntlayer()` | Czyta wszystkie pliki źródłowe komponentów, przepisuje `.intlayer/**/*.json` i tworzy tabele zmian nazw |
| Przepisywanie źródeł (`content.title` → `.a`) | `@intlayer/swc` (Wasm)          | Stosuje tabele zmian nazw do odpowiednich odwołań do właściwości w kodzie                               |
| Przepisywanie importów (`useIntlayer` → dict) | `@intlayer/swc` (Wasm)          | To samo co `intlayerOptimizeBabelPlugin`                                                                |

Ustalenie, _które_ pola są nieużywane i _jaki_ alias dostaje każde z nich, wymaga stanu obejmującego wiele plików oraz operacji I/O, więc ta połowa działa w Node; wtyczka SWC otrzymuje tylko gotowe tabele.

## Konfiguracja

Sposób optymalizacji paczki kontrolujesz przez właściwość `build` w `intlayer.config.ts`.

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

> W większości przypadków zalecane jest pozostawienie domyślnej wartości (`undefined`) dla `optimize`.

> Wszystkie opcje znajdziesz w dokumentacji konfiguracji: [Konfiguracja](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

- [Konfiguracja](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

### Opcje Budowania

| Właściwość     | Typ                   | Domyślnie   | Opis                                                                                                                                                                                          |
| :------------- | :-------------------- | :---------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined` | Włącza przebieg przepisywania importów. `undefined` = aktywny tylko w buildach produkcyjnych. `false` wyłącza również purge i minify.                                                         |
| **`minify`**   | `boolean`             | `false`     | Zmienia nazwy kluczy pól treści w skompilowanych plikach JSON na krótkie aliasy alfabetyczne. Przepisuje też odpowiednie odwołania w kodzie źródłowym. Nie działa, gdy `optimize` to `false`. |
| **`purge`**    | `boolean`             | `false`     | Usuwa ze skompilowanych plików JSON pola treści, które nigdy nie są statycznie odczytywane. Nie działa, gdy `optimize` to `false`.                                                            |

### Minifikacja (Zmienianie Nazw Kluczy)

`build.minify` **nie** minifikuje paczki JavaScript, to robi bundler. Zmniejsza natomiast skompilowane słowniki JSON, zastępując każdy zdefiniowany przez ciebie klucz pola krótkim aliasem alfabetycznym:

```
// Przed użyciem Minifikacji
{ "title": "Witaj", "subtitle": "Świecie" }

// Po zastosowaniu Minifikacji
{ "a": "Witaj", "b": "Świecie" }
```

Ta sama zmiana nazw jest stosowana do wszystkich odwołań do właściwości w kodzie, więc `content.title` staje się `content.a` w skompilowanym wyniku. Działanie w runtime jest identyczne.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> Minifikacja jest pomijana, gdy `optimize` to `false`. Gdy `editor.enabled` to `true`, nadal działa, ale bez zmiany nazw pól: edytor wizualny rozpoznaje edycje po `keyPath`, więc oryginalne nazwy muszą zostać.

> W Next.js minifikacja jest pomijana także wtedy, gdy `@intlayer/swc` nie jest zainstalowana lub nie może się załadować (Next.js < 14.2, 15.0, 15.1). To wtyczka przepisuje odwołania w kodzie: zmiana nazw w słownikach bez niej sprawiłaby, że kod czytałby pola, których już nie ma.

> Minifikacja jest też pomijana dla słowników ładowanych przez `importMode: 'fetch'`, ponieważ ich JSON serwuje zdalne API z oryginalnymi nazwami; zmiana kluczy po stronie klienta złamałaby kontrakt serwer/klient.

### Purging (Usuwanie Nieużytych Przestrzeni)

`build.purge` analizuje, które pola treści są faktycznie odczytywane w kodzie, i usuwa wszystkie pozostałe ze skompilowanych plików JSON.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Przykład:** słownik z pięcioma polami, z których używane są tylko dwa:

```
// Przed aktywacją "purge"
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// Po jej zapoczątkowaniu, ostaną się wyłącznie title oraz np. subtitle, połączone więzami skryptu.
{ "title": "…", "subtitle": "…" }
```

> Purge jest pomijany, gdy `optimize` to `false`. Pozostaje aktywny, gdy `editor.enabled` to `true`: usuniętego pola nie czyta żaden komponent, więc edytor nigdy go nie renderuje. W Next.js jest też pomijany, gdy `@intlayer/swc` jest niedostępna. Callery adapterów kompatybilności go nie wyłączają.

> Purge jest też ostrożnościowo pomijany, gdy pliku źródłowego nie da się sparsować albo gdy wynik `useIntlayer` jest przypisany do zmiennej i przekazywany w sposób, którego analiza statyczna nie potrafi prześledzić (np. rozpakowany spreadem do obiektu, przekazany jako prop bez destrukturyzacji). Wtedy zachowywany jest cały słownik.

### Tryby Importowania Słownika

Przy wielu stronach i locale JSON może stanowić dużą część paczki. Opcja `importMode` kontroluje sposób ładowania słowników.

### Globalne Zarządzanie Opcją

Tryb importu można zdefiniować globalnie w pliku `intlayer.config.ts`.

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

Tryb importu można nadpisać dla pojedynczych słowników w ich plikach `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}`.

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

| Właściwość       | Typ                                | Domyślnie  | Opis                                              |
| :--------------- | :--------------------------------- | :--------- | :------------------------------------------------ |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | Określa sposób ładowania słowników (patrz niżej). |

`importMode` określa, jak treść słownika trafia do komponentu. Ustaw go globalnie w `dictionary` w `intlayer.config.ts` albo dla pojedynczego słownika w jego pliku `.content`.

### 1. Tryb Zastosowań Statycznych (`default`)

W trybie statycznym Intlayer zastępuje `useIntlayer` przez `useDictionary` i wstrzykuje słownik bezpośrednio do paczki JavaScript.

- **Zalety:** natychmiastowe (synchroniczne) renderowanie, brak dodatkowych żądań sieciowych podczas hydratacji.
- **Wady:** paczka zawiera tłumaczenia we **wszystkich** dostępnych językach dla danego komponentu.
- **Najlepsze dla:** Single Page Applications (SPA).

**Przykład przekształconego kodu:**

```tsx
// Skrypt Przykładowy Twórcy
const content = useIntlayer("my-key");

// Tak prezentuje się optymalna struktura oparta pod Tryb (Statyczny)
// Skrypt poglądowy odzwierciedla w pełni model bazowy i może wybiegać ze swoich skrajności
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      pl: "Mój tytuł",
    },
  },
});
```

### 2. Tryb Obiektowo Dynamiczny

W trybie dynamicznym Intlayer zastępuje `useIntlayer` przez `useDictionaryDynamic`. Używa `import()` (mechanizm podobny do Suspense), aby leniwie ładować tylko JSON bieżącego locale.

- **Zalety:** **tree shaking na poziomie locale.** Użytkownik wersji angielskiej pobiera _tylko_ słownik angielski. Słownik francuski nigdy nie jest ładowany.
- **Wady:** jedno żądanie sieciowe na słownik podczas hydratacji (Vite grupuje je według sekcji strony).
- **Najlepsze dla:** dużych bloków tekstu, artykułów lub aplikacji z wieloma językami, gdzie rozmiar paczki ma kluczowe znaczenie.

**Przykład przekształconego kodu:**

```tsx
// Przed rozpoczęciem działania
const content = useIntlayer("my-key");

// Wizualizacja form po obrabianiu ze skryptem docelowym (Pamięciowy tryb dynamiczny)
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    pl: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/pl.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> W buildach produkcyjnych Intlayer rozpoczyna te pobrania wcześnie i czeka na nie przed pokazaniem strony, więc tryb dynamiczny renderuje bez fallbacku ładowania. Wyjątkiem są Next.js 14 oraz Next.js 15 z Turbopack. Zobacz [Optymalizacja ładowania](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/load_optimization.md).

> Przy `importMode: 'dynamic'`, jeśli 100 komponentów na jednej stronie używa `useIntlayer`, przeglądarka wykona 100 osobnych żądań. Aby uniknąć tej kaskady, grupuj treść w mniejszą liczbę plików `.content` (np. jeden słownik na sekcję strony) zamiast jednego na komponent atomowy. Możesz też użyć wielu plików `.content` z tym samym kluczem: Intlayer scali je w jeden słownik.

### 3. Zastosowania W Formule Fetch

Działa jak tryb dynamiczny, ale najpierw próbuje pobrać słowniki z Live Content API Intlayer. Jeśli wywołanie się nie powiedzie albo treść nie jest oznaczona do aktualizacji na żywo, wraca do importu dynamicznego.

**Przykład przekształconego kodu:**

```tsx
// Początek skryptowania przed zoptymalizowaniem
const content = useIntlayer("my-key");

// Powołany wynikowy tryb od zoptymalizowania Fetch'em
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    pl: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/pl"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> Więcej szczegółów w dokumentacji Studio: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

> Tryb fetch nie wykonuje purge ani nie zmienia nazw w JSON serwowanym przez zdalne API, który zachowuje oryginalne nazwy pól.

### Odczyt treści poza komponentami

Aby zoptymalizować treść ładowaną przez funkcje po stronie klienta, zamień `getIntlayer("my-key", locale)` na wywołanie asynchroniczne `await getIntlayer("my-key", locale)`. W trybach `dynamic` i `fetch` ładowana jest wtedy tylko potrzebna treść.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/getIntlayer.md#oczekiwanie-na-tresc-przez-await)

## Tabelaryczne Oświadczenie - Statyczny oraz Formuła Dynamiki

| Cecha                      | Tryb statyczny                                | Tryb dynamiczny                             |
| :------------------------- | :-------------------------------------------- | :------------------------------------------ |
| **Rozmiar paczki JS**      | Większy (zawiera wszystkie języki komponentu) | Najmniejszy (tylko kod, bez treści)         |
| **Pierwsze ładowanie**     | Natychmiastowe (treść w paczce)               | Niewielkie opóźnienie (pobiera JSON)        |
| **Żądania sieciowe**       | 0 dodatkowych żądań                           | 1 żądanie na klucz słownika                 |
| **Tree shaking**           | Na poziomie komponentu                        | Komponent + locale                          |
| **Najlepsze zastosowanie** | Komponenty UI, małe aplikacje                 | Strony z dużą ilością tekstu, wiele języków |

## Przeanalizuj swoją paczkę

Bundle analyzer rysuje treemapę skompilowanego kodu. Pokazuje, które pliki JSON są ciężkie, które biblioteki zajmują najwięcej miejsca i gdzie podzielić kod.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite używa pod spodem Rollup. `rollup-plugin-visualizer` generuje interaktywny plik HTML z rozmiarem każdego modułu w grafie.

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

Dla projektów z App Router i Turbopack Next.js udostępnia wbudowany eksperymentalny analyzer, który nie wymaga dodatkowych zależności.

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

Jeśli budujesz Next.js z Webpack, użyj oficjalnego bundle analyzera, włączanego zmienną środowiskową podczas budowania.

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

Dla Create React App (ejected), Angulara lub własnych konfiguracji Webpack użyj standardowego `webpack-bundle-analyzer`.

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

## Często Zadawane Pytania

<FAQ>

<Question title="Jak zrobić tree-shaking plików JSON z tłumaczeniami?">

Bundler nie może usunąć nieużywanych kluczy z pliku JSON odczytywanego przez wyszukiwanie po stringach. Intlayer działa w czasie budowania: zastępuje każde wywołanie `useIntlayer('key')` importem tylko tego słownika, więc komponenty, których nie importujesz, nie wnoszą żadnej treści. Ustaw `build.purge: true`, aby usunąć także nieużywane pola, i `dictionary.importMode: 'dynamic'`, aby ładować jedno locale naraz.

</Question>

<Question title="Dlaczego nieużywane pola tłumaczeń nadal są w bundle po włączeniu purge?">

Sprawdź, czy patrzysz na build produkcyjny i czy `build.optimize` nie ma wartości `false`. W Next.js zainstaluj `@intlayer/swc` i użyj `withIntlayer`, a nie `withIntlayerSync`. Purge zachowuje też cały słownik, gdy pliku źródłowego nie da się sparsować albo gdy wynik `useIntlayer` jest przekazywany w sposób, którego analiza statyczna nie potrafi śledzić, na przykład rozsmarowywany do obiektu.

</Question>

<Question title="Jak sprawdzić, czy bundle zawiera niepotrzebne tłumaczenia?">

Zbuduj wersję produkcyjną, a potem otwórz analyzer bundle: `rollup-plugin-visualizer` dla Vite, `next experimental-analyze` dla Turbopack albo `@next/bundle-analyzer` i `webpack-bundle-analyzer` dla Webpack. Następnie wyszukaj w chunkach ładowanych przez jedną stronę zdanie z innej strony oraz tłumaczenie w innym języku. Znalezienie któregokolwiek oznacza, że treść wycieka.

</Question>

</FAQ>
