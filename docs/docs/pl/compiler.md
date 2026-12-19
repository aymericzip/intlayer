---
createdAt: 2025-09-09
updatedAt: 2026-12-19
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
    changes: 'Wyodrębnianie szablonów Angular i szablonów Pug w Vue, pomijanie `translate="no"`, obsługa plików Flow, nowa komenda `intlayer extract --check`'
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

**Intlayer Compiler** to potężne narzędzie zaprojektowane w celu automatyzacji procesu internacjonalizacji (i18n) w Twoich aplikacjach. Przeszukuje Twój kod źródłowy (JSX, TSX, Vue, Svelte) w poszukiwaniu deklaracji treści, wydobywa je i automatycznie generuje niezbędne pliki słowników. Pozwala to na utrzymanie treści współlokalnie z komponentami, podczas gdy Intlayer zajmuje się zarządzaniem i synchronizacją Twoich słowników.

## Dlaczego warto używać Intlayer Compiler?

- **Automation**: Eliminates manual copy-pasting of content into dictionaries.

- **Speed**: Zoptymalizowana ekstrakcja treści zapewniająca szybki proces budowania.

- **Developer Experience**: Trzymaj deklaracje zawartości tam, gdzie są używane, poprawiając łatwość utrzymania.

- **Automatyzacja**: Eliminuje ręczne kopiowanie i wklejanie treści do słowników.
- **Szybkość**: Optymalizowane wydobywanie treści zapewnia szybki proces budowania.
- **Doświadczenie programisty**: Zachowaj deklaracje treści dokładnie tam, gdzie są używane, co poprawia utrzymanie kodu.
- **Aktualizacje na żywo**: Obsługuje Hot Module Replacement (HMR) dla natychmiastowej informacji zwrotnej podczas budowania (build time) (build time) aplikacji.

Zobacz wpis na blogu [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md) dla głębszego porównania.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md)

## Dlaczego nie używać Intlayer Compiler?

Chociaż kompilator oferuje doskonałe doświadczenie "działa od razu", wprowadza również pewne kompromisy, o których powinieneś wiedzieć:

- **Niejednoznaczność heurystyczna**: Kompilator musi zgadywać, co jest treścią skierowaną do użytkownika, a co logiką aplikacji (np. `className="active"`, kody statusu, ID produktów). W złożonych bazach kodu może to prowadzić do fałszywych pozytywów lub pominiętych ciągów znaków, które wymagają ręcznych adnotacji i wyjątków.
- **Tylko statyczna ekstrakcja**: Ekstrakcja oparta na kompilatorze opiera się na analizie statycznej. Ciągi znaków, które istnieją tylko w czasie wykonywania (kody błędów API, pola CMS itp.), nie mogą być odkryte ani przetłumaczone przez sam kompilator, więc nadal potrzebujesz uzupełniającej strategii i18n czasu wykonywania.

- **Ekstrakcja tylko statyczna**: Ekstrakcja oparta na kompilatorze polega na analizie statycznej. Ciągi znaków, które istnieją tylko w czasie wykonywania (kody błędów API, pola CMS itp.), nie mogą być odkryte ani przetłumaczone przez sam kompilator, dlatego nadal potrzebujesz dodatkowej strategii i18n w czasie wykonywania.

Aby uzyskać głębsze porównanie architektoniczne, zobacz wpis na blogu [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md)

Jako alternatywę, aby zautomatyzować proces i18n przy zachowaniu pełnej kontroli nad treścią, Intlayer zapewnia również polecenie auto-ekstrakcji `intlayer extract` (zobacz [dokumentację CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)) lub polecenie `Intlayer: extract content to Dictionary` z rozszerzenia Intlayer VS Code (zobacz [dokumentację rozszerzenia VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)).

- [dokumentację CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)
- [dokumentację rozszerzenia VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)

## Użycie

> Najszybciej podłączysz kompilator przez `npx intlayer init --interactive`: gdy polecenie zapyta, jak deklarujesz treści, wybierz układ z plikami `.content` (wielojęzyczny lub per locale), a ustawi `compiler.output` za Ciebie. Zobacz [dokumentację polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md). W Next.js i Vite kompilator włącza się automatycznie, gdy ustawione jest `compiler.enabled` i skonfigurowana ścieżka `compiler.output`.

