---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Najlepsze rozwiązanie i18n dla Svelte w 2027 r. - raport z benchmarku
description: Porównaj biblioteki internacjonalizacji (i18n) dla Svelte, takie jak svelte-i18n, Paraglide, Tolgee i Intlayer. Szczegółowy raport wydajności dotyczący rozmiaru paczki, wycieków i reaktywności.
keywords:
  - benchmark
  - i18n
  - intl
  - svelte
  - wydajność
  - intlayer
slugs:
  - doc
  - benchmark
  - svelte
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-svelte-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Aktualizacja wyników benchmarku"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Update benchmark results"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Aktualizacja wyników benchmarku"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Dodaj porównanie gwiazdek GitHub"
  - version: 8.7.12
    date: 2026-01-06
    changes: "Inicjalizacja benchmarku"
---

# Biblioteki i18n dla Svelte - raport z benchmarku 2027

Zbudowałem tę samą aplikację Svelte (10 stron, 10 języków) z każdą biblioteką i18n i zmierzyłem, co pobiera przeglądarka.

## Spis treści

<Toc/>

## Interaktywny benchmark

<I18nBenchmark framework="vite-svelte" vertical/>

## Referencja wyników:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Zobacz pełne dane benchmarku](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md)
- [Zobacz pełne repozytorium benchmarku](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Wstęp

Rozwiązania do internacjonalizacji należą do najcięższych zależności w aplikacji Svelte. Głównym ryzykiem jest wysyłanie niepotrzebnych treści: tłumaczeń dla innych stron i innych lokalizacji w paczce (bundle) pojedynczej trasy.

W miarę rozwoju aplikacji problem ten może szybko zwiększyć ilość JavaScriptu wysyłanego do klienta i spowolnić nawigację.

W praktyce, w przypadku najmniej zoptymalizowanych implementacji, strona zinternacjonalizowana może okazać się kilkukrotnie cięższa niż wersja bez i18n.

Innym skutkiem jest wpływ na doświadczenie programisty (DX): sposób deklarowania treści, typy, organizacja przestrzeni nazw (namespaces), dynamiczne ładowanie i reaktywność przy zmianie lokalizacji.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## TL;DR

- **Intlayer**: Najbardziej wydajny wybór (v9.5.10) z najmniejszymi stronami: 42.7 KB przy dynamicznym ładowaniu.
- **Paraglide**: Mocny kandydat pod kątem tree-shakingu, ale oferuje bardziej złożone doświadczenie programisty i narzut reaktywności.
- **Tolgee**: Bogata w funkcje platforma tłumaczeniowa z edycją in-context, ale dość ciężka (~13.0kb, około 3.4× Intlayer), wykazująca znaczny wyciek między stronami w konfiguracjach statycznych (90% wycieku stron).
- **svelte-i18n**: Kompleksowy i standardowy dla Svelte, ale wiąże się ze znacznie większą wagą paczki (~4.4x Intlayer).

![JavaScript pobierany na stronę przy 4 bibliotekach i18n dla Svelte, statycznie i scoped dynamic: od 42.7 KB z svelte-intlayer do 106.3 KB z svelte-i18n, wobec 31.5 KB bez i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_svelte.svg?raw=true)

## Przetestuj swoją aplikację

Darmowy [skaner SEO i18n](https://intlayer.org/i18n-seo-scanner) sprawdza te problemy na Twoich własnych stronach.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Problem

Dwa dźwignie są kluczowe dla ograniczenia kosztów aplikacji wielojęzycznej:

- Dzielenie treści według stron / przestrzeni nazw, aby nie ładować całych słowników, gdy nie są potrzebne.
- Dynamiczne ładowanie odpowiedniej lokalizacji tylko wtedy, gdy jest potrzebna.

Zrozumienie technicznych ograniczeń tych podejść:

**Dynamiczne ładowanie**

Bez dynamicznego ładowania większość rozwiązań przechowuje komunikaty w pamięci od pierwszego renderowania, co dodaje znaczny narzut w przypadku aplikacji z wieloma trasami i lokalizacjami.

Dzięki dynamicznemu ładowaniu akceptujesz kompromis: mniej początkowego JS, ale czasami dodatkowe zapytanie przy zmianie języka.

**Dzielenie treści (Splitting)**

Składnie zbudowane wokół `t('a.b.c')` są bardzo wygodne, ale często zachęcają do utrzymywania dużych obiektów JSON w czasie wykonywania. Ten model utrudnia tree-shaking, chyba że biblioteka oferuje rzeczywistą strategię dzielenia na poszczególne strony.

## Metodologia badań

W tym benchmarku porównaliśmy następujące biblioteki:

- `Base App` (Brak biblioteki i18n)
- [`svelte-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/svelte-intlayer/exports.md) (v9.5.10)
- [`svelte-i18n`](https://github.com/kaisermann/svelte-i18n) (v4.0.1)
- [`@tolgee/svelte`](https://github.com/tolgee/tolgee-js) (v7.2.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

To wersje, które oceniałem. Raport z grudnia mierzył nowsze. Poniższe rozmiary pochodzą z tego raportu.

Framework to `Svelte` z aplikacją wielojęzyczną składającą się z **10 stron** i **10 języków**.

Porównaliśmy **cztery strategie ładowania**:

| Strategia                | Brak przestrzeni nazw (globalna)                  | Z przestrzeniami nazw (scoped)                                                   |
| :----------------------- | :------------------------------------------------ | :------------------------------------------------------------------------------- |
| **Ładowanie statyczne**  | **Static**: Wszystko w pamięci przy starcie.      | **Scoped static**: Podział na przestrzenie nazw; wszystko ładowane przy starcie. |
| **Ładowanie dynamiczne** | **Dynamic**: Ładowanie na żądanie na lokalizację. | **Scoped dynamic**: Szczegółowe ładowanie na przestrzeń nazw i lokalizację.      |

## Podsumowanie strategii

- **Static**: Proste; brak opóźnień sieciowych po początkowym załadowaniu. Minus: duży rozmiar paczki.
- **Dynamic**: Zmniejsza początkową wagę (lazy-loading). Idealne, gdy masz wiele lokalizacji.
- **Scoped static**: Utrzymuje porządek w kodzie (logiczna separacja) bez skomplikowanych dodatkowych zapytań sieciowych.
- **Scoped dynamic**: Najlepsze podejście dla _code splittingu_ i wydajności. Minimalizuje zużycie pamięci, ładując tylko to, czego potrzebuje bieżący widok i aktywna lokalizacja.

### Co mierzyłem:

Każda strona została otwarta w prawdziwej przeglądarce, a rozmiary podano w gzip.

- **Rozmiar biblioteki internacjonalizacji**: Po bundlingu, tree-shakingu i minifikacji rozmiar biblioteki i18n to rozmiar kodu dostawców + magazynów w pustym komponencie. Nie obejmuje wczytywania plików tłumaczeń.

- **JavaScript na stronie**: Dla każdej trasy benchmarku, ile skryptu przeglądarka pobiera dla tej wizyty, uśrednione dla stron w zestawie (i dla lokalizacji, gdzie raport je łączy).

- **Wyciek z innych lokalizacji**: To zawartość tej samej strony, ale w innym języku, która byłaby załadowana przez pomyłkę na auditowanej stronie. Ta zawartość jest niepotrzebna i powinna być unikana. (np. zawartość strony `/fr/about` w pakiecie strony `/en/about`)

- **Wyciek z innych tras**: Ten sam pomysł dla **innych ekranów** w aplikacji: czy ich tekst towarzyszy ci, gdy otwierasz tylko jedną stronę. (np. zawartość strony `/en/about` w pakiecie strony `/en/contact`). Wysoki wynik sugeruje słabe dzielenie lub zbyt szerokie pakiety.

- **Średni rozmiar pakietu komponentu**: Popularne elementy interfejsu użytkownika są mierzone **jeden na raz** zamiast ukrywania się wewnątrz jednej gigantycznej liczby aplikacji. Pokazuje, czy internacjonalizacja po cichu inflacyjnie wpływa na codzienne komponenty. Na przykład, jeśli twój komponent się renderuje, załaduje wszystkie te dane z pamięci. Dołączenie gigantycznego JSON-a do dowolnego komponentu to jak podłączenie dużego magazynu nieużywanych danych, który spowolni wydajność twoich komponentów.

- **Responsywność przełącznika języka**: Przełączam język za pomocą własnej kontroli aplikacji i mierzę, ile czasu upłynie, zanim strona wyraźnie się przełączy, co odwiedzający by zauważył, a nie laboratoryjny mikro-krok.

- **Praca renderowania po zmianie języka**: Bardziej zawężone uzupełnienie: ile wysiłku interfejs podjął, aby przemalować dla nowego języka, gdy przełącznik jest w locie. Przydatne, gdy „odczuwany" czas i koszt frameworka się rozbiegają.

- **Czas ładowania początkowej strony**: Od nawigacji do przeglądarki uznającej stronę za w pełni załadowaną dla testowanych scenariuszy. Dobry dla porównywania zimnych startów.

- **Czas hydratacji**: Kiedy aplikacja go ujawnia, jak długo klient spędza na zamienianiu HTML-a serwera w coś, na co faktycznie można kliknąć. Kreska w tabelach oznacza, że ta implementacja nie dostarczyła wiarygodnej liczby hydratacji w tym benchmarku.

## Gwiazdki na GitHubie

Gwiazdki na GitHubie są silnym wskaźnikiem popularności projektu, zaufania społeczności i długoterminowego znaczenia. Choć nie są bezpośrednią miarą jakości technicznej, odzwierciedlają, ilu programistów uważa projekt za przydatny, śledzi jego postępy i prawdopodobnie go przyjmie.

<GithubStars repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## Aktywność commitów

Gwiazdki pokazują popularność. Commity pokazują, ile pracy włożono w projekt. W chwili pisania Intlayer ma około 8 700 commitów, więcej niż większość porównywanych tu bibliotek i mniej więcej 5 razy więcej niż `next-intl` czy `next-i18next`.

<GithubCommits repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer to monorepo, więc ta liczba obejmuje każdy pakiet dla frameworków, CLI i dokumentację. Traktuj commity jako sygnał aktywności, a nie jakości.

## Pobrania z npm

<NpmDownloads packages="svelte-i18n,@inlang/paraglide-js,@tolgee/svelte,svelte-intlayer" period="last-6-months" />

Liczba pobrań nagradza najstarsze rozwiązania, a nie najlepsze. Biblioteka wydana lata temu wciąż jest instalowana przez każdy projekt, który ją wtedy wybrał, przez każde uruchomienie CI i przez każdy pakiet, który od niej zależy. Ta liczba mierzy bezwładność bardziej niż świadomy wybór.

Asystenci AI wzmacniają ten efekt. `next-intl`, `i18next` i `vue-i18n` są wszędzie w kodzie, na którym ich trenowano, więc proponują je domyślnie, bez porównywania alternatyw. Każda sugestia dodaje pobrań, które napędzają kolejną sugestię. Porównuj na podstawie benchmarku, a nie liczby pobrań.

## Wyniki szczegółowe

### 1 - Rozwiązania, których należy unikać

> W ekosystemie Svelte nie ma jednoznacznego rozwiązania, którego należy unikać.

### 2 - Rozwiązania akceptowalne

<Tabs>

<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

`Paraglide` oferuje innowacyjne, przemyślane podejście. W kontekście aplikacji Vite + Svelte reklamowany przez nich tree-shaking działał zgodnie z oczekiwaniami, co jest świetne.
Ale w przypadku React + TanStack Start tree-shaking nie działał zgodnie z oczekiwaniami, podobnie w Next.js. To powiedziawszy, użycie Paraglide w projekcie Svelte i TanStack Start byłoby warte ponownego sprawdzenia.
Workflow i DX są również bardziej złożone niż w przypadku innych opcji.
Osobiście nie jestem fanem konieczności regeneracji plików JS przed każdym pushem, co stwarza ciągłe ryzyko konfliktów przy mergowaniu poprzez PR-y. Narzędzie wydaje się również bardziej skoncentrowane na Vite niż na Next.js.
Wreszcie, w porównaniu z innymi rozwiązaniami, Paraglide nie używa store'a (np. Svelte store) do pobierania aktualnej lokalizacji w celu renderowania treści. Dla każdego sparsowanego węzła będzie żądać lokalizacji z localStorage / cookie itp. Prowadzi to do wykonywania niepotrzebnej logiki, która wpływa na reaktywność komponentu.

> Uwaga na temat paraglide: rozwiązanie to wstrzykuje kod do Twojej bazy kodu w celu importu; w rezultacie metryka „lib size” w raporcie z benchmarku wynosi prawie 0. Generowanie kodu jest dobrą rzeczą, ponieważ użyta funkcja będzie zawierać tylko niezbędną logikę (prefiks wszędzie vs brak prefiksu, cookie vs storage itp.). Dla porównania, Intlayer wykonuje to filtrowanie poprzez wstrzykiwanie zmiennych środowiskowych podczas budowania (build time), aby wymusić na bundlerze tree-shaking treści w zależności od logiki. Dzięki temu paraglide i intlayer okazują się być od 6 do 10 razy lżejszymi rozwiązaniami niż i18next czy next-intl.

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/svelte@7.2.1`):

`Tolgee` oferuje kompleksową platformę lokalizacyjną z edycją in-context i oficjalną integracją dla Svelte za pośrednictwem `@tolgee/svelte`.

Pakiet jest stosunkowo ciężki (~13.0kb, czyli około 3.4× `svelte-intlayer`).

Bez granularnego podziału na strony w Svelte wszystkie tłumaczenia są ładowane do pamięci od razu przy starcie w konfiguracjach statycznych. Skutkuje to dużym wyciekiem paczki (50.0% wycieku języka, 90.0% wycieku stron) oraz średnim rozmiarem paczki strony ~104.1kb (w porównaniu do ~62.2kb dla Intlayer).

Reaktywność podczas zmiany języka jest bardzo szybka (0.5ms) dzięki reaktywnym magazynom (stores) Svelte, chociaż narzut hydratacji jest nieco wyższy (~6.2ms w porównaniu do ~5.2ms dla Intlayer).

</Tab>
<Tab label="svelte-i18n" value="svelte-i18n">

**(svelte-i18n)** (`svelte-i18n@4.0.1`):

To rozwiązanie odpowiada na wszystkie potrzeby i18n w projekcie Svelte. Ale podobnie jak w przypadku i18next lub innych głównych rozwiązań i18n, jest ono nieco ciężkie (~16.6kb, co stanowi około 4.4x `svelte-intlayer`).

</Tab>
</Tabs>

### 3 - Rekomendacje

<Tabs>

<Tab label="svelte-intlayer" value="svelte-intlayer">

**(Intlayer)** (`svelte-intlayer@9.5.10`):

Nie będę osobiście oceniać `svelte-intlayer` ze względu na obiektywizm, ponieważ jest to moje własne rozwiązanie.

</Tab>
</Tabs>

### Notatka osobista

Ta notatka jest osobista i nie wpływa na wyniki benchmarku. Mimo to w świecie i18n często widać konsensus wokół wzorca takiego jak `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` dla treści przetłumaczonych.

W aplikacjach Svelte wstrzykiwanie funkcji jako `Slot` jest moim zdaniem antywzorcem. Dodaje to również złożoność, której można uniknąć, oraz narzut na wykonywanie JavaScriptu (nawet jeśli jest on ledwo zauważalny).

## Często Zadawane Pytania

<FAQ>

<Question title="Jaka jest najlepsza biblioteka i18n dla Svelte?">

W raporcie z grudnia 2026, przy treści podzielonej na strony i języki, strony ważą 42,7 KB z `svelte-intlayer`, 49,0 KB z Tolgee, 55,9 KB z `svelte-i18n` i 60,9 KB z Paraglide, wobec 31,5 KB bez i18n. `svelte-i18n` to ugruntowany wybór, a Tolgee dodaje edycję w kontekście. `svelte-intlayer` to moja własna biblioteka.

</Question>

<Question title="Czy Paraglide jest mniejszy niż svelte-i18n?">

Zależy od sposobu ładowania treści. Paraglide generuje kod w Twoim projekcie, więc rozmiar jego biblioteki jest bliski zeru, a tree-shaking działa w aplikacji Vite i Svelte. Przy statycznym ładowaniu jego strony ważą 60,9 KB wobec 106,3 KB dla `svelte-i18n`. Gdy treść `svelte-i18n` zostanie podzielona i ładowana dynamicznie, `svelte-i18n` osiąga 55,9 KB.

</Question>

<Question title="Ile oszczędza lazy loading tłumaczeń w aplikacji Svelte?">

W tym benchmarku strony `svelte-intlayer` spadają z 62,2 KB przy statycznym ładowaniu do 42,7 KB, gdy treść jest podzielona na strony i języki. `svelte-i18n` spada ze 106,3 KB do 55,9 KB. Oszczędność rośnie wraz z liczbą stron i locales. W Intlayer włączysz to ustawieniem `dictionary.importMode: 'dynamic'`, zobacz [optymalizację bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md).

</Question>

</FAQ>
