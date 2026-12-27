---
createdAt: 2026-01-22
updatedAt: 2026-12-25
priority: 5
title: Dokumentacja funkcji getLocalizedPath | intlayer
description: "Użyj getLocalizedPath, aby zamienić wewnętrzną ścieżkę na zlokalizowaną, stosując reguły przepisywania i prefiks locale."
keywords:
  - getLocalizedPath
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocalizedPath
history:
  - version: 8.0.0
    date: 2026-01-22
    changes: "Implement custom URL rewrites"
author: aymericzip
---

# Dokumentacja funkcji `getLocalizedPath` w `intlayer`

## Opis

Funkcja `getLocalizedPath` przekształca kanoniczną ścieżkę (wewnętrzną ścieżkę aplikacji) w jej zlokalizowany odpowiednik na podstawie podanego locale i reguł przepisywania (rewrite rules). Jest szczególnie przydatna do generowania przyjaznych dla SEO adresów URL, które różnią się w zależności od języka.

To względny odpowiednik [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/getLocalizedUrl.md): dla względnego wejścia w jednej domenie obie funkcje zwracają tę samą wartość. W przeciwieństwie do `getLocalizedUrl` nigdy nie zwraca bezwzględnego URL: locale obsługiwany z własnej domeny daje ścieżkę bez prefiksu. Bezwzględne wejście jest akceptowane, ale jego origin jest odrzucany; zostają tylko ścieżka, query string i hash.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/getLocalizedUrl.md)

**Główne cechy:**

- Obsługuje dynamiczne parametry tras przy użyciu składni `[param]`.
- Rozwiązuje ścieżki zgodnie z niestandardowymi regułami przepisywania zdefiniowanymi w Twojej konfiguracji.
- Stosuje prefiks locale skonfigurowanego trybu routingu (`prefix-no-default`, `prefix-all`, …).
- Automatycznie obsługuje powrót do ścieżki kanonicznej, jeśli dla określonego locale nie zostanie znaleziona reguła przepisywania.
- Zawęża typ zwracany: literalna ścieżka jest w czasie kompilacji rozwiązywana do zlokalizowanego literału.

## Sygnatura funkcji

```typescript
getLocalizedPath(
  canonicalPath: string,     // Wymagany
  locale?: Locales,          // Opcjonalny
  options?: {                // Opcjonalny
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
    rewrite?: RoutingConfig['rewrite'];
  }
): string
```

## Parametry

### Parametry wymagane

- `canonicalPath: string`
  - **Opis**: Wewnętrzna ścieżka aplikacji (np. `/about`, `/product/[id]`).
  - **Typ**: `string`
  - **Wymagane**: Tak

### Opcjonalne parametry

- `locale?: Locales`
  - **Description**: Docelowy język, dla którego ścieżka powinna być zlokalizowana.
  - **Type**: `Locales`
  - **Default**: Domyślny język konfiguracji Twojego projektu.

- `options?: object`
  - **Description**: Nadpisania routingu. Każdy wpis domyślnie pochodzi z konfiguracji projektu.
  - **Type**: `object`

  - `options.locales?: Locales[]`: obsługiwane locales. **Default**: `configuration.internationalization.locales`
  - `options.defaultLocale?: Locales`: domyślne locale. **Default**: `configuration.internationalization.defaultLocale`
  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`: sposób występowania locale w ścieżce. **Default**: `configuration.routing.mode`
  - `options.rewrite?: RoutingConfig['rewrite']`: własne reguły przepisywania. **Default**: `configuration.routing.rewrite`

## Zwraca

- **Typ**: `string`
- **Opis**: Zlokalizowana ścieżka dla podanego locale.

Typ jest zawężany na podstawie reguł przepisywania zadeklarowanych w konfiguracji, więc edytor pokazuje rozpoznaną ścieżkę zamiast zwykłego `string`:

```typescript codeFormat="typescript"
// Konfiguracja: mode 'prefix-no-default', defaultLocale 'en',
//                { '/about': { fr: '/a-propos' }, '/product/[id]': { fr: '/produit/[id]' } }
const about = getLocalizedPath("/about", Locales.FRENCH);
//    ^? '/fr/a-propos'
const product = getLocalizedPath("/product/123", Locales.FRENCH);
//    ^? '/fr/produit/123'
const contact = getLocalizedPath("/contact", Locales.FRENCH);
//    ^? '/fr/contact'  (brak pasującego wariantu przepisywania, stosowana jest tylko prefiksacja)
const home = getLocalizedPath("/", Locales.FRENCH);
//    ^? '/fr'
```

To samo zawężenie trafia do [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/getLocalizedUrl.md), która stosuje reguły przepisywania przed dodaniem prefiksu locale'a.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/getLocalizedUrl.md)

Dwa przypadki pozostają poszerzone do `string`, ponieważ nie mogą być rozwiązane w czasie kompilacji:

- ścieżka, która nie jest literałem łańcucha (np. zbudowana ze zmiennej);
- ścieżka dopasowana przez regułę używającą parametru wielosegmentowego lub opcjonalnego (`[...slug]`, `[[...slug]]`, `:param?`).

## Przykład użycia

### Podstawowe użycie (z konfiguracją)

Jeśli w swoim `intlayer.config.ts` skonfigurowałeś niestandardowe rewrites:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// Konfiguracja: { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about", Locales.FRENCH);
// Output: "/a-propos"

getLocalizedPath("/about", Locales.ENGLISH);
// Output: "/about"
```

### Użycie z trasami dynamicznymi

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// Konfiguracja: { '/product/[id]': { en: '/product/[id]', fr: '/produit/[id]' } }
getLocalizedPath("/product/123", Locales.FRENCH);
// Output: "/produit/123"
```

### Ręczne reguły przepisywania

Możesz również przekazać ręczne reguły przepisywania do funkcji:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

const manualRules = {
  "/contact": {
    en: "/contact-us",
    fr: "/contactez-nous",
  },
};

getLocalizedPath("/contact", Locales.FRENCH, { rewrite: manualRules });
// Wynik: "/fr/contactez-nous"
```

### Pomijanie ustawień regionalnych

Gdy nie podano ustawień regionalnych, ścieżka jest lokalizowana dla skonfigurowanego domyślnego ustawienia regionalnego:

```typescript codeFormat="typescript"
import { getLocalizedPath } from "intlayer";

// Konfiguracja: defaultLocale = Locales.ENGLISH, { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about");
// Wynik: "/about"
```

## Powiązane funkcje

- [`getCanonicalPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/getCanonicalPath.md)
- [`getPathWithoutLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/getPathWithoutLocale.md)
- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/getLocalizedUrl.md)
