---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Dokumentacja funkcji getTranslation | intlayer
description: "Użyj getTranslation, aby wybrać zawartość danego locale z mapy tłumaczeń, z opcjonalnym locale zapasowym."
keywords:
  - getTranslation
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
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Usunięcie przestarzałych eksportów"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Dokumentacja: funkcja `getTranslation` w `intlayer`

## Opis

Funkcja `getTranslation` (odpowiednik `t` w czasie wykonywania) pobiera zawartość określonego locale z zestawu konfigurowalnych treści językowych. Jeśli go nie znajdzie, zwraca zawartość locale `fallback` lub `undefined`, gdy nie został przekazany.

Aby uzyskać więcej szczegółów na temat deklarowania tłumaczeń, zapoznaj się z [dokumentacją Tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/translation.md).

- [dokumentacją Tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/translation.md)

## Parametry

- `languageContent: CustomizableLanguageContent<Content>`
  - **Opis**: Obiekt zawierający tłumaczenia dla różnych locale. Każdy klucz reprezentuje locale, a jego wartość to odpowiadająca zawartość.
  - **Typ**: `CustomizableLanguageContent<Content>`
    - `Content` może być dowolnym typem, domyślnie `string`.

- `locale: Locales`
  - **Opis**: Locale, dla którego ma zostać pobrana zawartość.
  - **Typ**: `Locales`

- `fallback?: Locales`
  - **Opis**: Locale używany, gdy `locale` nie ma zawartości.
  - **Typ**: `Locales`

## Zwraca

- **Typ**: `Content`
- **Opis**: Zawartość określonego locale, a w razie jej braku locale `fallback`.

## Przykład użycia

### Podstawowe użycie

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // Wynik: "Bonjour"
```

### Brak locale:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // Wynik: "Hello" (zawartość zapasowego locale)
```

### Używanie niestandardowych typów zawartości:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Wynik: "Bonjour"
```

## Przypadki brzegowe

- **Nie znaleziono locale:**
  - Gdy `locale` (ani jego język bazowy, `fr` dla `fr-CA`) nie występuje w `languageContent`, funkcja zwraca zawartość locale `fallback`.
- **Niekompletna zawartość językowa:**
  - Niepełne obiekty są głęboko scalane z językiem bazowym i locale `fallback`.
- **Wymuszenie przez TypeScript:**
  - Jeśli locale w `languageContent` nie odpowiadają konfiguracji projektu, TypeScript wymusi zdefiniowanie wszystkich wymaganych locale, zapewniając, że zawartość jest kompletna i bezpieczna typowo.
