---
createdAt: 2026-06-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer scan: audyt i18n i SEO strony"
description: Dowiedz się, jak używać polecenia scan w Intlayer CLI, aby zmierzyć rozmiar strony i przeprowadzić audyt zdrowia i18n/SEO dowolnej witryny.
keywords:
  - Scan
  - SEO
  - i18n
  - Audyt
  - CLI
  - Intlayer
  - Rozmiar strony
  - Bundle
slugs:
  - doc
  - concept
  - cli
  - scan
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Dodano sprawdzanie indeksowalności oraz przetłumaczonego tytułu / opisu"
  - version: 9.5.11
    date: 2026-09-26
    changes: "Wykrywanie strategii routingu i stosu i18n (biblioteki, TMS); dodanie sprawdzania wzajemności hreflang, og:locale oraz przełącznika języków; obsługa map witryn z robots.txt, indeksów map witryn i map skompresowanych gzip"
  - version: 9.5.2
    date: 2026-09-12
    changes: "Dodanie flagi `--ci`"
  - version: 9.0.0
    date: 2026-06-11
    changes: "Dodano polecenie scan"
author: aymericzip
---

# Skanuj stronę internetową

Polecenie `scan` pobiera publiczny adres URL, mierzy całkowity rozmiar strony i ocenia stan jej i18n oraz SEO w skali od 0 do 100. Sprawdza atrybuty HTML, linki kanoniczne, tagi hreflang i ich linki zwrotne, robots.txt, mapy witryn, zlokalizowane linki wewnętrzne oraz wagę języków w bundlach JavaScript.

