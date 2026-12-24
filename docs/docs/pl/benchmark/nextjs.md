---
createdAt: 2026-04-20
updatedAt: 2026-12-23
priority: 8
title: Najlepsze rozwiązanie i18n dla Next.js w 2027 r. - Raport Benchmark
description: Porównaj biblioteki internacjonalizacji (i18n) dla Next.js, takie jak next-intl, next-i18next i Intlayer. Szczegółowy raport wydajności dotyczący rozmiaru pakietu, wycieków i reaktywności.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - wydajność
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Aktualizacja wyników benchmarku"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Aktualizacja wyników benchmarku"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Aktualizacja wyników benchmarku"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Dodaj porównanie gwiazdek GitHub"
  - version: 8.7.5
    date: 2026-01-06
    changes: "Inicjalizacja benchmarka"
---

# Biblioteki i18n dla Next.js - Raport Benchmark 2027

Zbudowałem tę samą aplikację Next.js (10 stron, 10 języków) z każdą biblioteką i18n i zmierzyłem, co pobiera przeglądarka.

## TL;DR

- **Najlżejsze strony**: `next-intlayer` i `next-translate` dodają od 1 do 2 KB do aplikacji bez i18n.
- **Najmodniejsza**: `next-intl`. Jest ciężka (~2,6× rozmiar `next-intlayer`) i trudna do zoptymalizowania w dużej aplikacji.
- **Popularna, z wieloma pluginami**: `next-i18next`. Ta biblioteka też jest ciężka (~4,1× `next-intlayer`).
- **Do unikania**: `gt-next` i `lingo.dev`, z powodu poważnych problemów z wydajnością, vendor lock-in i bugów psujących build.

