---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: Dokumentacja pakietu remix-intlayer
description: Dokumentacja eksportów pakietu remix-intlayer, zapewniającego internacjonalizację (i18n) dla aplikacji Remix 3.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - intlayer
  - internacjonalizacja
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Dodano `setVariant`, `serializeLocaleCookies`, podścieżki `remix-intlayer/flags` i `remix-intlayer/analytics` oraz opisano wartość zwracaną przez `useIntl`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Dodano subpathy `remix-intlayer/navigation` i `remix-intlayer/jsx-runtime`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Początkowa dokumentacja eksportów remix-intlayer"
author: aymericzip
---

# Pakiet remix-intlayer

Pakiet `remix-intlayer` dostarcza narzędzia do integracji Intlayer z aplikacjami Remix 3. Zawiera middleware do wykrywania języka (locale) żądania, dostęp do kontekstu żądania oraz hooki do pobierania słowników i zarządzania językami.

## Instalacja

```bash
npm install remix-intlayer
```

## Eksporty pakietu

### Middleware

Import:

```tsx
import { intlayer } from "remix-intlayer";
```

| Eksport    | Typ                | Opis                                                                                                             | Powiązana dokumentacja                                                                                                             |
| ---------- | ------------------ | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer` | Funkcja middleware | Middleware dla Remix 3 wykrywające język żądania, zarządzające przekierowaniami i wypełniające kontekst żądania. | [Middleware intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/remix-intlayer/intlayerMiddleware.md) |

### Przechowywanie kontekstu

Import:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| Eksport                     | Typ                            | Opis                                                                                                                                                            | Powiązana dokumentacja                                                                                                 |
| --------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | Klucz RequestContext / magazyn | Klucz kontekstu żądania używany do pobierania stanu Intlayer z kontekstu żądania Remix 3 (`context.get(Intlayer)`).                                             | [Kontekst Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`                       | Nazwa właściwości (`'intlayer'`) zainstalowana bezpośrednio w kontekście żądania, umożliwiająca dostęp poprzez `context.intlayer` oraz `context.get(Intlayer)`. | -                                                                                                                      |

### Hooki

