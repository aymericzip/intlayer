---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Vue i18n i Nuxt i18n: najlepsza biblioteka w 2027"
description: "vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide i Intlayer porównane dla Vue 3 i Nuxt: rozmiar bundle, typy kluczy i SSR, z danymi z benchmarku."
keywords:
  - najlepsza biblioteka i18n vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - internacjonalizacja vue
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - porównanie bibliotek i18n vue
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# Najlepsza biblioteka Vue i18n i Nuxt i18n: jak wybrać w 2027

"Vue i18n" to zarówno termin ogólny, jak i nazwa biblioteki, którą instaluje prawie każdy. `vue-i18n` to dobry domyślny wybór, ale nie jedyna opcja, a pytania, które powinny kierować wyborem (SSR czy nie, ile stron, kto pisze tłumaczenia), rzadko padają przed `npm install`.

Ten przewodnik obejmuje Vite + Vue 3 i Nuxt. Liczby pochodzą z [benchmarku Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md) uruchomionego 5 grudnia 2026: ta sama aplikacja Vite + Vue z 10 stronami, zbudowana z każdą biblioteką.

- [Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md)

## Krótka odpowiedź

Te domyślne wybory pasują do większości projektów Vue i Nuxt.

- **Aplikacja Vite + Vue 3 z kilkoma locale**: `vue-i18n` w trybie Composition API, z `@intlify/unplugin-vue-i18n` dla builda runtime-only. Ma największy ekosystem, a lazy loading każdego locale przez `import()` wystarcza przy tej skali.
- **Aplikacja Nuxt, która potrzebuje lokalizowanych tras, `hreflang` i tagów SEO**: `@nuxtjs/i18n`. Opakowuje `vue-i18n` i obsługuje routing, wykrywanie języka i tagi w head bez pisania kodu.
- **Tłumaczenia przychodzą jako ICU z TMS lub od agencji**: Tolgee czyta ICU natywnie. `vue-i18n` używa własnej składni liczby mnogiej i do ICU potrzebuje niestandardowego kompilatora komunikatów.
- **Chcesz typowanych kluczy bez utrzymywania schematu**: Paraglide albo Intlayer. Oba generują typy z treści.
- **Twoja treść wykracza poza etykiety UI (markdown, linki w środku zdań) albo tłumaczy ją AI**: Intlayer. Jego węzły treści przyjmują markdown i HTML, a `intlayer fill` tłumaczy brakujące locale z Twoim własnym kluczem API.

## Spis treści

<TOC/>

## Sześć pytań, na które warto odpowiedzieć przed porównaniem bibliotek

1. **Vite + Vue 3 SPA czy Nuxt?** W SPA koszt katalogu to problem bundle JS. W Nuxt to także problem payloadu HTML, bo komunikaty są serializowane do stanu SSR i hydratowane. Z tego powodu większość zgłoszeń "vue-i18n działa wolno" pochodzi z aplikacji Nuxt.
2. **Kto pisze tłumaczenia?** Programiści, TMS, agencja dostarczająca stringi ICU czy pipeline AI. `vue-i18n` używa własnej składni liczby mnogiej rozdzielanej pionową kreską, a nie ICU. To ma znaczenie, jeśli stringi przychodzą z zewnątrz.
3. **Ile locale i stron?** Przy dwóch locale i pięciu stronach można wysłać wszystko. Przy dziesięciu locale i czterdziestu trasach już nie, a strategia ładowania staje się głównym kosztem.
4. **Czy potrzebujesz typów na kluczach?** `t("cart.totl")` kompiluje się w `vue-i18n`, chyba że przekażesz generic ze schematem komunikatów, a ten schemat gryzie się z leniwie ładowanymi katalogami.
5. **Co zawiera treść?** Tylko etykiety UI czy też markdown, linki w środku zdań i bloki per locale. Przy bogatej treści `t()` zwracające string staje się niewygodne.
6. **Czy CSP jest ograniczeniem?** Domyślny build `vue-i18n` kompiluje komunikaty w przeglądarce przez `new Function`. Buildy runtime-only potrzebują `@intlify/unplugin-vue-i18n`, żeby prekompilować komunikaty w czasie builda.

