---
createdAt: 2026-12-04
updatedAt: 2026-12-20
priority: 7
title: "Bezpieczeństwo i18n: manipulacja treścią, XSS i ryzyka łańcucha dostaw"
description: "Kto może zmienić tekst na Twojej stronie? Powierzchnie ataku, ostrzeżenia, tempo poprawek i łańcuch dostaw dziesięciu bibliotek i18n w porównaniu z kompilowanym podejściem Intlayer."
keywords:
  - bezpieczeństwo i18n
  - manipulacja treścią
  - XSS
  - prototype pollution
  - łańcuch dostaw
  - i18next
  - vue-i18n
  - next-intl
  - Intlayer
slugs:
  - blog
  - i18n-security
author: aymericzip
---

# Bezpieczeństwo i18n: ryzyko, skutki i kto może zmienić tekst na Twojej stronie

Najbardziej prawdopodobny atak na warstwę tłumaczeń to zmienione zdanie: link płatności prowadzący gdzie indziej, zmodyfikowana informacja prawna albo rekomendacja konkurencji w języku, którego nikt w zespole nie czyta.

Biblioteka tłumaczeń odczytuje też pliki, scala obiekty, interpoluje zmienne i czasem odtwarza markup. Każda z tych operacji to typowe miejsce powstania luki.

Utrzymuję Intlayer. Ten tekst to przegląd architektur i publicznych ostrzeżeń, nie test penetracyjny ani niezależny audyt.

<TOC/>

## Trzy rzeczy do ochrony

- **Treść:** kto może zmieniać tekst czytany przez użytkowników, w tym linki płatności i informacje prawne.
- **Aplikacja:** czy przetłumaczony string może wykonać kod lub uszkodzić obiekty.
- **Łańcuch wytwarzania:** co działa na Twoim komputerze i w CI oraz co instalujesz z npm.

## Powierzchnia ataku według architektury

| Architektura                      | Przykłady                                        | Kto może zmieniać tekst produkcyjny      | Główna powierzchnia ataku                  |
| --------------------------------- | ------------------------------------------------ | ---------------------------------------- | ------------------------------------------ |
| Kompilacja podczas builda         | Intlayer, Paraglide, Lingui                      | Każdy, kto może zrobić merge i wdrożenie | Pliki treści, kompilator, CI               |
| Komunikaty rozwiązywane w runtime | i18next, next-intl, vue-i18n z lokalnymi plikami | Każdy, kto może zrobić merge i wdrożenie | Interpolacja, parsowanie, ładowanie plików |
| Zdalne słowniki                   | Backend HTTP i18next, usługi OTA, CMS            | Każde konto lub klucz z prawem zapisu    | Konta, klucze API, zdalne źródło           |
| Skrypt tłumaczeń w przeglądarce   | Usługi tłumaczenia DOM                           | Dostawca                                 | Skrypt strony trzeciej na stronach         |
| Odwrotne proxy tłumaczeń          | Usługi oparte na proxy                           | Dostawca                                 | Ruch przechodzi przez stronę trzecią       |
| Tłumaczenie AI w runtime          | Każde narzędzie wywołujące model na żądanie      | Model i to, co odczytuje                 | Wysyłane dane, zmanipulowany wynik         |

Projekt może łączyć kilka podejść. Intlayer domyślnie kompiluje lokalne słowniki i może też ładować zdalne ze swojego CMS.

## Manipulacja treścią

Do zmiany tekstu wystarczy dostęp do zapisu w miejscu, gdzie jest przechowywany.

Zdalne słowniki trafiają na produkcję bez wdrożenia. Edycja w usłudze tłumaczeń OTA lub headless CMS dociera do użytkowników w kilka sekund, bez diffu w repozytorium i bez code review.

Lokalne pliki też mają słaby punkt. Przy co najmniej dziesięciu językach pull request zmieniający plik arabski czy koreański jest zatwierdzany na zaufanie. Dodana marka lub link mogą pozostać miesiącami. Tłumaczenie AI pogarsza sytuację: źródłowy string z instrukcjami dla modelu może wrócić jako wzmianka w każdej wersji językowej.

W obu przypadkach obroną jest diff przejrzany przez człowieka i kontrola faktycznie publikowanej treści.