![JavaScript pobierany na stronę w 13 konfiguracjach i18n dla Next.js, static i scoped dynamic: od 145,2 KB z next-intlayer do 281,4 KB z tolgee, wobec 144,3 KB bez i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Spis Treści

<Toc/>

## Interaktywny benchmark

<I18nBenchmark framework="nextjs" vertical/>

Dane z raportu z 5 grudnia 2026: [pełne dane](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [kod źródłowy](https://github.com/intlayer-org/benchmark-i18n).

## Dlaczego i18n zwiększa wagę stron

Strona potrzebuje tylko własnego tekstu, w języku odwiedzającego. Do jej bundle'a często trafiają jeszcze dwa inne rodzaje tekstu:

- **Inne języki**: treść `/fr/about`, gdy otwierasz `/en/about`.
- **Inne strony**: treść `/en/contact`, gdy otwierasz `/en/about`.

W najgorszym przypadku strona robi się prawie 2× większa. Skala wycieku zależy od strategii ładowania:

| Strategia          | Pobierana treść                    | Kompromis                                                  |
| :----------------- | :--------------------------------- | :--------------------------------------------------------- |
| **Static**         | Wszystkie strony, wszystkie języki | Prosta, bez dodatkowych requestów, największy bundle       |
| **Dynamic**        | Wszystkie strony, bieżący język    | Jeden dodatkowy request, dobra przy wielu językach         |
| **Scoped static**  | Bieżąca strona, wszystkie języki   | Treść podzielona na namespace'y, bez dodatkowych requestów |
| **Scoped dynamic** | Bieżąca strona, bieżący język      | Najmniejsze pobieranie, jeden dodatkowy request            |

![Teoretyczny wyciek treści dla 10 stron w 10 językach: 30 KB, gdy treść jest scoped i dynamiczna, 300 KB przy tylko jednym z tych podejść, 3000 KB bez żadnego](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Podział według języka

Next.js nie traktuje `locale` jako stałej podczas buildu, nawet przy `[locale]/page.tsx` i `generateStaticParams`. Webpack i Turbopack mogą więc umieścić wszystkie języki na każdej stronie. Zapobiega temu dynamiczny import:

```ts
const messages = await import(`./locales/${locale}.json`);
```

Next.js generuje wtedy jeden plik JS na język, a przeglądarka pobiera go dodatkowym requestem HTTP. `Tolgee` (`fetch()` na plikach JSON w `/public`) i `next-translate` (`getStaticProps`) też kosztują jeden dodatkowy request.

### Podział według strony

Przy `t('my-object.my-key')` biblioteka zwykle potrzebuje całego JSON-a, żeby znaleźć klucz, więc wysyłana jest też nieużywana treść. Biblioteki rozwiązują to na trzy sposoby:

| Podejście                                                                        | Biblioteki                                                                    |
| :------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| Deklarujesz namespace'y ładowane przez każdą stronę                              | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Każdy klucz staje się funkcją przed buildem, więc bundler może usunąć nieużywane | `Paraglide`                                                                   |
| Build zastępuje `useIntlayer('my-key')` jego treścią                             | `Intlayer`                                                                    |

## Oceny bibliotek

To moje opinie po integracji każdej biblioteki, w wersji podanej w tytule. Rozmiary pochodzą z najnowszego raportu.

### Rozwiązania, których należy unikać

Obie łączą vendor lock-in z zaśmiecaniem codebase'u. Mimo wielu godzin nigdy nie udało mi się ich uruchomić ani w Next.js, ani w TanStack Start.

#### gt-next (11.1.24)

- Dodaje około 55 KB do strony o wadze 144 KB.
- `Quota Exceeded, please upgrade your plan` już przy pierwszym buildzie.
- Tłumaczenia nie są renderowane: `Error: <T> used on the client-side outside of <GTProvider>`, co wygląda na bug w bibliotece.
- Aplikacja przestawała działać przez `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Maintainer naprawił to w ciągu 24 godzin od [mojego zgłoszenia](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Blokuje statyczne renderowanie stron Next.js.

#### @lingo.dev/compiler (0.4.12)

- Przekroczenie limitu AI blokuje build, więc bez płacenia nie da się wdrożyć na produkcję.
- Kompilator pominął prawie 40% treści. Musiałem przepisać każde `.map` na płaskie bloki komponentów.
- CLI jest pełne bugów i potrafiło bez powodu resetować plik konfiguracyjny.
- Dodanie treści kasowało pliki JSON wygenerowane podczas buildu: garść nowych kluczy mogła usunąć ponad 300 istniejących.

### Rozwiązania eksperymentalne

#### wuchale (0.26.6)

Pomysł jest ciekawy, ale jeszcze nie nadaje się do użytku. Trafiłem na problemy z reaktywnością i musiałem wymusić rerender providera. Dokumentacja jest dość niejasna, co utrudnia start.

#### @inlang/paraglide-js (2.15.1)

Podejście jest innowacyjne i przemyślane, ale reklamowany tree-shaking nie zadziałał w moich konfiguracjach Next.js i TanStack Start. Workflow jest też bardziej złożony niż w innych opcjach, a narzędzie wydaje się bardziej nastawione na Vite niż na Next.js.

- Wszystkie języki zostają w bundle'u i nie da się ich ładować leniwie (lazy loading), więc strony rosną z każdym dodanym językiem.
- Nie ma store'a (np. kontekstu React) dla bieżącego locale. Każdy węzeł odczytuje je z cookie lub localStorage, a ta zbędna praca szkodzi reaktywności komponentów.
- Nie lubię tego, że trzeba regenerować pliki JS przed każdym pushem: to stałe ryzyko konfliktów przy merge'u.

Rozmiar biblioteki jest bliski zera, bo kod jest generowany w Twoim codebase, tylko z używaną logiką. Intlayer osiąga podobny efekt dzięki zmiennym środowiskowym wstrzykiwanym podczas buildu. Obie są ostatecznie od 2,6 do 9 razy lżejsze niż `next-intl` i `next-i18next`. Zobacz [Czy Intlayer jest lżejszy od Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/is_intlayer_lighter_than_paraglide.md)

### Akceptowalne rozwiązania

#### @tolgee/react (7.2.0)

Rozwiązuje wiele z powyższych problemów, ale okazało się trudniejsze do wdrożenia niż podobne narzędzia. Nie ma type safety: musiałem napisać wrappery na jego funkcje, żeby wykrywać brakujące klucze. Biblioteka jest stosunkowo ciężka (14,3 KB, ~2,8× `next-intlayer`).

#### next-intl (4.14.2)

Najmodniejsza opcja i ta, którą agenci AI promują najbardziej, moim zdaniem niesłusznie. Start jest łatwy, ale ograniczenie wycieku jest złożone: łączenie dynamicznego ładowania, namespace'ów i typów TypeScript mocno spowalnia pracę. `NextIntlClientProvider` i `useTranslations` ważą 13,2 KB (~2,6× `next-intlayer`).

Kiedyś blokowała statyczne renderowanie. Helper `setRequestLocale()` wydaje się to naprawiać dla scentralizowanych plików takich jak `en.json`, ale statyczne renderowanie nadal się psuje, gdy treść jest podzielona na namespace'y takie jak `en/shared.json`.

#### next-i18next (16.3.0)

Prawdopodobnie najpopularniejsza opcja, bo była jedną z pierwszych, z wieloma pluginami społeczności. Ma te same główne wady co `next-intl`, a `I18nProvider` z `useTranslation` waży 21,3 KB (~4,1× `next-intlayer`). Używa własnego formatu komunikatów, podczas gdy `next-intl` używa ICU MessageFormat.

#### next-international (1.3.1)

Niewiele różni się od `next-intl` czy `next-i18next`. Funkcja `scopedT()`, do tłumaczeń z jednego namespace'u, praktycznie nie wpływa na rozmiar bundle'a.

#### @lingui/core (6.6.0)

Często jest chwalona. Workflow `lingui extract` / `lingui compile` był dla mnie bardziej złożony niż alternatywy, bez wyraźnej korzyści. Niespójne składnie (`t()`, `t''`, `i18n.t()`, `<Trans>`) mylą też AI.

### Rekomendacje

#### next-translate (3.2.0)

Moja główna rekomendacja, jeśli lubisz API w stylu `t()`, i jedna z najlżejszych bibliotek (3,2 KB). `next-translate-plugin` ładuje namespace'y przez `getStaticProps`. Deklarowanie ich per strona w konfiguracji jest łatwiejsze w utrzymaniu niż w `next-intl` czy `next-i18next`.

W wersji `3.1.2` statyczne renderowanie nie działało: Next.js przechodził na renderowanie dynamiczne.

#### next-intlayer (9.5.10)

To moje własne rozwiązanie, więc go nie oceniam.

### Osobista uwaga o t()

Większość bibliotek i18n opiera się na `const t = useTranslation('xx')` i `<>{t('xx.xx')}</>`. Wstrzykiwanie funkcji jako `ReactNode` w React to moim zdaniem antywzorzec. Dodaje zbędną złożoność i trochę wykonywania JavaScriptu, nawet jeśli ledwo zauważalnego.

## Popularność i aktywność

### Gwiazdki na GitHubie

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Commity

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer to monorepo: jego wynik obejmuje pakiety wszystkich frameworków, CLI i dokumentację.

### Pobrania z npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Pobrania faworyzują najstarsze biblioteki, wciąż instalowane przez każdy projekt, który wybrał je lata temu, i przez każde uruchomienie CI. Asystenci AI wzmacniają ten efekt: domyślnie sugerują `next-intl` lub `i18next`, bo widzieli je najczęściej podczas treningu. Porównuj na podstawie benchmarku, a nie liczby pobrań.

## Metodologia

Aplikacja działa na Next.js `16.5.0` z App Routerem. Każda strona została otwarta w prawdziwej przeglądarce, a rozmiary podano w gzip. Rozmiar biblioteki to koszt providera i hooków w pustym komponencie, przed jakimikolwiek tłumaczeniami.

W tym benchmarku porównaliśmy następujące biblioteki:

- `Base App` (Brak biblioteki i18n)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

To wersje, które oceniałem. Raport z grudnia mierzył nowsze.

`wuchale` jest oceniona powyżej, ale raport nie zawiera dla niej danych Next.js. Brak czasu hydracji oznacza, że biblioteka nie dała wiarygodnej wartości.

## Przetestuj swoją aplikację

Darmowy [skaner SEO i18n](https://intlayer.org/i18n-seo-scanner) sprawdza te problemy na Twoich własnych stronach.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

Więcej benchmarków: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md). Skąd wzięły się te biblioteki, przeczytasz w [historii i18n w JavaScripcie](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md).