<Tabs>
 <Tab value='vite'>

### Vite

Dla aplikacji opartych na Vite (React, Vue, Svelte itp.) najprostszym sposobem użycia kompilatora jest wtyczka `vite-intlayer`.

#### Instalacja

```bash
npm install vite-intlayer
```

#### Konfiguracja

Zaktualizuj swój plik `vite.config.ts`, aby dołączyć wtyczkę `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Standalone plugin `intlayerCompiler()` jest nadal eksportowany dla zaawansowanych konfiguracji. Rejestrowanie go obok `intlayer()` jest bezpieczne, compiler deduplikuje się i uruchamia tylko raz.

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)

#### Wsparcie dla frameworków

Wtyczka Vite automatycznie wykrywa i obsługuje różne typy plików:

- **React / JSX / TSX**: Obsługiwane natywnie.

- **Vue**: Obsługiwany przez `vue-intlayer/compiler`, wchodzący w skład `vue-intlayer`.

- **Svelte**: Obsługiwany przez `svelte-intlayer/compiler`, wchodzący w skład `svelte-intlayer`.

- **Vue z Pug** (`<template lang="pug">`): odczytywany przez pakiet `pug`, który Twój projekt już instaluje, aby go skompilować.

Nie potrzeba żadnego dodatkowego pakietu: ekstraktory dla Vue i Svelte są zawarte w `vue-intlayer` i `svelte-intlayer`, które Twój projekt już ma zainstalowane.

 </Tab>
 <Tab value='nextjs'>

### Next.js

W Next.js kompilator działa jako loader bundlera, `next-intlayer/extractor-loader`. `withIntlayer` rejestruje go dla Ciebie **zarówno** w Turbopack, jak i w webpack, nie trzeba tworzyć pliku `babel.config.js`.

#### Instalacja

```bash
npm install @intlayer/babel
```

#### Konfiguracja

Nic do konfigurowania. Dopóki Twój `next.config.ts` przechodzi przez `withIntlayer`, instalacja `@intlayer/babel` wystarczy, aby loader został zarejestrowany:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Loader działa na plikach `.tsx` i `.jsx` przed `next-swc-loader`, dzięki czemu odczytuje oryginalny JSX. Zawartość zadeklarowana w Twoich komponentach jest wyodrębniana do plików `.content` i budowana w `.intlayer` podczas kompilacji pliku.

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

Ta konfiguracja zapewnia, że zawartość zadeklarowana w Twoich komponentach jest automatycznie wyodrębniana i używana do generowania słowników podczas procesu budowania.

 </Tab>
</Tabs>

### Własna konfiguracja

Aby dostosować zachowanie kompilatora, możesz zaktualizować plik `intlayer.config.ts` w katalogu głównym swojego projektu.

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * Wskazuje, czy kompilator powinien być włączony.
     * Ustaw na 'build-only', aby pominąć kompilator podczas programowania i przyspieszyć czas uruchamiania.
     */
    enabled: true,

    /**
     * Definiuje ścieżkę plików wyjściowych. Zastępuje `outputDir`.
     *
     * - Ścieżki zaczynające się od `./` są rozwiązywane względem katalogu komponentu.
     * - Ścieżki zaczynające się od `/` są rozwiązywane względem katalogu głównego projektu (`baseDir`).
     *
     * - Uwzględnienie zmiennej `{{locale}}` w ścieżce umożliwi generowanie słowników oddzielonych według języka.
     *
     * Przykłady:
     * ```ts
     * {
     *   // Utwórz wielojęzyczne pliki .content.ts obok komponentu
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Równoważne użycie szablonu ciągu znaków
     * }
     * ```
     *
     * ```ts
     * {
     *   // Utwórz scentralizowane pliki JSON według języka w katalogu głównym projektu
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Równoważne użycie szablonu ciągu znaków
     * }
     * ```
     *
     * Lista zmiennych:
     *   - `fileName`: Nazwa pliku.
     *   - `key`: Klucz zawartości.
     *   - `locale`: Język zawartości.
     *   - `extension`: Rozszerzenie pliku.
     *   - `componentFileName`: Nazwa pliku komponentu.
     *   - `componentExtension`: Rozszerzenie pliku komponentu.
     *   - `format`: Format słownika.
     *   - `componentFormat`: Format słownika komponentu.
     *   - `componentDirPath`: Ścieżka do katalogu komponentu.
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * Wskazuje, czy komponenty powinny być zapisywane po transformacji.
     * W ten sposób kompilator można uruchomić tylko raz, aby przetransformować aplikację, a następnie go usunąć.
     */
    saveComponents: false,

    /**
     * Wstaw tylko zawartość do wygenerowanego pliku. Przydatne dla wyjścia JSON i18next lub ICU MessageFormat na język.
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * Prefiks klucza słownika
     */
    dictionaryKeyPrefix: "", // Dodaj opcjonalny prefiks dla wyekstrahowanych kluczy słownika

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
````

### Odniesienie do konfiguracji kompilatora

Następujące właściwości można skonfigurować w bloku `compiler` pliku `intlayer.config.ts`:

- **enabled**:
  - _Typ_: `boolean | 'build-only'`
  - _Domyślny_: `true`
  - _Opis_: Wskazuje, czy kompilator powinien być włączony.

- **dictionaryKeyPrefix**:
  - _Typ_: `string`
  - _Domyślny_: `''`
  - _Opis_: Prefiks dla wyekstrahowanych kluczy słownika.

- **transformPattern**:
  - _Typ_: `string | string[]`
  - _Domyślny_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _Opis_: (Zdeprecjonowane: użyj `build.traversePattern` zamiast tego) Wzorce do przeszukiwania kodu w celu optymalizacji.

- **excludePattern**:
  - _Typ_: `string | string[]`
  - _Domyślny_: `['**/node_modules/**']`
  - _Opis_: (Zdeprecjonowane: użyj `build.traversePattern` zamiast tego) Wzorce do wykluczenia z optymalizacji.

- **output**:
  - _Typ_: `FilePathPattern`
  - _Domyślny_: `({ key }) => 'compiler/${key}.content.json'`
  - _Opis_: Definiuje ścieżkę plików wyjściowych. Zastępuje `outputDir`. Obsługuje zmienne dynamiczne, takie jak `{{locale}}`, `{{key}}`, `{{fileName}}`, `{{extension}}`, `{{format}}`, `{{dirPath}}`, `{{componentFileName}}`, `{{componentExtension}}`, `{{componentFormat}}`. Można ustawić jako ciąg znaków w formacie `'my/{{var}}/path'` lub jako funkcję.
  - _Uwaga_: Ścieżki `./**/*` są rozwiązywane względem komponentu. Ścieżki `/**/*` są rozwiązywane względem `baseDir` Intlayer.
  - _Uwaga_: Jeśli język jest zdefiniowany w ścieżce, słowniki będą generowane na język.
  - _Przykład_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _Typ_: `boolean`
  - _Domyślny_: `false`
  - _Opis_: Wskazuje, czy metadane powinny być zapisywane w pliku. Jeśli true, kompilator nie będzie zapisywał metadanych słowników (klucza, otoczki zawartości). Przydatne dla wyjść JSON i18next lub ICU MessageFormat na lokalizację.
  - _Uwaga_: Przydatne w przypadku korzystania z wtyczki `loadJSON`.
  - _Przykład_:
    Jeśli `true`:
    ```json
    {
      "key": "value"
    }
    ```
    Jeśli `false`:
    ```json
    {
      "key": "value",
      "content": {
        "key": "value"
      }
    }
    ```

- **saveComponents**:
  - _Typ_: `boolean`
  - _Domyślny_: `false`
  - _Opis_: Wskazuje, czy komponenty powinny być zapisywane po transformacji.

- **extractAttributes**:
  - _Typ_: `string[]`
  - _Domyślny_: `undefined`
  - _Opis_: Atrybuty wyodrębniane z każdego elementu, oprócz wbudowanych `title`, `description`, `placeholder`, `alt`, `aria-label` i `label`. Dotyczy komponentów React, Vue i Svelte.
  - _Przykład_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Typ_: `boolean`
  - _Domyślny_: `false`
  - _Opis_: Wyodrębnia także tekstowe propsy komponentów przypominające prozę, takie jak `<SettingsRow hint="Shown in the sidebar" />`.
  - _Uwaga_: Dotyczy tylko elementów zaczynających się wielką literą (`SettingsRow`, `Menu.Item`) oraz wartości składających się z co najmniej dwóch słów. Propsy identyfikatorów i stylów nigdy nie są wyodrębniane: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Typ_: `boolean`
  - _Domyślny_: `true`
  - _Opis_: Ponownie używa wyodrębnienia komponentu, gdy od ostatniego buildu nie zmienił się ani jego kod źródłowy, ani konfiguracja kompilatora, ani jego deklaracja treści, dzięki czemu kolejny build nie wyodrębnia ponownie tych samych komponentów. Wyniki są zapisywane w `.intlayer/cache/compiler`.
  - _Uwaga_: Edycja komponentu lub pliku treści, do którego został wyodrębniony, powoduje ponowne wyodrębnienie tylko tego komponentu. Ustaw `false`, aby wyodrębniać wszystkie komponenty przy każdym buildzie.

### Wyodrębniane atrybuty

W szablonach JSX, Vue i Svelte kompilator wyodrębnia wartość tekstową tych atrybutów z każdego elementu: `title`, `description`, `placeholder`, `alt`, `aria-label` i `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Dodaj kolejne atrybuty za pomocą `compiler.extractAttributes` lub pozwól kompilatorowi wybrać propsy Twoich komponentów przypominające prozę za pomocą `compiler.extractComponentProps`. Aby wykluczyć pojedynczą wartość ze słownika, oznacz ją dyrektywą `intlayer-ignore-next-line` (patrz niżej).

