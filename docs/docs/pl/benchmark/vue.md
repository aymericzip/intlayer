---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Najlepsze rozwiązanie i18n dla Vue w 2027 r. - raport z benchmarku
description: Porównaj biblioteki internacjonalizacji (i18n) dla Vue, takie jak vue-i18n, fluent-vue, Tolgee i Intlayer. Szczegółowy raport wydajności dotyczący rozmiaru paczki, wycieków i reaktywności.
keywords:
  - benchmark
  - i18n
  - intl
  - vue
  - wydajność
  - intlayer
slugs:
  - doc
  - benchmark
  - vue
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-vue-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Aktualizacja wyników benchmarku"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Aktualizacja wyników benchmarku i dodanie Tolgee"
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

# Biblioteki i18n dla Vue - raport z benchmarku 2027

Zbudowałem tę samą aplikację Vue (10 stron, 10 języków) z każdą biblioteką i18n i zmierzyłem, co pobiera przeglądarka.

## Spis treści

<Toc/>

## Interaktywny benchmark

<I18nBenchmark framework="vite-vue" vertical/>

## Referencja wyników:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Zobacz pełne dane benchmarku](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md)
- [Zobacz pełne repozytorium benchmarku](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Wstęp

Rozwiązania do internacjonalizacji należą do najcięższych zależności w aplikacji Vue. Głównym ryzykiem jest wysyłanie niepotrzebnych treści: tłumaczeń dla innych stron i innych lokalizacji w paczce (bundle) pojedynczej trasy.

W miarę rozwoju aplikacji problem ten może szybko zwiększyć ilość JavaScriptu wysyłanego do klienta i spowolnić nawigację.

W praktyce, w przypadku najmniej zoptymalizowanych implementacji, strona zinternacjonalizowana może okazać się kilkukrotnie cięższa niż wersja bez i18n.

Innym skutkiem jest wpływ na doświadczenie programisty (DX): sposób deklarowania treści, typy, organizacja przestrzeni nazw (namespaces), dynamiczne ładowanie i reaktywność przy zmianie lokalizacji.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## TL;DR

- **Intlayer** (v9.5.10): najmniejsza biblioteka w grudniowym raporcie (5.3 KB gzip), z natywnym scopingiem i dynamicznym ładowaniem.
- **Tolgee**: Efektywne ładowanie dynamiczne bez wycieku locale w trybie dynamicznym, ale cięższe (~2.6× Intlayer) i brak wbudowanego bezpieczeństwa typów w czasie kompilacji.
- **vue-i18n**: Standard branżowy z bogatym ekosystemem, ale może być znacznie cięższy i trudniejszy do optymalizacji pod kątem code-splittingu w dużych aplikacjach.
- **fluent-vue**: Innowacyjna organizacja komunikatów, ale brakuje jej bezpieczeństwa typów (type-safety) i okazuje się być ekstremalnie ciężkim rozwiązaniem.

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

Składnie zbudowane wokół `const { t } = useI18n()` + `t('a.b.c')` są bardzo wygodne, ale często zachęcają do utrzymywania dużych obiektów JSON w czasie wykonywania. Ten model utrudnia tree-shaking, chyba że biblioteka oferuje rzeczywistą strategię dzielenia na poszczególne strony.

## Metodologia badań

W tym benchmarku porównaliśmy następujące biblioteki:

- `Base App` (Brak biblioteki i18n)
- [`vue-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/vue-intlayer/exports.md) (v9.5.10)
- [`@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/vue-i18n.md) (v9.5.10)
- [`vue-i18n`](https://github.com/intlify/vue-i18n) (v11.4.0)
- [`fluent-vue`](https://github.com/fluent-vue/fluent-vue) (v3.8.2)
- [`@tolgee/vue`](https://github.com/tolgee/tolgee-js) (v7.2.0)

To wersje, które oceniałem. Raport z grudnia mierzył nowsze.

Framework to `Vue` z aplikacją wielojęzyczną składającą się z **10 stron** i **10 języków**.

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

- **Rozmiar biblioteki internacjonalizacji**: Po spakowaniu (bundling), tree-shakingu i minifikacji, rozmiar biblioteki i18n to rozmiar kodu providerów + composables w pustym komponencie. Nie obejmuje ładowania plików tłumaczeń.

- **JavaScript na stronę**: Dla każdej trasy benchmarku, ile skryptów przeglądarka pobiera dla tej wizyty, uśrednione dla stron w zestawie (i dla lokalizacji).

- **Wycieki z innych lokalizacji (Leakage)**: To treść tej samej strony, ale w innym języku, która zostałaby błędnie załadowana na kontrolowanej stronie. Ta treść jest niepotrzebna i należy jej unikać (np. treść strony `/fr/about` w paczce strony `/en/about`).

- **Wycieki z innych tras**: Ten sam pomysł dla **innych ekranów** w aplikacji: czy ich teksty są dołączane, gdy otworzyłeś tylko jedną stronę (np. treść strony `/en/about` w paczce strony `/en/contact`). Wysoki wynik sugeruje słabe dzielenie lub zbyt szerokie paczki.

- **Średni rozmiar paczki komponentu**: Typowe elementy interfejsu użytkownika są mierzone **pojedynczo**, zamiast ukrywać się w gigantycznej liczbie dla całej aplikacji. Pokazuje to, czy internacjonalizacja po cichu nadyma codzienne komponenty. Na przykład, jeśli Twój komponent renderuje się ponownie, załaduje wszystkie te dane z pamięci. Dołączanie gigantycznego JSON-a do dowolnego komponentu jest jak podłączanie dużego magazynu nieużywanych danych, co spowolni wydajność Twoich komponentów.

- **Reaktywność przełączania języka**: Przełączam język za pomocą własnego sterowania aplikacji i mierzę czas, aż strona wyraźnie się przełączy - co zauważyłby odwiedzający.

- **Praca renderowania po zmianie języka**: Bardziej szczegółowe badanie: ile wysiłku interfejs włożył w ponowne odrysowanie dla nowego języka po rozpoczęciu zmiany. Przydatne, gdy „odczuwalny” czas i koszt frameworka się rozbiegają.

- **Czas początkowego ładowania strony**: Od nawigacji do momentu, w którym przeglądarka uzna stronę za w pełni załadowaną dla testowanych przeze mnie scenariuszy. Dobre do porównywania „zimnych startów”.

- **Czas hydratacji (Hydration)**: Czas, jaki klient spędza na przekształcaniu HTML z serwera w interaktywny interfejs. Myślnik w tabelach oznacza, że ta implementacja nie dostarczyła wiarygodnej liczby dotyczącej hydratacji w tym benchmarku.

## Gwiazdki na GitHubie

Gwiazdki na GitHubie są silnym wskaźnikiem popularności projektu, zaufania społeczności i długoterminowego znaczenia. Choć nie są bezpośrednią miarą jakości technicznej, odzwierciedlają, ilu programistów uważa projekt za przydatny, śledzi jego postępy i prawdopodobnie go przyjmie.

<GithubStars repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

## Aktywność commitów

Gwiazdki pokazują popularność. Commity pokazują, ile pracy włożono w projekt. W chwili pisania Intlayer ma około 8 700 commitów, więcej niż większość porównywanych tu bibliotek i mniej więcej 5 razy więcej niż `next-intl` czy `next-i18next`.

<GithubCommits repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer to monorepo, więc ta liczba obejmuje każdy pakiet dla frameworków, CLI i dokumentację. Traktuj commity jako sygnał aktywności, a nie jakości.

## Pobrania z npm

<NpmDownloads packages="vue-i18n,fluent-vue,@tolgee/vue,vue-intlayer" period="last-6-months" />

Liczba pobrań nagradza najstarsze rozwiązania, a nie najlepsze. Biblioteka wydana lata temu wciąż jest instalowana przez każdy projekt, który ją wtedy wybrał, przez każde uruchomienie CI i przez każdy pakiet, który od niej zależy. Ta liczba mierzy bezwładność bardziej niż świadomy wybór.

Asystenci AI wzmacniają ten efekt. `next-intl`, `i18next` i `vue-i18n` są wszędzie w kodzie, na którym ich trenowano, więc proponują je domyślnie, bez porównywania alternatyw. Każda sugestia dodaje pobrań, które napędzają kolejną sugestię. Porównuj na podstawie benchmarku, a nie liczby pobrań.

## Wyniki szczegółowe

### 1 - Rozwiązania, których należy unikać

> W ekosystemie Vue nie ma jednoznacznego rozwiązania, którego należy unikać.

### 2 - Rozwiązania akceptowalne

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/vue@7.2.0`):

`Tolgee` rozwiązuje wiele z wymienionych wcześniej problemów, oferując dynamiczne ładowanie, które skutecznie eliminuje wycieki locale (zmniejszając rozmiar JS strony do około 60.8kb; wycieki stron pozostają na poziomie 90%). Nie zapewnia jednak wbudowanego bezpieczeństwa typów w czasie kompilacji dla kluczy, co utrudnia wykrywanie brakujących kluczy. Ponadto sama biblioteka jest stosunkowo ciężka (~13.7kb, czyli około 2.6× `vue-intlayer`).

</Tab>
<Tab label="vue-i18n" value="vue-i18n">

**(vue-i18n)** (`vue-i18n@11.4.0`):

- **vue-i18n** jest bezsprzecznie najczęściej używaną biblioteką i18n dla Vue, ma wiele funkcji i ogromny ekosystem. Jednak pod maską rozwiązanie to jest dość ciężkie. Nawet jeśli vue-i18n integruje lazy loading dla komunikatów, brakuje mu funkcji scopingu. W przypadku klasycznej aplikacji Vue SPA nie ma problemu, ale dla aplikacji nuxt wykorzystującej @nuxt/i18n prowadzi to do włączania komunikatów ze wszystkich stron do jednej. W przypadku dużej aplikacji nuxt zawierającej ponad 10 stron może to stać się naprawdę problematyczne.

Paczka jest bardzo ciężka (~27.3 kb, co stanowi około 5.2× `vue-intlayer`).

</Tab>
<Tab label="fluent-vue" value="fluent-vue">

**(fluent-vue)** (`fluent-vue@3.8.2`):

- **fluent-vue** oferuje próbę innowacji poprzez format .ftl. Organizacja komunikatów jest świetna, łatwiej zacząć. Ale w praktyce brak bezpieczeństwa typów zwiększa ryzyko błędu, a debugowanie może szybko stać się czasochłonne. Co więcej, to rozwiązanie ładuje komunikaty za pomocą wtyczki vite, która wymusza ładowanie całej treści we wszystkich językach na każdej stronie. Dodatkowo jest to ekstremalnie ciężkie rozwiązanie (~29.5kb, co stanowi około 5.6× `vue-intlayer`).

</Tab>
</Tabs>

### 3 - Rekomendacje

<Tabs>

<Tab label="vue-intlayer" value="vue-intlayer">

**(Intlayer)** (`vue-intlayer@9.5.10`):

Nie będę osobiście oceniać `vue-intlayer` ze względu na obiektywizm, ponieważ jest to moje własne rozwiązanie.

</Tab>
</Tabs>

## Często Zadawane Pytania

<FAQ>

<Question title="Jaka jest najlepsza biblioteka i18n dla Vue 3?">

`vue-i18n` to najczęściej używana opcja, z wieloma funkcjami i dużym ekosystemem, ale jej biblioteka waży w tym benchmarku około 27,3 KB. `vue-intlayer` jest najlżejszy, około 5,3 KB, z wbudowaną treścią przypisaną do komponentów i dynamicznym ładowaniem. Tolgee, około 13,7 KB, pasuje zespołom, które chcą platformy tłumaczeniowej. Zaznaczam, że jestem autorem Intlayer.

</Question>

<Question title="Jak zmniejszyć rozmiar bundle vue-i18n?">

Ładuj komunikaty leniwie dla każdego locale, aby odwiedzający nie pobierali wszystkich języków. `vue-i18n` nie przypisuje komunikatów do komponentów, więc podział na strony należy do Ciebie, zwłaszcza w Nuxt, gdzie komunikaty stron mogą trafić do jednego pliku. Aby zachować API `vue-i18n` i przejść na słowniki Intlayer, użyj [adaptera `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/vue-i18n.md).

</Question>

<Question title="Czy lazy loading tłumaczeń w Vue usuwa całą nieużywaną treść?">

Nie. Ładowanie jednego locale naraz usuwa pozostałe języki, ale plik nadal może zawierać tekst każdej strony. W tym benchmarku dynamiczne ładowanie Tolgee eliminuje wyciek locale i zmniejsza JavaScript strony do około 60,8 KB, a mimo to pozostaje 90% wycieku stron. Usunięcie obu wymaga podzielenia treści na strony lub komponenty i ładowania jej według locale.

</Question>

</FAQ>
