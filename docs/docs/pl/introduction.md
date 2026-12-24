---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Pierwsze kroki z Intlayer: i18n dla każdego frameworka"
description: "Przetłumacz aplikację Next.js, React, Vue, Svelte, Angular, Astro lub backend Node.js z Intlayer. Zobacz, jak wygląda kod, i otwórz przewodnik dla swojego frameworka."
keywords:
  - Wprowadzenie
  - Jak zacząć
  - Intlayer
  - Aplikacja
  - Pakiety
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Pierwsze kroki z Intlayer: i18n dla każdego frameworka

Intlayer to biblioteka open source do internacjonalizacji (i18n) aplikacji JavaScript i TypeScript. Deklarujesz tekst komponentu w pliku obok niego, we wszystkich językach, i odczytujesz go jednym hookiem.

## Przykład użycia

![Folder Home zawierający komponent Home.tsx i jego plik treści home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

Zadeklaruj tekst komponentu:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      pl: "Witaj świecie",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "pl": "Witaj świecie"
      }
    }
  }
}
```

Następnie odczytaj go za pomocą `useIntlayer`:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Podczas buildu Intlayer kompiluje pliki treści do typowanych słowników, więc edytor podpowiada każde pole. Szczegóły opisuje [jak działa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/how_works_intlayer.md).

## Wybierz swój framework

Każdy przewodnik prowadzi od instalacji do działającej wielojęzycznej aplikacji.

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_tanstack+solid.md)

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_lit.md)

### Inne setupy front-endowe

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_storybook.md)

### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_elysia.md)

## Dlaczego Intlayer, a nie alternatywy?

Przy centralnym katalogu JSON strona często pobiera teksty innych stron i innych języków. Intlayer kompiluje treść per komponent: strona dostaje tekst komponentów, których używa, a [dynamiczne słowniki](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md) ograniczają go do bieżącego języka. Możesz też przenieść lub usunąć folder funkcji razem z tekstem, a agent AI znajduje jedno i drugie w tym samym miejscu.

![Rozmiar biblioteki w Next.js, gzip: 5,2 KiB dla next-intlayer, 12,2 dla lingui, 13,2 dla next-intl i 21,3 dla next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

Pozostałe frameworki znajdziesz w [benchmarku](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md), a porównanie funkcja po funkcji w [dlaczego Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md).

## Główne funkcje

| Chcesz                                                     | Użyj                                                                                                                                                                                          |
| :--------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pozwolić tłumaczom edytować tekst bezpośrednio w aplikacji | [Edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)                                                                                    |
| Zmieniać treść bez nowego deploymentu                      | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)                                                                                           |
| Przetłumaczyć brakującą treść wybranym LLM                 | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md)                                                                                              |
| Znaleźć brakujące tłumaczenia, lokalnie lub w CI           | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/testing.md)                                                                                               |
| Wyciągnąć tekst z istniejących komponentów                 | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) |
| Zachować API `i18next`, `next-intl` lub `vue-i18n`         | [Adaptery compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)                                                                                              |
| Przejść do pliku treści i podejrzeć tłumaczenia w IDE      | [Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)       |
| Dać agentowi AI dokumentację i polecenia                   | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)             |
| Wykryć tekst wpisany na sztywno                            | [Wtyczka ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/eslint.md)                                                                                                     |
| Ustawić locale i routing, sprawdzić polecenie              | [Konfiguracja](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)             |

| Edytor wizualny                                                                                                                                                                                                 | `npx intlayer fill`                                                                                                                                                       |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![Edytor wizualny: tekst zaznaczony w aplikacji i jego wartości po angielsku, francusku i hiszpańsku w panelu bocznym](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![Polecenie npx intlayer fill tłumaczące tytuł na angielski, francuski i hiszpański](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## Typy treści

Pole [pliku treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md) może zawierać więcej niż tłumaczenie:

- [Rozpocznij](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)
- [Tłumaczenie (Translation)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/translation.md)
- [Liczba mnoga (Plural)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/plurial.md)
- [Wybór (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/select.md)
- [Wyliczenie (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/enumeration.md)
- [Warunek (Condition)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/condition.md)
- [Płeć (Gender)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/gender.md)
- [Wstawianie (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/insertion.md)
- [Osadzanie Plików (File embeddings)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/file.md)
- [Zagnieżdżanie (Nesting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/html.md)
- [Pobieranie przez Funkcje (Function Fetching)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/function_fetching.md)
- [Walidacja schematem (Schema)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/schema.md)

## Wnoszenie Wkładu i Opinie

Znalazłeś błąd albo brakuje przewodnika? Otwórz issue lub pull request na [GitHubie](https://github.com/aymericzip/intlayer).

## Często Zadawane Pytania

<FAQ>

<Question title="O ile i18n zwiększa rozmiar mojego bundle'a?">

W Next.js biblioteka waży 5,2 KB (gzip), wobec 13,2 KB dla `next-intl` i 21,3 KB dla `next-i18next` ([benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md)). Reszta to Twój tekst: ładuj jeden język naraz dzięki [dynamicznym słownikom](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md) i usuń nieużywane pola opcją `purge` ([optymalizacja bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)).

</Question>
<Question title="Czy mogę zmigrować z i18next, next-intl lub react-i18next bez przepisywania moich komponentów?">

Tak. [Adaptery compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) udostępniają to samo API co `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` i `Lingui`, ale czytają słowniki Intlayer. Twoje komponenty pozostają bez zmian. Aby stopniowo przejść na `useIntlayer`, skorzystaj z [przewodników migracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration.md).

</Question>
<Question title="Czy mogę zachować moje istniejące pliki tłumaczeń JSON?">

Tak. Wskaż swoje pliki JSON lub gettext PO w [regule treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md), a Intlayer będzie je czytać i zapisywać w tym samym miejscu. W v9 użyj wtyczek [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) i [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md). Pliki `.content` też można podzielić [według języka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md).

</Question>
<Question title="Czy muszę przenosić moją zawartość klucz po kluczu?">

Nie. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md) wyciąga tekst z komponentów i zapisuje plik `.content` obok każdego z nich. [Kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) robi to samo przy każdym buildzie. Tekst, który istnieje tylko w runtime, np. komunikaty z API, nadal trzeba zadeklarować.

</Question>
<Question title="Jakie są różne rozwiązania dostępne do internacjonalizacji aplikacji JavaScript?">

| Podejście              | Biblioteki                                                              | Kompromis                                                                                                         |
| :--------------------- | :---------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------- |
| Katalogi w runtime     | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | Dojrzałe, ale domyślnie bez typów i ładowane całymi namespace'ami                                                 |
| Kompilowane komunikaty | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | Lżejsze bundle i częściowe typowanie, ale katalogi pozostają scentralizowane. `next-intl` wymaga kroku ekstrakcji |
| Treść per komponent    | `Intlayer`                                                              | Typowanie, tree shaking i narzędzia do edycji korzystają z tych samych plików treści                              |

Szczegółowe porównanie znajdziesz w [dlaczego Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md).

</Question>
<Question title="Jak automatycznie przetłumaczyć aplikację za pomocą AI?">

Uruchom [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md). Polecenie tłumaczy brakującą treść przez Twojego dostawcę AI i z Twoim kluczem API. W [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md) dodaj `--git-diff`, aby tłumaczyć tylko to, co zmieniło się na branchu.

</Question>
<Question title="Jak znaleźć brakujące tłumaczenia?">

Uruchom `npx intlayer test`. Polecenie kończy się błędem, gdy któryś język jest niekompletny, więc CI może zablokować merge. Zobacz [testowanie treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/testing.md).

</Question>
<Question title="Czy muszę umieszczać lokalizację w adresie URL?">

Nie. `routing.mode` przyjmuje `"prefix-no-default"` (domyślnie: `/about` i `/fr/about`), `"prefix-all"`, `"no-prefix"` i `"search-params"`. Każdy język może też mieć [własną domenę](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/custom_domains.md). W każdym przypadku `getMultilingualUrls` generuje linki `hreflang`. Zobacz [konfigurację](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

</Question>
<Question title="Jak tłumacze i edytorzy treści mogą pracować bez dotykania kodu?">

W [edytorze wizualnym](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) klikają tekst w działającej aplikacji, a zmiana trafia do Twoich plików treści. W [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md) treścią zarządza się poza kodem, a [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md) aktualizuje aplikację bez deploymentu.

</Question>
<Question title="Czy Intlayer jest darmowy i open source?">

Tak, na licencji Apache 2.0, także w projektach komercyjnych. Dotyczy to biblioteki, CLI, kompilatora i edytora wizualnego. Hostowane Intlayer Studio to opcjonalna płatna usługa, a możesz też [hostować je samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md).

</Question>

</FAQ>
