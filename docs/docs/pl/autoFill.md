---
createdAt: 2025-03-13
updatedAt: 2026-12-26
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
    changes: "Dodanie konfiguracji globalnej. Dodanie zmiennej `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Tłumaczenia plików deklaracji wypełniania zawartości

Automatycznie uzupełniaj pliki deklaracji treści w CI, aby przyspieszyć pracę.

![Polecenie npx intlayer fill tłumaczące tytuł na angielski, francuski i hiszpański](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Zrozumienie zachowania

Polecenie `fill` ma dwa tryby, wybierane przez `--mode`:

- **Complete** (domyślny): wypełnia tylko brakującą treść każdej lokalizacji, w bieżącym pliku lub we wskazanym. Istniejące tłumaczenia są pomijane.
- **Review**: wypełnia **całą** treść każdej lokalizacji, w bieżącym pliku lub we wskazanym.

Polecenie `fill` przetwarza lokalne pliki deklaracji treści, a nie zdalną treść Studio, które samo zarządza swoimi tłumaczeniami.
Pliki komunikatów odczytywane przez [reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) też są uzupełniane, we własnym formacie.

Pliki wygenerowane obok deklaracji treści mają `filled` w metadanych słownika. Intlayer nie tłumaczy takiego pliku ponownie.

Intlayer odczytuje instrukcję autouzupełniania w tej kolejności:

- Z twojego pliku `.content.{ts|js|json}` → instrukcja `fill`
- Z pliku konfiguracyjnego `intlayer.config.ts` → `fill` reguły treści danego pliku
- Będzie domyślnie ustawiona na `true` w przeciwnym razie

W przypadku pliku deklaracji treści dla jednego locale każde inne locale jest zapisywane obok niego: z `example.en.content.ts` powstają `example.fr.content.json`, `example.es.content.json`…

## Domyślne zachowanie

`fill` ma domyślnie wartość `true`: `intlayer fill` zapisuje tłumaczenia w samym pliku treści, chyba że jego reguła treści kieruje je gdzie indziej. Można to zmienić:

### Globalne opcje konfiguracji

1. **`fill: true` (domyślnie)** - Automatyczne wypełnianie wszystkich lokalizacji i edycja bieżącego pliku
2. **`fill: false`** - Wyłączenie autouzupełniania dla tego pliku zawartości
3. **`fill: "./relative/path/to/file"`** - Zapis do tego pliku, ze ścieżką liczoną od bieżącego pliku, który pozostaje bez zmian
4. **`fill: "/absolute/path/to/file"`** - Zapis do tego pliku, ze ścieżką liczoną od katalogu głównego projektu (`baseDir` w `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - Zapis pod tę ścieżkę bezwzględną twojego systemu operacyjnego, wewnątrz projektu
6. **`fill: { [key in Locales]?: string }`** - Utworzenie/aktualizacja określonego pliku dla każdej lokalizacji

### Zmiany zachowania w wersji v7

W v7 `autoFill` zmieniono na `fill`, a jego zachowanie się zmieniło:

- **`fill: true`** - Nadpisuje bieżący plik wypełnioną zawartością dla wszystkich lokalizacji
- **`fill: "path/to/file"`** - Wypełnia określony plik bez modyfikowania bieżącego pliku
- **`fill: false`** - Całkowicie wyłącza autouzupełnianie

Przy użyciu ścieżki pliki deklaracji treści tworzą relację _master-slave_: główny (master) plik jest źródłem prawdy. Po jego aktualizacji uruchom `intlayer fill`, aby przenieść zmiany do pochodnych (wypełnionych) plików.

### Dostosowanie dla poszczególnych lokalizacji

Możesz również dostosować zachowanie dla każdej lokalizacji, używając obiektu:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Zalecane: zapobiega błędowi typu "Property 'pl' is missing" w t()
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

export default config;
```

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

Powyższy plik to [plik deklaracji treści dla jednej lokalizacji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md) używający instrukcji `fill`.

- [plik deklaracji zawartości dla poszczególnych lokalizacji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)

Uruchom:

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
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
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

Pole `fill` obsługuje również ścieżki bezwzględne, liczone od katalogu głównego projektu (`baseDir`).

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
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // Twoja zawartość
  },
};
```

To wygeneruje:

- `./index.fr.content.json`
- `./index.es.content.json`

## Często Zadawane Pytania

<FAQ>

<Question title="Czy Intlayer może automatycznie tłumaczyć pliki JSON next-intl lub i18next za pomocą AI?">

Tak. Zadeklaruj pliki za pomocą [reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md), a następnie uruchom `npx intlayer fill`. Polecenie zapisuje brakujące tłumaczenia w formacie biblioteki i zachowuje istniejące.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="Czy intlayer fill nadpisuje moje istniejące tłumaczenia?">

Domyślnie nie. Tryb `complete` uzupełnia tylko to, czego brakuje w każdym locale, i pomija istniejące tłumaczenia. Przekaż `--mode review`, gdy chcesz, aby AI ponownie przeszło przez całą treść każdego locale. Aby całkowicie chronić jeden plik, ustaw `fill: false` w jego deklaracji treści albo w regule treści, która obejmuje ten plik.

</Question>

<Question title="Dlaczego intlayer fill pomija jeden z moich plików treści?">

Sprawdź trzy rzeczy. Plik lub jego reguła treści może mieć `fill: false`. Plik wygenerowany przez poprzednie uruchomienie ma w metadanych `filled: true` i Intlayer nie tłumaczy go ponownie, więc edytuj plik źródłowy. Wreszcie polecenie czyta tylko lokalne pliki deklaracji: treść zarządzana w Studio ma własny proces tłumaczenia.

</Question>

</FAQ>
