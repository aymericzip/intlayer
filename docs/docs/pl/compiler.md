---
createdAt: 2025-09-09
updatedAt: 2026-12-26
priority: 8
title: Intlayer Compiler | Zautomatyzowane wydobywanie treści dla i18n
description: "Automatycznie wyodrębniaj treść z komponentów za pomocą kompilatora Intlayer, aby szybciej wdrażać i18n w Vite, Next.js i innych."
keywords:
  - Intlayer
  - Compiler
  - Internacjonalizacja
  - i18n
  - Automatyzacja
  - Wydobywanie
  - Szybkość
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Wybór miejsca wyodrębnionej treści za pomocą reguł treści. `compiler.output`, `compiler.noMetadata` i `compiler.dictionaryKeyPrefix` zostały zastąpione. Ekstrakcja działa bez ścieżki wyjściowej, a także do plików komunikatów next-intl, i18next, vue-i18n, react-intl lub Lingui. Wyodrębnianie szablonów Angular i szablonów Pug w Vue, pomijanie `translate="no"`, obsługa plików Flow, nowa komenda `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "Poprawka wskazówki dotyczącej konfiguracji kompilatora przez `intlayer init --interactive`"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Extract `description` by default, add `extractAttributes`, `extractComponentProps` and `cache`, document module-scope strings after a locale switch"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Aktualizacja opcji kompilatora, dodanie wsparcia dla FilePathPattern"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Aktualizacja opcji kompilatora"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Wydanie kompilatora"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: Zautomatyzowane wydobywanie treści dla i18n

<iframe title="Wszystko o i18n: kompletny przewodnik po internacjonalizacji stron" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Czym jest Intlayer Compiler?

**Intlayer Compiler** automatyzuje internacjonalizację (i18n). Skanuje kod źródłowy (JSX, TSX, JS, TS, Vue, Svelte, Astro oraz szablony Angular przez `intlayer extract`), wyodrębnia treści i generuje pliki słowników. Treści pozostają obok komponentów, a Intlayer utrzymuje słowniki zsynchronizowane.

![Intlayer Compiler zamienia tekst z Home.tsx w plik home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Dlaczego warto używać Intlayer Compiler?

- **Automatyzacja**: Eliminuje ręczne kopiowanie i wklejanie treści do słowników.
- **Szybkość**: Optymalizowane wydobywanie treści zapewnia szybki proces budowania.
- **Doświadczenie programisty**: Zachowaj deklaracje treści dokładnie tam, gdzie są używane, co poprawia utrzymanie kodu.
- **Aktualizacje na żywo**: podłącza się do Hot Module Replacement (HMR), więc edytowany komponent jest ponownie wyodrębniany w trakcie developmentu.

Zobacz wpis na blogu [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md) dla głębszego porównania.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md)

## Dlaczego nie używać Intlayer Compiler?

Kompilator działa od razu, ale wiąże się z kompromisami:

- **Niejednoznaczność heurystyczna**: kompilator musi zgadywać, co jest treścią widoczną dla użytkownika, a co logiką aplikacji (`className="active"`, kody statusów, ID produktów). W złożonym codebase spodziewaj się false positives lub pominiętych stringów, które naprawia się adnotacjami i wyjątkami.
- **Tylko statyczna ekstrakcja**: ekstrakcja opiera się na analizie statycznej. Stringów istniejących tylko w runtime (kody błędów API, pola CMS itp.) nie da się wykryć ani przetłumaczyć, więc nadal potrzebujesz dla nich strategii i18n w runtime.

Aby uzyskać głębsze porównanie architektoniczne, zobacz wpis na blogu [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md)

Aby zautomatyzować i18n i zachować pełną kontrolę nad treściami, możesz zamiast tego uruchomić polecenie `intlayer extract` (zobacz [dokumentację CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)) lub polecenie `Intlayer: extract content to Dictionary` z rozszerzenia Intlayer dla VS Code (zobacz [dokumentację rozszerzenia VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)).

- [dokumentację CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)
- [dokumentację rozszerzenia VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)

## Użycie

> Najszybciej podłączysz kompilator poleceniem `npx intlayer init --interactive`: gdy zapyta, jak deklarujesz treść, wybierz układ, a zapisze odpowiednią regułę treści. Zobacz [opis polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md). W Next.js i Vite kompilator jest aktywny, gdy tylko ustawisz `compiler.enabled`. Bez reguły wyodrębniona treść trafia do `./{{fileName}}.content.ts` obok każdego komponentu.

<Tabs>
 <Tab value='vite'>

### Vite

W aplikacjach Vite (React, Vue, Svelte itd.) kompilator jest częścią pluginu `intlayer()` z `vite-intlayer`. Nie trzeba rejestrować osobnego pluginu.

#### Instalacja

```bash
npm install vite-intlayer
```

#### Konfiguracja

Plugin `intlayer()` zawiera już kompilator. Jest aktywny, gdy tylko w `intlayer.config.ts` ustawisz `compiler.enabled` (zobacz [Własna konfiguracja](#własna-konfiguracja) poniżej):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Standalone plugin `intlayerCompiler()` jest nadal eksportowany dla zaawansowanych konfiguracji. Rejestrowanie go obok `intlayer()` jest bezpieczne, compiler deduplikuje się i uruchamia tylko raz.

Pełny samouczek: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)

#### Wsparcie dla frameworków

Wtyczka Vite automatycznie wykrywa i obsługuje różne typy plików:

- **React / JSX / TSX**: Obsługiwane natywnie.

- **Vue**: Obsługiwany przez `@intlayer/vue-compiler`, wchodzący w skład `vue-intlayer`.

- **Svelte**: Obsługiwany przez `@intlayer/svelte-compiler`, wchodzący w skład `svelte-intlayer`.

- **Vue z Pug** (`<template lang="pug">`): odczytywany przez pakiet `pug`, który Twój projekt już instaluje, aby go skompilować.

Żaden dodatkowy pakiet nie jest potrzebny: oba ekstraktory są dostarczane z już zainstalowanym pakietem frameworka.

 </Tab>
 <Tab value='nextjs'>

### Next.js

W Next.js kompilator działa jako loader bundlera, `next-intlayer/extractor-loader`. `withIntlayer` rejestruje go **zarówno** w Turbopack, jak i w webpack, więc nie trzeba pisać `babel.config.js`.

#### Instalacja

```bash
npm install @intlayer/babel
```

#### Konfiguracja

Zainstaluj `@intlayer/babel` i opakuj `next.config.ts` w `withIntlayer`, który wtedy zarejestruje loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Loader działa na plikach `.tsx`, `.jsx` i `.js` (z Turbopack przed Next.js 16 tylko `.tsx` i `.jsx`), nie na `.ts`. Uruchamia się przed `next-swc-loader`, więc czyta oryginalny JSX. Podczas kompilacji każdego pliku jego treści są wyodrębniane do plików `.content` i budowane do `.intlayer`.

</Tab>

 <Tab value="Babel">

### Babel

Dla Next.js lub innych aplikacji opartych na Webpack z użyciem Babel, możesz skonfigurować kompilator za pomocą wtyczki `@intlayer/babel`.

#### Instalacja

```bash
npm install @intlayer/babel
```

#### Konfiguracja

Zaktualizuj swój plik `babel.config.js` (lub `babel.config.json`), aby uwzględnić wtyczkę ekstrakcji. Udostępniamy pomocniczą funkcję `getExtractPluginOptions`, która automatycznie ładuje Twoją konfigurację Intlayer.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Wyodrębnij zawartość z komponentów do słowników
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Optymalizuj importy, zastępując useIntlayer bezpośrednimi importami słowników
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

Treści komponentów są następnie wyodrębniane do słowników podczas builda.

 </Tab>
</Tabs>

### Własna konfiguracja

Aby dostosować działanie kompilatora, zaktualizuj plik `intlayer.config.ts` w katalogu głównym projektu. To, gdzie trafia treść każdego komponentu, jego klucz słownika i format docelowy, ustawiasz za pomocą [reguł treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md). Uruchom `npx intlayer config explain <component>`, aby zobaczyć regułę zastosowaną do komponentu.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Gdzie zapisywana jest wyodrębniona treść: wygrywa najbardziej precyzyjny glob `code`.
   * Bez reguły: `./{{fileName}}.content.ts` obok każdego komponentu.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Strony trafiają do plików komunikatów next-intl, jeden klucz na komponent
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * Wskazuje, czy kompilator powinien być włączony.
     * Ustaw na 'build-only', aby pominąć kompilator podczas programowania i przyspieszyć czas uruchamiania.
     */
    enabled: true,

    /**
     * Wskazuje, czy komponenty powinny być zapisywane po transformacji.
     * W ten sposób kompilator można uruchomić tylko raz, aby przetransformować aplikację, a następnie go usunąć.
     */
    saveComponents: false,

    /**
     * Atrybuty wyodrębniane z każdego elementu, oprócz wbudowanych
     * `title`, `description`, `placeholder`, `alt`, `aria-label` i `label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Wyodrębnia także tekstowe propsy komponentów przypominające prozę
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Ponownie używaj wyodrębnienia niezmienionych komponentów między buildami.
     */
    cache: true,
  },
};

