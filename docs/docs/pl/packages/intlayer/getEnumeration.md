---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Dokumentacja funkcji getEnumeration | intlayer
description: "Użyj getEnumeration (alias enu), aby wybrać treść odpowiadającą liczbie z obiektu enumeracji na podstawie jego warunków."
keywords:
  - getEnumeration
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
  - getEnumeration
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
---

# Dokumentacja: funkcja `getEnumeration` w `intlayer`

## Opis

Funkcja `getEnumeration` pobiera zawartość odpowiadającą określonej ilości na podstawie zdefiniowanych warunków w obiekcie enumeracji. Warunki są zdefiniowane jako klucze, a ich priorytet jest określany przez kolejność w obiekcie.

Aby uzyskać więcej szczegółów na temat deklarowania wyliczeń, zobacz [dokumentację Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/enumeration.md).

- [dokumentację Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/enumeration.md)

## Parametry

- `enumerationContent: QuantityContent<Content>`
  - **Opis**: Obiekt, w którym klucze reprezentują warunki (np. `<=`, `<`, `>=`, `=`), a wartości odpowiadające im treści. Kolejność kluczy definiuje priorytet dopasowania.
  - **Typ**: `QuantityContent<Content>`
    - `Content` może być dowolnym typem.

- `quantity: number`
  - **Opis**: Wartość numeryczna używana do dopasowania do warunków w `enumerationContent`.
  - **Typ**: `number`

## Zwracana wartość

- **Typ**: `Content`
- **Opis**: Zawartość odpowiadająca pierwszemu pasującemu warunkowi w `enumerationContent`. Jeśli nie znaleziono dopasowania, zachowanie zależy od implementacji (np. błąd lub zawartość zapasowa).

## Przykład użycia

### Podstawowe użycie

```typescript codeFormat={["typescript", "esm", "commonjs"]}
typescript codeFormat="typescript"
import { getEnumeration } from "intlayer";

const content = getEnumeration(
  {
    "<=-2.3": "Masz mniej niż -2.3",
    "<1": "Masz mniej niż jeden",
    "2": "Masz dwa",
    ">=3": "Masz trzy lub więcej",
  },
  2
);

console.log(content); // Wynik: "Masz dwa"
```

### Priorytet warunków

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getEnumeration } from "intlayer";

const content = getEnumeration(
  {
    "<4": "Masz mniej niż cztery",
    "=2": "Masz dwa",
  },
  2
);

console.log(content); // Wynik: "Masz mniej niż cztery"
```

## Przypadki brzegowe

- **Brak pasującego warunku:**
  - Jeśli żaden warunek nie pasuje, funkcja zwraca zawartość klucza `fallback` lub `undefined`, gdy go nie ma.

- **Niejasne warunki:**
  - Jeśli warunki się nakładają, pierwszeństwo ma pierwszy pasujący warunek (na podstawie kolejności w obiekcie). Zwykłe klucze całkowite, takie jak `"2"`, są sprawdzane jako pierwsze (kolejność kluczy w JavaScript): napisz `"=2"`, aby zachować swoją kolejność.

- **Nieprawidłowe klucze:**
  - Funkcja zakłada, że wszystkie klucze w `enumerationContent` są poprawne i możliwe do przetworzenia jako warunki. Nieprawidłowe lub źle sformatowane klucze mogą prowadzić do nieoczekiwanego zachowania.

- **Wymuszenie TypeScript:**
  - Funkcja zapewnia, że typ `Content` jest spójny dla wszystkich kluczy, co pozwala na bezpieczeństwo typów w pobieranych treściach.

## Uwagi

- Narzędzie `findMatchingCondition` jest używane do określenia odpowiedniego warunku na podstawie podanej ilości.
