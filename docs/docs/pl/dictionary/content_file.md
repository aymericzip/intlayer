---
createdAt: 2025-02-07
updatedAt: 2026-12-22
priority: 8
title: "Pliki deklaracji treści (.content.ts)"
description: "Deklaruj wielojęzyczne treści w plikach .content obok komponentów: obsługiwane formaty, rozszerzenia plików i sposób, w jaki Intlayer je wykrywa."
keywords:
  - Plik z Treścią
  - Dokumentacja
  - Intlayer
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Dokumentacja składni `$` węzłów treści w plikach JSON i YAML"
  - version: 9.9.0
    date: 2026-11-25
    changes: "Link do przewodnika po walidacji schematem"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Wprowadzono treść opartą na wyborze (select)"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Dodano obsługę formatów plików YAML i Markdown"
  - version: 8.9.0
    date: 2026-05-12
    changes: "Add `plural` content node type"
  - version: 8.0.0
    date: 2026-01-28
    changes: "Dodano typ węzła zawartości `html`. Rename `live` import mode to `fetch` to better describe the underlying mechanism. Dodano opcje słownika `location` i `schema`"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Dodano obsługę formatów ICU i i18next"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Zmiana nazwy `autoFill` na `fill`"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Dodano dokumentację pól"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Plik z Treścią

<iframe title="i18n, Markdown, JSON… jedno rozwiązanie do zarządzania wszystkim | Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/1VHgSY_j9_I?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Czym jest Plik z Treścią?

Plik z treścią w Intlayer to plik zawierający definicje słowników.
Te pliki deklarują tekstową zawartość Twojej aplikacji, tłumaczenia oraz zasoby.
Pliki z treścią są przetwarzane przez Intlayer w celu wygenerowania słowników.

Słowniki będą ostatecznym wynikiem, który Twoja aplikacja zaimportuje za pomocą hooka `useIntlayer`.

### Kluczowe Pojęcia

#### Słownik

Słownik to uporządkowany zbiór treści zorganizowany według kluczy. Każdy słownik zawiera:

- **Key**: Unikalny identyfikator słownika
- **Content**: Rzeczywiste wartości treści (tekst, liczby, obiekty itp.)
- **Metadata**: Dodatkowe informacje, takie jak tytuł, opis, tagi itp.

#### Plik z Treścią