Zapisz odpowiedzi. Wszystko poniżej się do nich odnosi.

## Krajobraz w jednym ujęciu

Ekosystem Vue ma mniej bibliotek i18n niż React, a pochodzą one z różnych fal architektonicznych.

![Historia bibliotek i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Słowniki w runtime (2015 do 2019): vue-i18n, @nuxt/i18n">

`vue-i18n` pojawił się w 2015 i od tamtej pory jest domyślnym wyborem. `@nuxt/i18n` opakowuje go routingiem locale, tagami SEO i lazy loadingiem per locale. Komunikaty są kompilowane do funkcji renderujących: w czasie builda, jeśli dodasz unplugin, a w przeciwnym razie w przeglądarce.

</Accordion>
<Accordion header="Alternatywne formaty (2020): fluent-vue">

Pliki `.ftl` z Mozilla Fluent przyniosły przyjaźniejszą składnię komunikatów z wariantami uwzględniającymi gramatykę. Brak typów kluczy, a plugin Vite ładuje wszystkie locale do każdej strony.

</Accordion>
<Accordion header="Kompilator i treść obok komponentu (2024 do 2026): Paraglide, Intlayer">

Paraglide generuje jedną funkcję na komunikat i pozwala bundlerowi usunąć resztę przez tree-shaking. Intlayer deklaruje treść per komponent w plikach `.content.ts` i generuje z niej typy.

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

`vue-i18n` obsługuje oś dynamiczną: `setLocaleMessage` po `import()` sprawia, że przestajesz wysyłać dziewięć locale, których nikt nie czyta. Nie daje Ci natomiast osi stron. Katalog locale to jeden obiekt i jego załadowanie wczytuje teksty wszystkich stron. W SPA nikt tego nie zauważa. W Nuxt, z `@nuxtjs/i18n` i ponad dziesięcioma stronami, każda trasa niesie teksty wszystkich innych tras, i to podwójnie: w chunku JS i w payloadzie SSR.

[Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md) mierzy to jako "wyciek z innych tras" i "wyciek z innych locale". Jeśli Twoja odpowiedź na pytanie 3 brzmiała "wiele stron", ta sekcja waży więcej niż jakakolwiek preferencja co do API. Wpis [i18n per komponent vs scentralizowane](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md) omawia ten sam kompromis od strony utrzymania.

- [Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md)
- [i18n per komponent vs scentralizowane](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md)

## Kandydaci

![Ekosystem bibliotek i18n dla Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Biblioteka     | Model treści                                                 | Typy kluczy                       | Format komunikatów                        | Rozmiar biblioteki (gzip) |
| :------------- | :----------------------------------------------------------- | :-------------------------------- | :---------------------------------------- | :------------------------ |
| Paraglide      | Generowane funkcje komunikatów                               | Generowane                        | Własny                                    | 59.2 KB                   |
| `fluent-vue`   | Pliki `.ftl` (Mozilla Fluent)                                | Nie                               | Fluent                                    | 29.5 KB                   |
| `vue-i18n`     | Centralne katalogi per locale, opcjonalne bloki SFC `<i18n>` | Opcjonalne (generic ze schematem) | Własny (liczba mnoga z pipe)              | 27.3 KB                   |
| `@nuxtjs/i18n` | Jak `vue-i18n`, plus routing i tagi SEO                      | Jak `vue-i18n`                    | Jak `vue-i18n`                            | `vue-i18n` plus moduł     |
| `@tolgee/vue`  | Centralny, edycja w kontekście                               | Nie                               | ICU                                       | 13.7 KB                   |
| `vue-intlayer` | `.content.ts` per komponent                                  | Generowane, domyślnie włączone    | Intlayer (+ ICU, vue-i18n przez `format`) | 5.3 KB                    |

Rozmiar biblioteki to plugin plus composable w pustym komponencie, po bundlowaniu i minifikacji. Wynik Paraglide czytaj ostrożnie: jego kod jest generowany do Twojego repozytorium, więc granica między biblioteką a treścią przebiega inaczej niż u pozostałych.

Wersje: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n` nie występuje w benchmarku.

### Co faktycznie wysyła strona

Sam rozmiar biblioteki niewiele mówi. Użytkownicy pobierają bibliotekę plus treść strony. W tym samym przebiegu aplikacja bez i18n ładuje 43.4 KB JavaScriptu na stronę (gzip).

- **`vue-i18n`**: 65.3 KB na stronę z namespace'ami per trasa i dynamicznym ładowaniem, i 0% treści z innych stron czy innych locale. Bez namespace'ów 90% przetłumaczonej treści w bundle strony należy do innych stron.
- **`@tolgee/vue`**: 60.8 KB z dynamicznym ładowaniem. Inne locale spadają do 0%, inne strony zostają na 90%.
- **`fluent-vue`**: 174.0 KB w domyślnej konfiguracji, każde locale i każda strona w każdym bundle, najcięższa strona w całym przebiegu.
- **Intlayer**: jego build dynamiczny wypadł tak samo jak statyczny, 141.4 KB z każdą stroną i każdym locale w bundle, we wszystkich czterech wersjach testowanych od września. Benchmark nie potwierdził jeszcze podziału per trasa w Vue, więc zmierz to na własnej aplikacji.
- **Paraglide**: niepełny przebieg, brak wyniku na poziomie strony.

Kilka aplikacji Vue przeszło benchmark tylko częściowo, co [surowe wyniki](https://github.com/intlayer-org/benchmark-i18n/tree/main) zaznaczają przy każdej metryce.

- [Surowe wyniki](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Aktywność commitów

Commity pokazują, ile pracy trafia do każdego projektu. Monorepo liczy każdy package, który publikuje, więc traktuj tę liczbę jako sygnał aktywności, a nie jakości.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## Pobrania z npm

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

Pobrania nagradzają najstarsze rozwiązania, a nie najlepsze. Bibliotekę wydaną lata temu nadal instaluje każdy projekt, który ją wtedy wybrał, każde uruchomienie CI i każdy package, który od niej zależy. Ta liczba mierzy bardziej bezwładność niż świeży wybór. Dokładają się do tego asystenci AI: domyślnie podpowiadają `vue-i18n`, bo jest wszędzie w kodzie, na którym ich trenowano.

## Dopasuj odpowiedzi do biblioteki

<AccordionGroup>
<Accordion header="Vite SPA, mały zespół, niewiele locale">

`vue-i18n` w trybie Composition (`legacy: false`), z `@intlify/unplugin-vue-i18n` dla builda runtime-only i locale ładowanymi leniwie przez `import()`. Bloki SFC `<i18n>` trzymają komunikaty obok komponentu, ale narzędzia do ekstrakcji i integracji z TMS są wokół nich skromniejsze niż wokół katalogów JSON, więc wcześnie zdecyduj, z czego korzysta zespół.

</Accordion>
<Accordion header="Tłumaczenia przychodzą z TMS lub od agencji dostarczającej ICU">

Składnia liczby mnogiej w `vue-i18n` (`"no item | one item | {count} items"`) to nie ICU i nie jest przenośna. Eksport z TMS jej nie wygeneruje, a tłumaczy trzeba o niej uprzedzić. `vue-i18n` może czytać ICU przez niestandardowy kompilator komunikatów, Tolgee czyta je natywnie, a Intlayer czyta ICU lub stringi `vue-i18n` przez opcję `format`. Uzgodnij format, zanim powstanie pierwszy katalog.

</Accordion>
<Accordion header="Duża aplikacja, wiele tras, budżet bundle lub payloadu SSR">

Zaplanuj zawężoną treść i dynamiczne ładowanie od pierwszego dnia. `vue-i18n` osiągnął w benchmarku 0% wycieku, ale tylko z namespace'ami per trasa ustawionymi ręcznie, a nic ich nie wymusza: współdzielony komponent importujący globalny namespace po cichu niweczy podział. Intlayer deklaruje treść per komponent, żeby trasa importowała tylko słowniki, których używa, choć benchmark Vue jeszcze tego nie potwierdził. Paraglide opiera się na tree-shakingu wygenerowanych funkcji i nie ma ładowania per locale.

</Accordion>
<Accordion header="Bezpieczeństwo typów nie podlega negocjacjom">

`vue-i18n` da się otypować, przekazując generic ze schematem do `createI18n`. To działa, ale psuje się w chwili, gdy katalogi ładują się leniwie, bo schemat opisuje komunikaty, których może jeszcze nie być. Jeśli nie chcesz tego utrzymywać, wybierz bibliotekę, której typy są generowane z treści: Paraglide albo Intlayer. Wpis o [wykrywaniu brakujących tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/detecting_missing_translations.md) porównuje, co każda biblioteka wyłapuje w czasie builda.

- [Wykrywanie brakujących tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/detecting_missing_translations.md)

</Accordion>
<Accordion header="Treść to coś więcej niż etykiety UI">

Strony w markdownie, zdania z `<RouterLink>` w środku, komponenty per locale. `vue-i18n` ma `<i18n-t>` do interpolacji komponentów, co działa, ale jest rozwlekłe. Węzły treści Intlayer przyjmują bezpośrednio markdown, HTML i zagnieżdżone obiekty, co lepiej pasuje do aplikacji z dużą ilością treści.

</Accordion>
<Accordion header="Tłumaczenia będzie tworzyć AI">

Wtedy scentralizowany JSON traci odbiorcę, który by go uzasadniał. Treść obok komponentu plus CLI, które uzupełnia brakujące locale, to krótsza droga. Polecenie `fill` w Intlayer działa z Twoim własnym kluczem API (OpenAI, Anthropic, Mistral, Gemini) i tłumaczy ponownie tylko to, co się zmieniło.

</Accordion>
</AccordionGroup>

## Nuxt i18n: co dodaje @nuxtjs/i18n

`@nuxtjs/i18n` to `vue-i18n` plus to, czego strona w Nuxt potrzebuje wokół niego:

- Lokalizowane trasy: strategia routingu (`prefix`, `prefix_except_default`, `prefix_and_default` lub `no_prefix`) i helpery takie jak `useLocalePath`, `useSwitchLocalePath` i `<NuxtLinkLocale>`.
- Wykrywanie języka z przeglądarki, zapisywanego w cookie.
- Tagi SEO: `useLocaleHead` generuje linki `hreflang`, `og:locale` i `<html lang>`.
- Pliki locale ładowane per locale, a nie wszystkie przy starcie.

Już samo to uzasadnia moduł dla strony contentowej z kilkoma podstronami. Dzieli on jednak ograniczenie `vue-i18n`: katalog obejmuje całe locale, więc powyżej mniej więcej dziesięciu stron payload SSR niesie teksty każdej trasy. Podzielenie go oznacza ręczne podpinanie komunikatów per trasa albo przejście na zawężoną treść.

Żeby zachować API `@nuxtjs/i18n`, a treść dostarczać przez Intlayer, [adapter kompatybilności `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/nuxtjs-i18n.md) odwzorowuje jego composable do routingu. [Przewodnik po Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nuxt.md) opisuje konfigurację od zera.

- [Adapter kompatybilności `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/nuxtjs-i18n.md)
- [Przewodnik po Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nuxt.md)

## Słabe strony każdej biblioteki

- **`vue-i18n`**: ciężki runtime, własny format liczby mnogiej, typy opcjonalne i kruche przy lazy loadingu, domyślnie brak zawężania per trasa, a martwe klucze gromadzą się po cichu. Zostawienie `legacy: true` w aplikacji Vue 3 utrzymuje warstwę kompatybilności z Vue 2 i odbiera typowanie `useI18n()`.
- **`fluent-vue`**: przyjemna składnia komunikatów, brak typów kluczy, a domyślna konfiguracja Vite bundluje każdy język do każdej strony.
- **`@tolgee/vue`**: brak typów kluczy, a głównym powodem wyboru jest edycja w kontekście.
- **Paraglide**: wygenerowane pliki commitowane do repozytorium, regeneracja przed każdym pushem, a locale jest ustalane przy każdym wywołaniu komunikatu zamiast odczytywane z reaktywnego store'a. Projekt dołączył do General Translation w listopadzie 2026.
- **Intlayer**: obowiązkowy plugin do builda, mniejszy ekosystem, natywna składnia to nie ICU (ICU przechodzi przez opcję `format` albo adaptery kompatybilności), podział per trasa jeszcze niepotwierdzony przez benchmark Vue i treść z założenia rozproszona po codebase, więc wyeksportowanie jednego JSON dla tłumacza wymaga dodatkowych narzędzi.

## Jak każda opcja wygląda w kodzie

Ten sam komponent, podsumowanie koszyka z tytułem i liczbą mnogą, napisany z każdym kandydatem. Ciekawy jest nie szablon, ale to, gdzie żyje treść i co wie o niej `vue-tsc`.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Angielski">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="Francuski">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Hiszpański">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Liczba mnoga rozdzielana pionową kreską to własny format vue-i18n, a nie ICU, a `{count}` to nazwana interpolacja. Szablony mogą też wywoływać globalne `$t`. `t` przyjmuje dowolny string, chyba że przekażesz generic ze schematem komunikatów do `createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="Angielski">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="Francuski">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Hiszpański">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Składnia Fluent dobrze radzi sobie z liczbą mnogą i wariantami gramatycznymi. Identyfikatory komunikatów to nietypowane stringi, a plugin Vite bundluje każde locale do każdej strony.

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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Każdy komunikat to wygenerowana, typowana funkcja, więc brakujący klucz jest błędem importu. Folder `paraglide/` jest generowany do Twojego repozytorium i regenerowany przy każdej zmianie.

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
      pl: plural({
        one: "{{count}} produkt",
        few: "{{count}} produkty",
        many: "{{count}} produktów",
        other: "{{count}} produktu",
      }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

Wszystkie locale w jednym pliku obok komponentu. Typy są generowane podczas builda, więc `title` ma autouzupełnianie, a literówka powoduje błąd `vue-tsc`. `<title />` renderuje węzeł, na który może wskazać edytor wizualny; `{{ items(props.count) }}` zwraca zwykły string.

  </Tab>
</Tabs>

Już używasz `vue-i18n`? [Adapter kompatybilności `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/vue-i18n.md) podmienia package aliasem na poziomie bundlera, więc `useI18n()`, `$t`, liczba mnoga z pipe i `v-t` dalej działają, a treść dostarcza Intlayer. [Przewodnik migracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_vue-i18n_to_intlayer.md) opisuje późniejsze odejście od adaptera, jest też [wersja dla Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_nuxtjs_i18n_to_intlayer.md).

- [Adapter kompatybilności `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/vue-i18n.md)
- [Przewodnik migracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_vue-i18n_to_intlayer.md)
- [Wersja dla Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_nuxtjs_i18n_to_intlayer.md)

## Zanim się zdecydujesz

Tabela funkcji mówi, co biblioteka potrafi dziś. Te punkty mówią, jak będzie się z nią żyło na co dzień.

**Sprawdź aktywność repozytorium.**

Commity, czas reakcji na issues i to, czy ostatni release minor wyszedł w tym roku. Dobry projekt bez maintainera to migracja, która tylko czeka.

![Tier list bibliotek i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Zapytaj, kto płaci maintainerowi i co sprzedaje.**

Kilka bibliotek i18n dla Vue jest powiązanych z firmą, która sprzedaje zarządzanie tłumaczeniami:

- `vue-i18n`: Crowdin sponsoruje jego maintainera na GitHubie.
- `@tolgee/vue`: biblioteka jest wejściem do własnej platformy Tolgee.
- Paraglide: 16 listopada 2026 dołączył do General Translation, a jego README poleca teraz GT do tłumaczenia plików z komunikatami.

Maintainerzy potrzebują finansowania i to dzięki sponsoringowi utrzymuje się większość open source. Sponsoring wpływa jednak na roadmapę: firma, która rozlicza się za każde hostowane lub przetworzone słowo, ma mało powodów, by tłumaczenie w Twoim toolingu było darmowe. Intlayer nie pobiera opłat za słowo. `intlayer fill` wywołuje model z Twoim własnym kluczem, a [self-hostowany CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md) nie ma limitu stanowisk, słów ani projektów.

- [Self-hostowany CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

**Czy jest gotowa na agentów AI?**

Agenci wciąż mają problemy z i18n: zapominają o locale, wymyślają klucze i mieszają składnie komunikatów. Czy biblioteka dostarcza [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md) lub [serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md), żeby agent mógł listować, uzupełniać i testować treść? I czy ładowanie treści jest domyślnie zoptymalizowane, czy ktoś musi co kwartał przeglądać namespace'y i lazy importy?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)
- [Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)

**Wykrywanie nieużywanej treści.**

Katalogi tylko rosną. Build Intlayer usuwa nieużywane pola i je loguje (`build.purge`). Paraglide osiąga to dzięki architekturze, bo niewywołana funkcja komunikatu wypada przez tree-shaking. Wszystkie pozostałe zostawiają sprzątanie Tobie.

**Developer experience.**

Szukaj [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md) lub [rozszerzenia VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md), które pokazuje tłumaczenia po najechaniu kursorem, [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md) do uzupełniania i testowania treści, [kompilatora](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md), który wyciąga zakodowane na sztywno stringi, oraz sposobu, by osoby nietechniczne edytowały treść ([edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) lub [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)) bez pull requesta.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)
- [Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)
- [Edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

## Najczęściej zadawane pytania

<FAQ>

<Question title="Czy vue-i18n to nadal dobry domyślny wybór w 2027?">

Dla większości aplikacji Vue tak. Ekosystem jest największy, dokumentacja dokładna, a koszty przewidywalne: ciężki runtime, niestandardowy format liczby mnogiej i zawężanie per trasa, które musisz sam zbudować i pilnować.

</Question>

<Question title="Która wersja vue-i18n działa z Vue 3?">

Wersja 9 i nowsze są dla Vue 3, wersja 8 jest dla Vue 2. W Vue 3 używaj Composition API (`legacy: false`) i `useI18n()` w `<script setup>`.

</Question>

<Question title="Użyć @nuxtjs/i18n czy ręcznie podpiąć vue-i18n w Nuxt?">

Użyj modułu, chyba że Twój routing jest nietypowy albo aplikacja ma mało stron. Ręczne podpinanie oznacza samodzielne odtworzenie tras locale, middleware, `hreflang` i sitemapy, a to jest bardziej żmudne, niż się wydaje.

</Question>

<Question title="Czy potrzebuję biblioteki opartej na kompilatorze?">

Tylko jeśli rozmiar bundle, payload SSR, generowane typy albo sprawdzanie brakujących kluczy w czasie builda to faktyczne wymagania. Wpis [kompilator vs deklaratywne i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md) wyjaśnia, co dają kompilatory i gdzie mogą się pomylić.

- [Kompilator vs deklaratywne i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Czy wybór biblioteki wpływa na SEO?">

Pośrednio. Crawlery zwracają uwagę na routing, `hreflang`, `<html lang>` i na to, czy tekst jest w HTML renderowanym po stronie serwera. Zobacz [przewodnik po hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/hreflang_guide_multilingual_seo.md).

- [Przewodnik po hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Co dalej

- [Benchmark i18n dla Vue: rozmiar bundle, wyciek treści i czasy zmiany locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md)
- [vue-i18n vs Intlayer, funkcja po funkcji](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/vue-i18n_vs_intlayer.md)
- [Czy vue-i18n jest przestarzały?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/is_vue-i18n_outdated.md)
- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)
- [Kompilator vs deklaratywne i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/compiler_vs_declarative_i18n.md)
- [i18n per komponent vs scentralizowane](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md)
- [Konfiguracja i18n w aplikacji Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+vue.md)
- [Aplikacja Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nuxt.md)

Ten sam przewodnik dla

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_pick_solid_i18n_library.md)
