---
createdAt: 2025-03-13
updatedAt: 2026-12-20
priority: 8
title: "Auto Fill: automatyczne tłumaczenie brakujących treści"
description: "Użyj auto fill w Intlayer, aby wygenerować brakujące tłumaczenia z locale źródłowego i zapisać je w odpowiednich plikach treści."
keywords:
  - Autouzupełnianie
  - Automatyzacja treści
  - Dynamiczna zawartość
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`dictionary.fill` zastąpione przez `fill` reguł treści. Pliki komunikatów (next-intl, i18next…) też są uzupełniane"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Zmiana nazwy `autoFill` na `fill` oraz aktualizacja zachowania"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Dodanie konfiguracji globalnej"
  - version: 6.0.0
    date: 2025-09-17
    changes: "Dodanie zmiennej `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Tłumaczenia plików deklaracji wypełniania zawartości

**Pliki deklaracji autouzupełniania** w Twoim CI to sposób na przyspieszenie procesu tworzenia oprogramowania.

## Zrozumienie zachowania

Polecenie `fill` zawiera dwa tryby:

- **Complete**: Automatycznie wypełnia całą brakującą treść dla każdej lokalizacji i edytuje bieżący plik lub inny plik, jeśli jest określony. To znaczy, tryb complete pominiesz tłumaczenie istniejącej treści, jeśli jest już przetłumaczona.
- **Review**: Automatycznie wypełnia **całą** treść dla każdej lokalizacji i generuje dla określonego pliku lub innego pliku, jeśli jest określony.

Polecenie fill będzie przetwarzać wszystkie pliki deklaracji treści lokalizacji. To znaczy, nie będzie przetwarzać zdalnej treści z Studio. Studio zawiera własne zarządzanie tłumaczeniami.
Pliki komunikatów odczytywane przez [reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) też są uzupełniane, we własnym formacie.

Nowo wygenerowane pliki zawierają instrukcję `filled` jako metadane słownika. Instrukcja ta będzie używana przez Intlayer do określenia, czy plik został automatycznie wypełniony, czy nie, i pominie ten plik z ponownego tłumaczenia, jeśli jest obecny.

Intlayer będzie również uwzględniać następującą instrukcję do automatycznego wypełniania:

- Z twojego pliku `.content.{ts|js|json}` → instrukcja `fill`
- Z pliku konfiguracyjnego `intlayer.config.ts` → `fill` reguły treści danego pliku
- Będzie domyślnie ustawiona na `true` w przeciwnym razie

W przypadku pliku deklaracji treści dla jednego locale każde inne locale jest zapisywane obok niego: z `example.en.content.ts` powstają `example.fr.content.json`, `example.es.content.json`…

## Domyślne zachowanie

Domyślnie `fill` jest ustawione globalnie na `true`, co oznacza, że Intlayer automatycznie wypełni wszystkie pliki zawartości i edytuje sam plik. To zachowanie można dostosować na kilka sposobów:

### Globalne opcje konfiguracji

1. **`fill: true` (domyślnie)** - Automatyczne wypełnianie wszystkich lokalizacji i edycja bieżącego pliku
2. **`fill: false`** - Wyłączenie autouzupełniania dla tego pliku zawartości
3. **`fill: "path/to/file"`** - Utworzenie/aktualizacja określonego pliku bez edycji bieżącego
4. **`fill: { [key in Locales]?: string }`** - Utworzenie/aktualizacja określonego pliku dla każdej lokalizacji

### Zmiany zachowania w wersji v7

W wersji 7 zachowanie polecenia `fill` zostało zaktualizowane:

- **`fill: true`** - Nadpisuje bieżący plik wypełnioną zawartością dla wszystkich lokalizacji
- **`fill: "path/to/file"`** - Wypełnia określony plik bez modyfikowania bieżącego pliku
- **`fill: false`** - Całkowicie wyłącza autouzupełnianie

Podczas używania opcji ścieżki do zapisu do innego pliku, mechanizm wypełniania działa na zasadzie relacji _master-slave_ między plikami deklaracji zawartości. Główny (master) plik służy jako źródło prawdy, a gdy zostanie zaktualizowany, Intlayer automatycznie zastosuje te zmiany do pochodnych (wypełnionych) plików deklaracji określonych przez ścieżkę.

### Dostosowanie dla poszczególnych lokalizacji

