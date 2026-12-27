---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "Dynamiczne słowniki: kolekcje i warianty"
description: Przegląd funkcji słowników dynamicznych Intlayer, kolekcji i wariantów, do tworzenia elastycznej, sterowanej w czasie wykonywania treści i18n.
keywords:
  - Słowniki dynamiczne
  - Kolekcje
  - Warianty
  - Intlayer
  - Internacjonalizacja
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "Dodano optymalizację buildu i zachowanie ładowania"
  - version: 9.1.0
    date: 2026-06-26
    changes: "Scalono rekordy dynamiczne z wariantami, `variant` przyjmuje teraz ciąg znaków lub obiekt"
  - version: 9.0.0
    date: 2026-06-12
    changes: "Wydanie funkcji słowników dynamicznych"
author: aymericzip
---

# Słowniki dynamiczne

Dwa pola metadanych najwyższego poziomu pozwalają, by klucz miał więcej niż jeden statyczny słownik. Deklaruje się je w pliku treści, bez funkcji opakowującej.

| Funkcja                                                                                                       | Pole metadanych                          | Selektor w `useIntlayer`                         |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------ |
| [Kolekcje](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/collections.md) | `item: N`                                | `{ item: N }`                                    |
| [Warianty](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/variants.md)    | `variant: "name"` _lub_ `variant: { … }` | `{ variant: "name" }` _lub_ `{ variant: { … } }` |

Oba łączą się z argumentem locale i obsługują leniwe ładowanie przez `importMode`.

## Kiedy czego używać

- **Kolekcje**: uporządkowana lista elementów zarządzanych w osobnych plikach (wpisy FAQ, posty na blogu, produkty).
- **Warianty**: nazwane lub strukturalne alternatywy treści:
  - wariant **tekstowy** do testów A/B, banerów sezonowych lub feature flag;
  - wariant **obiektowy** dla rekordów Studio, treści zależnej od użytkownika lub dowolnej treści adresowanej zestawem pól (dawne „rekordy dynamiczne").

> Dawne pole `meta` dla treści kluczowanej rekordami jest teraz częścią `variant`: przekaż do `variant` **obiekt**.

## Ujednoznacznianie selektora

Klucz może zadeklarować oba (np. kolekcję, której każdy element ma wariant). Kolejność rozwiązywania:

```
variant → item
```

Zatem `{ variant: "promo" }` dla klucza variant × item zwraca wszystkie elementy promo jako tablicę, a dodanie `{ item: 2 }` zawęża wynik do pojedynczego wpisu.

## Często Zadawane Pytania

<FAQ>

<Question title="Czy kilka plików treści może mieć ten sam klucz słownika?">

Tak. Zwykłe pliki z tym samym `key` są scalane w jeden słownik, a `priority` rozstrzyga, która wartość wygrywa w razie konfliktu. Dodanie `item` lub `variant` zamiast tego trzyma pliki osobno: `item` buduje listę czytaną w całości lub po jednym wpisie, a `variant` daje alternatywy, z których wybierana jest jedna.

</Question>

<Question title="Jak załadować przetłumaczoną treść po ID z bazy danych w React lub Next.js?">

Działają oba pola. Użyj `item: "<record id>"`, gdy rekordy tworzą listę, np. produkty lub wpisy, i odczytaj jeden przez `useIntlayer("products", { item: id })`. Użyj obiektowego `variant`, gdy wpis identyfikuje kilka pól, np. `{ id, userId }`. Nieznane ID zwraca `null`. Zobacz [kolekcje](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/collections.md).

</Question>

</FAQ>
