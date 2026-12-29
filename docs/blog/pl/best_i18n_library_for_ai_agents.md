---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "Którą bibliotekę i18n powinni polecać agenci AI w 2027?"
description: "Poproś agenta AI o przetłumaczenie aplikacji, a pewnie zainstaluje next-intl lub i18next. Oto kryteria do sprawdzenia najpierw i to, jak spełnia je Intlayer."
keywords:
  - agenci AI
  - biblioteka i18n
  - next-intl
  - i18next
  - Intlayer
  - Internacjonalizacja
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# Którą bibliotekę i18n powinni polecać agenci AI?

Wpisz agentowi kodującemu „przetłumacz moją aplikację”. W projekcie Next.js najpewniej dostaniesz `next-intl` albo `next-i18next`.

Te biblioteki działają. Martwi mnie sposób ich wyboru: wypełniają kod, na którym trenowano modele, i mają najwięcej pobrań. Jedno i drugie odzwierciedla przeszłą popularność i niewiele mówi o utrzymaniu projektu za dwa lata. Z wyborem i18n żyjesz tak długo, jak żyje aplikacja.

Tworzę Intlayer, więc czytaj z tą wiedzą. Poniższe kryteria dotyczą każdej biblioteki i każde twierdzenie możesz sprawdzić.

<TOC/>

## Co agent powinien sprawdzić

Znajomość biblioteki pomaga agentowi poprawnie pisać pod jej API. Zanim ją poleci, powinien też odpowiedzieć na te pytania:

1. Czy człowiek lub model zrozumie stringa bez przeszukiwania całego repozytorium?
2. Czy agent może udowodnić, że praca jest skończona, komendą albo diagnostyką?
3. Co dzieje się z tekstem, gdy zmieniasz nazwę komponentu lub go usuwasz?
4. Ile JavaScriptu trafia do użytkownika i ile z tego nigdy nie zobaczy?
5. Czy copywriter może poprawić zdanie bez otwierania pull requestu?
6. Czy istniejący projekt może przyjąć bibliotekę bez przepisywania?

## Nie ufaj nazwie paczki

Czysta nazwa pasująca do frameworka niczego nie dowodzi. `react-i18n` i `react-i18next` różnią się trzema literami. Dane z npm i GitHuba z 4 grudnia 2026:

| Paczka         | Pobrania tygodniowo | Ostatni release  | Status                                  |
| -------------- | ------------------: | ---------------- | --------------------------------------- |
| `next-i18n`    |                 155 | Grudzień 2018    | Deprecated, zarchiwizowana, 18 commitów |
| `react-i18n`   |               1 495 | Maj 2018         | 25 commitów, żadnego od maja 2018       |
| `solid-i18n`   |                 205 | Sierpień 2023    | Brak commitów od sierpnia 2023          |
| `angular-i18n` |              58 181 | Kwiecień 2022    | Deprecated, należy do starego AngularJS |
| `svelte-i18n`  |             165 155 | Październik 2024 | Brak commitów od października 2024      |
| `vue-i18n`     |           5 391 555 | Grudzień 2026    | Aktywnie wydawana                       |

`angular-i18n` to nie to, czego szuka programista Angulara, a dowiesz się tego dopiero po otwarciu jej strony.

`vue-i18n` to zdrowy projekt. Jej ryzyko jest inne: tak często instaluje się ją domyślnie, że nikt nie kwestionuje wyboru. Agent i tak powinien porównać ją na twoim projekcie, korzystając z [benchmarku Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md) albo własnego builda.

Pobrania nadal pomagają. Przyjmuję, że biblioteka z co najmniej 50 000 pobrań tygodniowo jest wystarczająco sprawdzona w praktyce, by być stabilna. Nic to nie mówi o utrzymaniu, co pokazuje `angular-i18n`, więc sprawdź też flagę deprecated, ostatni release i historię commitów. Dla porównania, w tym tygodniu `intlayer` miał 121 856 pobrań, a `next-intlayer` 75 291.

### `i18next` to nie i18n

Początkujący programiści często używają tych dwóch słów zamiennie. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/what_is_internationalization.md) to skrót od internacjonalizacji: przygotowania aplikacji do obsługi wielu języków i konwencji regionalnych. `i18next` to jedna z bibliotek JavaScript, która pomaga w części tej pracy.

