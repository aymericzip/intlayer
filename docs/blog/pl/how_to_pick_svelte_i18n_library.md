---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "Svelte i SvelteKit i18n: najlepsza biblioteka w 2027"
description: "svelte-i18n, Paraglide, Tolgee, wuchale i Intlayer porównane dla Svelte 5 i SvelteKit: rozmiar bundle, wyciek treści, typy kluczy i SSR, z danymi z benchmarku."
keywords:
  - najlepsza biblioteka i18n svelte
  - svelte i18n
  - sveltekit i18n
  - internacjonalizacja svelte
  - lokalizacja svelte
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - porównanie bibliotek i18n svelte
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# Najlepsza biblioteka Svelte i18n dla SvelteKit i Vite: jak wybrać w 2027

Svelte nie dostarcza nic do i18n. Nie ma `$t`, prymitywu locale ani formatu komunikatów. Każda opcja to biblioteka zewnętrzna, a w ekosystemie Svelte i18n w czasie kompilacji zaszło najdalej, więc kandydaci różnią się od siebie bardziej niż w React czy Vue.

Ten przewodnik obejmuje Vite + Svelte i SvelteKit. Liczby pochodzą z [benchmarku Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md) uruchomionego 5 grudnia 2026: ta sama aplikacja Vite + Svelte z 10 stronami i 10 locale, zbudowana z każdą biblioteką.

- [Benchmark Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md)

## Krótka odpowiedź

Te domyślne wybory pasują do większości projektów.

- **Masz Vite SPA na `svelte-i18n` i to działa**: zostań przy nim. To najlepiej udokumentowana opcja i czyta ICU. Każdy katalog locale trafia jednak do przeglądarki w całości: w benchmarku 90% przetłumaczonego tekstu na stronie należało do innych stron.
- **Używasz SvelteKit**: wybierz bibliotekę, która trzyma locale per żądanie, a nie w store na poziomie modułu. Paraglide i Intlayer to obsługują. Z `svelte-i18n` konfigurujesz to sam (zobacz sekcję o SvelteKit poniżej).
- **Tłumaczenia przychodzą jako ICU z TMS lub od agencji**: `svelte-i18n` albo Tolgee, jeśli chcesz edycji w kontekście. Oba czytają ICU natywnie.
- **Chcesz najmniejszego runtime i akceptujesz wygenerowane pliki w repozytorium**: Paraglide. Jego biblioteka waży 1.8 KB, ale każdy komunikat trafia na stronę we wszystkich locale.
- **Chcesz typowanych kluczy i jak najmniej JavaScriptu na stronę, bez wygenerowanych plików w repozytorium**: Intlayer. W trybie dynamicznym dodał 11.2 KB na stronę względem aplikacji bez i18n, najmniej w zestawieniu.

## Spis treści

<TOC/>

## Sześć pytań, na które warto odpowiedzieć przed porównaniem bibliotek

1. **Vite SPA czy SvelteKit?** W SPA store na poziomie modułu wystarcza. W SvelteKit jest on współdzielony między żądaniami na serwerze, co zmienia listę kandydatów (zobacz sekcję o SvelteKit).
2. **Kto pisze tłumaczenia?** Programiści, TMS, agencja dostarczająca stringi ICU czy pipeline AI. `svelte-i18n` i Tolgee mówią w ICU. Paraglide i `typesafe-i18n` używają własnej składni. Dopasuj wybór do dostawcy tłumaczeń.
3. **Ile locale i stron?** Przy dwóch locale i pięciu stronach można wysłać wszystko. Przy dziesięciu locale i czterdziestu trasach już nie, a różnica między katalogami w runtime a skompilowanymi komunikatami staje się głównym kosztem.
4. **Czy potrzebujesz typów na kluczach?** `$_("cart.totl")` w `svelte-i18n` to błąd w runtime. Biblioteki działające w czasie kompilacji z samej konstrukcji zamieniają go w błąd typów.
5. **Store'y Svelte 4 czy runes Svelte 5?** Runes zmieniają składnię stanu locale, a nie problem współdzielenia. Ale `$state` w pliku `.ts` kompiluje się do zwykłej zmiennej, więc na Svelte 5 runtime biblioteki musi obsługiwać runes.
6. **Czy akceptujesz wygenerowane pliki w repozytorium?** Paraglide i `typesafe-i18n` generują JavaScript lub TypeScript w Twoim drzewie źródeł. Niektórym zespołom to nie przeszkadza, inne mają konflikty przy merge'u na każdej równoległej gałęzi.

