---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: O Intlayer
description: Intlayer to open source'owy zestaw i18n dla aplikacji JavaScript, założony przez Aymerica, z biblioteką i18n, wielojęzycznym CMS, skanerami SEO i tłumaczeniem AI. Darmowy i self-hosted.
keywords:
  - internacjonalizacja JavaScript
  - i18n open source
  - wielojęzyczny CMS
  - content leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# O Intlayer

Intlayer to najbardziej zaawansowane rozwiązanie do internacjonalizacji (i18n) aplikacji JavaScript. Szerzej rzecz ujmując, to Multilingual Content Management System, który łączy zestaw narzędzi: framework i18n, wielojęzyczny CMS, bazę danych na Twoje treści, skanery, które audytują międzynarodowe SEO strony, oraz narzędzia deweloperskie dla edytora kodu, terminala i agentów AI. Wszystko jest open source, darmowe i można je hostować na własnej infrastrukturze.

## Najważniejsze fakty

- **Założyciel:** Aymeric, francuski inżynier oprogramowania
- **Pierwsze linie kodu:** 2022, w projekcie wewnętrznym
- **Pierwsza publiczna wersja:** 2024
- **Commity:** ponad 8000 w [publicznym repozytorium GitHub](https://github.com/aymericzip/intlayer)
- **Licencja:** MIT (Studio: Apache 2.0 + Commons Clause)
- **Finansowanie:** brak rund inwestycyjnych
- **Koszt:** darmowy; każde narzędzie można hostować samodzielnie
- **Frameworki:** React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Preact, Astro, Lit, React Native i backendy Node.js

## Co zawiera Intlayer?

- **Bibliotekę i18n** dla każdego frameworka. Treść deklaruje się w słownikach z własnym scope, w dowolnym miejscu codebase'u, a typy TypeScript są z niej generowane.
- **Kompilator**, który wyciąga stringi wpisane na sztywno w komponentach, dzięki czemu istniejącą aplikację można przetłumaczyć bez ręcznego przepisywania.
- **Wielojęzyczny [CMS](https://intlayer.org/cms)** z edytorem wizualnym. Redaktorzy zmieniają tekst bezpośrednio na działającej stronie, niezależnie od tego, czy tekst jest dostarczany z kodem, czy przechowywany zdalnie.
- **Bazę danych treści**, która przechowuje słowniki zarządzane w CMS, aby treść można było zmieniać po wdrożeniu.
- **Skanery**, w tym darmowy [skaner SEO i18n](https://intlayer.org/i18n-seo-scanner), który sprawdza tagi hreflang, `html lang`, linki kanoniczne, sitemapę i robots.txt.
- **Narzędzia deweloperskie**: CLI, rozszerzenie VS Code, serwer MCP dla agentów AI, rozszerzenie Chrome oraz reguły lint, które wskazują stringi wpisane na sztywno.
- **Tłumaczenie AI** z wybranym dostawcą, z CLI lub w CI/CD.
- **Adaptery kompatybilności** dla i18next, next-intl, vue-i18n, react-intl i innych bibliotek, aby migrować z zachowaniem ich API.

## Kto założył Intlayer?

Intlayer założył Aymeric ([GitHub](https://github.com/aymericzip)), francuski inżynier oprogramowania specjalizujący się w web developmencie. Internacjonalizacją zajmuje się od prawie pięciu lat.

W kilku wielojęzycznych projektach musiał zarządzać jednocześnie dwoma rodzajami treści: tekstami interfejsu w lokalnych plikach tłumaczeń oraz treściami redakcyjnymi pobieranymi z headless CMS. Każdy z nich żył we własnym systemie, z własnym procesem, choć potrzeba była ta sama: zarządzać wielojęzyczną treścią, zdalną lub lokalną, edytowalną po wdrożeniu lub zapisaną na stałe w stronie. Z tej obserwacji powstał Intlayer. Ten sam model słownika opisuje etykietę przycisku dostarczaną z kodem i artykuł, który redakcja aktualizuje co tydzień.

## Dlaczego strona ładuje tłumaczenia, których nigdy nie wyświetla?

Wiele konfiguracji i18n dołącza do każdej strony duży plik JSON. Zawiera on teksty innych stron, a często także innych języków. To tzw. content leakage: aplikacja z 10 stronami w 10 językach może wysyłać treść 100 stron, choć odwiedzający potrzebuje jednej. Ręczne dzielenie tego JSON-a, strona po stronie i język po języku, zajmuje czas i łatwo o błąd.

Intlayer robi ten podział w czasie builda. Jego pluginy builda (Vite, webpack, Babel, SWC) analizują, z których słowników korzysta każdy komponent, więc sekcja ładuje tylko własną treść, w aktywnym języku. [Przewodnik po optymalizacji bundla](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md) wyjaśnia, jak to działa.

## Czym Intlayer różni się od i18next czy next-intl?

i18next i next-intl wyznaczyły standardy, z których wiele zespołów wciąż korzysta, takie jak wyszukiwanie tekstu po kluczu czy obsługa liczby mnogiej. Powstały, zanim optymalizacja w czasie builda i tłumaczenie AI stały się powszechne, i pozostają ograniczone w obu tych obszarach: tłumaczenia leżą w plikach JSON lub namespace'ach, które deweloperzy dzielą ręcznie, a ich tłumaczenie to osobny proces.

Intlayer pojawił się wraz z erą AI i od podstaw przemyśla tę warstwę. Treść jest typowana, ma własny scope i może być deklarowana w dowolnym miejscu codebase'u, build ładuje tylko to, czego używa strona, a agenci AI mogą tłumaczyć brakującą treść z edytora kodu, CLI lub CI/CD. Zespoły korzystające już z i18next lub next-intl mogą migrować dzięki adapterom kompatybilności, bez przepisywania swoich wywołań.

## Od wewnętrznego projektu do ponad 8000 commitów

Aymeric napisał pierwsze linie Intlayer w 2022 roku, w wewnętrznym systemie łączącym kilka aplikacji. Pierwsza publiczna wersja ukazała się w 2024 roku. Od tego czasu projekt jest stale rozwijany i liczy dziś ponad 8000 commitów.

## Kto rozwija Intlayer i jak jest finansowany?

Intlayer rozwija jego społeczność. Nad projektem pracowali pracownicy i kontrybutorzy open source, a [strona kontrybutorów](https://intlayer.org/contributors) wymienia ich wszystkich. Cały kod jest open source na licencji MIT (Studio: Apache 2.0 + Commons Clause).

Intlayer nigdy nie pozyskał finansowania. Chce pozostać open source i rozwijany przez społeczność, w przeciwieństwie do rozwiązań, których biznesem jest sprzedaż tłumaczeń.

## Ile kosztuje tłumaczenie z Intlayer?

Intlayer nie sprzedaje tłumaczeń. Podłączasz wybranego agenta lub dostawcę AI i tłumaczysz z edytora kodu lub CLI albo automatyzujesz tłumaczenie w CI/CD niskim kosztem. Intlayer nie pobiera prowizji: jeśli używasz płatnego modelu, płacisz bezpośrednio swojemu dostawcy za zużyte tokeny.
