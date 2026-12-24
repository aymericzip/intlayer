---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "Dlaczego Intlayer? Zalety na tle innych bibliotek i18n"
description: Odkryj korzyści i zalety korzystania z Intlayer w swoich projektach. Zrozum, dlaczego Intlayer wyróżnia się na tle innych frameworków.
keywords:
  - Zalety
  - Korzyści
  - Intlayer
  - Framework
  - Porównanie
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "Dodano sekcję Dlaczego Intlayer zamiast alternatyw"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Wydanie Kompilatora"
  - version: 5.8.0
    date: 2025-08-19
    changes: "Aktualizacja tabeli porównawczej"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalizacja historii"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# Dlaczego warto rozważyć Intlayer?

<iframe title="Wszystko o i18n: kompletny przewodnik po internacjonalizacji stron" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Czym jest Intlayer?

**Intlayer** to biblioteka umiędzynarodowienia (i18n) zaprojektowana specjalnie dla programistów JavaScript. Umożliwia ona deklarowanie treści w dowolnym miejscu w kodzie. Konwertuje deklaracje treści wielojęzycznych na strukturyzowane słowniki, które można łatwo zintegrować z kodem. Dzięki użyciu TypeScript, **Intlayer** czyni Twój proces programowania silniejszym i bardziej wydajnym.

## Dlaczego Intlayer zamiast alternatyw?

W porównaniu z `next-intl` czy `i18next` Intlayer ma wbudowane takie optymalizacje:

<AccordionGroup>
<Accordion header="Rozmiar paczki (Bundle size)">

Strona ładuje tylko treści, których używa, a nie całe pliki JSON. Dzięki temu **bundle i strony maleją nawet o 50%**.

![JavaScript pobierany na stronę w 13 konfiguracjach i18n dla Next.js, static i scoped dynamic: od 145,2 KB z next-intlayer do 281,4 KB z tolgee, wobec 144,3 KB bez i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="Łatwość konserwacji">

Treści są wydzielone według funkcji, co **ułatwia utrzymanie** dużych aplikacji: skopiujesz lub usuniesz folder bez przeglądania wszystkich treści. Intlayer jest też **w pełni typowany**, więc treści pozostają poprawne.

</Accordion>
<Accordion header="Agent AI">

Kolokacja treści **zmniejsza kontekst** potrzebny dużemu modelowi językowemu (LLM). Agenci AI mają też **CLI** wykrywające brakujące tłumaczenia, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)** i **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)

</Accordion>
<Accordion header="Funkcje">

Funkcje, których nie mają inne rozwiązania i18n: [obsługa Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md), [pobieranie treści zewnętrznych](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/function_fetching.md), [ładowanie treści z plików](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/file.md), [aktualizacja treści na żywo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/live.md), [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) i inne.