Możesz również dostosować zachowanie dla każdej lokalizacji, używając obiektu:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Zalecane, aby uniknąć błędu Property 'pl' is missing in type '{ en: string; xxx }' w funkcji t
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // Wypełnij i edytuj bieżący plik dla języka angielskiego
      fr: "./translations/fr.json", // Utwórz osobny plik dla języka francuskiego
      pl: false, // Wyłącz fill dla polskiego
    },
  },
};
```

To pozwala na różne zachowania wypełniania dla różnych lokalizacji w ramach tego samego projektu.

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "To jest przykład zawartości",
  },
} satisfies Dictionary;

export default exampleContent;
```

Oto [plik deklaracji zawartości dla poszczególnych lokalizacji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md) wykorzystujący instrukcję `fill`.

- [plik deklaracji zawartości dla poszczególnych lokalizacji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)

Następnie, gdy uruchomisz następujące polecenie:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer automatycznie wygeneruje pochodny plik deklaracji w `src/components/example/example.content.json`, wypełniając wszystkie lokalizacje, które nie zostały jeszcze zadeklarowane w głównym pliku.

```json5 fileName="src/components/example/example.content.json"
{
  "key": "example",
  "content": {
    "contentExample": {
      "nodeType": "translation",
      "translation": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
}
```

Następnie oba pliki deklaracji zostaną scalone w jeden słownik, dostępny za pomocą standardowego hooka `useIntlayer("example")` (react) / composable (vue).

## Konfiguracja globalna

To, gdzie trafiają tłumaczenia, ustawia się polem `fill` [reguł treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) w `intlayer.config.ts`. `fill: true` to wartość domyślna, a `fill: false` wyłącza fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // Wszystkie pliki .content: tłumaczenia zapisywane w innym pliku
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // Pliki komunikatów biblioteki: jeden plik na locale
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Źródło tylko do odczytu, tłumaczenia w innym folderze
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // Bez hiszpańskiego
      },
    },
  ],
};

export default config;
```

Tłumaczenia trafiają, w tej kolejności, do `fill` pliku treści, `fill` jego reguły, `content` reguły, jeśli zależy od `{{locale}}`, w przeciwnym razie do tego samego pliku.

## Format pliku automatycznie wypełnianego

Zalecanym formatem dla automatycznie wypełnianych plików deklaracji jest **JSON**, co pomaga uniknąć ograniczeń formatowania. Jednak Intlayer obsługuje również formaty `.ts`, `.js`, `.mjs`, `.cjs` oraz inne.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // Twoja zawartość
  },
};
```

To spowoduje wygenerowanie pliku pod ścieżką:

```
src/components/example/example.filled.content.ts
```

> Generowanie plików `.js`, `.ts` i podobnych działa w następujący sposób:
>
> - Jeśli plik już istnieje, Intlayer przeanalizuje go za pomocą AST (Abstract Syntax Tree), aby zlokalizować każde pole i wstawić brakujące tłumaczenia.
> - Jeśli plik nie istnieje, Intlayer wygeneruje go, używając domyślnego szablonu pliku deklaracji zawartości.

## Ścieżki bezwzględne

Pole `fill` obsługuje również ścieżki bezwzględne.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // Twoja zawartość
  },
};
```

To wygeneruje plik pod ścieżką:

```
/messages/example.content.json
```

## Automatyczne generowanie plików deklaracji zawartości dla poszczególnych lokalizacji

Pole `fill` obsługuje również generowanie plików deklaracji zawartości **dla poszczególnych lokalizacji**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // Twoja zawartość
  },
};
```

To wygeneruje dwa oddzielne pliki:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> W tym przypadku, jeśli obiekt nie zawiera wszystkich lokalizacji, Intlayer pomija generowanie pozostałych lokalizacji.

## Filtrowanie automatycznego wypełniania dla konkretnej lokalizacji

Użycie obiektu w polu `fill` pozwala na zastosowanie filtrów i generowanie tylko plików dla określonych lokalizacji.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Twoja zawartość
  },
};
```

To wygeneruje tylko plik z tłumaczeniem na język francuski.

## Zmienne ścieżek

Możesz używać zmiennych w ścieżce `fill`, aby dynamicznie rozwiązywać docelowe ścieżki dla generowanych plików.

**Dostępne zmienne:**

- `{{locale}}` – Kod lokalizacji (np. `fr`, `es`)
- `{{fileName}}` – Nazwa pliku (np. `index`)
- `{{key}}` – Klucz słownika (np. `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // Twoja zawartość
  },
};
```

To wygeneruje:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.content.json",
  content: {
    // Twoja zawartość
  },
};
```

To wygeneruje:

- `./index.content.json`
- `./index.content.json`
