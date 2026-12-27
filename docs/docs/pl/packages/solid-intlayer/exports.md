---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Dokumentacja pakietu solid-intlayer
description: Integracja specyficzna dla Solid z Intlayer, dostarczająca providery i hooki dla aplikacji Solid.
keywords:
  - solid-intlayer
  - solidjs
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - solid-intlayer
  - exports
history:
  - version: 9.8.2
    date: 2026-11-18
    changes: "Opis obsługi Solid 1 i Solid 2"
  - version: 10.0.0
    date: 2026-06-23
    changes: "Dodanie narzędzia usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Ujednolicona dokumentacja dla wszystkich eksportów"
author: aymericzip
---

# Pakiet solid-intlayer

Pakiet `solid-intlayer` dostarcza niezbędne narzędzia do integracji Intlayer z aplikacjami Solid. Zawiera providery i hooki do obsługi treści wielojęzycznych.

Obsługuje Solid 1.9 i Solid 2 w jednym pakiecie: zainstalowana wersja `solid-js` jest wykrywana w czasie działania, więc konfiguracja nie jest potrzebna.

## Instalacja

```bash
npm install solid-intlayer
```

## Eksporty

### Provider

Import:

```tsx
import "solid-intlayer";
```

| Komponent          | Opis                                                                         | Powiązany dokument                                                                                                            |
| ------------------ | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerProvider` | Główny provider, który otacza Twoją aplikację i dostarcza kontekst Intlayer. | [IntlayerProvider](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/solid-intlayer/IntlayerProvider.md) |

### Hooki

Import:

```tsx
import "solid-intlayer";
```

| Hook                   | Opis                                                                                                                                                 | Powiązany dokument                                                                                                      |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | Opiera się na `useDictionary`, ale wstrzykuje zoptymalizowaną wersję słownika pochodzącą z wygenerowanej deklaracji.                                 | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/solid-intlayer/useIntlayer.md)     |
| `useDictionary`        | Przetwarza obiekty przypominające słowniki (klucz, zawartość). Obsługuje tłumaczenia `t()`, enumeracje itp.                                          | -                                                                                                                       |
| `useDictionaryAsync`   | Tak jak `useDictionary`, ale obsługuje asynchroniczne słowniki.                                                                                      | -                                                                                                                       |
| `useDictionaryDynamic` | Tak jak `useDictionary`, ale obsługuje dynamiczne słowniki.                                                                                          | -                                                                                                                       |
| `useLocale`            | Zwraca bieżący locale i funkcję do jego ustawienia.                                                                                                  | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/solid-intlayer/useLocale.md)         |
| `usePathname`          | Zwraca bieżącą ścieżkę (pathname) jako `Accessor<string>` z usuniętym segmentem locale. Reaguje na `popstate`.                                       | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/solid-intlayer/usePathname.md)     |
| `useRewriteURL`        | Hook po stronie klienta do zarządzania przepisywaniem adresów URL. Automatycznie aktualizuje URL, jeśli istnieje zlokalizowana reguła przepisywania. | [useRewriteURL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/solid-intlayer/useRewriteURL.md) |
| `useIntl`              | Zwraca obiekt Intl dla bieżącego locale (`solid-intlayer/format`).                                                                                   | -                                                                                                                       |
| `useLoadDynamic`       | Hook do ładowania dynamicznych słowników.                                                                                                            | -                                                                                                                       |
| `t`                    | Wybiera zawartość na podstawie bieżącego locale.                                                                                                     | [tłumaczenie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/translation.md)                  |

### Komponenty

Import:

```tsx
import "solid-intlayer/markdown";
```

| Komponent          | Opis                                          |
| ------------------ | --------------------------------------------- |
| `MarkdownProvider` | Provider dla kontekstu renderowania Markdown. |
