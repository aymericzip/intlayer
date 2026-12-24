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

# Dokumentacja

Tutaj znajdziesz wszystko, czego potrzebujesz, aby zintegrować, skonfigurować i opanować Intlayer dla wszystkich Twoich potrzeb związanych z internacjonalizacją (i18n), niezależnie od tego, czy pracujesz z Next.js, React, Vite, Express, czy w innym środowisku JavaScript.

## Wprowadzenie

### Czym jest Intlayer?

Intlayer to biblioteka open source do internacjonalizacji (i18n) aplikacji JavaScript i TypeScript. Deklarujesz tekst komponentu w pliku obok niego, we wszystkich językach, i odczytujesz go jednym hookiem.

Intlayer udostępnia również opcjonalny edytor wizualny, który pozwala w prosty sposób edytować i zarządzać treścią.

### Przykład użycia

![Folder Home zawierający komponent Home.tsx i jego plik treści home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

```bash
.
└── components
    └── Home
        ├── home.content.ts
        └── Home.tsx
```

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

### Dlaczego Intlayer, a nie alternatywy?

W porównaniu z `next-intl` lub `i18next` Intlayer ma wbudowane takie optymalizacje:

<AccordionGroup>
<Accordion header="Rozmiar paczki (Bundle size)">

Zamiast pobierać ogromne pliki JSON do Twoich stron, ładuj tylko niezbędną treść. Intlayer pomaga **zmniejszyć rozmiary Twojego kodu wynikowego oraz stron nawet o 50%**.

![Rozmiar biblioteki w Next.js, gzip: 5,2 KiB dla next-intlayer, 12,2 dla lingui, 13,2 dla next-intl i 21,3 dla next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Łatwość w utrzymaniu (Maintainability)">

Ograniczanie zasięgu (scoping) treści Twojej aplikacji **ułatwia utrzymanie** dużych projektów. Możesz skopiować lub usunąć folder pojedynczej funkcjonalności bez obciążania umysłu koniecznością przeglądania całej bazy kodu treści. Ponadto, Intlayer jest **w pełni zadeklarowany statycznie (fully typed)**, co gwarantuje poprawność Twojej treści.

</Accordion>
<Accordion header="Agent AI">

Wspólne umiejscowienie (co-locating) kodu i treści **zmniejsza kontekst wymagany** przez duże modele językowe (LLM). Intlayer jest również dostarczany z pakietem narzędzi, takim jak **CLI** służącym do testowania pod kątem brakujących tłumaczeń, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)** oraz **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**, dzięki czemu środowisko programistyczne (DX) dla agentów AI staje się znacznie wygodniejsze.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)

</Accordion>
<Accordion header="Automatyzacja">

Skorzystaj z automatyzacji, by tłumaczyć w Twoim potoku CI/CD, używając wybranego modelu LLM zgodnie z kosztem Twojego dostawcy AI. Intlayer oferuje również **kompilator**, aby automatyzować wyciąganie treści, a także [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md), by pomóc **tłumaczyć w tle**.