Import:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| Eksport         | Typ  | Opis                                                                                                      | Powiązana dokumentacja                                                                                                       |
| --------------- | ---- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | Hook | Pobiera i przetwarza zawartość słownika na podstawie klucza dla bieżącego języka żądania.                 | [Hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | Hook | Zwraca zawartość zaimportowanego obiektu słownika odpowiadającą bieżącemu językowi żądania.               | [Hook useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | Hook | Zapewnia dostęp do bieżącego języka żądania, domyślnego języka oraz listy dostępnych języków w projekcie. | [Hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/remix-intlayer/useLocale.md)         |

### Narzędzia pomocnicze

Import:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| Funkcja                  | Opis                                                                                                                                                                         | Powiązana dokumentacja |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `createLocaleRouting`    | Czysta funkcja obliczająca decyzję o routingu na podstawie locale (`redirect`, `rewrite` lub `pass`) dla danego żądania, konfiguracji i opcji.                               | -                      |
| `getIntlayerState`       | Odczytuje bieżący stan `IntlayerState` (`locale`, `defaultLocale`, `availableLocales`) z zakresu żądania `AsyncLocalStorage` poza komponentami React.                        | -                      |
| `setVariant`             | Ustawia wariant otoczenia obsługiwanego żądania: każde późniejsze `useIntlayer` / `useDictionary` w tym żądaniu go odczytuje, jak prop `variant` w React `IntlayerProvider`. | -                      |
| `serializeLocaleCookies` | Zwraca ciągi `document.cookie` zapisujące locale. Przekaż je do client entry przełącznika języka, który zapisze je przed nawigacją.                                          | -                      |
| `getAnalyticsProps`      | Propsy client entry `IntlayerAnalytics` dla obsługiwanego żądania: ustawienia klienta z `intlayer.config.ts`, locale, odwiedzający i eksperymenty.                           | -                      |

### Formatery (remix-intlayer/format)

Import:

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| Hook              | Opis                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `useIntl`         | Zwraca `{ intl, subscribe }`: `intl` to buforowany Intl powiązany z locale żądania. Zobacz uwagę poniżej. |
| `useDate`         | Zwraca funkcję formatowania daty powiązaną z bieżącą lokalizacją (`Intl.DateTimeFormat`).                 |
| `useNumber`       | Zwraca funkcję formatowania liczb powiązaną z bieżącą lokalizacją (`Intl.NumberFormat`).                  |
| `useCurrency`     | Zwraca funkcję formatowania waluty powiązaną z bieżącą lokalizacją.                                       |
| `usePercentage`   | Zwraca funkcję formatowania wartości procentowych powiązaną z bieżącą lokalizacją.                        |
| `useRelativeTime` | Zwraca funkcję formatowania czasu względnego powiązaną z bieżącą lokalizacją (`Intl.RelativeTimeFormat`). |
| `useList`         | Zwraca funkcję formatowania list powiązaną z bieżącą lokalizacją (`Intl.ListFormat`).                     |
| `useUnit`         | Zwraca funkcję formatowania jednostek powiązaną z bieżącą lokalizacją.                                    |
| `useCompact`      | Zwraca funkcję kompaktowego formatowania liczb powiązaną z bieżącą lokalizacją (np. `1.5K`).              |

`useIntl()` zwraca `{ intl, subscribe }`, podczas gdy `react-intlayer` zwraca sam obiekt Intl. Zdestrukturyzuj wynik: `const { intl } = useIntl();`. `subscribe` wywołuje callback z nowym `intl`, gdy locale zmieni się w przeglądarce. Komponent serwerowy renderuje się raz na żądanie: odczytuj `intl` bezpośrednio.

### Narzędzia HTML (remix-intlayer/html)

Import:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| Eksport           | Typ        | Opis                                                               |
| ----------------- | ---------- | ------------------------------------------------------------------ |
| `renderHTML`      | `Function` | Samodzielna funkcja narzędziowa do renderowania węzłów HTML.       |
| `useHTML`         | `Hook`     | Hook do pobierania kontekstu dostawcy HTML oraz konfiguracji.      |
| `useHTMLRenderer` | `Hook`     | Hook do uzyskania wstępnie skonfigurowanej funkcji renderera HTML. |

### Narzędzia Markdown (remix-intlayer/markdown)

Import:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| Eksport               | Typ        | Opis                                                                   |
| --------------------- | ---------- | ---------------------------------------------------------------------- |
| `compileMarkdown`     | `Function` | Kompiluje ciągi znaków markdown do postaci ustrukturyzowanej.          |
| `renderMarkdown`      | `Function` | Renderuje zawartość markdown do węzłów wyjściowych.                    |
| `parseMarkdown`       | `Function` | Analizuje surową zawartość markdown do drzewa AST.                     |
| `useMarkdown`         | `Hook`     | Hook do pobierania kontekstu dostawcy markdown.                        |
| `useMarkdownRenderer` | `Hook`     | Hook do uzyskania wstępnie skonfigurowanej funkcji renderera Markdown. |

### Zlokalizowana nawigacja

Lokalizuje linki i przekierowania dla języka żądania: `/about` prowadzi do `/fr/about`. Zobacz [Linki z internacjonalizacją](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_remix_3.md).

| Eksport (`remix-intlayer/navigation`) | Opis                                                                                                      |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `localize`                            | Opakowuje funkcję, np. `redirect` (`remix/response/redirect`), aby jej cele podążały za językiem żądania. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

Ustaw `"jsxImportSource": "remix-intlayer"` w `tsconfig.json` (`remix-intlayer/jsx-runtime`), aby `href` elementów `<a>` był lokalizowany podczas renderowania.

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| Eksport                 | Opis                                                                                                                                                                                   |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useFlag` / `getFlag`   | Wartość flagi z `intlayer.config.ts` dla odwiedzającego z żądania: jego cookie `INTLAYER_VISITOR`, locale, ścieżka, kraj, urządzenie oraz wartości wymuszone przez `?intlayer_force=`. |
| `useFlags` / `getFlags` | Wartości wszystkich flag, według klucza, dla odwiedzającego z żądania.                                                                                                                 |

Middleware `intlayer()` ustawia odwiedzającego każdego żądania. Cookie `INTLAYER_VISITOR` jest zapisywane tylko wtedy, gdy flaga lub eksperyment odczytuje identyfikator odwiedzającego.

### Analytics (remix-intlayer/analytics)

Zainstaluj `@intlayer/analytics`, a następnie wyrenderuj client entry w dokumencie z propsami odczytanymi na serwerze:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| Eksport             | Opis                                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `IntlayerAnalytics` | Client entry uruchamiający klienta analytics w przeglądarce: odsłony stron, zmiany locale i ekspozycje treści.                                   |
| `useTracker`        | Zwraca `{ track }` do rejestrowania celu z client entry: `track('signup', { value: 49 })`. Nic nie robi na serwerze i przy wyłączonej analityce. |

Ustawienia przychodzą z serwera jako propsy, więc przeglądarka nigdy nie czyta konfiguracji. Serwuj `remix-intlayer` przez asset server (`allowPackages`).

### Edytor wizualny (remix-intlayer/editor)

Zainstaluj `@intlayer/editor`, a następnie wyrenderuj client entry w dokumencie z propsami odczytanymi na serwerze:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| Eksport          | Opis                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | Client entry, który łączy stronę z edytorem wizualnym i Intlayer Studio. Nie ładuje niczego, gdy strona nie jest w ramce (frame). |

`getEditorProps` pochodzi z `remix-intlayer`. Serwuj `remix-intlayer` przez asset server (`allowPackages`).

### Typy

Import:

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| Typ                         | Opis                                                                                                  |
| --------------------------- | ----------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | Obiekt stanu przechowujący `locale`, `defaultLocale` i `availableLocales` w kontekście żądania Remix. |
| `IntlayerMiddlewareOptions` | Opcje konfiguracyjne przekazywane do middleware `intlayer()`.                                         |
| `LocaleRoutingOptions`      | Opcje dostosowujące prefiksowanie locale, wykrywanie i przekierowania.                                |
| `LocaleRoutingAction`       | Dyskryminowana unia reprezentująca decyzję o routingu: `redirect`, `rewrite` lub `pass`.              |
| `LocaleRoutingRequest`      | Minimalna reprezentacja żądania wymagana przez `createLocaleRouting`.                                 |
| `UseLocaleResult`           | Typ zwracany przez `useLocale()`, zawierający `locale`, `defaultLocale` i `availableLocales`.         |