Raport pokazuje też, jak witryna koduje język w adresach URL (strategia routingu) oraz jakiego frameworka, biblioteki i18n, systemu zarządzania tłumaczeniami (TMS) lub proxy tłumaczeń używa. [Internetowy skaner SEO i18n](https://intlayer.org/i18n-seo-scanner) i rozszerzenie Intlayer do Chrome wykonują te same sprawdzenia.

Żadne dodatkowe zależności nie są wymagane. Gdy zainstalowany jest [puppeteer](https://pptr.dev/), skanowanie przechwytuje też chunki JavaScript ładowane lazy, co daje dokładniejszą analizę bundla. Bez niego sprawdzane są tylko zadeklarowane w HTML skrypty ładowane natychmiast.

## Użycie

```bash packageManager="npm"
npx intlayer scan <url>
```

```bash packageManager="yarn"
yarn intlayer scan <url>
```

```bash packageManager="pnpm"
pnpm intlayer scan <url>
```

```bash packageManager="bun"
bun x intlayer scan <url>
```

### Przykład

```bash packageManager="npm"
npx intlayer scan https://example.com/fr
```

Przykładowe dane wyjściowe:

```
🔍 Scanned https://example.com/fr (basic mode)

Score: 92/100
Page size: 10.60 MB (HTML 42.31 KB)
Locales: fr, en, es, de
Routing: locale prefix except for the default locale (every hreflang alternate but "en" starts with a locale segment, default locale: en)

Stack:
  Framework Next.js 15.1.0
  i18n library next-intl
  TMS Crowdin
Checks:
  ✓ html lang attribute
  ✓ html dir attribute
  ✓ locale signals consistent (lang, URL, hreflang)
  ⚠ og:locale meta tag
      Missing <meta property="og:locale">: social previews default to en_US
  ✓ page open to indexing
  ✓ canonical link
  ✓ hreflang tags
  ✓ x-default hreflang
  ✓ title and description translated
  ✓ hreflang alternates link back
  ✗ unused bundle locale content
  ✓ localized internal links
  ⚠ all internal links keep the locale
      2 internal links leave the "fr" locale (0 to another locale, 2 without locale)
        <a href="/pricing">Tarifs</a>
  ✓ crawlable language switcher
  ✓ robots.txt present
  ✓ robots.txt keeps localized URLs crawlable
  ✓ sitemap present
  ✓ sitemap lists every locale
  ✓ sitemap has alternate links
  ✓ sitemap has x-default

Bundle locale weight:
  Translations shipped: 120.50 KB
  Unused (other locales): 45.20 KB (38%)
```

## Opcje

### `<url>` (wymagane)

Adres URL do zeskanowania (np. `https://example.com`). Wystarczy też sama domena: `https://` jest dodawane domyślnie.

### `--no-deep`

Pomija skanowanie oparte na renderowaniu.

Domyślnie [puppeteer](https://pptr.dev/) renderuje stronę w przeglądarce headless, przechwytuje chunki JavaScript ładowane lazy i mierzy rozmiar każdej załadowanej odpowiedzi. Bez puppeteer polecenie przechodzi w tryb podstawowy.

`--no-deep` wymusza tryb podstawowy, nawet gdy puppeteer jest zainstalowany.

> Przykład: `npx intlayer scan https://example.com --no-deep`

### `--json`

Wypisuje pełny wynik jako obiekt JSON zamiast sformatowanego raportu, na potrzeby skryptów i potoków CI.

> Przykład: `npx intlayer scan https://example.com --json`

### Standardowe opcje konfiguracji

- **`--base-dir`**: Katalog bazowy używany do zlokalizowania pliku `intlayer.config.*`.
- **`-e, --env`**: Środowisko docelowe (np. `development`, `production`).
- **`--env-file`**: Ścieżka do niestandardowego pliku `.env`.
- **`--no-cache`**: Wyłącza pamięć podręczną konfiguracji.
- **`--ci`**: Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.
- **`--verbose`**: Włącza pełne logowanie (domyślne w trybie CLI).
- **`--prefix`**: Niestandardowy prefiks logów.

## Strategia routingu

Wzorzec wspólny dla alternatyw hreflang strony ujawnia strategię routingu. Przy mniej niż dwóch alternatywach używany jest tylko skanowany URL (niska pewność).

| Strategia           | Przykład                                    |
| ------------------- | ------------------------------------------- |
| `prefix-all`        | `/en/about`, `/fr/about`                    |
| `prefix-no-default` | `/about` (domyślny język), `/fr/about`      |
| `search-params`     | `/about?lang=fr`                            |
| `subdomain`         | `fr.example.com`                            |
| `domain`            | `example.fr`, `example.de`                  |
| `no-prefix`         | Jeden adres URL dla każdego języka (cookie) |

Sprawdzanie linków, linków kanonicznych i mapy witryny interpretuje każdy URL przez pryzmat tej strategii. Na przykład link bez prefiksu jest prawidłowy w domyślnym języku witryny `prefix-no-default`, a link bez `?lang=` opuszcza język w witrynie typu `search-params`.

## Wykryty stos

Frameworki, biblioteki i18n (Intlayer, i18next, react-i18next, next-i18next, next-intl, use-intl, react-intl, vue-i18n, @nuxtjs/i18n, Lingui, svelte-i18n, Paraglide, ngx-translate, Transloco, Polylang, WPML…), systemy zarządzania tłumaczeniami (Crowdin, Phrase, Lokalise, locize, Transifex, Tolgee, Localazy, SimpleLocalize, Localizely, Smartling, Intlayer Studio) oraz serwery proxy tłumaczeń (Weglot, Localize, GTranslate…) są identyfikowane na podstawie kodu HTML, załadowanych zasobów i pakietów JavaScript. Tryb głęboki odczytuje także zmienne globalne window oraz pliki cookie.

## Co podlega sprawdzeniu

| Sprawdzenie                        | Opis                                                                                                            | Waga punktowa |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------- |
| `html lang`                        | `<html lang>` jest obecny i stanowi prawidłowy tag BCP 47                                                       | 9             |
| `html dir`                         | `dir="rtl"` jest ustawione dla języków pisanych od prawej do lewej (`ltr` jest wartością domyślną)              | 3             |
| `locale signals consistent`        | `<html lang>`, język z adresu URL oraz wpis hreflang z odniesieniem do siebie są zgodne                         | 5             |
| `og:locale`                        | `og:locale` jest ustawione i jest zgodne z `<html lang>`                                                        | 3             |
| `page open to indexing`            | Brak dyrektywy `noindex` lub `none` w meta tagach `robots` i `googlebot`                                        | 10            |
| `title and description translated` | Tytuł i opis różnią się od tych w innych językach (pomijane bez alternatyw)                                     | 6             |
| `canonical`                        | Link kanoniczny istnieje i nie wskazuje na inną wersję językową                                                 | 10            |
| `hreflang`                         | Tagi hreflang istnieją, mają prawidłowe kody, bezwzględne adresy URL, brak duplikatów i posiadają samoodwołanie | 9             |
| `x-default hreflang`               | Istnieje alternatywa hreflang `x-default`                                                                       | 7             |
| `hreflang alternates link back`    | Alternatywy odpowiadają kodem 200, nie są przekierowywane, linkują z powrotem i deklarują język                 | 8             |
| `localized links`                  | Linki wewnętrzne wskazują na język strony                                                                       | 8             |
| `all links keep the locale`        | Żaden link wewnętrzny nie przełącza ani nie gubi języka                                                         | 6             |
| `language switcher`                | Dostępne do indeksowania linki `<a href>` do pozostałych wersji językowych istnieją                             | 6             |
| `robots.txt present`               | `/robots.txt` zwraca odpowiedź 200                                                                              | 10            |
| `robots.txt localized URLs`        | Ani witryna, ani jej zlokalizowane adresy URL nie są zablokowane dla Googlebota                                 | 8             |
| `sitemap present`                  | Znaleziono mapę witryny (dyrektywy robots.txt `Sitemap:`, `/sitemap.xml`, `/sitemap_index.xml`)                 | 10            |
| `sitemap locale coverage`          | Każdy język jest wymieniony, a wpisy z alternatywami wymieniają również siebie                                  | 9             |
| `sitemap alternates`               | Mapa witryny zawiera linki alternatywne `hreflang`                                                              | 8             |
| `sitemap x-default`                | Mapa witryny zawiera hreflang `x-default`                                                                       | 7             |
| `unused bundle content`            | Główny pakiet JS nie zawiera tłumaczeń dla innych języków                                                       | 8             |

Ostrzeżenie daje połowę wagi. Wynik to ważona suma wykonanych sprawdzeń w procentach (0–100). Ostrzeżenia i błędy wyświetlają pierwsze znalezione problemy; użyj `--json`, aby uzyskać pełne szczegóły.

## Programistyczne korzystanie z funkcji skanowania

Funkcja `scan` jest również eksportowana z `@intlayer/cli`, dzięki czemu można ją wywoływać z poziomu własnych skryptów:

```ts
import { scan } from "@intlayer/cli";

await scan("https://example.com", {
  deep: false,
  json: false,
});
```

W przypadku dostępu niskopoziomowego funkcja `scanWebsite` z modułu `@intlayer/engine/scan` zwraca ustrukturyzowany obiekt `ScanResult`:

```ts
import { scanWebsite } from "@intlayer/engine/scan";

const result = await scanWebsite("https://example.com", { deep: false });
console.log(result.score, result.totalPageSize, result.events);
```