- [platformę webową](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

![Polecenie npx intlayer fill tłumaczące tytuł na angielski, francuski i hiszpański](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

</Accordion>
<Accordion header="Wydajność (Performance)">

Podłączanie ogromnych plików JSON do komponentów może prowadzić do problemów z wydajnością i reaktywnością. Intlayer optymalizuje proces ładowania Twojej treści w fazie budowania (build time).

</Accordion>
<Accordion header="Skalowanie bez angażowania programistów (Scaling with non-dev)">

Więcej niż rozwiązanie i18n, Intlayer dostarcza **samodzielnie hostowany [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)** oraz **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)**, który pomaga zarządzać Twoimi wielojęzycznymi treściami **w czasie rzeczywistym**, umożliwiając bezproblemową współpracę między tłumaczami, twórcami treści i pozostałymi członkami zespołu. Treść można przechowywać lokalnie i/lub zdalnie.

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

![Edytor wizualny: tekst zaznaczony w aplikacji i jego wartości po angielsku, francusku i hiszpańsku w panelu bocznym](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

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

## Kluczowe Koncepcje

### Słownik (Dictionary)

Organizuj swoje wielojęzyczne treści w pobliżu kodu, aby zachować spójność i łatwość w utrzymaniu.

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

### Środowiska i Integracje

Każdy przewodnik prowadzi od instalacji do działającej wielojęzycznej aplikacji.

#### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vinext.md)
- [Intlayer z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_next-intl.md)
- [Intlayer z next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_next-i18next.md)

#### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_lynx+react.md)

#### Vue, Svelte, Angular, Solid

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

#### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_astro_lit.md)

#### Inne setupy front-endowe

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_storybook.md)

#### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_elysia.md)

## Wnoszenie Wkładu i Opinie

Znalazłeś błąd albo brakuje przewodnika? Otwórz issue lub pull request na [GitHubie](https://github.com/aymericzip/intlayer).

## Często Zadawane Pytania

<FAQ>

<Question title="Do czego służy Intlayer?">

Intlayer to biblioteka internacjonalizacji (i18n) dla aplikacji JavaScript i TypeScript. Deklarujesz treść komponentu obok samego komponentu w pliku `.content.ts`, Intlayer kompiluje te deklaracje w typowane słowniki w czasie budowy, a Twoje komponenty odczytują je za pomocą hooka, takiego jak `useIntlayer`. Obejmuje tłumaczenia, reguły liczby mnogiej, płeć, Markdown, routing uwzględniający lokalizację, metadane SEO, tłumaczenia ze wsparciem AI oraz edytor wizualny dla osób nietechnicznych.

</Question>
<Question title="O ile i18n zwiększa rozmiar mojego bundle'a?">

W Next.js biblioteka waży 5,2 KB (gzip), wobec 13,2 KB dla `next-intl` i 21,3 KB dla `next-i18next` ([benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md)). Reszta to Twój tekst: ładuj jeden język naraz dzięki [dynamicznym słownikom](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md) i usuń nieużywane pola opcją `purge` ([optymalizacja bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)).

- [Słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md)
- [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)

</Question>
<Question title="Czy mogę zmigrować z i18next, next-intl lub react-i18next bez przepisywania moich komponentów?">

Tak. [Adaptery compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) udostępniają to samo API co `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` i `Lingui`, ale czytają słowniki Intlayer. Twoje komponenty pozostają bez zmian. Aby stopniowo przejść na `useIntlayer`, skorzystaj z [przewodników migracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration.md).

- [przewodnika migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md)
- [przewodnika migracji z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md)
- [adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)

</Question>
<Question title="Czy mogę zachować moje istniejące pliki tłumaczeń JSON?">

Tak. Wskaż swoje pliki JSON lub gettext PO w [regule treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md), a Intlayer będzie je czytać i zapisywać w tym samym miejscu. W v9 użyj wtyczek [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) i [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md). Pliki `.content` też można podzielić [według języka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md).

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md)
- [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)

</Question>
<Question title="Czy muszę przenosić moją zawartość klucz po kluczu?">

Nie. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md) wyciąga tekst z komponentów i zapisuje plik `.content` obok każdego z nich.

- [polecenie extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)

[Kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) robi to samo przy każdym buildzie. Tekst, który istnieje tylko w runtime, np. komunikaty z API, nadal trzeba zadeklarować.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)

</Question>
<Question title="Jakie narzędzia dla edytora i agentów AI są dostępne?">

Pięć narzędzi, wszystkie opcjonalne:

- **[Rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)**: przejście od klucza `useIntlayer` do pliku treści, który go deklaruje, wyodrębnianie treści z komponentu oraz uruchamianie build, fill, test, push i pull z palety poleceń lub dedykowanej karty Intlayer.
- **[Serwer LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**: taka sama świadomość w dowolnym edytorze obsługującym LSP, z funkcjami przejdź do definicji (go to definition), znajdź wszystkie referencje, podglądem przetłumaczonej wartości po najechaniu kursorem, autouzupełnianiem kluczy i pól oraz ostrzeżeniem, gdy klucz nie jest nigdzie zadeklarowany. Rozpoznaje również wywołania `i18next`, `react-i18next`, `next-intl` i `use-intl`, co ułatwia migrację.
- **[Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)**: udostępnia dokumentację i CLI Intlayer dla Cursor, VS Code, Claude Desktop, Claude Code i ChatGPT, dzięki czemu asystent odpowiada na podstawie aktualnej dokumentacji zamiast zgadywać i może samodzielnie wykonywać polecenia, takie jak `intlayer fill`.
- **[Umiejętności agenta (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**: wyspecjalizowane umiejętności, takie jak `intlayer-config`, `intlayer-cli` i `intlayer-content`, oraz po jednej dla każdego frameworka, które uczą agenta konfiguracji routingu i typów węzłów treści.
- **[Wtyczka ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/eslint.md)**: reguła `no-raw-text` oznacza zakodowane na stałe ciągi tekstowe, z dodatkowymi regułami dla statycznych kluczy słownika i nieużywanej zawartości.

</Question>
<Question title="Jakie są różne rozwiązania dostępne do internacjonalizacji aplikacji JavaScript?">

Obszar ten dzieli się na trzy generacje:

- **Biblioteki katalogów w czasie działania (runtime)**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`. Dojrzałe, ale domyślnie bez typów i ładowane całymi namespace'ami.
- **Biblioteki wiadomości w czasie kompilacji**: `Lingui`, `Paraglide`, `react-intl`, `next-intl`. Lżejsze bundle i częściowe typowanie, ale katalogi pozostają scentralizowane. `next-intl` wymaga kroku ekstrakcji.
- **Biblioteki z warstwą treści (Content layer)**: `Intlayer`. Typowanie, tree shaking i narzędzia do edycji korzystają z tych samych plików treści.

Zobacz [dlaczego Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md) oraz [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md).

- [dlaczego Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)

</Question>
<Question title="Które frameworki obsługuje Intlayer?">

React, Next.js, Vite, TanStack Start, React Router, Remix, Vue, Nuxt, Svelte, SvelteKit, Angular, Solid, Preact, Lit, Astro z każdym frameworkiem wysp (islands), React Native z Expo, Lynx, a po stronie serwera Express, Fastify, NestJS, Hono, Elysia i AdonisJS. Każdy z nich ma własny przewodnik w sekcji [środowisk](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/introduction.md).

- [środowisk](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/introduction.md)

</Question>
<Question title="Dlaczego deklarować treść obok komponentu zamiast w centralnym pliku JSON?">

Z trzech powodów. Strona dostarcza tylko te wpisy, które renderują jej komponenty, a nie całą przestrzeń nazw, więc bundle jest mniejszy. Folder funkcji można skopiować lub usunąć w całości, bez osieroconych kluczy we wspólnym katalogu. A agent AI edytujący komponent znajduje jego treść w tym samym folderze. Zobacz [jak działa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/how_works_intlayer.md).

- [jak działa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/how_works_intlayer.md)

</Question>
<Question title="Jak automatycznie przetłumaczyć aplikację za pomocą AI?">

Uruchom [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md). Polecenie tłumaczy brakującą treść przez Twojego dostawcę AI i z Twoim kluczem API. W [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md) dodaj `--git-diff`, aby tłumaczyć tylko to, co zmieniło się na branchu.

- [polecenie fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md)
- [integrację CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md)

</Question>
<Question title="Jak znaleźć brakujące tłumaczenia?">

Uruchom `npx intlayer test`. Polecenie kończy się błędem, gdy w zadeklarowanym języku brakuje treści, co uniemożliwia trafienie nieprzetłumaczonego tekstu na produkcję. Rozszerzenie VS Code wyświetla te same błędy bezpośrednio w edytorze, a wtyczka ESLint oznacza nieopakowane teksty regułą `no-raw-text`. Zobacz [testowanie treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/testing.md).

- [Oficjalne rozszerzenie VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [Wtyczka ESLint | Reguły lintera dla Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/eslint.md)
- [testowanie treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/testing.md)

</Question>
<Question title="Czy muszę umieszczać lokalizację w adresie URL?">

Nie. `routing.mode` przyjmuje `"prefix-no-default"` (domyślnie: `/about` i `/fr/about`), `"prefix-all"`, `"no-prefix"` i `"search-params"`. Każdy język może też mieć [własną domenę](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/custom_domains.md). W każdym przypadku `getMultilingualUrls` generuje linki `hreflang`. Zobacz [konfigurację](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

- [dokumentację konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

</Question>
<Question title="Jak tłumacze i edytorzy treści mogą pracować bez dotykania kodu?">

W [edytorze wizualnym](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) klikają tekst w działającej aplikacji, a zmiana trafia do Twoich plików treści. W [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md) treścią zarządza się poza kodem, a [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md) aktualizuje aplikację bez deploymentu.

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [intlayer live: synchronizacja treści CMS w runtime](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/live.md)

</Question>
<Question title="Czy Intlayer jest darmowy i open source?">

Tak, na licencji Apache 2.0, także w projektach komercyjnych. Dotyczy to biblioteki, CLI, kompilatora i edytora wizualnego. Hostowane Intlayer Studio to opcjonalna płatna usługa, a możesz też [hostować je samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md).

- [hostować samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

</Question>

</FAQ>
