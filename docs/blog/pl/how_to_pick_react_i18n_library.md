---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Najlepsza biblioteka i18n dla React w 2027: jak wybrać"
description: "react-i18next, react-intl, use-intl, Lingui, Paraglide, Tolgee i Intlayer porównane pod kątem rozmiaru bundla, wycieku treści, typowania i RSC, z danymi z benchmarku."
keywords:
  - najlepsza biblioteka i18n dla react
  - react i18n
  - internacjonalizacja react
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - porównanie bibliotek i18n react
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# Najlepsza biblioteka i18n dla React: jak wybrać w 2027

React nie dostarcza żadnego wbudowanego mechanizmu i18n. Biblioteka, którą wybierzesz na samym początku, decyduje o tym, jak przechowywane są tłumaczenia, jak trafiają do bundle i jak duża część pracy spadnie na Ciebie przez kolejne lata. Większość zespołów wybiera rozwiązanie na podstawie popularności, a kompromisy odkrywa dopiero przy 2 000 kluczy.

Ten przewodnik skupia się na czystym React (Vite, React Router, TanStack Start). Next.js ma własne ograniczenia, omówione w [porównaniu dla Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md). Liczby pochodzą z [benchmarku TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md) uruchomionego 5 grudnia 2026: ta sama aplikacja z 10 stronami i 10 locale, zbudowana z każdą biblioteką.

- [porównanie dla Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md)
- [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)

## Krótka odpowiedź

Właściwa biblioteka zależy od Twojego projektu. Te domyślne wybory pokrywają większość przypadków.

- **Już używasz `react-i18next` i działa**: zostań przy nim. Ma największy ekosystem i najwięcej odpowiedzi w sieci. Namespace'y, lazy loading i typy kluczy musisz zaplanować sam, bo żadne z nich nie jest włączone domyślnie.
- **Tłumaczenia przychodzą w ICU z TMS lub od agencji**: `react-intl` albo `use-intl`. Obie czytają ICU natywnie.
- **Chcesz jak najmniej JavaScriptu na stronę i akceptujesz krok `extract` / `compile`**: Lingui. Dodawał 4,5 KB na stronę względem aplikacji bez i18n, najmniej w zestawieniu.
- **Chcesz typowanych kluczy i zero zbędnej treści bez ręcznego dzielenia namespace'ów**: Intlayer. Z `importMode: "dynamic"` była to jedyna biblioteka z 0% treści innych stron i 0% innych locale bez żadnej pracy przy namespace'ach.

## Spis treści

<TOC/>

## Sześć pytań, na które warto odpowiedzieć przed porównaniem bibliotek

Tabela funkcji jest bezużyteczna, jeśli nie wiesz, które wiersze mają dla Ciebie znaczenie. Przejdź najpierw przez poniższe punkty.

1. **Jak renderowana jest aplikacja?** Tylko SPA, SSR z hydratacją czy React Server Components. Hooki oparte na kontekście działają wszędzie w SPA. W przypadku RSC hook wymusza `"use client"` na każdym komponencie renderującym tekst, więc będziesz potrzebować również API po stronie serwera.
2. **Kto tworzy tłumaczenia?** Programiści, wewnętrzny zespół korzystający z TMS, agencja dostarczająca pliki ICU czy pipeline AI. To determinuje format katalogu bardziej niż jakikolwiek szczegół API.
3. **Ile masz języków (locales) i podstron?** Dwie wersje językowe i pięć stron mogą pozwolić sobie na wysłanie wszystkiego do klienta. Dziesięć wersji językowych i pięćdziesiąt tras już nie, a strategia ładowania staje się głównym kosztem.
4. **Czy potrzebujesz typowania kluczy?** Literówka w `t("checkout.totl")` skompiluje się w każdej bibliotece opartej na kluczach, chyba że samodzielnie skonfigurujesz typy. Zdecyduj, czy to jest akceptowalne.
5. **Co zawiera string?** Zwykły tekst, liczbę mnogą czy zdania z komponentem `<Link>` w środku. Bogata treść (rich content) to miejsce, w którym większość API staje się niewygodna.
6. **Jak długo będzie żył projekt?** Trzymiesięczny prototyp i pięcioletni produkt nie potrzebują takiej samej ilości konfiguracji narzędzi budowania.

Zapisz swoje odpowiedzi. Wszystko poniżej odnosi się właśnie do nich.

## Krajobraz w jednym ujęciu