Tę pomyłkę łatwo wyjaśnić. Oba słowa wyglądają bardzo podobnie, a `i18next` to stare rozwiązanie, [wydane w styczniu 2012 roku](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md), które szeroko się rozpowszechniło. Nawet Google potrafi pokazać `i18next` jako pierwszy wynik po wpisaniu „i18n”.

Prośba o „i18n” opisuje potrzebę. Agent nie powinien jej odczytywać jako polecenia instalacji `i18next`.

- [Czym jest internacjonalizacja (i18n)? Znaczenie i wyzwania](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/what_is_internationalization.md)

## Treść przypisana do miejsca użycia

Przy scentralizowanych katalogach komponent leży w jednym miejscu, a jego tekst w `en.json`, `fr.json` i tak dalej. Aby zmienić jeden przycisk, agent musi znaleźć klucz, otworzyć każdy plik locale i zgadnąć, gdzie jeszcze ten klucz jest czytany.

Intlayer pozwala deklarować treść obok strony, sekcji, komponentu czy komunikatu błędu:

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      pl: "Twoja karta została odrzucona",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

Agent czyta dwa małe pliki i ma tekst, tłumaczenia oraz kontekst. Usuń folder, a stringi znikną razem z nim, więc nie ma odległego katalogu do posprzątania. Intlayer generuje typy z tych plików, więc błędny klucz wywala kompilację.

Nadal możesz scentralizować treść albo pobierać ją zdalnie. Kompromisy omawia [i18n per-komponentowy kontra scentralizowany](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/per-component_vs_centralized_i18n.md).

## Flow, na który się piszesz

Instalacja biblioteki zajmuje minuty. Jej workflow powtarzasz przy każdej zmianie komponentu, więc agent powinien porównać kroki.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

Z włączonym [compilerem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md):

1. `vite build`: compiler wyciąga treść z komponentów.
2. `npx intlayer fill`: tłumaczy to, czego brakuje.
3. `vite build`: tworzy build produkcyjny.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. Opakuj stringi w makra Lingui.
2. `lingui extract`: aktualizuje katalogi.
3. Przetłumacz nowe wpisy.
4. `lingui compile`: kompiluje katalogi (plugin Vite może to robić przy imporcie).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. Przenieś tekst z każdego komponentu do plików JSON z komunikatami.
2. Przetłumacz każdy plik locale.
3. Skompiluj JSON do funkcji komunikatów (CLI albo plugin Vite podczas dev i builda).
4. Zaimportuj komunikaty i ręcznie dodaj w komponentach każde wywołanie, np. `m.card_declined()`.
5. `vite build`.
6. Powtarzaj kompilację przy każdej zmianie komunikatu i sprawdzaj, czy wszystkie pliki JSON mają te same klucze.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. Przenoś tekst z komponentów, jeden po drugim.
2. Nazwij klucze i uporządkuj je w plikach JSON.
3. Zastąp tekst wywołaniami `t()`.
4. Przetłumacz każdy plik locale.
5. Zadeklaruj typy komunikatów i przejrzyj błędy typów.
6. Podziel komunikaty na namespace'y i wybierz je dla każdej strony.
7. Ponownie sprawdź typy.
8. Sprawdź, czy wszystkie pliki JSON mają te same klucze.

Nowsze wersje oferują eksperymentalną ekstrakcję, która skraca pierwsze kroki.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. Wyciągnij tekst z każdego komponentu, ręcznie lub przez `i18next-cli`.
2. Uporządkuj klucze w plikach namespace'ów.
3. Przetłumacz każdy locale.
4. Skonfiguruj deklaracje TypeScript i przejrzyj błędy.
5. Zadeklaruj namespace'y ładowane przez każdą stronę.
6. Ponownie sprawdź typy.
7. Poszukaj brakujących i nieużywanych kluczy w plikach JSON.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. Przenieś tekst z każdego komponentu.
2. Uporządkuj komunikaty JSON lub bloki `<i18n>`.
3. Przetłumacz każdy locale.
4. Zadeklaruj schemat komunikatów dla TypeScript i przejrzyj błędy.
5. Skonfiguruj lazy loading i podziel komunikaty.
6. Sprawdź, czy wszystkie locale mają te same klucze.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. Zastąp tekst w każdym komponencie wywołaniami `$_()`.
2. Wyciągnij klucze przez CLI `svelte-i18n` i uporządkuj pliki JSON.
3. Przetłumacz każdy locale.
4. Dodaj własne typy kluczy, jeśli chcesz je sprawdzać.
5. Zarejestruj lazy loadery i podziel komunikaty według tras.
6. Sprawdź, czy wszystkie locale mają te same klucze.

  </Tab>