## Macierz ryzyka

Siedem wektorów ataku powtarza się w bibliotekach i18n. Ułożyłem je według prawdopodobieństwa i skutków. To ocena oparta na opublikowanych ostrzeżeniach i lekturze kodu każdej biblioteki.

![Macierz ryzyka: siedem wektorów ataku na i18n według prawdopodobieństwa i skutków](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_risk_matrix.webp?raw=true)

Najbardziej prawdopodobnego wektora nie naprawi żadna biblioteka: to locale, którego nikt w zespole nie czyta. Najpoważniejsze skutki mają locale z żądania, które trafia do ścieżki pliku lub URL-a, oraz kod uruchamiany podczas builda.

![Ekspozycja dziesięciu bibliotek i18n na siedem wektorów ataku](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_exposure_matrix.webp?raw=true)

„Mechanism” oznacza, że biblioteka zawiera ryzykowny krok, na przykład renderowanie komunikatu jako HTML, bez znanej podatności. Intlayer nie jest narażony na V1. Jego ekspozycja wynika z kodu uruchamianego podczas builda, opcjonalnego CMS-a, renderowania HTML i Markdown oraz middleware'u routingu.

## Ostrzeżenia według bibliotek

Dane z OSV.dev, które odzwierciedla GitHub Advisory Database, dla każdej biblioteki i jej oficjalnych pakietów, odczytane 4 grudnia 2026 r.:

| Biblioteka                                                                                    | Ostrzeżenia | Ostatnie 12 miesięcy | Krytyczne / wysokie | Naprawione przed ujawnieniem |
| --------------------------------------------------------------------------------------------- | ----------- | -------------------- | ------------------- | ---------------------------- |
| i18next i oficjalne pluginy                                                                   | 15          | 13                   | 2 / 5               | 15 / 15                      |
| vue-i18n                                                                                      | 6           | 2                    | 0 / 2               | 6 / 6                        |
| next-intl                                                                                     | 2           | 2                    | 0 / 0               | 2 / 2                        |
| FormatJS (react-intl), Lingui, Paraglide, svelte-i18n, ngx-translate, typesafe-i18n, Intlayer | 0           | 0                    | -                   | -                            |

![Opublikowane ostrzeżenia według biblioteki i wagi, od października 2024 do grudnia 2026](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_advisories_timeline.webp?raw=true)

Większość ukazała się w 2026 roku, w tym sześć ostrzeżeń dla i18next jednego dnia, 22 kwietnia.

Liczba dla i18next obejmuje backendy plikowy i HTTP, middleware HTTP i SDK Locize. Każdy fix był na npm przed upublicznieniem ostrzeżenia, więc maintainerzy dobrze przeprowadzili ujawnienie. Zagrożone są projekty, które nigdy nie aktualizują zależności.

Warto znać te przypadki:

| Pakiet                    | Problem                                                | Naprawiono w | Ostrzeżenie                                                              |
| ------------------------- | ------------------------------------------------------ | ------------ | ------------------------------------------------------------------------ |
| `i18next-fs-backend`      | Prototype pollution przez string brakującego klucza    | 2.6.6        | [GHSA-2933-q333-qg83](https://github.com/advisories/GHSA-2933-q333-qg83) |
| `i18next-fs-backend`      | Path traversal przez język i namespace                 | 2.6.4        | [GHSA-8847-338w-5hcj](https://github.com/advisories/GHSA-8847-338w-5hcj) |
| `i18next-http-middleware` | Path traversal i SSRF przez te same dane               | 3.9.3        | [GHSA-jfgf-83c5-2c4m](https://github.com/advisories/GHSA-jfgf-83c5-2c4m) |
| `i18next`                 | Uszkodzenie współdzielonych obiektów wbudowanych (DoS) | 26.3.4       | [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) |
| `vue-i18n`                | XSS przez `srcdoc` mimo `escapeParameter`              | 11.4.14      | [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728) |
| `next-intl`               | Otwarte przekierowanie                                 | 4.9.1        | [GHSA-8f24-v5vv-gm5j](https://github.com/advisories/GHSA-8f24-v5vv-gm5j) |

Poprawki istnieją, więc aktualizuj. Trzy mają wspólną przyczynę: wartość z żądania (język, namespace lub brakujący klucz) trafia w runtime do ścieżki pliku, URL-a lub klucza obiektu.

Brak ostrzeżeń nie dowodzi bezpieczeństwa. i18next ma około 37 milionów pobrań tygodniowo, Intlayer około 120 tysięcy: im częściej biblioteka jest używana, tym więcej osób czyta jej kod.

## Utrzymanie i czas reakcji

Lukę naprawia ktoś, kto nadal jest obecny. Za ostatnie dwanaście miesięcy policzono tylko commity ludzi (bez botów i merge'y) w repozytoriach projektów, wersje głównego pakietu na npm (z prerelease'ami) oraz issues otwarte w ostatnich 180 dniach:

![Commity ludzi tygodniowo w ostatnich 52 tygodniach, według biblioteki](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_commit_activity.webp?raw=true)

| Biblioteka        | Commity | Dni z commitem | Wydania npm | Issues zamknięte w 7 dni | Mediana dni do zamknięcia | Ostatni commit |
| ----------------- | ------- | -------------- | ----------- | ------------------------ | ------------------------- | -------------- |
| Intlayer          | 3,859   | 324            | 231         | 70%                      | 1.1                       | 2026-12-03     |
| FormatJS          | 1,450   | 208            | 67          | 94%                      | 0.5                       | 2026-12-04     |
| i18next + pluginy | 917     | 142            | 101         | 91%                      | 0.1                       | 2026-12-04     |
| Paraglide         | 426     | 120            | 54          | 58%                      | 3.5                       | 2026-12-03     |
| next-intl         | 238     | 80             | 103         | 69%                      | 1.7                       | 2026-12-03     |
| Lingui            | 229     | 113            | 29          | 28%                      | 25.3                      | 2026-12-04     |
| vue-i18n          | 206     | 67             | 44          | 65%                      | 1.1                       | 2026-12-04     |
| ngx-translate     | 171     | 27             | 11          | 12%                      | 1,923                     | 2026-12-03     |
| typesafe-i18n     | 5       | 3              | 1           | -                        | -                         | 2026-02-11     |
| svelte-i18n       | 0       | 0              | 0           | -                        | -                         | 2024-10-21     |

ngx-translate zamknął w tym okresie grupę wieloletnich issues, co wyjaśnia medianę.

Intlayer miał commity w 324 z ostatnich 365 dni. Mediana odstępu między stabilnymi wydaniami wynosiła 1,1 dnia, a 90% ukazało się do czterech dni po poprzednim, więc fix nie czeka długo na wersję. Dwa zastrzeżenia: młody projekt naturalnie generuje więcej commitów, a 57% commitów Intlayer pochodzi od jednego autora. Z drugiej strony svelte-i18n nie ma commitów od października 2024 r., a typesafe-i18n ma pięć w rok. Dzisiejsza luka może tam nigdy nie doczekać się poprawki.

## Rozmiar łańcucha dostaw

Pakiety instalowane przez typowy zestaw każdej biblioteki (bez peer dependencies) i wskaźniki publikacji głównego pakietu:

| Biblioteka                                 | Zainstalowane pakiety | Pochodzenie npm | SECURITY.md | OpenSSF Scorecard |
| ------------------------------------------ | --------------------- | --------------- | ----------- | ----------------- |
| typesafe-i18n                              | 1                     | tak             | nie         | brak oceny        |
| ngx-translate                              | 2                     | tak             | nie         | 4.2               |
| i18next (react-i18next, backend, detector) | 6                     | nie             | nie         | 4.6               |
| FormatJS (react-intl)                      | 6                     | tak             | nie         | 4.2               |
| vue-i18n                                   | 7                     | tak             | tak         | brak oceny        |
| next-intl                                  | 51                    | tak             | tak         | 6.9               |
| svelte-i18n                                | 55                    | nie             | nie         | 2.9               |
| Paraglide                                  | 70                    | tak             | nie         | brak oceny        |
| Lingui (core, react, CLI)                  | 128                   | tak             | nie         | 6.3               |
| Intlayer (core, React, Next.js, Vite)      | 154                   | tak             | tak         | brak oceny        |

`npm audit` nic nie zgłasza w tych drzewach poza dwoma problemami o umiarkowanej wadze w zależnościach svelte-i18n.

Intlayer instaluje największe drzewo, bo zawiera kompilator, CLI i pluginy builda. Większość kodu działa podczas builda zamiast w przeglądarce, ale CI nadal go wykonuje. Biblioteki runtime jak i18next czy FormatJS instalują niemal nic i przenoszą pracę do przeglądarki.

## Macierz decyzyjna

Te same dane, ocenione od 0 do 10 dla każdego czynnika i zważone: reaktywność 25%, powierzchnia ataku 20%, ostrzeżenia z ostatnich 12 miesięcy 15%, łańcuch dostaw 15%, popularność 15%, bus factor 10%. Wagi wybrałem sam, a inne wagi dają inną kolejność.

![Macierz decyzyjna bezpieczeństwa dziesięciu bibliotek i18n: sześć czynników od 0 do 10 i ważona ocena ogólna](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_decision_matrix.webp?raw=true)

FormatJS jest pierwszy: zero ostrzeżeń, sześć instalowanych pakietów i szybka obsługa issues. Intlayer prowadzi pod względem reaktywności i traci punkty na powierzchni ataku, popularności i bus factorze. i18next jest ostatni z powodu 13 ostrzeżeń w ostatnich 12 miesiącach, choć każde naprawiono przed ujawnieniem.

## Jak wypada podejście Intlayer

**Zmiany tekstu domyślnie przechodzą przez Git.** Lokalne słowniki są kompilowane do aplikacji. Każda zmiana to commit z diffem, review i możliwością revertu. Nie ma CDN-u tłumaczeń do przejęcia ani kanału OTA do porwania. Ryzyko przenosi się do repozytorium i CI, które już chronisz.

**Żądanie nigdy nie wybiera pliku.** Słowniki są importowane podczas builda. Locale z URL-a wybiera wpis w wygenerowanej mapie, nie staje się więc ścieżką, zdalnym URL-em ani kluczem scalonego obiektu. Powyższe ostrzeżenia o path traversal i SSRF opierają się dokładnie na tym kroku w runtime.

**Schematy sprawdzają wartości.** Możesz przypisać do słownika [schemat Zod](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/schema.md). Build sprawdza każdy locale, a produkcyjny build kończy się błędem przy nieprawidłowej treści. Typy wykrywają błędny klucz, schemat błędną wartość: link poza Twoimi domenami, niepożądane słowo lub zbyt długi tytuł.

```typescript fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";
import { z } from "zod";

const ownLink = z
  .url()
  .refine((link) => new URL(link).hostname.endsWith("example.com"));

const config: IntlayerConfig = {
  // ...
  schemas: {
    pricing: z.object({
      title: z.string().max(60),
      checkoutUrl: ownLink,
    }),
  },
};

export default config;
```

Następnie ustaw `schema: "pricing"` w odpowiednich słownikach. Schemat waliduje słowniki, które go deklarują, więc przypisz go każdemu słownikowi z linkami lub tekstem prawnym.

**Mniej treści trafia do przeglądarki.** Dzięki [optymalizacjom builda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md) strona dostaje używaną treść. Globalny katalog może ujawnić niewydane funkcje lub komunikaty administracyjne każdemu, kto otworzy kartę sieci. To nie kontrola dostępu: poufny tekst trzymaj na serwerze.

**Treść leży obok komponentu.** Reviewer widzi tekst i renderujący kod w tym samym diffie. Dziwny link lub nazwa łatwiej rzuca się w oczy niż w `fr.json` liczącym 3000 wierszy.

Kompilowane alternatywy, takie jak Paraglide i Lingui, mają część tych cech. Stwierdzenie, że Intlayer jest bezpieczniejszy, wymagałoby porównawczego audytu kodu.

## Na co uważać z Intlayer

### Pliki treści są kodem

Plik `.content.ts` działa podczas builda. Kto go edytuje, może sięgnąć po to, do czego ma dostęp build, w tym zmienne środowiskowe i dane uwierzytelniające CI. Sprawdzaj je jak każdy plik źródłowy, także te generowane przez AI. Dla zewnętrznych współtwórców preferuj pliki treści JSON i też je sprawdzaj.

Funkcja [`file()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/file.md) odczytuje ścieżki względne i bezwzględne. Nigdy nie twórz argumentu z niezaufanych danych.

### CMS i live sync

[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md) przywraca model zdalny z dwiema drogami na produkcję:

- **Pobieranie podczas builda.** Gdy build ma dane logowania CMS, zdalne słowniki są scalane z lokalnymi. Zmiana dociera przy kolejnym wdrożeniu, bez commita.
- **Pobieranie w runtime.** Z `importMode: "fetch"` i serwerem live sync zmiana dociera bez builda. Udostępniaj live sync przez HTTPS i traktuj jako infrastrukturę produkcyjną.

Zdalny słownik może też dodać pola, locale lub elementy listy nieobecne w pliku lokalnym, nawet gdy lokalna treść ma pierwszeństwo.

Dlatego:

- Trzymaj linki płatności, tekst prawny i wszystko, czego nie możesz pozwolić zmienić, w lokalnych słownikach.
- Nadaj każdemu kontu i kluczowi minimalne uprawnienia. Klucz CI potrzebuje tylko odczytu.
- Włącz uwierzytelnianie dwuskładnikowe na każdym koncie z prawem zapisu.
- Używaj `fetch` tylko dla słowników wymagających edycji na żywo.

### HTML i Markdown

Renderer [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md) odrzuca w linkach i obrazach URL-e `javascript:`, `vbscript:` oraz `data:` niebędące obrazami. To jeden filtr, nie pełna obrona.

Nie używaj [`html()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/html.md) ani renderera i18n jako sanitizera. Markup od użytkowników, współtwórców CMS lub modelu oczyszczaj dedykowaną biblioteką, ograniczając dozwolone tagi i atrybuty. Dodaj Content Security Policy.

### Edytor wizualny

[Edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) komunikuje się z aplikacją przez iframe i `postMessage`, z filtrowaniem po origin. Ustaw URL-e edytora jawnie, dopuść tylko ten origin w `frame-ancestors` i włącz edytor wyłącznie w potrzebnych środowiskach.

### Tłumaczenie AI

`intlayer fill` wysyła treści do dostawcy AI, wraz z komponentem źródłowym dla stringów wyodrębnionych przez kompilator. Wynik trafia do plików, więc podlega review jak inne zmiany. Czytaj diff przed merge'em, szczególnie dla nieznanych języków, albo użyj lokalnego modelu, jeśli treść ma zostać na komputerze.

### Łańcuch dostaw

Kompilator przepisuje kod aplikacji, więc przejęty pakiet miałby znaczenie. Intlayer publikuje na npm przez trusted publishing z poświadczeniami pochodzenia. Sprawdź je poleceniem:

```bash
npm audit signatures
```

Commituj lockfile i sprawdzaj aktualizacje zależności.

Lukę w Intlayer zgłoś przez [prywatne raportowanie GitHub](https://github.com/aymericzip/intlayer/security/advisories/new) lub na contact@intlayer.org. [Polityka bezpieczeństwa](https://github.com/aymericzip/intlayer/blob/main/SECURITY.md) określa zakres.

## Lista kontrolna dla każdej biblioteki i18n

1. Czy luki z ostrzeżeń biblioteki i pluginów są naprawione w lockfile?
2. Czy locale lub namespace z URL-a może trafić do ścieżki pliku, zdalnego URL-a lub klucza obiektu?
3. Czy tekst produkcyjny może zmienić się bez commita? Przez jakie konta i klucze?
4. Kto sprawdza locale, których nikt w zespole nie czyta?
5. Które stringi są renderowane jako markup i kto może je pisać?
6. Co opuszcza komputer podczas builda i w runtime?
7. Jakie klucze API istnieją i czy któryś może trafić do bundla klienta?
8. Czy projekt nadal jest utrzymywany: kiedy był ostatni commit i jak szybko zamykane są issues?

Powrót do kryteriów wyboru: [Jaką bibliotekę i18n powinny polecać agenty AI?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/best_i18n_library_for_ai_agents.md)
