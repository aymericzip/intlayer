---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "Własne domeny: osobna domena dla każdego locale"
description: Dowiedz się, jak skonfigurować routing lokalizacji oparty na domenach w Intlayer, aby obsługiwać różne lokalizacje z dedykowanych nazw hostów.
keywords:
  - Własne domeny
  - Routing domenowy
  - Routing
  - Internacjonalizacja
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "Typ zwracany przez getLocalizedUrl i getLocalizedPath jest zawężany na podstawie routing.domains, a sitemap zawiera alternatywy uwzględniające domeny."
  - version: 8.7.0
    date: 2026-04-03
    changes: "Dodano routing lokalizacji oparty na domenach poprzez konfigurację routing.domains."
author: aymericzip
---

# Własne domeny

Intlayer obsługuje routing lokalizacji oparty na domenach, co pozwala na obsługę określonych lokalizacji z dedykowanych nazw hostów. Na przykład chińscy goście mogą być kierowani na `intlayer.cn` zamiast `intlayer.org/zh`.

## Jak to działa

Mapa `domains` w `routing` kojarzy każdą lokalizację z nazwą hosta. Intlayer używa tej mapy w dwóch miejscach:

1. **Generowanie URL** (`getLocalizedUrl`): gdy docelowa lokalizacja znajduje się na _innej_ domenie niż bieżąca strona, zwracany jest bezwzględny adres URL (np. `https://intlayer.cn/about`). Gdy obie domeny się zgadzają, zwracany jest względny adres URL (np. `/fr/about`).
2. **Proxy serwera** (Next.js & Vite): przychodzące żądania są przekierowywane lub przepisywane w zależności od domeny, na którą trafiają.

### Domeny wyłączne vs współdzielone

- **Domena wyłączna** - tylko jedna lokalizacja jest mapowana na tę nazwę hosta (np. `zh → intlayer.cn`). Sama domena identyfikuje lokalizację, więc do ścieżki nie jest dodawany prefiks lokalizacji. `https://intlayer.cn/about` obsługuje chińską treść.
- **Domena współdzielona** - wiele lokalizacji jest mapowanych na tę samą nazwę hosta (np. zarówno `en`, jak i `fr` są mapowane na `intlayer.org`). Stosowany jest normalny routing oparty na prefiksach. `intlayer.org/fr/about` obsługuje francuską treść.

## Konfiguracja

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    domains: {
      // Domena współdzielona - en i fr używają routingu z prefiksem na intlayer.org
      en: "intlayer.org",
      // Domena wyłączna - zh ma własną nazwę hosta, prefiks /zh/ nie jest potrzebny
      zh: "intlayer.cn",
    },
  },
};

export default config;
```

Lokalizacje, które nie są wymienione w `domains`, nadal używają standardowego routingu z prefiksem bez żadnego nadpisywania domeny.

## Generowanie URL

### Lokalizacja w tej samej domenie (względny URL)

```ts
// Bieżąca strona: intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// → "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// → "/about"  (domyślna lokalizacja, brak prefiksu)
```

### Lokalizacja w innej domenie (bezwzględny URL)

```ts
// Bieżąca strona: intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// → "https://intlayer.cn/about"  (domena wyłączna, brak prefiksu /zh/)
```

### Obsługa z własnej domeny lokalizacji

```ts
// Bieżąca strona: intlayer.cn/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.cn" });
// → "/about"  (już na właściwej domenie - względny URL)

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.cn" });
// → "https://intlayer.org/fr/about"  (link międzydomenowy z powrotem do intlayer.org)
```

### Automatyczne wykrywanie bieżącej domeny

Parametr `currentDomain` jest opcjonalny. Gdy zostanie pominięty, `getLocalizedUrl` rozstrzyga go w następującej kolejności:

1. Nazwa hosta z bezwzględnego wejściowego adresu URL (np. `https://intlayer.org/about` → `intlayer.org`).
2. `window.location.hostname` w środowiskach przeglądarkowych.
3. Jeśli żadne z nich nie jest dostępne (SSR, generowanie statyczne), zwracany jest bezwzględny adres URL w domenie danego locale: to bezpieczny fallback. Względnemu adresowi nie można tu ufać: prefiks locale z domeną na wyłączność jest już usunięty, więc w domenie serwującej stronę prowadziłby do złego locale.

