---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Dokumentacja pakietu react-native-intlayer
description: Wsparcie React Native dla Intlayer, zapewniające providerów, hooki, polyfille i konfigurację Metro.
keywords:
  - react-native-intlayer
  - react-native
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - react-native-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Usunięcie przestarzałych eksportów"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Dodano subpath navigation i opcję navigation w configMetroIntlayer"
  - version: 9.0.0
    date: 2026-06-25
    changes: "Reeksportowanie pełnego API react-intlayer (hooki, narzędzia, podścieżki format/html/markdown), aby aplikacja React Native zależała tylko od react-native-intlayer"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Ujednolicona dokumentacja dla wszystkich eksportów"
author: aymericzip
---

# Pakiet react-native-intlayer

Pakiet `react-native-intlayer` dostarcza niezbędne narzędzia do integracji Intlayer z aplikacjami React Native. Reeksportuje pełne API `react-intlayer` (hooki i narzędzia) wraz z gotowym na React Native `IntlayerProvider`, a także polyfille i konfigurację Metro wymaganą przez React Native.

> W aplikacji React Native importuj **wszystko** z `react-native-intlayer`. Nie musisz instalować ani importować `react-intlayer` bezpośrednio.

## Instalacja

```bash
npm install react-native-intlayer
```

## Eksporty

### Provider

| Komponent          | Opis                                                                                                                       |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerProvider` | Komponent Provider, który otacza Twoją aplikację i udostępnia kontekst Intlayer. Automatycznie stosuje wymagane polyfille. |

```tsx
import { IntlayerProvider } from "react-native-intlayer";
```

### Hooki i narzędzia

Są reeksportowane z `react-intlayer`, więc możesz importować je bezpośrednio z `react-native-intlayer`:

| Eksport                                                                         | Opis                                                                            |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `useIntlayer`                                                                   | Dostęp do zlokalizowanej zawartości dla klucza słownika.                        |
| `useLocale`                                                                     | Odczyt i zmiana bieżącej lokalizacji.                                           |
| `useDictionary`, `useDictionaryAsync`, `useDictionaryDynamic`, `useLoadDynamic` | Ładowanie zawartości słownika na różne sposoby.                                 |
| `useI18n`                                                                       | Hook kompatybilny z i18next.                                                    |
| `useIntl`                                                                       | Obiekt `Intl` powiązany z bieżącym językiem, do formatowania liczb, dat i list. |
| `t`                                                                             | Pomocnik tłumaczenia inline.                                                    |
| `getIntlayer`, `getDictionary`                                                  | Imperatywne gettery zawartości.                                                 |
| `localeInStorage`, `setLocaleInStorage`, `useLocaleStorage`                     | Pomocniki trwałości lokalizacji.                                                |

```tsx
import { useIntlayer, useLocale, t } from "react-native-intlayer";
import { useIntl } from "react-native-intlayer/format";
```

### Polyfill

| Funkcja            | Opis                                                                                |
| ------------------ | ----------------------------------------------------------------------------------- |
| `intlayerPolyfill` | Funkcja, która stosuje niezbędne polyfille dla React Native, aby wspierać Intlayer. |

```tsx
import { intlayerPolyfill } from "react-native-intlayer";
```

> Polyfill jest stosowany automatycznie podczas importowania `react-native-intlayer`.

### Formatery

Hooki do formatowania liczb, dat i inne oparte na Intl są dostępne z podścieżki `/format`:

```tsx
import { useNumber, useDate } from "react-native-intlayer/format";
```

### Renderowanie Markdown i HTML

```tsx
import { MarkdownProvider } from "react-native-intlayer/markdown";
import { HTMLProvider } from "react-native-intlayer/html";
```

### Zlokalizowana nawigacja

Lokalizuje linki i nawigację Expo Router dla aplikacji wdrażanych również w webie (`/about` prowadzi do `/fr/about`). Zobacz [Lokalizacja linków Expo Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_react_native+expo.md).

| Eksport (`react-native-intlayer/navigation`) | Opis                                                                                                              |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `localize`                                   | Opakowuje komponent, hook lub obiekt routera (`Link`, `useRouter`, `router`), aby jego cele podążały za językiem. |
| `useLocalizeHref`                            | Zwraca funkcję lokalizującą jeden cel dla bieżącego języka.                                                       |

```tsx
import { localize } from "react-native-intlayer/navigation";
```

### Konfiguracja Metro

Pakiet `react-native-intlayer` dostarcza narzędzia do konfiguracji Metro, aby zapewnić prawidłowe działanie Intlayer z React Native.

| Funkcja                   | Opis                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| `configMetroIntlayer`     | Funkcja asynchroniczna, która przygotowuje Intlayer i scala konfigurację Metro.             |
| `configMetroIntlayerSync` | Funkcja synchroniczna, która scala konfigurację Metro bez przygotowywania zasobów Intlayer. |
| `exclusionList`           | Tworzy wzorzec RegExp dla blockList Metro, aby wykluczyć pliki zawartości z bundla.         |

```tsx
import { configMetroIntlayer } from "react-native-intlayer/metro";
```

Przekaż `{ navigation: true }` jako drugi argument, aby lokalizować importy `expo-router` w Twoim kodzie, gdy Metro buduje bundle: `configMetroIntlayer(defaultConfig, { navigation: true })`.