Przykład pliku z treścią:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: never;
  htmlContent: never;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Hello World",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "French content",
      es: "Spanish content",
    }),
    quantityContent: enu({
      "<-1": "Mniej niż minus jeden samochód",
      "-1": "Minus jeden samochód",
      "0": "Brak samochodów",
      "1": "Jeden samochód",
      ">5": "Kilka samochodów",
      ">19": "Wiele samochodów",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "Walidacja jest włączona",
      false: "Walidacja jest wyłączona",
    }),
    selectContent: select({
      draft: "Ten wpis jest szkicem",
      published: "Ten wpis jest opublikowany",
      fallback: "Nieznany status",
    }),
    genderContent: gender({
      male: "On jest programistą",
      female: "Ona jest programistką",
      fallback: "Oni są programistami",
    }),
    insertionContent: insert("Witaj {{name}}!"),
    nestedContent: nest(
      "navbar", // Klucz słownika do zagnieżdżenia
      "login.button" // [Opcjonalnie] Ścieżka do zawartości do zagnieżdżenia
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# Przykład Markdown"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * Dostępne tylko przy użyciu `react-intlayer` lub `next-intlayer`
     */
    jsxContent: <h1>Mój tytuł</h1>,
  },
} satisfies Dictionary<Content>; // [opcjonalnie] Dictionary jest generyczny i pozwala na wzmocnienie formatowania słownika
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "Witaj świecie",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "French content",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "Brak samochodów",
        "1": "Jeden samochód",
        "<-1": "Mniej niż minus jeden samochód",
        "-1": "Minus jeden samochód",
        ">5": "Kilka samochodów",
        ">19": "Wiele samochodów",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "Walidacja jest włączona",
        "false": "Walidacja jest wyłączona",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "Ten wpis jest szkicem",
        "published": "Ten wpis jest opublikowany",
        "fallback": "Nieznany status",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "On jest programistą",
        "female": "Ona jest programistką",
        "fallback": "Oni są programistami",
      },
    },
    "insertionContent": { "$insert": "Witaj {{name}}!" },
    "nestedContent": { "$nest": "app" },
    "markdownContent": { "$md": "# Przykład Markdown" },
    "htmlContent": { "$html": "<p>Hello <strong>World</strong></p>" },
    "fileContent": { "$file": "./path/to/file.txt" },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["Mój tytuł"],
      },
    },
  },
}
```

#### Węzły treści

Węzły treści są podstawowymi elementami zawartości słownika. Mogą to być:

- **Wartości prymitywne**: łańcuchy znaków, liczby, wartości logiczne, null, undefined
- **Węzły typowane**: Specjalne typy zawartości, takie jak tłumaczenia, warunki, markdown itp.
- **Funkcje**: Dynamiczna zawartość, która może być oceniana w czasie wykonywania [zobacz Pobieranie funkcji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/function_fetching.md)
- **Plural Content**: See Plural Content [See Plural Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md)
- **Zagnieżdżona zawartość**: Odwołania do innych słowników

#### Typy zawartości

Intlayer obsługuje różne typy zawartości poprzez węzły typowane:

- **Zawartość tłumaczenia**: Wielojęzyczny tekst z wartościami specyficznymi dla lokalizacji [zobacz Zawartość tłumaczenia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/translation.md)
- **Zawartość warunkowa**: Zawartość warunkowa oparta na wyrażeniach logicznych [zobacz Zawartość warunkową](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/condition.md)
- **Zawartość enumeracji**: Zawartość zmieniająca się w zależności od wartości enumerowanych [zobacz Zawartość enumeracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/enumeration.md)
- **Zawartość wstawiania**: Zawartość, którą można wstawić do innej zawartości [zobacz Zawartość wstawiania](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/insertion.md)
- **Zawartość Markdown**: Zawartość tekstu sformatowanego w formacie Markdown [zobacz Zawartość Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md)
- **Zawartość HTML**: Zawartość HTML z opcjonalnymi niestandardowymi komponentami [zobacz Zawartość HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/html.md)
- **Zagnieżdżona zawartość**: Odwołania do innych słowników [zobacz Zagnieżdżoną zawartość](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/nesting.md)
- **Zawartość zależna od płci**: Zawartość zmieniająca się w zależności od płci [zobacz Zawartość zależną od płci](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/gender.md)
- **Treść Oparta na Wyborze**: Treść zmieniająca się w zależności od dowolnej wartości znakowej [zobacz Treść Opartą na Wyborze](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/select.md)
- **Zawartość plikowa**: Odwołania do plików zewnętrznych [zobacz Zawartość plikową](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/file.md)

## Struktura słownika

Słownik w Intlayer jest definiowany przez typ `Dictionary` i zawiera kilka właściwości, które kontrolują jego zachowanie:

### Wymagane właściwości

#### `key` (string)

Identyfikator słownika. Jeśli wiele słowników ma ten sam klucz, Intlayer automatycznie je połączy.

> Używaj konwencji nazewnictwa kebab-case (np. `"about-page-meta"`).

#### Content (string | number | boolean | object | array | function)

Właściwość `content` zawiera rzeczywiste dane słownika i obsługuje:

- **Wartości prymitywne**: łańcuchy znaków, liczby, wartości logiczne, null, undefined
- **Typowane węzły**: Specjalne typy zawartości wykorzystujące funkcje pomocnicze Intlayer
- **Zagnieżdżone obiekty**: Złożone struktury danych
- **Tablice**: Kolekcje zawartości
- **Funkcje**: Dynamiczna ewaluacja zawartości

### Właściwości opcjonalne

#### `title` (string)

Czytelny dla człowieka tytuł słownika, który pomaga go zidentyfikować w edytorach i systemach CMS. Jest to szczególnie przydatne podczas zarządzania dużą liczbą słowników lub pracy z interfejsami do zarządzania treścią.

**Przykład:**

```typescript
{
  key: "about-page-meta",
  title: "Metadane strony O nas",
  content: { /* ... */ }
}
```

#### `description` (string)

Szczegółowy opis wyjaśniający cel słownika, zasady jego użycia oraz wszelkie specjalne uwagi. Ten opis jest również wykorzystywany jako kontekst dla generowania tłumaczeń wspomaganych przez AI, co jest cenne dla utrzymania jakości i spójności tłumaczeń.

**Przykład:**

```typescript
{
  key: "about-page-meta",
  description: [
    "Ten słownik zarządza metadanymi strony O nas",
    "Rozważ dobre praktyki SEO:",
    "- Tytuł powinien mieć od 50 do 60 znaków",
    "- Opis powinien mieć od 150 do 160 znaków",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

Tablica łańcuchów znaków służąca do kategoryzacji i organizacji słowników. Tagi dostarczają dodatkowego kontekstu i mogą być używane do filtrowania, wyszukiwania lub organizowania słowników w edytorach i systemach CMS.

**Przykład:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Określa formatter do użycia dla zawartości słownika. Pozwala to na używanie różnych składni formatowania wiadomości.

- `'intlayer'`: Domyślny formatter Intlayer.
- `'icu'`: Używa formatowania wiadomości ICU.
- `'i18next'`: Używa formatowania wiadomości i18next.

**Przykład:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

Przekształca słownik w słownik per-lokalizacyjny, gdzie każde pole zadeklarowane w zawartości zostanie automatycznie przekształcone w węzeł tłumaczenia. Gdy ta właściwość jest ustawiona:

- Słownik jest traktowany jako słownik dla pojedynczego języka
- Każde pole staje się węzłem tłumaczenia dla tego konkretnego języka
- Nie należy używać węzłów tłumaczenia (`t()`) w zawartości podczas korzystania z tej właściwości
- Jeśli właściwość jest pominięta, słownik będzie traktowany jako wielojęzyczny

> Zobacz [Deklarację zawartości per-locale w Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md) po więcej informacji.

- [Deklarację zawartości per-locale w Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)

**Przykład:**

```jsonc
// Słownik per-locale
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // To staje się węzłem tłumaczenia dla 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

Nazwa schematu zadeklarowanego w polu `schemas` konfiguracji Intlayer. Jeśli jest ustawiona, zawartość jest walidowana tym schematem dla każdej lokalizacji podczas builda i typowana na jego podstawie w edytorze. Zobacz [Walidacja słowników za pomocą schematów](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/schema.md).

**Przykład:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('local' | 'remote' | 'hybrid' | string)

Wskazuje lokalizację słownika i kontroluje sposób synchronizacji z CMS:

- `'local'`: Słownik jest zarządzany tylko lokalnie. Nie zostanie wysłany do zdalnego CMS. Użyj tego dla treści, które powinny pozostać w twojej bazie kodu.
- `'remote'`: Słownik jest zarządzany tylko zdalnie. Po wysłaniu do CMS zostanie odłączony od pliku lokalnego. W momencie ładowania treści zdalny słownik zostanie pobrany z CMS. Plik `.content` z lokalizacją `remote` zostanie zignorowany po początkowym wysłaniu.
- `'hybrid'`: Słownik jest zarządzany zarówno lokalnie, jak i zdalnie. Po wysłaniu do CMS pozostanie zsynchronizowany, zmiany z pliku lokalnego są wysyłane do CMS, a zmiany zdalne mogą być pobrane z powrotem do pliku lokalnego.
- `string` (np. `'plugin'`): Słownik jest zarządzany przez wtyczkę lub niestandardowe źródło. Gdy spróbujesz go wysłać, system zapyta cię, co zrobić.

**Przykład:**

```typescript
{
  key: "about-page",
  location: "local", // Treść pozostaje tylko w twojej bazie kodu
  content: {
    title: "About Us"
  }
}
```

#### `fill` (Fill)

Instrukcje dotyczące automatycznego wypełniania zawartości słownika z zewnętrznych źródeł. Można to skonfigurować globalnie w `intlayer.config.ts` lub dla poszczególnych słowników. Obsługuje wiele formatów:

- **`true`**: Włącz wypełnianie dla wszystkich lokalizacji
- **`false`**: Wyłącz wypełnianie dla wszystkich lokalizacji
- **`string`**: Ścieżka do pojedynczego pliku lub szablon z zmiennymi
- **`object`**: Ścieżki do plików dla poszczególnych lokalizacji

**Przykłady:**

```jsonc
// Wyłącz wypełnianie
{
  "fill": false
}
// Pojedynczy plik
{
  "fill": "./translations/aboutPage.content.json"
}
// Szablon ze zmiennymi
{
  "fill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Szczegółowa konfiguracja per-locale
{
  "fill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
  "es": "./translations/es/aboutPage.content.json"
  }
}
```

**Dostępne zmienne:**

- `{{locale}}` – Kod lokalizacji (np. `fr`, `es`)
- `{{fileName}}` – Nazwa pliku (np. `example`)
- `{{key}}` – Klucz słownika (np. `example`)

> Zobacz [Konfiguracja automatycznego wypełniania w Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/autoFill.md) po więcej informacji.

- [Konfiguracja automatycznego wypełniania w Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/autoFill.md)

##### `priority` (number)

Wskazuje priorytet słownika do rozwiązywania konfliktów. Gdy wiele słowników zawiera ten sam klucz, słownik z najwyższym numerem priorytetu nadpisze pozostałe. Jest to przydatne do zarządzania hierarchią treści i nadpisaniami.

**Przykład:**

```typescript
// Słownik bazowy
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Welcome!" }
}

// Słownik nadpisujący
{
  key: "welcome-message",
  priority: 10,
  content: { message: "Witamy w naszej usłudze premium!" }
}
// To nadpisze słownik bazowy
```

#### `item` (liczba)

Używane w połączeniu z Kolekcjami (Collections), to pole definiuje pozycję elementu w kolekcji. Pozwala na budowanie uporządkowanych kolekcji zlokalizowanych elementów wybieralnych za pomocą indeksu w czasie wykonywania.

- [Kolekcje](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/collections.md)

**Przykład:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

> Zobacz [Kolekcje](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/collections.md) po więcej informacji.

- [Kolekcje](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/collections.md)

#### `variant` (string)

Używane w połączeniu z Wariantami (Variants), to pole definiuje nazwane alternatywy treści. Pozwala na przełączanie się między różnymi wariantami tego samego klucza słownika w czasie wykonywania bez zmian w kodzie (np. w przypadku testów A/B, banerów sezonowych). Jeśli nie zostanie podane, jest traktowane jako wariant domyślny.

- [Warianty](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/variants.md)

**Przykład:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

> Zobacz [Warianty](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/variants.md) po więcej informacji.

- [Warianty](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/variants.md)

### Właściwości CMS

#### `version` (string)

Identyfikator wersji dla zdalnych słowników. Pomaga śledzić, która wersja słownika jest aktualnie używana, co jest szczególnie przydatne podczas pracy z zdalnymi systemami zarządzania treścią.

#### `importMode` ('static' | 'dynamic' | 'fetch')

Tryb importu określa, jak słownik jest importowany w aplikacji.

- `'static'`: Słownik jest importowany statycznie w czasie budowania. To jest domyślny tryb.
- `'dynamic'`: Słownik jest importowany dynamicznie w czasie działania za pomocą API suspense.
- `'fetch'`: Słownik jest importowany dynamicznie za pomocą API Live Content.

Jeśli ustawione, ta właściwość nadpisuje globalny `importMode` zdefiniowany w `the `dictionary`property of`intlayer.config.ts``.

### Właściwości systemowe (Generowane automatycznie)

Te właściwości są automatycznie generowane przez Intlayer i nie powinny być modyfikowane ręcznie:

#### `$schema` (string)

Schemat JSON używany do walidacji struktury słownika. Automatycznie dodawany przez Intlayer, aby zapewnić integralność słownika.

#### `id` (string)

Dla słowników zdalnych, jest to unikalny identyfikator słownika na zdalnym serwerze. Używany do pobierania i zarządzania zdalną zawartością.

#### `projectIds` (string[])

Dla słowników zdalnych, ta tablica zawiera identyfikatory projektów, które mogą korzystać z tego słownika. Słownik zdalny może być współdzielony między wieloma projektami.

#### `localId` (LocalDictionaryId)

Unikalny identyfikator dla lokalnych słowników. Automatycznie generowany przez Intlayer, aby pomóc zidentyfikować słownik oraz określić, czy jest lokalny czy zdalny, wraz z jego lokalizacją.

#### `localIds` (LocalDictionaryId[])

Dla scalonych słowników, ta tablica zawiera identyfikatory wszystkich słowników, które zostały połączone. Przydatne do śledzenia źródła scalonej zawartości.

#### `filePath` (string)

Ścieżka pliku lokalnego słownika, wskazująca, z którego pliku `.content` słownik został wygenerowany. Pomaga w debugowaniu i śledzeniu źródła.

#### `versions` (string[])

Dla zdalnych słowników, ta tablica zawiera wszystkie dostępne wersje słownika. Pomaga śledzić, które wersje są dostępne do użycia.

#### `filled` (true)

Wskazuje, czy słownik został automatycznie wypełniony z zewnętrznych źródeł. W przypadku konfliktów, słowniki bazowe mają pierwszeństwo nad automatycznie wypełnionymi słownikami.

## Typy węzłów zawartości

Intlayer udostępnia kilka specjalizowanych typów węzłów zawartości, które rozszerzają podstawowe wartości prymitywne:

### Zawartość tłumaczenia (`t`)

Wielojęzyczna zawartość zmieniająca się w zależności od lokalizacji:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

> See [Zawartość tłumaczenia (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/translation.md) for more information.

- [Zawartość tłumaczenia (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/translation.md)

### Zawartość warunkowa (`cond`)

Treść, która zmienia się w zależności od warunków logicznych (boolean):

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "Użytkownik jest zalogowany",
  false: "Proszę się zalogować, aby kontynuować",
});
```

> See [Zawartość warunkowa (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/condition.md) for more information.

- [Zawartość warunkowa (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/condition.md)

### Treść enumeracyjna (`enu`)

Treść, która zmienia się w zależności od wartości enumeracyjnych:

```typescript
import { enu } from "intlayer";

statusContent: enu({
  pending: "Twoje żądanie jest w toku",
  approved: "Twoje żądanie zostało zatwierdzone",
  rejected: "Twoje żądanie zostało odrzucone",
});
```

> See [Treść enumeracyjna (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/enumeration.md) for more information.

- [Treść enumeracyjna (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/enumeration.md)

### Plural Content (`plural`)

Content that varies based on plural rules:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

> See [Plural Content Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md) for more information.

- [Plural Content Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md)

### Treść wstawiana (`insert`)

Treść, którą można wstawić do innej treści:

```typescript
import { insert } from "intlayer";

insertionContent: insert("Ten tekst można wstawić w dowolne miejsce");
```

> See [Treść wstawiana (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/insertion.md) for more information.

- [Treść wstawiana (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/insertion.md)

### Treść zagnieżdżona (`nest`)

Odniesienia do innych słowników:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

> See [Treść zagnieżdżona (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/nesting.md) for more information.

- [Treść zagnieżdżona (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/nesting.md)

### Zawartość Markdown (`md`)

Treść sformatowana w Markdown:

```typescript
import { md } from "intlayer";

markdownContent: md(
  "# Witamy\n\nTo jest **pogrubiony** tekst z [linkami](https://example.com)"
);
```

> See [Zawartość Markdown (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md) for more information.

- [Zawartość Markdown (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md)

### Zawartość HTML (`html`)

Zawartość HTML, która może używać standardowych tagów lub niestandardowych komponentów:

```typescript
import { html, file, t } from "intlayer";

// HTML w linii
htmlContent: html("<p>Hello <strong>World</strong></p>");

// HTML według lokalizacji z plików zewnętrznych
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  pl: html(file("./content.pl.html")),
});
```

> See [Zawartość HTML (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/html.md) for more information.

- [Zawartość HTML (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/html.md)

### Zawartość według płci (`gender`)

Treść zmieniająca się w zależności od płci:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "On jest programistą",
  female: "Ona jest programistką",
  fallback: "Oni są programistami",
});
```

> See [Zawartość według płci (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/gender.md) for more information.

- [Zawartość według płci (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/gender.md)

### Treść Oparta na Wyborze (`select`)

Treść zmieniająca się w zależności od dowolnej wartości znakowej, odpowiednik ICU `select`:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Używaj `select`, gdy dyskryminatorem nie jest ani ilość (`enu`), ani wartość logiczna (`cond`), ani płeć (`gender`). Preferuj to podejście zamiast indeksowania zwykłego obiektu za pomocą wartości obliczanej w czasie wykonywania: kompilator Intlayer nie potrafi statycznie rozwiązać dynamicznie obliczanego dostępu.

> See [Treść Oparta na Wyborze (`select`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/select.md) for more information.

- [Treść Oparta na Wyborze (`select`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/select.md)

### Zawartość pliku (`file`)

Odniesienia do plików zewnętrznych:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

> See [Zawartość pliku (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/file.md) for more information.

- [Zawartość pliku (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/file.md)

## Tworzenie plików z zawartością

### Podstawowa struktura pliku z zawartością

Plik z zawartością eksportuje domyślny obiekt spełniający typ `Dictionary`:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "Zawartość strony powitalnej",
  description:
    "Zawartość głównej strony powitalnej, w tym sekcja hero i funkcje",
  tags: ["page", "welcome", "homepage"],
  content: {
    hero: {
      title: t({
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          en: "Intuitive interface for all skill levels",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### Plik zawartości JSON

Możesz również tworzyć pliki zawartości w formacie JSON:

```json
{
  "key": "welcome-page",
  "title": "Zawartość strony powitalnej",
  "description": "Zawartość głównej strony powitalnej",
  "tags": ["page", "welcome"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "Welcome to Our Platform",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "Build amazing applications with ease",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### Węzły treści w JSON i YAML

W plikach `.content.json` i `.content.yaml` węzeł treści to obiekt z jednym kluczem `$`, nazwanym od funkcji, którą wywołujesz w TypeScript:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **Jeden klucz węzła na obiekt.** Opcje węzła to atrybuty `$` obok niego: `$variable` przy `$plural` i `$select`, `$path` przy `$nest`.
- **Węzły można zagnieżdżać.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` to przetłumaczona insercja.
- **Każdy klucz `$` wewnątrz `content` jest składnią.** Nieznany klucz `$`, klucz węzła obok zwykłego pola, dwa klucze węzłów w jednym obiekcie lub atrybut przy niewłaściwym węźle to błąd, który podaje plik i ścieżkę w treści (`content.title.$t.en`).
- **Escapuj pola zaczynające się od `$`.** Napisz `"$$price"`, aby zadeklarować pole `$price`. Nie dotyczy to `$schema` w korzeniu pliku.
- **Insercja pozostaje jawna.** String zawierający `{{name}}` pozostaje stringiem, chyba że opakujesz go w `$insert` lub włączysz `contentAutoTransformation`.

> Pliki zapisane w formie v9, `{ "nodeType": "translation", "translation": { … } }`, są konwertowane przez `npx intlayer upgrade`. Zobacz [notatki migracyjne v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/releases/v10.md#wezły-tresci-uzywaja-składni-z-dolarem).

### Plik zawartości Markdown

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### Plik zawartości YAML

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### Pliki zawartości dla poszczególnych lokalizacji

Dla słowników specyficznych dla lokalizacji, określ właściwość `locale`:

```typescript
typescript;
// welcome-page.en.content.ts
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "Welcome to Our Platform",
      subtitle: "Build amazing applications with ease",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## Rozszerzenia plików z zawartością

Intlayer pozwala na dostosowanie rozszerzeń plików deklarujących zawartość. Ta możliwość daje elastyczność w zarządzaniu dużymi projektami i pomaga unikać konfliktów z innymi modułami.

### Domyślne rozszerzenia

Domyślnie Intlayer monitoruje wszystkie pliki o następujących rozszerzeniach dla deklaracji zawartości:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.mjx`
- `.content.cjs`
- `.content.cjx`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

Te domyślne rozszerzenia są odpowiednie dla większości aplikacji. Jednak gdy masz specyficzne potrzeby, możesz zdefiniować niestandardowe rozszerzenia, aby usprawnić proces budowania i zmniejszyć ryzyko konfliktów z innymi komponentami.

> Aby dostosować rozszerzenia plików, których Intlayer używa do identyfikacji plików deklaracji zawartości, możesz określić je w pliku konfiguracyjnym Intlayer. To podejście jest korzystne dla projektów na dużą skalę, gdzie ograniczenie zakresu procesu monitorowania poprawia wydajność budowania.

## Zaawansowane Koncepcje

### Scalanie słowników

Gdy wiele słowników ma ten sam klucz, Intlayer automatycznie je łączy. Zachowanie podczas łączenia zależy od kilku czynników:

- **Priorytet**: Słowniki z wyższą wartością `priority` nadpisują te z niższą
- **Auto-fill vs Base**: Słowniki bazowe nadpisują słowniki uzupełniane automatycznie
- **Lokalizacja**: Słowniki lokalne nadpisują słowniki zdalne (gdy priorytety są równe)

### Bezpieczeństwo typów

Intlayer zapewnia pełne wsparcie TypeScript dla plików z zawartością:

```typescript
// Definiuj swój typ zawartości
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// Użyj tego w swoim słowniku
export default {
  key: "welcome-page",
  content: {
    // TypeScript zapewni autouzupełnianie i sprawdzanie typów
    hero: {
      title: "Witamy",
      subtitle: "Twórz niesamowite aplikacje",
      cta: "Zacznij",
    },
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Zagnieżdżanie węzłów

Możesz bez problemu zagnieżdżać funkcje w innych funkcjach.

Przykład:

```javascript fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` zwraca `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // Złożona zawartość łącząca warunek, enumerację i treść wielojęzyczną
    // `getIntlayer('page','en').advancedContent(true)(10) zwraca 'Znaleziono wiele elementów'`
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          en: "One item found",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          en: "Multiple items found",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        en: "No valid data available",
        fr: "Aucune donnée valide disponible",
        es: "No hay datos válidos disponibles",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          en: "Cześć",
          fr: "Salut",
          es: "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        true: {
          "$enu": {
            "0": {
              "$t": {
                en: "Nie znaleziono elementów",
                fr: "Aucun article trouvé",
                es: "No se encontraron artículos",
              },
            },
            "1": {
              "$t": {
                en: "Znaleziono jeden element",
                fr: "Un article trouvé",
                es: "Se encontró un artículo",
              },
            },
            ">1": {
          },
        },
        " ",
        "John Doe",
      ],
    },
    "advancedContent": {
      "$cond": {
        "true": {
          "$enu": {
            "0": {
              "$t": {
                en: "No items found", // Brak znalezionych elementów
                fr: "Aucun article trouvé",
                es: "No se encontraron artículos",
              },
            },
            "1": {
              "$t": {
                en: "One item found", // Znaleziono jeden element
                fr: "Un article trouvé",
                es: "Se encontró un artículo",
              },
            },
            ">1": {
              "$t": {
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### Najlepsze praktyki

1. **Konwencje nazewnictwa**:
   - Używaj kebab-case dla kluczy słownika (`"about-page-meta"`)
   - Grupuj powiązane treści pod tym samym prefiksem klucza

2. **Organizacja treści**:
   - Trzymaj powiązane treści razem w tym samym słowniku
   - Używaj zagnieżdżonych obiektów do organizacji złożonych struktur treści
   - Wykorzystuj tagi do kategoryzacji
   - Używaj `fill` do automatycznego uzupełniania brakujących tłumaczeń

3. **Wydajność**:
   - Dostosuj konfigurację treści, aby ograniczyć zakres obserwowanych plików
   - Używaj słowników na żywo tylko wtedy, gdy są potrzebne aktualizacje w czasie rzeczywistym (np. testy A/B itp.)
   - Upewnij się, że wtyczka transformacji podczas budowania (build time) (`@intlayer/swc` lub `@intlayer/babel`) jest włączona, aby zoptymalizować słownik podczas kompilacji