```ts
// Przeglądarka - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// → "https://intlayer.cn/about"  (wykryto automatycznie z window)

// Z bezwzględnego adresu URL - domena wykryta automatycznie
getLocalizedUrl("https://intlayer.org/about", "zh");
// → "https://intlayer.cn/about"
```

### `getMultilingualUrls` z domenami

`getMultilingualUrls` wywołuje `getLocalizedUrl` dla każdej lokalizacji, więc tworzy mieszankę względnych i bezwzględnych adresów URL w zależności od domeny wywołującego:

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.cn/about",
// }
```

Te bezwzględne adresy URL są gotowe do użycia w tagach `<link rel="alternate" hreflang="...">` dla SEO.

## Wnioskowanie typów

`routing.domains` jest serializowany do wygenerowanego augmentacji modułu, więc
`getLocalizedUrl` i `getLocalizedPath` zawężają swój typ zwracany do dokładnego
URL-a, do którego rozwiązuje się locale kierowany domeną, wraz z supresją prefiksu.

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.cn' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.cn/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (nigdy origin, i brak prefiksu /zh/)
```

Typ URL to **unia** dwóch wartości, które funkcja może zwrócić: bezwzględny URL na domenie locale'a i względny, który zwraca, gdy strona będąca renderowana już znajduje się na tej domenie. `getLocalizedPath` nie ma takiej niejednoznaczności, nigdy nie emituje origin, więc pozostaje pojedynczą literałem.

Locale'a, które dzielą domenę, zachowują swój normalny prefiks również w typie:

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> Regeneruj typy (`npx intlayer build`, lub dowolny dev server run) po
> zmianie `routing.domains`, zawężenie pochodzi z wygenerowanego
> `__RoutingRegistry`, a nie z samego pliku konfiguracyjnego.

## Zachowanie Proxy

### Next.js

Middleware `intlayerProxy` automatycznie obsługuje routing domenowy. Dodaj go do swojego `middleware.ts`:

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**Przekierowanie (Redirect)** - żądanie trafia do niewłaściwej domeny dla danego prefiksu lokalizacji:

```
GET intlayer.org/zh/about
→ 307 https://intlayer.cn/about
```

**Przepisanie (Rewrite)** - żądanie trafia do wyłącznej domeny lokalizacji bez prefiksu:

```
GET intlayer.cn/about
→ przepisz na /zh/about  (tylko wewnętrzny routing Next.js, URL pozostaje czysty)
```

### Vite

Plugin Vite `intlayerProxy` stosuje tę samą logikę podczas programowania:

> Od wersji Intlayer v9, `intlayerProxy()` jest zawarty bezpośrednio w pluginie `intlayer()` i jest domyślnie włączony za pomocą opcji `routing.enableProxy` (`true` domyślnie). Rejestrowanie go osobno, jak pokazano poniżej, jest teraz opcjonalne, jest zachowywane dla kompatybilności wstecznej i dla konfiguracji, które muszą kontrolować kolejność pluginów. Ustaw `routing.enableProxy: false`, aby zrezygnować.

- [notatki wydania v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/releases/v9.md)

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> **Uwaga**: w lokalnym programowaniu zazwyczaj znajdujesz się na `localhost`, więc przekierowania międzydomenowe będą wskazywać na domeny produkcyjne, a nie na inny lokalny port. Użyj nadpisania w pliku hosts (np. `127.0.0.1 intlayer.cn`) lub odwrotnego proxy, jeśli musisz przetestować routing wielodomenowy lokalnie.

## Przełącznik lokalizacji (Locale Switcher)