### Teksty zadeklarowane na poziomie modułu

Teksty zadeklarowane poza komponentem (stała, tablica konfiguracyjna) są odczytywane podczas ładowania modułu. Kompilator zamiast tego odczytuje ich słownik przy każdym dostępie, dzięki czemu podążają za zmianą języka:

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

Właściwości obiektów stają się getterami, a funkcje odczytują słownik w momencie wywołania. Wartość obliczona jednorazowo na poziomie modułu, taka jak `const LABEL = "Theme"` lub tekst wewnątrz tablicy, zachowuje język z tamtej chwili. Build wypisuje te teksty w ostrzeżeniu. Przenieś je do komponentu, funkcji lub właściwości obiektu, aby podążały za zmianą języka.

### Wykluczanie tekstów z ekstrakcji

Kompilator wyodrębnia każdy tekst, który wygląda na treść widoczną dla użytkownika, w tym pojedyncze słowa, takie jak `Save`, `Settings` czy `Counter`. Nie potrafi odróżnić etykiety od nazwy własnej lub nazwy marki, więc oznacz je dyrektywą w komentarzu:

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

[rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md) zapisuje te komentarze za Ciebie: każda linia z tekstem wpisanym na sztywno kończy się podpowiedzią `Extract · Ignore` w plikach React, Vue, Svelte i Angular.

