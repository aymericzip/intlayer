---
createdAt: 2026-04-20
updatedAt: 2026-12-26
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

## Spis Treści

<Toc/>

## Interaktywny Benchmark

<I18nBenchmark framework="nextjs" vertical/>

## Referencja wyników:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Zobacz pełne dane benchmarku](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 grudnia 2026)
- [Zobacz pełne repozytorium benchmarku](https://github.com/intlayer-org/benchmark-i18n)

## Wprowadzenie

Biblioteki internacjonalizacji mają ogromny wpływ na Twoją aplikację. Głównym ryzykiem jest ładowanie treści dla każdej strony i każdego języka, gdy użytkownik odwiedza tylko jedną stronę.

Jako przykład: w najgorszych przypadkach, po internacjonalizacji Twoja strona może stać się niemal 2 razy większa.

Innym skutkiem bibliotek i18n jest wolniejszy rozwój. Przekształcanie komponentów w wielojęzyczne treści w wielu językach jest czasochłonne.

Ponieważ problem jest trudny, istnieje wiele rozwiązań: niektóre koncentrują się na DX (Developer Experience), inne na wydajności lub skalowalności itd. Intlayer stara się optymalizować we wszystkich tych wymiarach.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## TL;DR

- **Najlżejsze strony**: `next-intlayer` i `next-translate` dodają od 1 do 2 KB do aplikacji bez i18n.
- **Najmodniejsza**: `next-intl`. Jest ciężka (~2,6× rozmiar `next-intlayer`) i trudna do zoptymalizowania w dużej aplikacji.
- **Popularna, z wieloma pluginami**: `next-i18next`. Ta biblioteka też jest ciężka (~4,1× `next-intlayer`).
- **Do unikania**: `gt-next` i `lingo.dev`, z powodu poważnych problemów z wydajnością, vendor lock-in i bugów psujących build.

![JavaScript pobierany na stronę w 13 konfiguracjach i18n dla Next.js, static i scoped dynamic: od 145,2 KB z next-intlayer do 281,4 KB z tolgee, wobec 144,3 KB bez i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Przetestuj swoją aplikację

Darmowy [skaner SEO i18n](https://intlayer.org/i18n-seo-scanner) sprawdza te problemy na Twoich własnych stronach.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Problem

Istnieją dwa główne sposoby na ograniczenie wpływu aplikacji wielojęzycznej na rozmiar bundle'a:

- Podział plików JSON (lub treści) na pliki / zmienne / przestrzenie nazw (namespaces), aby bundler mógł usunąć (tree-shake) nieużywaną treść dla danej strony.
- Dynamiczne ładowanie treści strony tylko w języku użytkownika.

Ograniczenia techniczne tych podejść:

**Ładowanie dynamiczne**

Next.js nie traktuje `locale` jako stałej podczas buildu, nawet przy `[locale]/page.tsx` i `generateStaticParams`. Webpack i Turbopack mogą więc umieścić wszystkie języki na każdej stronie. Głównym sposobem ograniczenia tego jest dynamiczny import (np. `import(`./locales/${locale}.json`)`).

Next.js generuje wtedy jeden plik JS na język, a przeglądarka pobiera go dodatkowym requestem HTTP.

> `Tolgee` (`fetch()` na plikach JSON w `/public`) i `next-translate` (`getStaticProps`) też kosztują jeden dodatkowy request.

**Podział treści (Content splitting)**

Przy `t('my-object.my-key')` biblioteka zwykle potrzebuje całego JSON-a, żeby znaleźć klucz, więc wysyłana jest też nieużywana treść.

Aby to złagodzić, niektóre biblioteki proszą o zadeklarowanie na poziomie strony, które przestrzenie nazw należy załadować - np. `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international`.

Z kolei `Paraglide` dodaje dodatkowy krok przed budowaniem, aby zamienić pliki JSON na proste symbole, takie jak `const en_my_var = () => 'moja wartosc'`. Teoretycznie umożliwia to usuwanie (tree-shaking) nieużywanej treści na stronie. Jak zobaczymy, ta metoda wciąż ma swoje wady.

Wreszcie, `Intlayer` stosuje optymalizację w czasie budowania, dzięki czemu `useIntlayer('moj-klucz')` jest zastępowany bezpośrednio odpowiednią treścią.

## Metodologia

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

Aplikacja działa na Next.js `16.5.0` z App Routerem.

Zbudowałem wielojęzyczną aplikację z **10 stronami** i **10 językami**.

Porównałem **cztery strategie ładowania**:

| Strategia                | Brak przestrzeni nazw (globalna)                  | Z przestrzeniami nazw (scoped)                                                   |
| :----------------------- | :------------------------------------------------ | :------------------------------------------------------------------------------- |
| **Ładowanie statyczne**  | **Static**: Wszystko w pamięci przy starcie.      | **Scoped static**: Podział na przestrzenie nazw; wszystko ładowane przy starcie. |
| **Ładowanie dynamiczne** | **Dynamic**: Ładowanie na żądanie na lokalizację. | **Scoped dynamic**: Szczegółowe ładowanie na przestrzeń nazw i lokalizację.      |

![Teoretyczny wyciek treści dla 10 stron w 10 językach: 30 KB, gdy treść jest scoped i dynamiczna, 300 KB przy tylko jednym z tych podejść, 3000 KB bez żadnego](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## Podsumowanie strategii

- **Static**: Prosta; brak opóźnień sieciowych po początkowym załadowaniu. Minus: duży rozmiar bundle'a.
- **Dynamic**: Redukuje początkową wagę (lazy-loading). Idealna w przypadku wielu lokalizacji.
- **Scoped static**: Utrzymuje porządek w kodzie (separacja logiczna) bez skomplikowanych dodatkowych żądań sieciowych.
- **Scoped dynamic**: Najlepsze podejście pod kątem dzielenia kodu (code splitting) i wydajności. Minimalizuje zużycie pamięci, ładując tylko to, czego potrzebuje bieżący widok i aktywna lokalizacja.

### Co mierzyłem:

Każda strona została otwarta w prawdziwej przeglądarce, a rozmiary podano w gzip.

- **Rozmiar biblioteki internacjonalizacji**: Po spakowaniu, tree-shakingu i minifikacji, rozmiar biblioteki i18n to rozmiar kodu dostawców (np. `NextIntlClientProvider`) + hooków (np. `useTranslations`) w pustym komponencie. Nie obejmuje ładowania plików tłumaczeń.
- **JavaScript na stronę**: Dla każdej trasy benchmarku, ile skryptów przeglądarka pobiera podczas tej wizyty, uśrednione dla wszystkich stron w zestawie (i we wszystkich lokalizacjach).
- **Wyciek z innych lokalizacji (Leakage)**: To treść tej samej strony, ale w innym języku, która została omyłkowo załadowana na badanej stronie. Treść ta jest zbędna i należy jej unikać (np. treść strony `/fr/about` w pakiecie strony `/en/about`).
- **Wyciek z innych ścieżek**: Ta sama idea dla **innych ekranów** w aplikacji: czy ich teksty są dołączone, gdy otworzyłeś tylko jedną stronę (np. treść strony `/en/about` w pakiecie strony `/en/contact`). Wysoki wynik sugeruje słaby podział lub zbyt szerokie pakiety.
- **Średni rozmiar bundle'a komponentu**: Typowe elementy interfejsu są mierzone **pojedynczo**, zamiast ukrywać się wewnątrz jednej gigantycznej liczby dla aplikacji. Pokazuje to, czy internacjonalizacja po cichu „pompuje” codzienne komponenty. Na przykład, jeśli Twój komponent renderuje się ponownie, załaduje wszystkie te dane z pamięci.
- **Responsywność zmiany języka**: Przełączam język za pomocą własnego mechanizmu aplikacji i mierzę czas, aż strona wyraźnie się przełączy - to, co zauważyłby użytkownik, a nie mikrokrok laboratoryjny.
- **Praca renderowania po zmianie języka**: Bardziej szczegółowa analiza: ile wysiłku kosztowało interfejs ponowne odrysowanie dla nowego języka po rozpoczęciu zmiany. Przydatne, gdy „odczuwalny” czas i koszt frameworka się różnią.
- **Początkowy czas ładowania strony**: Od nawigacji do momentu, w którym przeglądarka uzna stronę za w pełni załadowaną dla testowanych przeze mnie scenariuszy.
- **Czas hydratacji (Hydration)**: Gdy aplikacja to udostępnia, ile czasu klient spędza na zamianie kodu HTML z serwera w coś, co można faktycznie kliknąć. Myślnik w tabelach oznacza, że dana implementacja nie dostarczyła wiarygodnej wartości hydratacji w tym benchmarku.

## Gwiazdki na GitHubie

Gwiazdki na GitHubie są silnym wskaźnikiem popularności projektu, zaufania społeczności i długoterminowego znaczenia. Choć nie są bezpośrednią miarą jakości technicznej, odzwierciedlają, ilu programistów uważa projekt za przydatny, śledzi jego postępy i prawdopodobnie go przyjmie.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## Aktywność commitów

Gwiazdki pokazują popularność. Commity pokazują, ile pracy włożono w projekt. W chwili pisania Intlayer ma około 8 700 commitów, więcej niż większość porównywanych tu bibliotek i mniej więcej 5 razy więcej niż `next-intl` czy `next-i18next`.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer to monorepo, więc ta liczba obejmuje każdy pakiet dla frameworków, CLI i dokumentację. Traktuj commity jako sygnał aktywności, a nie jakości.

## Pobrania z npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Pobrania faworyzują najstarsze biblioteki, wciąż instalowane przez każdy projekt, który wybrał je lata temu, i przez każde uruchomienie CI.

Asystenci AI wzmacniają ten efekt: domyślnie sugerują `next-intl` lub `i18next`, bo widzieli je najczęściej podczas treningu. Porównuj na podstawie benchmarku, a nie liczby pobrań.

## Szczegóły wyników

### 1 - Rozwiązania, których należy unikać

Należy wyraźnie unikać niektórych rozwiązań, takich jak `gt-next` czy `lingo.dev`. Łączą one uzależnienie od dostawcy (vendor lock-in) z zaśmiecaniem bazy kodu. Mimo wielu godzin spędzonych na próbach ich wdrożenia, nigdy nie udało mi się sprawić, by działały poprawnie - ani w TanStack Start, ani w Next.js.

Napotkane problemy:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- Dodaje około 55 KB do strony o wadze 144 KB.
- Komunikat `Quota Exceeded, please upgrade your plan` przy pierwszej próbie budowania z General Translation.
- Tłumaczenia nie są renderowane: `Error: <T> used on the client-side outside of <GTProvider>`, co wygląda na bug w bibliotece.
- Aplikacja przestawała działać przez `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Maintainer naprawił to w ciągu 24 godzin od [mojego zgłoszenia](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Blokuje statyczne renderowanie stron Next.js.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- Przekroczenie limitu AI blokuje build, więc bez płacenia nie da się wdrożyć na produkcję.
- Kompilator pominął prawie 40% treści. Musiałem przepisać każde `.map` na płaskie bloki komponentów.
- CLI jest pełne bugów i potrafiło bez powodu resetować plik konfiguracyjny.
- Dodanie treści kasowało pliki JSON wygenerowane podczas buildu: garść nowych kluczy mogła usunąć ponad 300 istniejących.

</Tab>
</Tabs>

### 2 - Rozwiązania eksperymentalne

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

Pomysł jest ciekawy, ale jeszcze nie nadaje się do użytku. Trafiłem na problemy z reaktywnością i musiałem wymusić rerender providera. Dokumentacja jest dość niejasna, co utrudnia start. Raport nie zawiera dla niej wyników dla Next.js.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

Podejście jest innowacyjne i przemyślane, ale reklamowany tree-shaking nie zadziałał w moich konfiguracjach Next.js i TanStack Start. Workflow jest też bardziej złożony niż w innych opcjach, a narzędzie wydaje się bardziej nastawione na Vite niż na Next.js.

Nie lubię tego, że trzeba regenerować pliki JS przed każdym pushem: to stałe ryzyko konfliktów przy merge'u.

Wszystkie języki zostają w bundle'u i nie da się ich ładować leniwie (lazy loading), więc strony rosną z każdym dodanym językiem.

Nie ma store'a (np. kontekstu React) dla bieżącego locale. Każdy węzeł odczytuje je z cookie lub localStorage, a ta zbędna praca szkodzi reaktywności komponentów.

> Rozmiar biblioteki jest bliski zera, bo kod jest generowany w Twoim codebase, tylko z używaną logiką. Intlayer osiąga podobny efekt dzięki zmiennym środowiskowym wstrzykiwanym podczas buildu. Obie są ostatecznie od 2,6 do 9 razy lżejsze niż `next-intl` i `next-i18next`.

</Tab>
</Tabs>

### 3 - Akceptowalne rozwiązania

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

Rozwiązuje wiele z powyższych problemów, ale okazało się trudniejsze do wdrożenia niż podobne narzędzia. Nie ma type safety: musiałem napisać wrappery na jego funkcje, żeby wykrywać brakujące klucze. Biblioteka jest stosunkowo ciężka (14,3 KB, ~2,8× `next-intlayer`).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

Najmodniejsza opcja i ta, którą agenci AI promują najbardziej, moim zdaniem niesłusznie. Start jest łatwy, ale ograniczenie wycieku jest złożone: łączenie dynamicznego ładowania, namespace'ów i typów TypeScript mocno spowalnia pracę. `NextIntlClientProvider` i `useTranslations` ważą 13,2 KB (~2,6× `next-intlayer`). Kiedyś blokowała statyczne renderowanie. Helper `setRequestLocale()` wydaje się to naprawiać dla scentralizowanych plików takich jak `en.json`, ale statyczne renderowanie nadal się psuje, gdy treść jest podzielona na namespace'y takie jak `en/shared.json`.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

Prawdopodobnie najpopularniejsza opcja, bo była jedną z pierwszych, z wieloma pluginami społeczności. Ma te same główne wady co `next-intl`, a `I18nProvider` z `useTranslation` waży 21,3 KB (~4,1× `next-intlayer`).

Różnią się również formaty komunikatów: `next-intl` używa ICU MessageFormat, podczas gdy `i18next` używa własnego formatu.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

Niewiele różni się od `next-intl` czy `next-i18next`. Funkcja `scopedT()`, do tłumaczeń z jednego namespace'u, praktycznie nie wpływa na rozmiar bundle'a.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

Często jest chwalona. Workflow `lingui extract` / `lingui compile` był dla mnie bardziej złożony niż alternatywy, bez wyraźnej korzyści. Niespójne składnie (`t()`, `t''`, `i18n.t()`, `<Trans>`) mylą też AI.

</Tab>
</Tabs>

### 4 - Rekomendacje

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

Moja główna rekomendacja, jeśli lubisz API w stylu `t()`, i jedna z najlżejszych bibliotek (3,2 KB). `next-translate-plugin` ładuje namespace'y przez `getStaticProps`. Deklarowanie ich per strona w konfiguracji jest łatwiejsze w utrzymaniu niż w `next-intl` czy `next-i18next`. W wersji `3.1.2` statyczne renderowanie nie działało: Next.js przechodził na renderowanie dynamiczne.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

To moje własne rozwiązanie, więc go nie oceniam.

</Tab>
</Tabs>

### Notatka osobista

Ta notatka jest osobista i nie wpływa na wyniki benchmarku. Większość bibliotek i18n opiera się na `const t = useTranslation('xx')` i `<>{t('xx.xx')}</>`.

Wstrzykiwanie funkcji jako `ReactNode` w React to moim zdaniem antywzorzec. Dodaje zbędną złożoność i trochę wykonywania JavaScriptu, nawet jeśli ledwo zauważalnego.

## Często Zadawane Pytania

<FAQ>

<Question title="Jaka jest najlepsza biblioteka i18n dla Next.js App Router?">

Zależy, pod co optymalizujesz. W raporcie z grudnia 2026 `next-intlayer` i `next-translate` dają najlżejsze strony: dodają od 1 do 2 KB do tej samej aplikacji bez i18n. `next-translate` to dobry wybór dla API w stylu `t()`. `next-intl` i `next-i18next` są popularne, ale ich biblioteki są około 2,6 i 4,1 razy cięższe niż `next-intlayer`. Zaznaczam, że jestem autorem Intlayer.

</Question>

<Question title="Jaka jest różnica między next-intl a next-i18next?">

Obie udostępniają funkcję `t()` i opierają się na przestrzeniach nazw, które deklarujesz dla każdej strony, aby ograniczyć nieużywaną treść. Główne różnice to format komunikatów i waga: `next-intl` używa ICU MessageFormat, a `next-i18next` formatu i18next. Ich provider i hook ważą w tym benchmarku 13,2 KB dla `next-intl` i 21,3 KB dla `next-i18next`.

</Question>

<Question title="Dlaczego moja strona Next.js ładuje tłumaczenia dla wszystkich języków?">

Next.js nie traktuje `locale` jako stałej znanej w czasie budowania, nawet z `[locale]/page.tsx` i `generateStaticParams`, więc Webpack lub Turbopack może dołączyć każdy język do każdej strony. Ładuj komunikaty dynamicznym importem bieżącego locale, kosztem jednego dodatkowego żądania. W Intlayer ustaw `dictionary.importMode` na `'dynamic'` i zainstaluj `@intlayer/swc`. Zobacz [optymalizację bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md).

</Question>

</FAQ>