Hook `useLocale` z `next-intlayer` automatycznie obsługuje nawigację uwzględniającą domeny. Gdy użytkownik przełącza się na lokalizację w innej domenie, hook wykonuje nawigację po pełnej stronie (`window.location.href`) zamiast przejścia routera po stronie klienta, ponieważ router Next.js nie może przekraczać granic originu.

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <button
            onClick={() => setLocale(localeEl)}
            aria-current={localeEl === locale ? "true" : undefined}
          >
            {l.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

Nie jest wymagana żadna dodatkowa konfiguracja - `useLocale` wewnętrznie wykrywa `window.location.hostname` i decyduje między `router.replace` (ta sama domena) a `window.location.href` (inna domena).

## SEO: Linki alternatywne `hreflang`

Routing oparty na domenach jest powszechnie stosowany wraz z `hreflang`, aby poinformować wyszukiwarki, który adres URL ma zostać zaindeksowany dla każdego języka. Użyj `getMultilingualUrls`, aby wygenerować pełny zestaw alternatywnych adresów URL:

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // np. "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

To generuje:

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.cn/" />
```

## Podstawowe narzędzia

| Narzędzie                                         | Opis                                                                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `getLocalizedUrl(url, locale, { currentDomain })` | Zwraca względny lub bezwzględny adres URL w zależności od tego, czy docelowa lokalizacja znajduje się w bieżącej domenie. |
| `getMultilingualUrls(url, { currentDomain })`     | Zwraca mapę zlokalizowanych adresów URL z kluczem lokalizacji, mieszając odpowiednio względne i bezwzględne.              |
| `getPrefix(locale, { domains })`                  | Zwraca pusty prefiks dla lokalizacji z domeną wyłączną, w przeciwnym razie normalny prefiks.                              |
| `getLocalizedPath(path, locale, { domains })`     | Zwraca ścieżkę serwowaną w domenie locale, bez prefiksu i nigdy z origin.                                                 |
| `generateSitemap(entries, { domains })`           | Generuje alternatywy `hreflang` wskazujące własną domenę każdego locale.                                                  |

## Często Zadawane Pytania

<FAQ>

<Question title="Czy mogę używać subdomen takich jak fr.example.com dla każdego języka w Intlayer?">

Tak. Każda wartość `routing.domains` to nazwa hosta, więc subdomena działa jak osobna domena. Przy `{ en: "example.com", fr: "fr.example.com" }` francuskie strony są serwowane z `fr.example.com` bez prefiksu `/fr`, ponieważ ta nazwa hosta należy do jednego locale. Skieruj każdą subdomenę do tej samej aplikacji, a proxy Intlayer odczyta locale z nazwy hosta w żądaniu.

</Question>

<Question title="Czy w wielojęzycznej witrynie lepiej użyć osobnych domen, subdomen czy podkatalogów?">

Intlayer obsługuje wszystkie trzy. Podkatalogi (`/fr/about`) są domyślne i wymagają jednej nazwy hosta. Subdomeny (`fr.example.com`) i domeny krajowe (`example.fr`) konfiguruje się przez `routing.domains` i wymagają ustawienia DNS oraz hostingu dla każdej nazwy. Wyszukiwarki akceptują każdy układ, gdy strony deklarują alternatywy `hreflang`. Można je też łączyć: dać jednemu locale własną domenę, a pozostałe zostawić na prefiksach. Zobacz [konfigurację routingu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

</Question>

<Question title="Czy wybrany przez użytkownika język przenosi się między domenami locale?">

Przy routingu z prefiksami domena przypisana do jednego locale decyduje sama: `intlayer.cn/about` serwuje chiński bez względu na wcześniej zapisane locale. Przeglądarki ograniczają też cookies i `localStorage` do hosta, więc wybór zapisany na `intlayer.org` nie jest czytelny na `intlayer.cn`. Użyj przełącznika języków linkującego do domeny docelowej, co `useLocale` z `next-intlayer` robi za Ciebie.

</Question>

</FAQ>