Zapisz odpowiedzi. Wszystko poniżej się do nich odnosi.

## Krajobraz w jednym ujęciu

i18n w Svelte pojawiło się później niż w React czy Vue i od razu przeskoczyło do fal opartych na kompilacji.

![Historia bibliotek i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Słowniki w runtime (2019 do 2020): svelte-i18n, sveltekit-i18n">

Katalogi JSON, ICU parsowane w przeglądarce przez `intl-messageformat`, locale w store'ach na poziomie modułu (`$locale`, `$_`). Najczęściej wybierane, dobrze udokumentowane, konfiguracja SSR należy do Ciebie.

</Accordion>
<Accordion header="Generowane typy (2020 do 2022): typesafe-i18n">

Generator obserwuje Twoje katalogi i tworzy typowane akcesory (`$LL.cart.total()`). Solidny model, wygenerowane pliki w repozytorium, a samo repozytorium ostatnio niewiele się zmienia.

</Accordion>
<Accordion header="Kompilator i treść obok komponentu (2022 do 2026): Paraglide, wuchale, Intlayer">

Paraglide kompiluje każdy komunikat do eksportowanej funkcji, więc bundler usuwa przez tree-shaking to, czego trasa nigdy nie wywołuje. `wuchale` wyodrębnia stringi z markupu podczas builda. Intlayer deklaruje treść per komponent i generuje typy oraz słowniki per komponent.

</Accordion>
</AccordionGroup>

[Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md) opisuje szczegółowo każdą z tych fal.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Decyzja, która liczy się najbardziej: gdzie żyje treść i kiedy się ładuje

Dwa wybory strukturalne wyjaśniają większość różnic w rozmiarze bundle między konfiguracjami:

- **Treść scentralizowana czy zawężona.** Jeden `locales/en.json` dla całej aplikacji albo jedna deklaracja na komponent.
- **Import statyczny czy dynamiczny.** Wszystko przy starcie albo aktywne locale (a najlepiej także aktywna trasa) pobierane na żądanie.

Wykres szacuje payload teoretycznej aplikacji z 1 do 10 stron, przetłumaczonej na 1 do 10 locale, z około 30 KB tekstu na stronę.

![Teoretyczny wyciek treści w zależności od architektury](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`svelte-i18n` domyślnie ląduje w lewym górnym rogu: `register("fr", () => import("./fr.json"))` daje dynamiczne ładowanie per locale, ale katalog locale to jeden obiekt i jego załadowanie wczytuje teksty wszystkich stron. Paraglide idzie w przeciwną stronę: każdy komunikat jest osobnym eksportem, więc tree-shaking usuwa oś stron, ale nie ma ładowania per locale. Intlayer obsługuje oś stron przez deklaracje per komponent, a oś locale przez dynamiczne importy.

Jeśli Twoja odpowiedź na pytanie 3 brzmiała "wiele stron", ta sekcja waży więcej niż jakakolwiek preferencja co do API. Wpis [i18n per komponent vs scentralizowane](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md) omawia ten sam kompromis od strony utrzymania.

- [i18n per komponent vs scentralizowane](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md)

## Kandydaci

![Ekosystem bibliotek i18n dla Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Biblioteka        | Model treści                          | Typy kluczy                    | Format komunikatów             | Rozmiar biblioteki (gzip) |
| :---------------- | :------------------------------------ | :----------------------------- | :----------------------------- | :------------------------ |
| `svelte-i18n`     | Katalogi JSON per locale              | Nie (unia pisana ręcznie)      | ICU                            | 16.6 KB                   |
| `@tolgee/svelte`  | Centralny, edycja w kontekście        | Nie                            | ICU                            | 13.0 KB                   |
| `svelte-intlayer` | `.content.ts` obok komponentu         | Generowane, domyślnie włączone | Intlayer (+ ICU przez adapter) | 3.8 KB                    |
| Paraglide         | Generowane funkcje komunikatów        | Generowane                     | Własny                         | 1.8 KB                    |
| `wuchale`         | Wyodrębniany z markupu podczas builda | Niepotrzebne (brak kluczy)     | Własny                         | Nie zmierzono             |
| `typesafe-i18n`   | Generowane moduły TS                  | Generowane                     | Własny                         | Poza benchmarkiem         |

Rozmiar biblioteki to store plus akcesor w pustym komponencie, po bundlowaniu i minifikacji. Sam w sobie niewiele mówi: runtime Paraglide jest mały, bo kod jest generowany do Twojego repozytorium. Użytkownicy pobierają bibliotekę plus treść strony, i to mierzy kolejna tabela.

### Co faktycznie wysyła strona

Ta sama aplikacja, mierzona per strona. Aplikacja bez i18n waży 31.5 KB JavaScriptu (gzip). "Dodatkowy JS" to najlepszy wynik, jaki każda biblioteka osiągnęła w czterech strategiach ładowania. Kolumny wycieku dotyczą dynamicznego ładowania bez namespace'ów albo jedynego trybu, który biblioteka obsługuje.

| Biblioteka       | Dodatkowy JS na stronę (najlepsza strategia) | Treść innych stron | Treść innych locale             |
| :--------------- | :------------------------------------------- | :----------------- | :------------------------------ |
| Intlayer         | +11.2 KB                                     | 58.7%              | 19.3%                           |
| `@tolgee/svelte` | +17.5 KB                                     | 90.0%              | 0%                              |
| `svelte-i18n`    | +24.4 KB                                     | 90.0%              | 23.1%                           |
| Paraglide        | +29.4 KB                                     | 63.1%              | 50.0% (brak trybu dynamicznego) |
| `wuchale`        | +46.8 KB                                     | 89.8%              | Nie zmierzono                   |

Wersje: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n` i `wuchale` mają w niektórych trybach tylko częściowe wyniki. [Surowe wyniki](https://github.com/intlayer-org/benchmark-i18n/tree/main) obejmują każdą stronę i każde locale.

- [Surowe wyniki](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Kolumnę innych stron czytaj względem poziomu bazowego: aplikacja bez i18n ma już 61.6%, bo ta Vite SPA bundluje markup wszystkich stron razem. Intlayer i Paraglide trzymają się tego poziomu, więc z innych stron nie dodają prawie nic. Biblioteki oparte na katalogach dochodzą do 90%. Na osi locale tylko Tolgee miał 0%, a Paraglide wysyła każdy komunikat we wszystkich locale.

Tabele pomijają koszty codziennej pracy. Paraglide generuje kod do Twojego repozytorium, co oznacza regenerację przed każdym commitem i konflikty przy merge'u na wygenerowanych plikach. Intlayer wymaga pluginu do bundlera (`vite-intlayer`), więc nie zadziała w konfiguracji bez builda.

## SvelteKit i18n: jedno locale na żądanie

W Vite SPA store na poziomie modułu jest w porządku: jedna karta, jeden użytkownik, jedno locale. W SvelteKit ten sam moduł działa na serwerze dla każdego odwiedzającego, więc locale ustawione podczas jednego żądania odczyta kolejne i żądanie B wyrenderuje się w języku żądania A. Błąd pojawia się tylko przy równoległym ruchu, dlatego zwykle trafia na produkcję.

Co z tym robi każdy kandydat:

- **`svelte-i18n`**: store jest na poziomie modułu. Sam odczytujesz locale w `hooks.server.ts`, przekazujesz je przez `locals` i `load`, a potem ustawiasz przez `setContext`.
- **Paraglide**: dostarcza integrację ze SvelteKit, która obsługuje routing, i odczytuje locale przy każdym wywołaniu komunikatu zamiast ze współdzielonego store'a.
- **Intlayer**: opcjonalny segment trasy `[[locale=locale]]`, wykrywanie locale z nagłówków i cookies w `hooks.server.ts` oraz `setupIntlayer(data.locale)` w głównym layoucie, który umieszcza locale w kontekście. [Przewodnik po SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_svelte_kit.md) omawia każdy plik.

- [Przewodnik po SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_svelte_kit.md)

Zanim wybierzesz bibliotekę, rozstrzygnij dwie kwestie routingu: czy domyślne locale dostaje prefiks (`/en/about` czy `/about`) i skąd pierwsze żądanie odczytuje locale (URL, cookie czy `Accept-Language`). Obie mają dla SEO większe znaczenie niż sama biblioteka.

## Aktywność commitów

Commity pokazują, ile pracy trafia do każdego projektu. Monorepo liczy każdy package, który publikuje, więc traktuj tę liczbę jako sygnał aktywności, a nie jakości.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## Pobrania z npm

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

Pobrania mierzą bezwładność. Bibliotekę wydaną lata temu nadal instaluje każdy projekt, który ją wtedy wybrał, i każde uruchomienie CI, a asystenci AI podpowiadają biblioteki, które najczęściej widzieli podczas treningu, co dokłada kolejne pobrania.

## Dopasuj odpowiedzi do biblioteki

<AccordionGroup>
<Accordion header="Vite SPA, mały zespół, niewiele locale">

`svelte-i18n`. To najlepiej udokumentowana opcja, `$_` czyta się w markupie naturalnie, a `register` z `waitLocale()` pokrywa lazy loading per locale. Nie renderuj pierwszego widoku, dopóki trwa `isLoading`, inaczej na chwilę pokażesz surowe klucze. Jeśli aplikacja może później dostać serwer, od pierwszego dnia trzymaj locale w kontekście Svelte zamiast w store modułu; teraz nic to nie kosztuje, a później oszczędzi Ci błędu widocznego tylko na produkcji.

</Accordion>
<Accordion header="Tłumaczenia przychodzą z TMS lub od agencji dostarczającej ICU">

`svelte-i18n` natywnie obsługuje ICU przez `intl-messageformat`, więc podłącza się bezpośrednio do większości dostawców. Tolgee również czyta ICU. Paraglide i `typesafe-i18n` używają własnej składni i wymagają konwersji. Intlayer czyta ICU przez swój adapter `svelte-i18n`, który zostawia Twoje katalogi bez zmian. Jego własny format `.content.ts` ma własną składnię liczby mnogiej, więc pipeline ICU powinien przechodzić przez adapter.

</Accordion>
<Accordion header="Bezpieczeństwo typów nie podlega negocjacjom">

Wszystko poza gołą konfiguracją `svelte-i18n`, w której jedynym typowaniem jest ręcznie pisana unia, od razu rozjeżdżająca się z JSON. `typesafe-i18n`, Paraglide i Intlayer generują typy z treści. Zanim oprzesz codebase na `typesafe-i18n`, sprawdź aktywność jego repozytorium. Wpis o [wykrywaniu brakujących tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/detecting_missing_translations.md) porównuje, co każda biblioteka wyłapuje w czasie builda.

- [Wykrywanie brakujących tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/detecting_missing_translations.md)

</Accordion>
<Accordion header="Nie chcesz wygenerowanych plików w repozytorium">

To wyklucza Paraglide i `typesafe-i18n`. `svelte-i18n` i Intlayer trzymają swoje wyniki w `node_modules` lub w katalogu builda; w Intlayer pliki `.content.ts` to ręcznie pisane źródła, a skompilowane słowniki i typy żyją w `.intlayer/` i są ignorowane.

</Accordion>
<Accordion header="Tłumaczenia będzie tworzyć AI">

Wtedy scentralizowany JSON traci odbiorcę, który by go uzasadniał. Treść obok komponentu plus CLI, które uzupełnia brakujące locale, to krótsza droga. Polecenie `fill` w Intlayer działa z Twoim własnym kluczem API (OpenAI, Anthropic, Mistral, Gemini) lub z lokalnym modelem i tłumaczy tylko to, co się zmieniło. Tolgee sprzedaje hostowane tłumaczenie AI, a README Paraglide do tego samego zadania kieruje teraz do General Translation.

</Accordion>
</AccordionGroup>

## Słabe strony każdej biblioteki

- **`svelte-i18n`**: najcięższy runtime w zestawieniu, brak typów kluczy, brak podziału per strona i store na poziomie modułu, który w SvelteKit przecieka między żądaniami, jeśli sam nie skonfigurujesz kontekstu.
- **Tolgee**: brak typów kluczy, brak podziału per strona (90% treści innych stron), a głównym atutem jest edycja w kontekście.
- **`typesafe-i18n`**: proces watchera, wygenerowane pliki w repozytorium i repozytorium, które ostatnio niewiele się zmienia.
- **Paraglide**: wygenerowane pliki commitowane do repozytorium i regenerowane przed każdym pushem, konflikty przy merge'u na równoległych gałęziach, każdy komunikat trafia na stronę we wszystkich locale, a locale jest ustalane przy każdym wywołaniu zamiast odczytywane ze store'a. Od listopada 2026 projekt należy do General Translation.
- **`wuchale`**: ciekawy pomysł na ekstrakcję, ale to wciąż wczesny etap. Tylko częściowe wyniki w benchmarku Svelte, problemy z reaktywnością w benchmarku React i skromna dokumentacja.
- **Intlayer**: obowiązkowy plugin do builda, mniejszy ekosystem, ICU tylko przez adapter i treść z założenia rozproszona po codebase, więc wyeksportowanie jednego JSON dla tłumacza wymaga dodatkowych narzędzi. W trybie dynamicznym benchmark nadal znalazł na stronie 19.3% treści z innych locale.

## Jak każda opcja wygląda w kodzie

Ten sam komponent, podsumowanie koszyka z tytułem i liczbą mnogą, napisany z każdym kandydatem. Porównaj, gdzie żyje treść, jak przechowywane jest locale i co wie type checker.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Angielski">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Francuski">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU przez `intl-messageformat`, locale w store na poziomie modułu. `$_` przyjmuje dowolny string; jedynym typowaniem jest unia, którą piszesz ręcznie.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Angielski">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Francuski">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Każdy komunikat to wygenerowana, typowana funkcja, usuwana przez tree-shaking, jeśli nikt jej nie wywołuje. Folder `paraglide/` jest generowany do Twojego repozytorium, a locale jest odczytywane przy każdym wywołaniu zamiast ze store'a.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Angielski">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="Francuski">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Typowane akcesory generowane przez proces watchera. Model jest solidny; wygenerowane pliki żyją w repozytorium, a projekt jest ostatnio mało aktywny.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ pl: "Twój koszyk", en: "Your cart", fr: "Votre panier" }),
    items: t({
      pl: plural({
        one: "{{count}} produkt",
        few: "{{count}} produkty",
        many: "{{count}} produktów",
        other: "{{count}} produktu",
      }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

Wszystkie locale w jednym pliku obok komponentu. `useIntlayer` zwraca readable store, więc `$content` to znana Ci automatyczna subskrypcja, a locale jest trzymane w kontekście (bezpiecznym dla SSR), a nie w singletonie modułu.

  </Tab>
</Tabs>

Już używasz `svelte-i18n`? [Adapter kompatybilności `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/svelte-i18n.md) podmienia package aliasem na poziomie bundlera, więc `$_`, `$date`, `$number` i Twoje płaskie klucze dalej działają, a treść dostarcza Intlayer.

- [Adapter kompatybilności `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/svelte-i18n.md)

## Zanim się zdecydujesz

**Sprawdź aktywność repozytorium.**

Commity, czas reakcji na issues i to, czy ostatni release minor wyszedł w tym roku. Dobry projekt bez maintainera to migracja, która tylko czeka.

**Nie wybieraj według liczby pobrań z npm.**

Najczęściej instalowana biblioteka to ta, która pojawiła się pierwsza, a nie ta, która pasuje do codebase Svelte w 2027. Pobrania mierzą historię, a nie dopasowanie.

![Tier list bibliotek i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Zapytaj, kto płaci maintainerowi i co sprzedaje.**

Dwóch kandydatów dla Svelte prowadzi do firmy, która sprzedaje tłumaczenia:

- Paraglide: 16 listopada 2026 dołączył do General Translation, a jego README poleca teraz GT do tłumaczenia plików z komunikatami.
- Tolgee: biblioteka jest wejściem do własnej platformy Tolgee.

Maintainerzy potrzebują finansowania i to dzięki sponsoringowi utrzymuje się większość open source. Sponsoring wpływa jednak na roadmapę: firma, która rozlicza się za każde hostowane lub przetworzone słowo, ma mało powodów, by tłumaczenie w Twoim toolingu było darmowe. Intlayer nie pobiera opłat za słowo. `intlayer fill` wywołuje model z Twoim własnym kluczem, a [self-hostowany CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md) nie ma limitu stanowisk, słów ani projektów.

- [Self-hostowany CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

**Czy jest gotowa na agentów AI?**

Agenci wciąż mają problemy z i18n: zapominają o locale, wymyślają klucze i mieszają składnie komunikatów. Czy biblioteka dostarcza [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md) lub [serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md), żeby agent mógł listować, uzupełniać i testować treść? I czy ładowanie treści jest domyślnie zoptymalizowane, czy ktoś musi co kwartał przeglądać namespace'y i lazy importy?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)
- [Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)

**Wykrywanie nieużywanej treści.**

Katalogi tylko rosną. Build Intlayer usuwa nieużywane pola i je loguje (`build.purge`). Paraglide osiąga to dzięki architekturze, bo niewywołana funkcja komunikatu wypada przez tree-shaking. Wszystkie pozostałe zostawiają sprzątanie Tobie.

**Developer experience.**

Czas do pierwszego przetłumaczonego stringa, wsparcie edytora ([rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md) z podglądem po najechaniu kursorem i przejściem do definicji), [kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md), który wyciąga zakodowane na sztywno stringi z komponentów, oraz sposób, by osoby nietechniczne edytowały treść ([edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)) bez pull requesta.

- [Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [Kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)
- [Edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)

## Najczęściej zadawane pytania

<FAQ>

<Question title="Czy svelte-i18n to nadal dobry domyślny wybór w 2027?">

Dla Vite SPA z małym katalogiem tak. To najlepiej udokumentowana opcja, a zgodność z ICU ma znaczenie dla wielu zespołów. W SvelteKit albo powyżej kilkudziesięciu stron jej koszty (brak typów, brak zawężania, współdzielony store) zaczynają się sumować.

</Question>

<Question title="Która biblioteka i18n dla Svelte jest bezpieczna przy SSR w SvelteKit?">

Taka, która trzyma locale per żądanie: Paraglide ustala je przy każdym wywołaniu, Intlayer trzyma je w kontekście Svelte. `svelte-i18n` też zadziała, gdy sam przekażesz locale przez `locals`, `load` i `setContext`.

</Question>

<Question title="Czy tree-shaking w Paraglide naprawdę działa?">

Dla stron tak: w benchmarku Paraglide nie dodał prawie nic z innych stron. Nie dzieli jednak treści według locale, więc każdy komunikat trafia na stronę we wszystkich locale. Sprawdź oba aspekty we własnym stacku.

</Question>

<Question title="Czy wybór biblioteki wpływa na SEO?">

Pośrednio. Crawlery zwracają uwagę na routing, `hreflang`, `<html lang>` i na to, czy tekst jest w HTML renderowanym po stronie serwera. Zobacz [przewodnik po hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/hreflang_guide_multilingual_seo.md).

- [Przewodnik po hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Co dalej

- [Benchmark i18n dla Svelte: rozmiar bundle, wyciek treści i czasy zmiany locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md)
- [Adapter kompatybilności `svelte-i18n` typu drop-in](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/svelte-i18n.md)
- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)
- [Kompilator vs deklaratywne i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md)
- [i18n per komponent vs scentralizowane](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md)
- [Jak działa optymalizacja bundle w czasie builda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)
- [Konfiguracja i18n w aplikacji Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+svelte.md)
- [Aplikacja SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_svelte_kit.md)

Ten sam przewodnik dla

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_solid_i18n_library.md)