- [rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)

Element oznaczony `translate="no"` zachowuje tekst i atrybuty bez zmian, w szablonach JSX, Vue, Svelte i Angular:

```html
<span translate="no">Intlayer</span>
```

Reguła ESLint `intlayer/no-raw-text` odczytuje te same dyrektywy, więc pominięte teksty nie są też zgłaszane.

### Uzupełnij brakujące tłumaczenia

Intlayer udostępnia narzędzie CLI, które pomaga uzupełnić brakujące tłumaczenia. Możesz użyć polecenia `intlayer`, aby przetestować i uzupełnić brakujące tłumaczenia w swoim kodzie.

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

Intlayer udostępnia narzędzie CLI do wyodrębniania treści z Twojego kodu. Możesz użyć polecenia `intlayer extract`, aby wyodrębnić treść ze swojego kodu.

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

W projekcie Angular `intlayer extract` przepisuje każdy komponent razem z jego szablonem, wbudowanym (`template`) lub w pliku `templateUrl`. Klasa czyta zawartość przez pole signal, `content = useIntlayer('key')`: szablon przez `content().title`, metody przez `this.content().title.value`. Pole tekstowe staje się getterem, aby podążać za lokalizacją; pole, które kod przypisuje ponownie, zachowuje tekst lokalizacji, w której powstało.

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