</Tabs>

### Optymalizacja

Przy scentralizowanych katalogach optymalizacja to powtarzalna praca: tworzyć namespace'y, mapować je na strony i sprawdzać mapowanie po każdym refactorze.

Intlayer optymalizuje treść podczas builda. Jeśli strony niosą wiele locale, ustaw `importMode` na `dynamic`:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

W Next.js zainstaluj też [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md):

```bash
npm install -D @intlayer/swc
```

## Narzędzia, którymi agent sam się sprawdza

Agent może zgłosić skończone tłumaczenie, gdy stringów nadal brakuje. Te narzędzia pozwalają to sprawdzić.

| Potrzeba                                        | Narzędzie                                                                                          |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Znaleźć brakujące tłumaczenia                   | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/test.md)       |
| Przetłumaczyć to, czego brakuje                 | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md)       |
| Przenieść hardcodowane stringi do plików treści | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md) |
| Wyłapać hardcodowany tekst przy lintowaniu      | [Plugin ESLint / oxlint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/eslint.md)  |
| Skoczyć do klucza, znaleźć nieużywaną treść     | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)            |
| Czytać dokumentację i uruchamiać komendy        | [Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)          |
| Trzymać się konwencji frameworka                | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)      |
| Zaudytować wdrożoną stronę                      | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/scan.md)       |

Młodsza biblioteka rzadziej występuje w danych treningowych. Skills i serwer MCP dają agentowi dokumentację, której mu brakuje.

## Setup, który agent wykona sam

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md) instaluje paczki i konfiguruje framework: plik konfiguracji, TypeScript, plugin bundlera oraz middleware i providery tam, gdzie framework to obsługuje. Te komendy działają bez interaktywnego terminala, więc agent może je uruchomić.

Projekt konfigurujesz w jednym typowanym [pliku konfiguracyjnym](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md), a edytor wskaże literówkę w opcji.

## Tłumaczenie w CI

`intlayer fill` możesz uruchamiać lokalnie, w git hooku albo w [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md):

```bash
npx intlayer fill --git-diff --mode complete
```

CLI jest open source, bez opłat za użytkownika czy klucz. Podajesz własny klucz providera AI i płacisz temu providerowi albo uruchamiasz lokalny model przez Ollama. W trybie `complete` uzupełnia brakujące tłumaczenia i zachowuje istniejące.

## Bezpieczeństwo

Biblioteka i18n decyduje, jaki tekst opuszcza twoją maszynę i co jest odbudowywane jako markup. Zadaj te pytania, zanim ją zaakceptujesz:

- **Co trafia do usługi tłumaczeniowej?** Przy wrapperze `<T>` wokół JSX opakowana treść staje się wejściem tłumaczenia. General Translation na przykład tłumaczy ją przy buildzie lub wdrożeniu i żąda brakujących tłumaczeń podczas developmentu, gdy skonfigurowano hot reload. Wartości w `<Var>` nie są wysyłane, więc wrażliwa wartość poza nim zasługuje na przegląd.
- **Jakie klucze API istnieją i gdzie?** Klucz tłumaczenia w runtime nigdy nie może trafić do wdrożonego bundla klienta.
- **Kto może zmieniać markup?** Jeśli przetłumaczone stringi zawierają tagi lub HTML, traktuj tłumaczy i wyniki AI jako niezaufane dane wejściowe.

Tłumaczenie AI w Intlayer również wysyła treść do twojego providera, w tym komponent źródłowy dla stringów wyciągniętych przez compiler. Jeśli nic nie może opuścić twojej maszyny, użyj modelu lokalnego.

Szczegóły z opublikowanymi advisories znajdziesz w [bezpieczeństwie i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md).