Piętnaście lat JavaScript i18n mieści się w czterech falach architektonicznych, a biblioteki React, które będziesz porównywać, pochodzą z różnych etapów.

![Historia bibliotek JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Słowniki w czasie wykonywania (2011 do 2017): i18next, react-intl">

Katalogi JSON ładowane do pamięci, `t("a.b")` wyszukiwane w runtime, ICU lub niestandardowa składnia parsowana w przeglądarce. Największe ekosystemy, najcięższe runtime, typowanie jest opcjonalne.

</Accordion>
<Accordion header="Makra czasu kompilacji (2018 do 2021): Lingui, typesafe-i18n">

Wiadomości wyodrębniane podczas budowania, kompilowane do kompaktowych katalogów, typowane argumenty. Dodatkowy krok budowania (`extract`, `compile`) w zamian za mniejsze paczki bundle.

</Accordion>
<Accordion header="Podejście zorientowane na serwer (2022 do 2024): use-intl / next-intl">

Zaprojektowane z myślą o SSR i Server Components. Renderowanie na serwerze, hydratacja tylko tego, czego klient potrzebuje. Wciąż oparte na kluczach i scentralizowane.

</Accordion>
<Accordion header="Kompilator i współdzielona treść (2024 do 2026): Paraglide, Intlayer, wuchale">

Treść jest kompilowana do funkcji zdatnych do tree-shakingu lub słowników per-komponent. Typy są generowane automatycznie, brakujące tłumaczenia powodują błąd kompilacji, a tłumaczenie AI działa bezpośrednio z poziomu CLI.

</Accordion>
</AccordionGroup>

Artykuł [historia JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md) szczegółowo opisuje, jak każda fala odpowiadała na problemy poprzedniej.

- [historia JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Najważniejsza decyzja: gdzie żyje treść i kiedy jest ładowana

Każda biblioteka React i18n ma podobny schemat: store, provider i hook. Cokolwiek otrzymuje provider, ląduje w bundle klienta lub w payloadzie hydratacji. Dwa kluczowe wybory strukturalne to:

- **Treść scentralizowana czy modułowa (scoped).** Jeden plik `en.json` dla całej aplikacji, czy jedna deklaracja na komponent (lub na przestrzeń nazw).
- **Import statyczny czy dynamiczny.** Wszystko spakowane przy starcie, czy aktywny język i trasa pobierane na żądanie.

Poniższy wykres szacuje rozmiar danych dla teoretycznej aplikacji mającej od 1 do 10 stron, przetłumaczonej na 1 do 10 języków, z około 30 KB tekstu na stronę.

![Teoretyczny wyciek treści według architektury](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

Scentralizowana treść ze statycznymi importami rośnie wzdłuż obu osi: 10 stron razy 10 języków to 300 KB tekstu na każdej stronie. Dynamiczne importy eliminują oś języków. Modułowość (scoping) eliminuje oś stron. Tylko połączenie obu podejść pozwala zachować stały, niski rozmiar.

Nie jest to cecha samej biblioteki, lecz kwestia dyscypliny w projekcie. `react-i18next` może być podzielony na przestrzenie nazw z asynchronicznymi backendami. `use-intl` można podzielić per trasa. Jednak nic tego nie wymusza, a współdzielony `<Button>` sięgający po `t("common:cta")` po cichu czyni `common` zależnością każdej trasy. W [benchmarku](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md) jest to mierzone jako "wyciek z innych tras" i "wyciek z innych języków" i to stąd wynika większość różnic między bibliotekami.

- [benchmarku](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)

Jeśli Twoją odpowiedzią na pytanie 3 było "wiele języków, wiele stron", nadaj tej sekcji większą wagę niż jakimkolwiek preferencjom API. Wpis [per-component vs centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md) zagłębia się w kwestię utrzymania tego samego wyboru.

- [per-component vs centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md)

## Kandydaci

<iframe title="Wszystko o i18n: kompletny przewodnik po internacjonalizacji stron" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![Ekosystem bibliotek React i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Biblioteka              | Model treści                                   | Typy kluczy                      | Format wiadomości                | Rozmiar biblioteki (gzip) |
| :---------------------- | :--------------------------------------------- | :------------------------------- | :------------------------------- | :------------------------ |
| `react-i18next`         | Centralny JSON, namespace'y                    | Opcjonalne (`CustomTypeOptions`) | i18next (liczba mnoga sufiksami) | 20,0 KB                   |
| `react-intl` (FormatJS) | Centralny JSON, ICU                            | Opcjonalne (ekstrakcja + union)  | ICU                              | 15,8 KB                   |
| `@tolgee/react`         | Centralnie, edycja in-context                  | Nie                              | ICU                              | 13,8 KB                   |
| `use-intl`              | Centralny JSON, ICU                            | Opcjonalne (declaration merging) | ICU                              | 13,0 KB                   |
| `react-intlayer`        | `.content.ts` na komponent                     | Generowane, włączone domyślnie   | Intlayer (+ ICU przez adaptery)  | 4,8 KB                    |
| Lingui                  | Tekst źródłowy w kodzie, skompilowane katalogi | Z kompilatora                    | ICU przez makra                  | 3,7 KB                    |
| Paraglide               | Generowane funkcje wiadomości                  | Generowane                       | Własny                           | 1,7 KB                    |

Rozmiar biblioteki to provider plus hook w pustym komponencie, po bundlowaniu i minifikacji. Sam w sobie mówi niewiele: runtime Paraglide jest mały, bo kod jest generowany do Twojego repo. Użytkownicy pobierają bibliotekę plus treść strony, i to właśnie mierzy następna tabela.

### Co strona naprawdę wysyła

Ta sama aplikacja, mierzona per strona. Aplikacja bez i18n waży 117,3 KB JavaScriptu (gzip). "Dodatkowy JS" to najlepszy wynik, jaki każda biblioteka osiągnęła w czterech strategiach ładowania. Dwie kolumny wycieku używają dynamicznego ładowania bez namespace'ów, od którego zaczyna większość aplikacji.

| Biblioteka      | Dodatkowy JS na stronę (najlepsza strategia) | Treść innych stron (bez namespace'ów) | Treść innych locale (bez namespace'ów) |
| :-------------- | :------------------------------------------- | :------------------------------------ | :------------------------------------- |
| Lingui          | +4,5 KB                                      | 0%                                    | 9,3%                                   |
| Intlayer        | +10,5 KB                                     | 0%                                    | 0%                                     |
| `use-intl`      | +13,2 KB                                     | 89,8%                                 | 0%                                     |
| Paraglide       | +13,6 KB                                     | 0%                                    | 49,7% (brak trybu dynamicznego)        |
| `react-intl`    | +15,6 KB                                     | 89,7%                                 | 0%                                     |
| `@tolgee/react` | +17,8 KB                                     | 90,0%                                 | 0%                                     |
| `react-i18next` | +19,7 KB                                     | 89,7%                                 | 23,0%                                  |

Wersje: `react-i18next` 18.0.3, `react-intl` 12.2.3, `use-intl` 4.15.1, `@tolgee/react` 7.4.0, Lingui 6.12.0, Paraglide 3.5.0, `react-intlayer` 9.10.0. [Surowe wyniki](https://github.com/intlayer-org/benchmark-i18n/tree/main) obejmują każdą stronę i każde locale.

- [surowe wyniki](https://github.com/intlayer-org/benchmark-i18n/tree/main)

`react-i18next`, `react-intl`, `use-intl` i Tolgee osiągają 0% wycieku, ale dopiero po podzieleniu wiadomości na namespace'y per trasa i leniwym ich ładowaniu. Lingui wysyła najmniej kodu. Intlayer osiąga 0% na obu osiach, bo treść jest już zadeklarowana per komponent. Paraglide nie ma ładowania per locale, więc przy 2 locale połowa przetłumaczonego tekstu strony nigdy się nie wyświetla.

Dwie rzeczy, których tabele nie pokazują. Paraglide generuje kod do Twojego repo, co oznacza krok regeneracji przed każdym commitem i konflikty przy merge'u w wygenerowanych plikach. A Intlayer wymaga pluginu bundlera (`vite-intlayer` lub odpowiednika), więc nie zadziała bez kroku build.

## Aktywność commitów

Commity pokazują, ile pracy trafia do każdego projektu. Monorepo liczy każdy publikowany pakiet, więc traktuj tę liczbę jako sygnał aktywności, a nie jakości.

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## Pobrania z npm

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

Liczba pobrań nagradza najstarsze rozwiązania, a nie najlepsze. Biblioteka wydana lata temu wciąż jest instalowana przez każdy projekt, który ją wtedy wybrał, przez każde uruchomienie CI i przez każdy pakiet, który od niej zależy. Ta liczba mierzy bezwładność bardziej niż świadomy wybór.

Asystenci AI wzmacniają ten efekt. `next-intl`, `i18next` i `vue-i18n` są wszędzie w kodzie, na którym ich trenowano, więc proponują je domyślnie, bez porównywania alternatyw. Każda sugestia dodaje pobrań, które napędzają kolejną sugestię. Porównuj na podstawie benchmarku, a nie liczby pobrań.

## Dopasuj swoje odpowiedzi do biblioteki

<AccordionGroup>
<Accordion header="Prototyp, mały zespół, niewiele języków">

Wybierz najprostszą działającą opcję i nie komplikuj konfiguracji. `react-i18next` z pojedynczym plikiem JSON per język sprawdzi się doskonale, a dekada odpowiedzi na Stack Overflow zaoszczędzi Twój czas. Pomiń przestrzenie nazw, dopóki nie będą potrzebne. Jeśli prototyp przekształci się w produkt, zaplanuj migrację do treści modułowej; adapter kompatybilności [react-i18next compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-i18next.md) pozwala przeprowadzić ją stopniowo.

- [react-i18next compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-i18next.md)

</Accordion>
<Accordion header="Tłumaczenia pochodzą z agencji lub TMS obsługującego ICU">

Format katalogu jest już narzucony. `react-intl` natywnie obsługuje ICU, a narzędzia ekstrakcji FormatJS są zbudowane pod ten pipeline. `use-intl` też czyta ICU. `react-i18next` potrzebuje pluginu ICU, a bez niego używa własnych kluczy liczby mnogiej. Intlayer czyta ICU przez swoje adaptery `react-intl` i `next-intl`, które zostawiają Twoje katalogi bez zmian. Jego własny format `.content.ts` ma własną składnię liczby mnogiej, więc pipeline ICU powinien przechodzić przez adapter.

</Accordion>
<Accordion header="Duża aplikacja, wiele tras, budżet bundle ma znaczenie">

Wybieraj treść o ograniczonym zakresie i dynamiczne ładowanie domyślnie, a nie z konwencji. `Lingui` osiąga to przez kompilację. Paraglide dzieli po stronach, ale nie po locale. Intlayer osiąga to przez deklaracje per komponent: trasa importuje tylko słowniki używane przez jej komponenty. Z `react-i18next` lub `use-intl` zaplanuj strategię namespace'ów i lazy loadingu od pierwszego dnia i pilnuj jej w code review, bo narzędzia tego nie zrobią.

</Accordion>
<Accordion header="Bezpieczeństwo typów jest bezdyskusyjne">

Każdą bibliotekę opartą na kluczach można otypować, ale prawie żadna nie oferuje tego od razu po instalacji. Jeśli nie chcesz utrzymywać mechanizmu declaration merging, który musi obsługiwać leniwie ładowane przestrzenie nazw, wybierz bibliotekę, w której typy są generowane z treści: `Lingui`, `Paraglide` lub Intlayer. Artykuł [wykrywanie brakujących tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/detecting_missing_translations.md) porównuje, co każde rozwiązanie wyłapuje w czasie budowania.

- [wykrywanie brakujących tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/detecting_missing_translations.md)

</Accordion>
<Accordion header="Dużo bogatej treści: markdown, linki wewnątrz zdań, komponenty per-locale">

Rozbudowane węzły to miejsce, w którym podejście `t()` zwracające string przestaje się sprawdzać. `react-i18next` i `Lingui` mają `<Trans>`, `react-intl` posiada tagi rich text, a wszystkie te rozwiązania są bardziej kłopotliwe niż prosty przypadek tekstowy. Węzły treści Intlayer przyjmują bezpośrednio JSX, markdown oraz zagnieżdżone obiekty, co sprawdza się znacznie lepiej, gdy treść to coś więcej niż tylko etykiety interfejsu.

</Accordion>
<Accordion header="Tłumaczenia będą generowane przez AI i weryfikowane przez programistów">

Wtedy scentralizowany JSON przestaje być wymogiem, bo nie ma TMS, do którego trzeba importować. Treść obok komponentu plus CLI, które uzupełnia brakujące locale, to krótsza droga. Komenda `fill` w Intlayer działa z Twoim własnym kluczem API (OpenAI, Anthropic, Mistral, Gemini) lub z lokalnym modelem i tłumaczy tylko to, co się zmieniło. Tolgee i Locize sprzedają hostowane tłumaczenie AI, a README Paraglide odsyła teraz do General Translation po to samo.

</Accordion>
<Accordion header="Możliwe przejście na Next.js App Router w przyszłości">

Kontekst React nie przekracza granicy między serwerem a klientem. Biblioteki zbudowane wyłącznie na hooku klienckim (`react-i18next`, `react-intl`) będą wymagały równoległego API serwerowego w dniu wdrożenia RSC. `use-intl` (jako `next-intl`) oraz Intlayer (jako `next-intlayer`) mają już ten podział wbudowany. Przeczytaj [artykuł o Next.js i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md) przed standaryzacją wzorca.

- [artykuł o Next.js i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## Gdzie każda biblioteka ma swoje ograniczenia

Szczere podsumowanie słabszych stron, ponieważ każda opcja ma swoje kompromisy.

- **`react-i18next`**: najcięższa w zestawieniu, własny format liczb mnogich, typy wymagają ręcznej konfiguracji i utrzymania, nieużywane klucze gromadzą się po cichu.
- **`react-intl`**: rozwlekłe DX (`useIntl()`, a następnie `formatMessage({ id })`), globalna instancja powiązana z wieloma węzłami.
- **`use-intl`**: prosta na start, uciążliwa w optymalizacji. Przestrzenie nazw, dynamiczne ładowanie i typy użyte razem znacząco spowalniają development.
- **`Lingui`**: dodatkowy krok budowania `extract` / `compile`, kilka nakładających się składni (`t()`, tagged template, `i18n.t()`, `<Trans>`), które dezorientują zarówno ludzi, jak i asystentów AI.
- **`Paraglide`**: wygenerowane pliki w repo, każda wiadomość jest wysyłana ze wszystkimi swoimi locale, a locale jest ustalane przy każdym wywołaniu zamiast czytane ze store'a. Od listopada 2026 projekt należy do General Translation.
- **`Tolgee`**: brak typowania kluczy, trudniejszy onboarding, głównym atutem jest edycja w kontekście aplikacji.
- **`Intlayer`**: obowiązkowy plugin builda, mniejszy ekosystem, ICU tylko przez adaptery kompatybilności, treść z założenia rozproszona po codebase, więc eksport jednego JSON-a dla tłumacza wymaga narzędzi.
- **`gt-react`, `lingo.dev`**: niezalecane w benchmarku ze względu na błędy limitów przy budowaniu, uzależnienie od dostawcy (vendor lock-in) i problemy z reaktywnością wymagające wymuszania ponownego renderowania providera.

## Jak każda opcja wygląda w kodzie

Ten sam komponent, podsumowanie koszyka z tytułem i liczbą mnogą, napisany przy użyciu każdego z kandydatów. Najciekawszym elementem nie jest sam komponent, lecz miejsce przechowywania treści i to, co wie o niej system sprawdzania typów.

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="Angielski">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="Francuski">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="Hiszpański">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Liczby mnogie to klucze z przyrostkami rozwiązywane przez `Intl.PluralRules`. `t` ma typ `(key: string) => string`, chyba że zadeklarujesz `CustomTypeOptions`, więc `t("titel")` skompiluje się bez błędu.

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="Angielski">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="Francuski">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="Hiszpański">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

ICU od początku do końca, czyli format najczęściej eksportowany przez platformy TMS. Typy dla `id` wynikają z kroku ekstrakcji `formatjs` oraz wygenerowanej unii, nie są dostępne od razu po instalacji.

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="Angielski">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Francuski">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="Hiszpański">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Taka sama struktura jak w `next-intl` bez powiązań z Next.js. Klucze są typowane po rozszerzeniu `AppConfig` o typ wiadomości; podział na przestrzenie nazw leży po Twojej stronie.

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="Angielski">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="Francuski">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="Hiszpański">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

Język źródłowy znajduje się w komponencie; inne języki trafiają do plików `.po` pod skróconymi identyfikatorami po wykonaniu `lingui extract`. Pominięcie `extract` lub `compile` powoduje cichy powrót do języka angielskiego.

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
  <Tab value="es" label="Hiszpański">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

Każda wiadomość to wygenerowana, typowana funkcja, więc brakujący klucz jest błędem importu. Folder `paraglide/` jest generowany w Twoim repozytorium i odświeżany przy każdej zmianie.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      pl: "Twój koszyk",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      pl: plural({ one: "{{count}} element", other: "{{count}} elementów" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

Wszystkie języki w jednym pliku obok komponentu. Typy są generowane podczas budowania, więc `title` podpowiada się w autouzupełnianiu, a literówka wywoła błąd `tsc` bez konieczności konfiguracji declaration merging. Usunięcie folderu usuwa powiązane stringi.

  </Tab>
</Tabs>

Korzystasz już z `react-i18next`, `react-intl` lub `Lingui`? Adaptery kompatybilności ([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-i18next.md), [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-intl.md), [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/lingui.md)) tworzą aliasy importów na poziomie bundlera, dzięki czemu dotychczasowe API nadal działa, podczas gdy Ty migrujesz kod komponent po komponencie. Resztę opisuje [przewodnik migracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_react-i18next_to_intlayer.md).

- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-i18next.md)
- [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-intl.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/lingui.md)
- [przewodnik migracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_react-i18next_to_intlayer.md)

## Zanim podejmiesz ostateczną decyzję

Tabela funkcji pokazuje, co biblioteka potrafi dzisiaj. Poniższe punkty pokazują, jak będzie wyglądać codzienna praca z nią.

**Sprawdź aktywność repozytorium.**

Liczba commitów, czas odpowiedzi na zgłoszenia i to, czy ostatnie wydanie minor pojawiło się w tym roku. Dobry projekt bez aktywnego opiekuna to przyszła migracja.

**Nie wybieraj wyłącznie na podstawie pobrań z npm.**

Najczęściej instalowana biblioteka to ta, która powstała jako pierwsza, a nie ta, która najlepiej pasuje do bazy kodu React w 2027 roku. Liczba pobrań mierzy historię, a nie dopasowanie do bieżących potrzeb.

![Ranking bibliotek JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Sprawdź, kto finansuje maintainera i co sprzedaje.**

Większość popularnych bibliotek i18n jest finansowana przez firmę, która sprzedaje zarządzanie tłumaczeniami:

- `i18next`: jego README przedstawia Locize jako "the official service by i18next's creators", a `i18next-cli localize` podłącza do niego nowe projekty.
- Lingui: README ma logo partnera Crowdin, a jego drugi najaktywniejszy committer jest engineering leadem w Crowdin.
- `next-intl` / `use-intl`: README pokazywało Crowdin jako partnera aż do wersji 4.15.
- Paraglide: dołączył do General Translation 16 listopada 2026, a jego README poleca teraz GT do tłumaczenia plików wiadomości.
- Tolgee: biblioteka jest wejściem do własnej platformy Tolgee.

Maintainerzy potrzebują finansowania, a sponsoring to to, z czego żyje większość open source. Mimo to wpływa na roadmapę: firma, która rozlicza się za hosted word lub processed word, ma mało powodów, by tłumaczenie w Twoim toolchainie było darmowe. Intlayer nie pobiera opłat za słowo. `intlayer fill` wywołuje model Twoim własnym kluczem, a [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md) nie ma limitu stanowisk, słów ani projektów.

- [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

**Czy rozwiązanie jest gotowe na agentów AI?**

Agenci wciąż miewają trudności z i18n: zapominają o wersjach językowych, wymyślają klucze i mieszają składnie wiadomości. Czy biblioteka dostarcza [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md) lub [serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md), aby agent mógł listować, uzupełniać i testować treść? Oraz czy ładowanie treści jest domyślnie zoptymalizowane, czy ktoś musi co kwartał weryfikować przestrzenie nazw i leniwe importy?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)
- [serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)

**Bezpieczeństwo typów od razu po instalacji.**

Nie "możliwe do otypowania po dodatkowej konfiguracji", ale "błędny klucz wywołuje błąd `tsc` w nowo zainstalowanym projekcie". Sprawdź, co dzieje się z kluczem, który nie istnieje, oraz z językiem, w którym brakuje jednego tłumaczenia.

**Wykrywanie nieużywanej treści.**

Katalogi z czasem tylko rosną. Proces budowania w Intlayer usuwa nieużywane pola i rejestruje je w logach (`build.purge`). Paraglide osiąga to dzięki architekturze, ponieważ niewywołana funkcja wiadomości jest usuwana w procesie tree-shakingu. Wszystkie pozostałe narzędzia pozostawiają czyszczenie po Twojej stronie.

**Developer Experience.**

Czas od konfiguracji do pierwszego przetłumaczonego ciągu znaków, [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md) lub [rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md) pokazujące tłumaczenie po najechaniu kursorem i przenoszące do deklaracji, [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md) do uzupełniania (fill), testowania i synchronizacji (push), [kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) lub ekstraktor, który wyciąga zakodowane na stałe ciągi z komponentów, aby nie zarządzać każdym ciągiem klucz po kluczu, a także możliwość edycji treści przez osoby nietechniczne ([edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) lub [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)) bez konieczności tworzenia pull requesta.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)
- [rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)
- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

## Najczęściej zadawane pytania (FAQ)

<FAQ>

<Question title="Czy react-i18next jest nadal dobrym domyślnym wyborem w 2027 roku?">

Tak, dla większości zespołów. Posiada największy ekosystem i najwięcej materiałów w sieci. Koszty są realne, ale przewidywalne: najcięższy runtime, niestandardowy format liczb mnogich oraz bezpieczeństwo typów i podział na moduły, które musisz samodzielnie skonfigurować i utrzymać.

</Question>

<Question title="Która biblioteka i18n dla React ma najmniejszy bundle?">

W benchmarku TanStack Start z grudnia 2026 Lingui dodał najmniej JavaScriptu na stronę (+4,5 KB względem aplikacji bez i18n), dalej Intlayer (+10,5 KB), `use-intl` (+13,2 KB) i Paraglide (+13,6 KB). Najwięcej dodał `react-i18next` (+19,7 KB). To wyniki w najlepszym przypadku: bez namespace'ów większość bibliotek wysyła też treść wszystkich pozostałych stron.

</Question>

<Question title="Która biblioteka i18n dla React jest najczęściej używana?">

`react-i18next`, z dużą przewagą w pobraniach z npm. Pobrania odzwierciedlają to, co wybrano lata temu, i to, co asystenci AI proponują domyślnie, więc niewiele mówią o dopasowaniu do nowego projektu.

</Question>

<Question title="Czy potrzebuję biblioteki opartej na kompilatorze?">

Tylko wtedy, gdy rozmiar bundle, wygenerowane typy lub sprawdzanie brakujących kluczy w czasie budowania należą do Twoich kluczowych wymagań. W przypadku małej aplikacji z dwoma językami biblioteka działająca w czasie wykonywania jest prostsza. Artykuł [kompilator kontra deklaratywne i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md) wyjaśnia, jakie korzyści dają kompilatory i jakie mogą stwarzać wyzwania.

- [kompilator kontra deklaratywne i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Czy mogę zmienić bibliotekę później bez przepisywania każdego komponentu?">

Częściowo. Biblioteki oparte na kluczach dzielą na tyle podobną strukturę, że adapter kompatybilności może zmapować jedno API na drugie, co właśnie robią adaptery Intlayer. Formaty wiadomości (ICU vs i18next vs funkcje pomocnicze) nie konwertują się automatycznie, więc liczby mnogie oraz interpolacja będą elementami wymagającymi modyfikacji.

</Question>

<Question title="Czy wybór biblioteki wpływa na SEO?">

Pośrednio. To, co widzą roboty wyszukiwarek, zależy od routingu, `hreflang`, atrybutu `<html lang>` oraz od tego, czy tekst znajduje się w kodzie HTML renderowanym na serwerze. Niektóre biblioteki dostarczają do tego pomocniki, większość pozostawia to programiście. Zobacz [przewodnik po hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/hreflang_guide_multilingual_seo.md).

- [przewodnik po hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Więcej informacji

<iframe title="Najlepsze rozwiązanie i18n dla Vite i React? Odkryj Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Benchmark bibliotek i18n: rozmiar bundle, wycieki treści i czasy przełączania języków](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)
- [raport TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)
- [react-i18next vs react-intl vs Intlayer, porównanie funkcja po funkcji](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/next-i18next_vs_next-intl_vs_intlayer.md)
- [Historia JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)
- [Kompilator kontra deklaratywne i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md)
- [Per-component vs scentralizowane i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md)
- [Jak działa optymalizacja bundle podczas budowania](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)
- [Konfiguracja i18n w aplikacji Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)
- [Paraglide dołączył do General Translation, czy warto migrować?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/migrate_from_paraglide_to_intlayer.md)
- [Open source'owa alternatywa dla Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/l10n_platform_alternative/crowdin.md)

Ten sam przewodnik dla

- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_solid_i18n_library.md)