- [obsługa Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md)
- [pobieranie treści zewnętrznych](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/function_fetching.md)
- [ładowanie treści z plików](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/file.md)
- [aktualizacja treści na żywo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/live.md)
- [wizualny edytor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Automatyzacja">

Tłumacz w pipeline CI/CD wybranym LLM, w cenie twojego dostawcy AI. **Kompilator** automatycznie wyodrębnia treści, a [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md) pomaga **tłumaczyć w tle**.

- [platformę internetową](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
<Accordion header="Wydajność">

Podpinanie dużych plików JSON do komponentów może pogarszać wydajność i reaktywność. Intlayer optymalizuje ładowanie treści w czasie buildu.

</Accordion>
<Accordion header="Współpraca z osobami nietechnicznymi">

Self-hosted **[edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)** i **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)** pozwalają tłumaczom, copywriterom i zespołowi zarządzać treściami w **czasie rzeczywistym**. Treści są przechowywane lokalnie, zdalnie lub w obu miejscach.

- [wizualny edytor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
<Accordion header="Architektura wieloframeworkowa">

Używasz kilku frameworków (React, React Native, Vue, Angular, Svelte itd.)? Intlayer daje **jedną składnię i implementację w głównych frameworkach frontendowych**, a deklaracje treści możesz współdzielić między design systemem, aplikacjami i backendem.

</Accordion>
</AccordionGroup>

## Dlaczego powstał Intlayer?

Intlayer rozwiązuje problem wspólny dla bibliotek i18n takich jak `next-intl`, `react-i18next`, `react-intl`, `next-i18next` i `vue-i18n`: zarządzają treściami w jednym centralnym miejscu. Na przykład:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Lub tutaj przy użyciu przestrzeni nazw (namespaces):

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Taka architektura spowalnia development i utrudnia utrzymanie codebase:

1. **Dla każdego nowo tworzonego komponentu musisz:**
   - Utworzyć nowy zasób/przestrzeń nazw w folderze `locales`
   - Pamiętać o zaimportowaniu nowej przestrzeni nazw na swojej stronie
   - Przetłumaczyć treść (często robione ręcznie przez kopiowanie/wklejanie z narzędzi AI)

2. **Dla każdej zmiany wprowadzanej w komponentach musisz:**
   - Wyszukać powiązany zasób/przestrzeń nazw (daleko od komponentu)
   - Przetłumaczyć treść
   - Upewnić się, że Twoja treść jest aktualna dla wszystkich języków (locales)
   - Zweryfikować, czy przestrzeń nazw nie zawiera nieużywanych kluczy/wartości
   - Upewnić się, że struktura plików JSON jest taka sama dla wszystkich języków

Profesjonalne projekty często dodają platformę lokalizacyjną do zarządzania tłumaczeniami, co drożeje wraz z rozwojem projektu.

Intlayer wydziela treści per komponent i trzyma je obok niego, tak jak często robimy z CSS (`styled-components`), typami, dokumentacją (`storybook`) czy testami jednostkowymi (`jest`).

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

Takie podejście pozwala na:

1. **Zwiększenie szybkości programowania**
   - Pliki `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` mogą być tworzone przy użyciu rozszerzenia VSCode
   - Narzędzia do automatycznego uzupełniania AI w Twoim IDE (takie jak GitHub Copilot) mogą pomóc w deklarowaniu treści, ograniczając kopiowanie/wklejanie

2. **Uporządkowanie bazy kodu**
   - Zmniejszenie złożoności
   - Zwiększenie łatwości konserwacji

3. **Łatwiejsze duplikowanie komponentów i powiązanych z nimi treści (np. komponenty logowania/rejestracji itp.)**
   - Ograniczając ryzyko wpłynięcia na treść innych komponentów
   - Kopiując i wklejając treść z jednej aplikacji do drugiej bez zewnętrznych zależności

4. **Unikanie zaśmiecania bazy kodu nieużywanymi kluczami/wartościami dla nieużywanych komponentów**
   - Jeśli nie używasz komponentu, Intlayer nie zaimportuje powiązanej z nim treści
   - Jeśli usuniesz komponent, łatwiej zapamiętasz o usunięciu powiązanej treści, ponieważ będzie się ona znajdować w tym samym folderze

5. **Zmniejszenie kosztów wnioskowania dla agentów AI przy deklarowaniu treści wielojęzycznych**
   - Agent AI nie będzie musiał skanować całej bazy kodu, aby dowiedzieć się, gdzie zaimplementować Twoją treść
   - Tłumaczenia mogą być łatwo wykonywane przez narzędzia AI do automatycznego uzupełniania w Twoim IDE (takie jak GitHub Copilot)

6. **Optymalizację wydajności ładowania**
   - Jeśli komponent jest ładowany leniwie (lazy-loaded), powiązana z nim treść zostanie załadowana w tym samym momencie

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Dodatkowe funkcje Intlayer

| Funkcja                                                                                                                         | Opis                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Obsługa wielu frameworków**<br><br>Działa z głównymi frameworkami i bibliotekami, m.in. Next.js, React, Vite, Vue.js, Nuxt, Preact, Express i innymi.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **Zarządzanie treścią oparte na JavaScript**<br><br>Definiuj i zarządzaj treściami z elastycznością JavaScriptu.<br><br> - [Deklaracja treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                 |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Kompilator**<br><br>Wyodrębnia treści z komponentów i generuje pliki słowników.<br><br> - [Kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **Plik deklaracji treści dla konkretnego języka**<br><br>Zadeklaruj treść raz, przed automatycznym generowaniem, i pracuj szybciej.<br><br> - [Plik deklaracji treści dla konkretnego języka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Środowisko bezpieczne pod kątem typów**<br><br>TypeScript wychwytuje błędy w treściach i kodzie, a IDE podpowiada.<br><br> - [Konfiguracja TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Uproszczona konfiguracja**<br><br>Start z minimalną konfiguracją. Internacjonalizacja, routing, AI, build i obsługa treści są konfigurowalne. <br><br> - [Poznaj integrację z Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Uproszczone pobieranie treści**<br><br>Jeden hook zwraca wszystkie treści, bez wywołania `t` dla każdego stringa.<br><br> - [Integracja z React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Spójna implementacja komponentów serwerowych**<br><br>Komponenty klienckie i serwerowe Next.js używają tego samego kodu, bez przekazywania funkcji `t`.<br><br> - [Komponenty serwerowe](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Uporządkowana baza kodu**<br><br>1 komponent = 1 słownik w tym samym folderze: tłumaczenia łatwo znaleźć i utrzymać. <br><br> - [Jak działa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Ulepszony routing**<br><br>Pełna obsługa routingu, także złożonych struktur, dla Next.js, React, Vite, Vue.js itd.<br><br> - [Poznaj integrację z Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Obsługa Markdown**<br><br>Importuj lokalne pliki i zdalny Markdown na wielojęzyczne strony, np. politykę prywatności czy dokumentację, i czytaj metadane Markdown w kodzie.<br><br> - [Pliki treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/file.md)                                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Darmowy edytor wizualny i Intlayer Studio**<br><br>Redaktorzy korzystają z darmowego edytora wizualnego i Intlayer Studio, bez platformy lokalizacyjnej. Synchronizuj treści przez Git lub przenieś je częściowo albo całkowicie do Intlayer Studio.<br><br> - [Edytor Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Zawartość podlegająca eliminacji nieużywanego kodu (Tree-shakable)**<br><br>Ładuje treści per komponent i pomija nieużywane w bundlu. Obsługuje lazy loading. <br><br> - [Optymalizacja budowania aplikacji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Renderowanie statyczne**<br><br>Nie blokuje renderowania statycznego.<br><br> - [Integracja z Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **Tłumaczenie wspomagane przez AI**<br><br>Przetłumacz stronę na 231 języków jednym kliknięciem, z własnym dostawcą AI i kluczem API. <br><br> - [Integracja CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md) <br> - [Autouzupełnianie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/autoFill.md)                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **Integracja z serwerem MCP**<br><br>Serwer MCP (Model Context Protocol) do zarządzania treściami i workflow i18n z IDE. <br><br> - [Serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **Rozszerzenie VSCode**<br><br>Zarządzaj treściami i tłumaczeniami, buduj słowniki, tłumacz i nie tylko. <br><br> - [Rozszerzenie VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Interoperacyjność**<br><br>Działa z react-i18next, next-i18next, next-intl i react-intl. <br><br> - [Intlayer i react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_react-intl.md) <br> - [Intlayer i next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_next-intl.md) <br> - [Intlayer i next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/intlayer_with_next-i18next.md) <br> - [Adaptery kompatybilności Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) |
| Testowanie brakujących tłumaczeń (CLI/CI)                                                                                       | ✅ CLI: npx intlayer content test (audyt przyjazny dla CI)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

## Porównanie Intlayer z innymi rozwiązaniami

| Cecha                                                      | `intlayer`                                                                                                                       | `react-i18next`                                                                                                                  | `react-intl` (FormatJS)                                                                                                                                   | `lingui`                                                                 | `next-intl`                                                              | `next-i18next`                                                                                                                   | `vue-i18n`                                                               |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Tłumaczenia blisko komponentów**                         | ✅ Tak, treść powiązana z każdym komponentem                                                                                     | ❌ Nie                                                                                                                           | ❌ Nie                                                                                                                                                    | ❌ Nie                                                                   | ❌ Nie                                                                   | ❌ Nie                                                                                                                           | ✅ Tak, przy użyciu `Single File Components` (SFC)                       |
| **Integracja z TypeScript**                                | ✅ Zaawansowane, automatycznie generowane ścisłe typy                                                                            | ⚠️ Podstawowa; dodatkowa konfiguracja dla bezpieczeństwa                                                                         | ✅ Dobra, ale mniej rygorystyczna                                                                                                                         | ⚠️ Typowanie wymaga konfiguracji                                         | ✅ Dobra                                                                 | ⚠️ Podstawowa                                                                                                                    | ✅ Dobra (typy są dostępne; bezpieczeństwo kluczy wymaga konfiguracji)   |
| **Wykrywanie brakujących tłumaczeń**                       | ✅ Wyróżnianie błędów w TypeScript oraz błąd/ostrzeżenie podczas budowania                                                       | ⚠️ Głównie ciągi rezerwowe (fallback) w czasie rzeczywistym                                                                      | ⚠️ Ciągi rezerwowe                                                                                                                                        | ⚠️ Wymaga dodatkowej konfiguracji                                        | ⚠️ Rezerwa w czasie rzeczywistym                                         | ⚠️ Rezerwa w czasie rzeczywistym                                                                                                 | ⚠️ Rezerwa/ostrzeżenia w czasie rzeczywistym (konfigurowalne)            |
| **Bogata zawartość (JSX/Markdown/komponenty)**             | ✅ Bezpośrednie wsparcie                                                                                                         | ⚠️ Ograniczone / tylko interpolacja                                                                                              | ⚠️ Składnia ICU, nie rzeczywisty JSX                                                                                                                      | ⚠️ Ograniczone                                                           | ❌ Nie zaprojektowane dla złożonych węzłów                               | ⚠️ Ograniczone                                                                                                                   | ⚠️ Ograniczone (komponenty przez `<i18n-t>`, Markdown przez wtyczki)     |
| **Tłumaczenie wspomagane przez AI**                        | ✅ Tak, obsługuje wielu dostawców AI. Możliwość korzystania z własnych kluczy API. Uwzględnia kontekst aplikacji i zakres treści | ❌ Nie                                                                                                                           | ❌ Nie                                                                                                                                                    | ❌ Nie                                                                   | ❌ Nie                                                                   | ❌ Nie                                                                                                                           | ❌ Nie                                                                   |
| **Edytor wizualny**                                        | ✅ Tak, lokalny edytor wizualny + opcjonalny Intlayer Studio; możliwość wyeksportowania treści bazy kodu; osadzalny              | ❌ Nie / dostępne za pośrednictwem zewnętrznych platform lokalizacyjnych                                                         | ❌ Nie / dostępne za pośrednictwem zewnętrznych platform lokalizacyjnych                                                                                  | ❌ Nie / dostępne za pośrednictwem zewnętrznych platform lokalizacyjnych | ❌ Nie / dostępne za pośrednictwem zewnętrznych platform lokalizacyjnych | ❌ Nie / dostępne za pośrednictwem zewnętrznych platform lokalizacyjnych                                                         | ❌ Nie / dostępne za pośrednictwem zewnętrznych platform lokalizacyjnych |
| **Zlokalizowany routing**                                  | ✅ Tak, obsługuje zlokalizowane ścieżki od samego początku (działa z Next.js i Vite)                                             | ⚠️ Brak wbudowanego wsparcia, wymaga wtyczek (np. `next-i18next`) lub niestandardowej konfiguracji routera                       | ❌ Nie, tylko formatowanie komunikatów, routing musi być ręczny                                                                                           | ⚠️ Brak wbudowanego wsparcia, wymaga wtyczek lub konfiguracji ręcznej    | ✅ Wbudowany, App Router obsługuje segment `[locale]`                    | ✅ Wbudowany                                                                                                                     | ❌ Nie dostarczono (Nuxt i18n udostępnia)                                |
| **Dynamiczne generowanie tras**                            | ✅ Tak                                                                                                                           | ⚠️ Wtyczka/ekosystem lub konfiguracja ręczna                                                                                     | ❌ Nie dostarczono                                                                                                                                        | ⚠️ Wtyczka/ręcznie                                                       | ✅ Tak                                                                   | ✅ Tak                                                                                                                           | ❌ Nie dostarczono (Nuxt i18n udostępnia)                                |
| **Pluralizacja**                                           | ✅ `plural()` (CLDR), `enu()`                                                                                                    | ✅ Konfigurowalne (wtyczki takie jak i18next-icu)                                                                                | ✅ (ICU)                                                                                                                                                  | ✅ (ICU/messageformat)                                                   | ✅ Dobra                                                                 | ✅ Dobra                                                                                                                         | ✅ Wbudowane reguły liczby mnogiej                                       |
| **Formatowanie (daty, liczby, waluty)**                    | ✅ Zoptymalizowane formatowania (Intl pod maską)                                                                                 | ⚠️ Za pomocą wtyczek lub niestandardowego użycia Intl                                                                            | ✅ Formatowania ICU                                                                                                                                       | ✅ Pomocnicy ICU/CLI                                                     | ✅ Dobra (pomocnicy Intl)                                                | ✅ Dobra (pomocnicy Intl)                                                                                                        | ✅ Wbudowane formatowania daty/liczby (Intl)                             |
| **Format zawartości**                                      | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                       | ⚠️ .json                                                                                                                         | ✅ .json, .js                                                                                                                                             | ⚠️ .po, .json                                                            | ✅ .json, .js, .ts                                                       | ⚠️ .json                                                                                                                         | ✅ .json, .js                                                            |
| **Obsługa ICU**                                            | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                | ⚠️ Za pomocą wtyczki (i18next-icu)                                                                                               | ✅ Tak                                                                                                                                                    | ✅ Tak                                                                   | ✅ Tak                                                                   | ⚠️ Za pomocą wtyczki (`i18next-icu`)                                                                                             | ⚠️ Za pomocą niestandardowego formatowania/kompilatora                   |
| **Pomocnicy SEO (hreflang, sitemap)**                      | ✅ Wbudowane narzędzia: pomocnicy dla sitemap, robots.txt, metadanych                                                            | ⚠️ Wtyczki społeczności/ręcznie                                                                                                  | ❌ Nie jest rdzeniem                                                                                                                                      | ❌ Nie jest rdzeniem                                                     | ✅ Dobra                                                                 | ✅ Dobra                                                                                                                         | ❌ Nie jest rdzeniem (Nuxt i18n udostępnia pomocników)                   |
| **Ekosystem / Społeczność**                                | ⚠️ Mniejsza, ale szybko rosnąca i bardzo responsywna                                                                             | ✅ Największa i dojrzała                                                                                                         | ✅ Duża                                                                                                                                                   | ⚠️ Mniejsza                                                              | ✅ Średniej wielkości, skupiona na Next.js                               | ✅ Średniej wielkości, skupiona na Next.js                                                                                       | ✅ Duża w ekosystemie Vue                                                |
| **Renderowanie po stronie serwera i komponenty serwerowe** | ✅ Tak, zoptymalizowane pod kątem SSR / React Server Components                                                                  | ⚠️ Obsługiwane na poziomie strony, ale wymaga przekazania funkcji t w drzewie komponentów do podrzędnych komponentów serwerowych | ⚠️ Obsługiwane na poziomie strony z dodatkową konfiguracją, ale wymaga przekazania funkcji t w drzewie komponentów do podrzędnych komponentów serwerowych | ✅ Obsługiwane, wymagana konfiguracja                                    | ✅ `useTranslations` / `getTranslations` (Server Components)             | ⚠️ Obsługiwane na poziomie strony, ale wymaga przekazania funkcji t w drzewie komponentów do podrzędnych komponentów serwerowych | ✅ SSR przez Nuxt/Vue SSR (brak RSC)                                     |
| **Tree-shaking (ładowanie tylko używanych treści)**        | ✅ Tak, na poziomie komponentu podczas budowania za pomocą wtyczek Babel/SWC                                                     | ⚠️ Zazwyczaj ładuje wszystko (można poprawić za pomocą przestrzeni nazw/dzielenia kodu)                                          | ⚠️ Zazwyczaj ładuje wszystko                                                                                                                              | ❌ Nie jest domyślne                                                     | ⚠️ Częściowy                                                             | ⚠️ Częściowy                                                                                                                     | ⚠️ Częściowy (z dzieleniem kodu/konfiguracją ręczną)                     |
| **Leniwe ładowanie (Lazy loading)**                        | ✅ Tak, na język / na słownik                                                                                                    | ✅ Tak (np. backendy/namespaces na żądanie)                                                                                      | ✅ Tak (dzielone paczki językowe)                                                                                                                         | ✅ Tak (dynamiczne importowanie katalogów)                               | ✅ Tak (na trasę/na język), wymaga zarządzania przestrzeniami nazw       | ✅ Tak (na trasę/na język), wymaga zarządzania przestrzeniami nazw                                                               | ✅ Tak (asynchroniczne wiadomości językowe)                              |
| **Usuwanie nieużywanych treści**                           | ✅ Tak, na słownik podczas budowania                                                                                             | ❌ Nie, tylko poprzez ręczną segmentację przestrzeni nazw                                                                        | ❌ Nie, wszystkie zadeklarowane wiadomości są pakowane                                                                                                    | ✅ Tak, nieużywane klucze są wykrywane i usuwane podczas budowania       | ❌ Nie, można zarządzać ręcznie za pomocą przestrzeni nazw               | ❌ Nie, można zarządzać ręcznie za pomocą przestrzeni nazw                                                                       | ❌ Nie, możliwe tylko poprzez ręczne leniwe ładowanie                    |
| **Zarządzanie dużymi projektami**                          | ✅ Wspiera modułowość, doskonałe dla systemów projektowych                                                                       | ⚠️ Wymaga dobrej dyscypliny w plikach                                                                                            | ⚠️ Centralne katalogi mogą stać się duże                                                                                                                  | ⚠️ Może stać się złożone                                                 | ✅ Modułowe z konfiguracją                                               | ✅ Modułowe z konfiguracją                                                                                                       | ✅ Modułowe z konfiguracją Vue Router/Nuxt i18n                          |

## Gwiazdki na GitHubie

Gwiazdki GitHub świadczą o popularności, zaufaniu społeczności i długoterminowym znaczeniu. Nie mierzą jakości technicznej, ale pokazują, ilu programistów uważa projekt za przydatny, śledzi go i może go wdrożyć, co pomaga porównać zainteresowanie i wzrost ekosystemu.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## Aktywność commitów

Gwiazdki pokazują popularność. Commity pokazują, ile pracy włożono w projekt. W chwili pisania Intlayer ma około 7 500 commitów, więcej niż większość porównywanych tu bibliotek i mniej więcej 5 razy więcej niż `next-intl` czy `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer to monorepo, więc ta liczba obejmuje każdy pakiet dla frameworków, CLI i dokumentację. Traktuj commity jako sygnał aktywności, a nie jakości.

## Pobrania z npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

Pobrania premiują najstarsze rozwiązania: bibliotekę wydaną lata temu wciąż instaluje każdy projekt, który ją wtedy wybrał, każdy przebieg CI i każdy zależny od niej package. Liczba mierzy bardziej bezwład niż świeży wybór.

Asystenci AI to wzmacniają. `next-intl`, `i18next` i `vue-i18n` dominują w ich kodzie treningowym, więc proponują je domyślnie bez porównywania alternatyw, a każda sugestia napędza następną. Porównuj w benchmarku, a nie po liczbie pobrań.

## Interoperacyjność

`intlayer` może też zarządzać twoimi namespace'ami `react-intl`, `react-i18next`, `next-intl`, `next-i18next` i `vue-i18n`: deklaruj treści w formacie swojej biblioteki, a Intlayer wygeneruje namespace'y tam, gdzie chcesz (np. `/messages/{{locale}}/{{namespace}}.json`).

Aby zachować API obecnej biblioteki, użyj **compat adapters**: pakietów z takim samym API jak `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` i inne, zasilanych słownikami Intlayer. Migrujesz stopniowo, bez przepisywania kodu. Zobacz [dokumentację compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md).

- [dokumentację adapterów kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Jakie są różne rozwiązania dostępne do internacjonalizacji aplikacji JavaScript?">

Współistnieją trzy generacje:

- **Biblioteki katalogów w czasie działania (runtime)**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`. Wiadomości znajdują się w przestrzeniach nazw JSON ładowanych w runtime.
- **Biblioteki wiadomości w czasie kompilacji**: `Lingui`, `Paraglide`, `react-intl` oraz `next-intl` z etapem ekstrakcji.
- **Biblioteki z warstwą treści (Content layer)**: `Intlayer`. Treść deklarowana obok komponentu, tree-shaking, typowanie TypeScript, tłumaczenie AI i edytor wizualny.

</Question>
<Question title="O ile i18n zwiększa rozmiar mojego bundle'a?">

Znacznie mniej niż konfiguracja oparta na namespace'ach: strona nigdy nie pobiera katalogu, którego nie renderuje. Markup renderowany na serwerze rozwiązuje treści na serwerze, a kompilator w czasie buildu zastępuje wywołania `useIntlayer` dokładnie tymi wpisami, których używa komponent, usuwając nieużywane klucze i języki. [Słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md) dzielą resztę według locale. W porównaniu z typowymi alternatywami bundle i strony są mniejsze nawet o 50%. Zobacz [optymalizację bundla](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md) i [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md).

- [Słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md)
- [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)

</Question>
<Question title="Czy mogę zmigrować z i18next, next-intl lub react-i18next bez przepisywania moich komponentów?">

Tak, na dwa sposoby. Migruj treści stopniowo z [przewodnikiem migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md) lub [przewodnikiem migracji z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md). Albo zachowaj obecne API: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) odwzorowują `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` i `Lingui`, zasilane słownikami Intlayer. Zmieniają się importy, nie kod komponentów.

- [przewodnika migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md)
- [przewodnika migracji z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md)
- [adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)

</Question>
<Question title="Czy mogę zachować moje istniejące pliki tłumaczeń JSON?">

Tak. Wskaż je [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md), np. `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. Twoje pliki pozostają źródłem prawdy, a tłumaczenia są do nich zapisywane. Katalogi gettext `.po` działają tak samo, a [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md) pozwalają dzielić treści według języka zamiast trzymać wszystkie locale w jednym pliku. Wtyczki [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) i [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md) nadal działają w v10, ale są przestarzałe i zostaną usunięte w przyszłej wersji.

- [reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md)
- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md)
- [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)

</Question>
<Question title="Czy muszę przenosić moją zawartość klucz po kluczu?">

Nie. `npx intlayer extract` przenosi stringi widoczne dla użytkownika z plików źródłowych do pliku `.content` obok każdego z nich, więc przeglądasz diff zamiast kopiować stringi ręcznie. Zobacz [polecenie extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md).

- [polecenie extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)

Aby zautomatyzować to w pełni, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) robi to samo w czasie buildu dla JSX, TSX, Vue i Svelte, generując słowniki przy każdej zmianie, bez kluczy do utrzymania. Opiera się na analizie statycznej, więc stringi istniejące tylko w runtime są poza zasięgiem, i potrzebuje kilku adnotacji, by odróżnić tekst dla użytkownika od logiki aplikacji.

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
<Question title="Czym Intlayer różni się od next-intl?">

`next-intl` to warstwa komunikatów dla Next.js: pliki JSON per locale czytane przez `useTranslations`. Intlayer to warstwa treści: deklaracje leżą obok komponentu, są typowane na podstawie samej deklaracji i kompilowane per komponent, więc strona wysyła tylko to, co renderuje. Obejmuje też to, co `next-intl` zostawia tobie: tłumaczenie AI, edytor wizualny, Intlayer Studio i sprawdzanie brakujących tłumaczeń w CI. Aby zachować API `next-intl`, użyj [compat adaptera](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md).

- [adapter kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)

</Question>
<Question title="Czym Intlayer różni się od i18next i react-i18next?">

`i18next` rozwiązuje klucze tekstowe w namespace'ach w runtime: zmieniony lub błędny klucz zawodzi po cichu, a każdy namespace dotknięty przez stronę jest pobierany w całości. Intlayer rozwiązuje treści w czasie buildu względem wygenerowanych typów: zły klucz to błąd kompilacji, a do bundla trafiają tylko renderowane wpisy. `i18next` ma więcej pluginów i dłuższą historię; Intlayer ma typowanie, rozmiar bundla oraz narzędzia do edycji i automatyzacji. Zobacz [przewodnik migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md) lub [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md).

- [przewodnik migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md)
- [adapter kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)

</Question>
<Question title="Czy Intlayer jest szybszy lub lżejszy od alternatyw?">

Pod względem rozmiaru bundla i stron tak: nawet o 50% mniej niż konfiguracje z namespace'ami. [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md) publikuje metodę i liczby dla każdego frameworka, w tym [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md) i [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md), więc możesz je odtworzyć.

- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)
- [Najlepsze rozwiązanie i18n dla Next.js w 2027 r. - Raport Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md)
- [Najlepsze rozwiązanie i18n dla TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)
- [Najlepsze rozwiązanie i18n dla Vue w 2027 r. - raport z benchmarku](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md)
- [Najlepsze rozwiązanie i18n dla Svelte w 2027 r. - raport z benchmarku](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md)

</Question>
<Question title="Czy warto migrować istniejącą aplikację?">

To zależy od tego, co dziś boli. Przy problemach z rozmiarem bundla, po cichu brakujących tłumaczeniach lub tłumaczach zależnych od programisty migracja się opłaca. Przy małych, stabilnych katalogach zysk jest mniejszy. Nie trzeba przepisywać kodu: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) zachowują twoje API, a [reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) utrzymują pliki JSON jako źródło prawdy, póki obie warstwy współistnieją (wtyczka [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) jest przestarzała w v10).

- [reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md)
- [adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)
- [wtyczka sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md)

</Question>
<Question title="Co oferuje Intlayer, czego nie mają inne biblioteki i18n?">

Wsparcie dla [treści Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md), pobieranie treści z CMS, wbudowany edytor wizualny, zautomatyzowane tłumaczenie AI z flagą `--git-diff` oraz autouzupełnianie TypeScript oparte na analizie komponentów. A także: ładowanie treści z plików, [aktualizacje na żywo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/live.md), [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md), [kompilator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md), [warianty treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/variants.md) do testów A/B, [analityka](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md), [serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md) i [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md).

- [treści Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md)
- [Pliki deklaracji treści (.content.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)
- [intlayer live: synchronizacja treści CMS w runtime](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/live.md)
- [Edytor wizualny Intlayer: edycja treści w kontekście](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Intlayer Compiler | Zautomatyzowane wydobywanie treści dla i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md)
- [Warianty: testy A/B i alternatywne treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/variants.md)
- [Intlayer Analytics: ekspozycja treści i testy A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/analytics.md)
- [Serwer MCP Intlayer dla asystentów AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)
- [Serwer językowy Intlayer (LSP) dla Twojego IDE](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)
- [Intlayer Agent Skills dla agentów AI do kodowania](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)

</Question>
<Question title="Czy mogę używać Intlayer tylko jako menedżera tłumaczeń i zachować obecną bibliotekę?">

Tak. Intlayer może generować przestrzenie nazw w formacie i lokalizacji oczekiwanej przez Twoją obecną bibliotekę (np. `/messages/{locale}/{namespace}.json`), dzięki czemu korzystasz z CLI i edytora Intlayer bez zmiany kodu aplikacji.

</Question>
<Question title="Czy Intlayer jest darmowy i open source?">

Tak, na licencji Apache 2.0, włączając zastosowania komercyjne. Hostowany CMS to opcjonalna usługa, którą można również [hostować samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md).

- [hostować samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md)

</Question>

</FAQ>