export default config;
```

### Odniesienie do konfiguracji kompilatora

Ustaw te opcje w bloku `compiler` pliku `intlayer.config.ts`:

- **enabled**:
  - _Typ_: `boolean | 'build-only'`
  - _Domyślny_: `false`
  - _Opis_: Wskazuje, czy kompilator powinien być włączony.

- **saveComponents**:
  - _Typ_: `boolean`
  - _Domyślny_: `false`
  - _Opis_: Wskazuje, czy komponenty powinny być zapisywane po transformacji.
    - Gdy `true`, kompilator przepisuje plik komponentu na dysku. Zmiana jest trwała, więc potem możesz usunąć kompilator.
    - Gdy `false`, wstrzykuje wywołanie `useIntlayer()` tylko do wyniku builda, w pamięci. Pliki źródłowe pozostają nienaruszone.

- **extractAttributes**:
  - _Typ_: `string[]`
  - _Domyślny_: `undefined`
  - _Opis_: atrybuty wyodrębniane z każdego elementu, oprócz wbudowanych `title`, `description`, `placeholder`, `alt`, `aria-label` i `label`. Dotyczy komponentów React, Vue, Svelte i Angular.
  - _Przykład_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Typ_: `boolean`
  - _Domyślny_: `false`
  - _Opis_: Wyodrębnia także tekstowe propsy komponentów przypominające prozę, takie jak `<SettingsRow hint="Shown in the sidebar" />`.
  - _Uwaga_: Dotyczy tylko elementów zaczynających się wielką literą (`SettingsRow`, `Menu.Item`) oraz wartości składających się z co najmniej dwóch słów. Propsy identyfikatorów i stylów nigdy nie są wyodrębniane: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Typ_: `boolean`
  - _Domyślny_: `true`
  - _Opis_: ponownie używa ekstrakcji komponentu, jeśli jego kod źródłowy, konfiguracja kompilatora i deklaracja treści nie zmieniły się od ostatniego builda. Wyniki są przechowywane w `.intlayer/cache/compiler`.
  - _Uwaga_: Edycja komponentu lub pliku treści, do którego został wyodrębniony, powoduje ponowne wyodrębnienie tylko tego komponentu. Ustaw `false`, aby wyodrębniać wszystkie komponenty przy każdym buildzie.

### Wyodrębniane atrybuty

W szablonach JSX, Vue, Svelte i Angular kompilator wyodrębnia wartość tekstową tych atrybutów z każdego elementu: `title`, `description`, `placeholder`, `alt`, `aria-label` i `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Dodaj kolejne atrybuty za pomocą `compiler.extractAttributes` lub pozwól kompilatorowi wybrać propsy Twoich komponentów przypominające prozę za pomocą `compiler.extractComponentProps`. Aby wykluczyć pojedynczą wartość ze słownika, oznacz ją dyrektywą `intlayer-ignore-next-line` (patrz niżej).