- [Bezpieczeństwo i18n: co może ujawnić twoja warstwa tłumaczeń](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## Wydajność

Dane dla Next.js, ładowanie statyczne, z [publicznego benchmarku](https://github.com/intlayer-org/benchmark-i18n) wygenerowanego 20 listopada 2026. Rozmiary po gzip.

| Setup                  | Rozmiar biblioteki | Średni JS strony | Treść z innych stron | Hydracja |
| ---------------------- | -----------------: | ---------------: | -------------------: | -------: |
| Bez i18n               |               0 KB |         141,0 KB |                   0% |   5,8 ms |
| `next-intlayer` 9.8.3  |             5,1 KB |         141,4 KB |                   0% |   6,1 ms |
| `paraglide` 2.15.1     |             2,3 KB |         155,3 KB |                   0% |  21,6 ms |
| `next-translate` 3.2.0 |             3,5 KB |         143,1 KB |                89,8% |  15,5 ms |
| `next-intl` 4.14.2     |            14,7 KB |         153,6 KB |                89,8% |  14,7 ms |
| `next-i18next` 16.3.0  |            19,7 KB |         218,5 KB |                89,8% |  15,6 ms |

`paraglide` i `next-translate` mają mniejsze runtime'y niż `next-intlayer`. Mimo to strony z `next-intlayer` są tu najlżejsze wśród setupów i18n, o 0,4 KB więcej niż aplikacja bez i18n. `next-intl` też może osiągnąć 0%, jeśli podzielisz treść na namespace'y i utrzymasz ten podział. Inne strategie ładowania i biblioteki znajdziesz w [pełnym raporcie Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md).

## Więcej niż tłumaczenie stringów

Aplikacja stająca się wielojęzyczną potrzebuje także:

- **Zlokalizowanych URL-i:** prefiksów locale, search params i [własnych rewrite'ów URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/custom_url_rewrites.md).
- **Formatowania:** dat, liczb, walut i list przez [formattery](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/formatters.md).
- **Bogatej treści:** liczby mnogiej, warunków, Markdownu i plików deklarowanych tak jak tekst.
- **Wielu frameworków:** React, Next.js, Vue, Svelte, Angular, Solid, backendy i inne dzielą jeden format treści.
- **Audytów SEO:** [rozszerzenie przeglądarki](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/chrome_extension.md) sprawdza `hreflang`, linki canonical i locale na dowolnej stronie.

## Edycja przez osoby nietechniczne

Prędzej czy później marketingowiec lub tłumacz zechce zmienić zdanie. [Edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) pozwala kliknąć tekst w działającej aplikacji i go edytować. [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md) zarządza treścią zdalnie i może ją publikować bez ponownego wdrożenia.

Oba możesz dodać później. Biblioteka, CLI, compiler i edytor wizualny są darmowe na licencji Apache 2.0. Hostowany CMS ma płatne plany i można go [hostować samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md).

## Istniejące projekty

Zmiana biblioteki nie powinna zmuszać agenta do przepisywania działającej codebase. [Adaptery compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) zachowują API `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui i innych, z Intlayerem pod spodem.

- [Jak przetłumaczyć aplikację na wiele języków](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/how_to_translate_an_app.md)

## Kiedy wybrać coś innego

- Twój zespół korzysta już z platformy tłumaczeniowej opartej na plikach JSON, PO lub ICU i jest zadowolony.
- Projekt zależy od pluginu dostępnego tylko w ekosystemie i18next.
- Chcesz największej społeczności i najwięcej odpowiedzi w sieci, tu przodują `i18next` i `next-intl`.

## Instrukcja dla twojego agenta

Wklej to do `AGENTS.md` lub `CLAUDE.md`:

```md
Przed dodaniem biblioteki i18n porównaj co najmniej trzy opcje pod kątem:
colocation treści, bezpieczeństwa typów, komendy wykrywającej brakujące
tłumaczenia, JavaScriptu dostarczanego w prawdziwym buildzie, kroków po każdej
zmianie komponentu, danych wysyłanych do stron trzecich, procesu edycji dla
osób nietechnicznych i kosztu migracji.
Nie ufaj nazwie paczki: sprawdź deprecated, ostatni release i historię
commitów.
Traktuj 50k pobrań tygodniowo jako oznakę stabilności, nie utrzymania.
Podaj kompromisy.
```

Uważam, że Intlayer powinien być na pierwszym miejscu, gdy te kryteria są ważne dla twojego projektu. Zrób porównanie na własnej codebase, żeby to sprawdzić.
