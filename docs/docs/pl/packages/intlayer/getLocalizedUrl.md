---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Dokumentacja funkcji getLocalizedUrl | intlayer
description: "Użyj getLocalizedUrl, aby dodać prefiks locale do względnego lub absolutnego URL zgodnie z trybem routingu i domyślnym locale."
keywords:
  - getLocalizedUrl
  - tłumaczenie
  - Intlayer
  - intlayer
  - Internacjonalizacja
  - Dokumentacja
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocalizedUrl
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Dokumentacja: funkcja `getLocalizedUrl` w `intlayer`

## Opis

Funkcja `getLocalizedUrl` generuje zlokalizowany URL, poprzedzając podany URL określonym prefiksem lokalizacji. Obsługuje zarówno adresy absolutne, jak i względne, zapewniając, że właściwy prefiks lokalizacji jest stosowany zgodnie z konfiguracją.

**Kluczowe cechy:**

- Wymagany jest tylko `url`; `currentLocale` domyślnie przyjmuje skonfigurowane domyślne locale
- Opcjonalny obiekt `options` z `locales`, `defaultLocale` i `mode`
- Używa konfiguracji internacjonalizacji Twojego projektu jako wartości domyślnych
- Może być używana z minimalną liczbą parametrów dla prostych przypadków lub w pełni dostosowana do złożonych scenariuszy
- Obsługuje wiele trybów routingu: `prefix-no-default`, `prefix-all`, `no-prefix` i `search-params`

## Sygnatura funkcji

```typescript
getLocalizedUrl(
  url: string,                   // Wymagany
  currentLocale?: Locales,        // Opcjonalny, domyślnie defaultLocale
  options?: {                    // Opcjonalny
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
  }
): string
```

## Parametry

### Parametry wymagane

- `url: string`
  - **Opis**: Oryginalny ciąg URL, który ma zostać poprzedzony prefiksem lokalizacji.
  - **Typ**: `string`
  - **Wymagany**: Tak

- `currentLocale: Locales`
  - **Opis**: Bieżący język, dla którego URL jest lokalizowany.
  - **Typ**: `Locales`
  - **Wymagany**: Nie

### Parametry opcjonalne

- `options?: object`
  - **Description**: Obiekt konfiguracyjny dla zachowania lokalizacji URL.
  - **Type**: `object`
  - **Required**: No (opcjonalnie)

  - `options.locales?: Locales[]`
    - **Description**: Tablica obsługiwanych locale'i. Jeśli nie zostanie podana, używa skonfigurowanych locale'i z konfiguracji projektu.
    - **Type**: `Locales[]`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md#middleware)

  - `options.defaultLocale?: Locales`
    - **Description**: Domyślny locale dla aplikacji. Jeśli nie zostanie podany, używa skonfigurowanego domyślnego locale'a z konfiguracji projektu.
    - **Type**: `Locales`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md#middleware)

  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Description**: Tryb routingu URL dla obsługi locale'i. Jeśli nie zostanie podany, używa skonfigurowanego trybu z konfiguracji projektu.
    - **Type**: `'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md#middleware)
    - **Modes**:
      - `prefix-no-default`: Brak prefiksu dla domyślnego locale'a, prefiks dla wszystkich innych
      - `prefix-all`: Prefiks dla wszystkich locale'i włącznie z domyślnym
      - `no-prefix`: Brak prefiksu locale'a w URL
      - `search-params`: Użyj parametrów zapytania dla locale'a (np. `?locale=fr`)

### Zwraca

- **Typ**: `string`
- **Opis**: Lokalizowany URL dla określonego języka.

## Przykład użycia

### Podstawowe użycie (tylko wymagane parametry)

Gdy skonfigurujesz projekt z ustawieniami internacjonalizacji, możesz użyć funkcji tylko z wymaganymi parametrami:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// Używa konfiguracji projektu dla locales, defaultLocale i mode
getLocalizedUrl("/about", Locales.FRENCH);
// Output: "/fr/about" (zakładając, że French jest obsługiwany i mode to 'prefix-no-default')

getLocalizedUrl("/about", Locales.ENGLISH);
// Output: "/about" lub "/en/about" (zależy od ustawienia mode)
```

### Zaawansowane użycie (z opcjonalnymi parametrami)

Możesz zastąpić konfigurację domyślną, podając opcjonalny parametr `options`:

### Podstawowe użycie (Tylko wymagane parametry)

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// Jawne podanie wszystkich parametrów opcjonalnych
getLocalizedUrl("/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Wynik: "/fr/about" dla francuskiego locale

getLocalizedUrl("/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Wynik: "/about" dla domyślnego locale (angielski)
```

### Częściowe nadpisanie konfiguracji

Możesz również podać tylko niektóre z opcjonalnych parametrów. Funkcja użyje konfiguracji Twojego projektu dla wszystkich parametrów, których nie określisz:

```typescript codeFormat="typescript"
import { getLocalizedUrl, Locales } from "intlayer";

// Nadpisz tylko locales, defaultLocale i mode z konfiguracji projektu
getLocalizedUrl("/about", Locales.SPANISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
});

// Nadpisz tylko mode, locales i defaultLocale z konfiguracji projektu
getLocalizedUrl("/about", Locales.ENGLISH, {
  mode: "prefix-all", // Wymuś prefiks dla wszystkich locales, także domyślnego
});

// Nadpisz kilka opcji
getLocalizedUrl("/about", Locales.FRENCH, {
  defaultLocale: Locales.ENGLISH,
  mode: "search-params", // Użyj parametrów zapytania: /about?locale=fr
});
```

### Adresy URL bezwzględne

```typescript
getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Wynik: "https://example.com/fr/about" dla francuskiego

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Wynik: "https://example.com/about" dla angielskiego (bez prefiksu dla domyślnego)

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// Wynik: "https://example.com/en/about" dla angielskiego (prefiks dla wszystkich)

getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "search-params",
});
// Wynik: "https://example.com/about?locale=fr" (z parametrami zapytania)
```

### Nieobsługiwana lokalizacja

```typescript
getLocalizedUrl("/about", Locales.ITALIAN, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Wynik: "/about" (brak prefiksu dla nieobsługiwanego locale)
```

## Przypadki brzegowe

- **Brak segmentu lokalizacji:**
  - Jeśli URL nie zawiera segmentu lokalizacji, funkcja bezpiecznie dodaje odpowiedni prefiks lokalizacji.

- **Domyślna lokalizacja:**
  - Gdy `mode` to `'prefix-no-default'`, funkcja nie dodaje prefiksu do URL domyślnego locale.
  - Gdy `mode` to `'prefix-all'`, funkcja dodaje prefiks do wszystkich locales, także domyślnego.

- **Nieobsługiwane lokalizacje:**
  - Dla lokalizacji nie wymienionych w `locales`, funkcja nie stosuje żadnego prefiksu.

- **Tryby routingu:**
  - `'prefix-no-default'`: Domyślna locale bez prefiksu, pozostałe z prefiksem (np. `/about`, `/fr/about`)
  - `'prefix-all'`: Wszystkie locale z prefiksami (np. `/en/about`, `/fr/about`)
  - `'no-prefix'`: Brak prefiksów locale w URL-ach (locale obsługiwana w innym miejscu)
  - `'search-params'`: Locale określona przez parametr zapytania (np. `/about?locale=fr`)

## Użycie w aplikacjach

W aplikacji wielojęzycznej, skonfigurowanie ustawień internacjonalizacji za pomocą `locales` i `defaultLocale` jest kluczowe dla zapewnienia wyświetlania właściwego języka. Poniżej znajduje się przykład, jak `getLocalizedUrl` może być użyte w konfiguracji aplikacji:

```tsx codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

// Konfiguracja obsługiwanych lokalizacji oraz lokalizacji domyślnej
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
} satisfies IntlayerConfig;

export default config;
```

Powyższa konfiguracja zapewnia, że aplikacja rozpoznaje `ENGLISH`, `FRENCH` oraz `SPANISH` jako obsługiwane języki i używa `ENGLISH` jako języka domyślnego.

Dzięki tej konfiguracji funkcja `getLocalizedUrl` może dynamicznie generować zlokalizowane adresy URL w oparciu o preferencje językowe użytkownika:

```typescript
getLocalizedUrl("/about", Locales.FRENCH); // Output: "/fr/about"
getLocalizedUrl("/about", Locales.SPANISH); // Output: "/es/about"
getLocalizedUrl("/about", Locales.ENGLISH); // Output: "/about"
```

Integrując `getLocalizedUrl`, deweloperzy mogą utrzymać spójną strukturę adresów URL w wielu językach, co poprawia zarówno doświadczenie użytkownika, jak i SEO.