### Teksty zadeklarowane na poziomie modułu

Stringi zadeklarowane poza komponentem (stała, tablica konfiguracji) są odczytywane raz, przy ładowaniu modułu. Dlatego kompilator odczytuje ich słownik przy każdym dostępie i reagują na zmianę locale:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Skompilowane do:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

Właściwości obiektów stają się getterami, a funkcje czytają słownik przy wywołaniu. Wartość obliczona raz na poziomie modułu (`const LABEL = "Theme"` lub string w tablicy) zachowuje locale z tamtej chwili, a build wymienia ją w ostrzeżeniu. Przenieś ją do komponentu, funkcji lub właściwości obiektu, aby reagowała na locale.

### Wykluczanie tekstów z ekstrakcji

Kompilator wyodrębnia każdy string, który wygląda na tekst dla użytkownika, nawet pojedyncze słowa (`Save`, `Settings`, `Counter`). Nie odróżni etykiety od nazwy własnej czy marki, więc oznacz je dyrektywą w komentarzu:

- `intlayer-ignore-next-line`: pomija teksty z następnej linii. Umieszczona nad elementem JSX, Vue lub Svelte pomija też tekst i atrybuty elementu.
- `intlayer-ignore-line`: pomija teksty z własnej linii.
- `intlayer-ignore-file`: pomija cały plik. Umieść ją na początku pliku.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

W szablonach Vue, Svelte i Angular użyj komentarza HTML: `<!-- intlayer-ignore-next-line -->`. W szablonie Pug użyj `//- intlayer-ignore-next-line`.

[Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md) dopisuje te komentarze za Ciebie: w plikach React, Vue, Svelte i Angular każda linia z zahardkodowanym tekstem kończy się `Extract · Ignore` (`Ignore` pojawia się, gdy kompilator jest włączony).

- [rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)

Element oznaczony `translate="no"` zachowuje tekst i atrybuty bez zmian, w szablonach JSX, Vue, Svelte i Angular:

```html
<span translate="no">Intlayer</span>
```

Reguła ESLint `intlayer/no-raw-text` odczytuje te same dyrektywy, więc pominięte teksty nie są też zgłaszane.

### Uzupełnij brakujące tłumaczenia

Za pomocą CLI znajdź brakujące tłumaczenia, a potem je uzupełnij:

```bash packageManager="npm"
npx intlayer test         # Sprawdź, czy brakuje tłumaczeń
```

```bash packageManager="yarn"
yarn intlayer test         # Sprawdź, czy brakuje tłumaczeń
```

```bash packageManager="pnpm"
pnpm intlayer test         # Sprawdź, czy brakuje tłumaczeń
```

```bash packageManager="bun"
bun x intlayer test         # Sprawdź, czy brakuje tłumaczeń
```

```bash packageManager="npm"
npx intlayer fill         # Uzupełnij brakujące tłumaczenia
```

```bash packageManager="yarn"
yarn intlayer fill         # Uzupełnij brakujące tłumaczenia
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Uzupełnij brakujące tłumaczenia
```

```bash packageManager="bun"
bun x intlayer fill         # Uzupełnij brakujące tłumaczenia
```

### Ekstrakcja

Aby wyodrębnić treści z kodu, uruchom:

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

W projekcie Angular `intlayer extract` przepisuje każdy komponent wraz z szablonem, inline (`template`) lub w pliku `templateUrl`. Klasa czyta treści przez pole signal, `content = useIntlayer('key')`: `content().title` w szablonie, `this.content().title.value` w metodach. Pole tekstowe staje się getterem, aby reagować na locale; pole przypisywane przez kod zachowuje locale, z którym zostało zbudowane.

### Sprawdzanie w CI

`intlayer extract --check` wyodrębnia wszystkie komponenty w pamięci i niczego nie zapisuje. Kończy się kodem 1, gdy tekstu brakuje w jego słowniku (wyodrębnianie przy buildzie) lub gdy komponent nadal zawiera tekst do wyodrębnienia (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> Więcej szczegółów znajdziesz w [dokumentacji CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)

- [dokumentacji CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Jak automatycznie wyciągnąć zahardkodowane stringi do plików tłumaczeń?">

Uruchom `npx intlayer extract`, aby jednorazowo przenieść tekst komponentów do plików treści. Aby robić to przy każdym buildzie, ustaw `compiler.enabled: true` w `intlayer.config.ts`: w Vite ekstrakcję obsługuje wtedy plugin `intlayer()`, a w Next.js `withIntlayer`, po zainstalowaniu `@intlayer/babel`. Domyślnie każdy komponent dostaje obok siebie plik `.content.ts`.

</Question>

<Question title="Dlaczego Intlayer Compiler nie wyciąga części zahardkodowanego tekstu?">

Ekstrakcja opiera się na analizie statycznej, więc tekstu istniejącego tylko w runtime, na przykład komunikatu błędu z API, nie da się znaleźć. Niestandardowy atrybut wymaga `compiler.extractAttributes`, a tekst przekazywany jako prop komponentu może wymagać `compiler.extractComponentProps`. Sprawdź też `translate="no"` lub komentarz `intlayer-ignore`. W Next.js loader nie przetwarza plików `.ts`.

</Question>

<Question title="Czy Intlayer Compiler tłumaczy moją treść?">

Ekstrakcja i tłumaczenie to dwa kroki. Compiler przenosi tekst do słowników w języku, w którym go napisałeś. Aby dodać pozostałe locales, uruchom `npx intlayer test`, by wyświetlić brakujące tłumaczenia, a potem [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md), by przetłumaczyć je przez AI. Wygenerowane tłumaczenia sprawdzaj jak każdą inną zmianę w kodzie.

</Question>

<Question title="Czy Intlayer Compiler może zapisywać do plików JSON next-intl lub i18next?">

Tak. Reguła treści z `format` kieruje wyciągnięty tekst do plików komunikatów next-intl, i18next, vue-i18n, react-intl lub Lingui zamiast do plików `.content.ts`. Komponenty dopasowujesz globem `code`, więc w części aplikacji możesz zachować obecny układ plików. Zobacz [reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md).

</Question>

</FAQ>
