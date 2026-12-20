---
createdAt: 2024-08-12
updatedAt: 2026-12-12
priority: 8
title: "Jak działa Intlayer: przegląd architektury"
description: Dowiedz się, jak Intlayer działa wewnętrznie. Poznaj architekturę i komponenty, które czynią Intlayer potężnym.
keywords:
  - Intlayer
  - Jak działa
  - Architektura
  - Komponenty
  - Działanie wewnętrzne
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 9.11.0
    date: 2026-12-12
    changes: "Używać `await getIntlayer` zamiast przestarzałego `getIntlayerAsync`"
  - version: 9.10.0
    date: 2026-12-07
    changes: "Dodanie adapterów kompatybilności, pogrupowanie pakietów według kategorii, aktualizacja grafu zależności, połączenie @intlayer/editor-react z @intlayer/design-system"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicjalna historia"
author: aymericzip
---

# Jak działa Intlayer

## Spis treści

<TOC/>

## Przegląd

Główną ideą stojącą za Intlayer jest przyjęcie zarządzania treścią per komponent. Tak więc Intlayer pozwala na deklarowanie treści w dowolnym miejscu w Twojej bazie kodu, na przykład w tym samym katalogu co komponent.

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

Aby to zrobić, rolą Intlayer jest znalezienie wszystkich Twoich `plików deklaracji treści`, we wszystkich różnych formatach obecnych w Twoim projekcie, a następnie wygenerowanie z nich `słowników`.

Są więc dwa główne kroki:

- krok budowania
- krok interpretacji

### Krok budowania słowników

Krok budowania można wykonać na trzy sposoby:

- używając CLI z `npx intlayer build`
- używając [rozszerzenia vscode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- używając wtyczek aplikacji, takich jak pakiet [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/vite-intlayer/exports.md) lub ich odpowiedników dla [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/next-intlayer/exports.md). Gdy używasz jednej z tych wtyczek, Intlayer automatycznie zbuduje Twoje słowniki podczas uruchamiania (dev) lub budowania (prod) aplikacji.

1. Deklaracja plików treści
   - Pliki treści mogą być definiowane w różnych formatach, takich jak TypeScript, ECMAScript, CommonJS lub JSON.
   - Pliki treści mogą być definiowane w dowolnym miejscu w projekcie, co pozwala na lepszą konserwację i skalowalność. Ważne jest, aby przestrzegać konwencji rozszerzeń plików dla plików treści. Domyślnie to rozszerzenie to `*.content.{js|cjs|mjs|ts|tsx|json}`, ale można je zmienić w [pliku konfiguracyjnym](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

2. Generowanie `słowników`
   - Słowniki są generowane na podstawie plików treści. Domyślnie słowniki Intlayer są generowane w katalogu `.intlayer/dictionaries` w projekcie.
   - Te słowniki są generowane w różnych formatach, aby spełnić wszystkie potrzeby i zoptymalizować wydajność aplikacji.

3. Generowanie typów słowników

Na podstawie Twoich `słowników`, Intlayer wygeneruje typy, aby można je było używać w Twojej aplikacji.

- Typy słowników są generowane z Intlayer `plików deklaracji treści`. Domyślnie typy słowników Intlayer są generowane w katalogu `.intlayer/types` w projekcie.

- Intlayer [rozszerzenie modułu](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) to funkcja TypeScript, która pozwala definiować dodatkowe typy dla Intlayer. Ułatwia to doświadczenie programistyczne, sugerując dostępne lub wymagane argumenty.
  Wśród generowanych typów, typy słowników Intlayer, a nawet typy konfiguracji języka, są dodawane do pliku `types/intlayer.d.ts` i używane przez inne pakiety. Aby to działało, konieczne jest, aby plik `tsconfig.json` był skonfigurowany tak, aby uwzględniał katalog `types` w projekcie.

### Etap interpretacji słowników

Korzystając z Intlayer, uzyskasz dostęp do swojej zawartości w aplikacji za pomocą hooka `useIntlayer`.

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

Ten hook zajmie się wykrywaniem lokalizacji za Ciebie i zwróci zawartość dla bieżącej lokalizacji. Korzystając z tego hooka, będziesz także mógł interpretować markdown, zarządzać pluralizacją i nie tylko.

> Aby zobaczyć wszystkie funkcje Intlayer, możesz przeczytać [dokumentację słowników](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md).

- [dokumentację słowników](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)

## Zdalna zawartość

Intlayer pozwala na deklarowanie zawartości lokalnie, a następnie eksportowanie jej do CMS, aby mogła być edytowana przez Twój nietechniczny zespół.

Dzięki temu będziesz mógł przesyłać zawartość do CMS i pobierać ją z CMS do swojej aplikacji, podobnie jak robisz to z kodem za pomocą Git.

Dla zewnętrznych słowników korzystających z CMS, Intlayer wykonuje podstawową operację fetch, aby pobrać zdalne słowniki i scala je z lokalnymi. Jeśli jest to skonfigurowane w Twoim projekcie, Intlayer automatycznie zarządza pobieraniem zawartości z CMS podczas uruchamiania aplikacji (dev) lub budowania (prod).

## Edytor wizualny

Intlayer zapewnia również edytor wizualny, który pozwala na edycję zawartości w sposób wizualny. Ten [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) jest dostępny w zewnętrznym pakiecie `intlayer-editor`.

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)

![edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.gif?raw=true)

- Serwer to prosta aplikacja Express, która nasłuchuje żądań od klienta i pobiera zawartość Twojej aplikacji, taką jak `dictionaries` oraz konfigurację, aby udostępnić ją po stronie klienta.
- Z kolei klient to aplikacja React, która służy do interakcji z Twoją zawartością za pomocą interfejsu wizualnego.

Kiedy wywołujesz swoją zawartość za pomocą `useIntlayer` i edytor jest włączony, automatycznie otacza Twoje ciągi znaków obiektem Proxy o nazwie `IntlayerNode`. Ten węzeł używa `window.postMessage` do komunikacji z osadzonym iframe zawierającym interfejs edytora wizualnego.
Po stronie edytora, edytor nasłuchuje tych wiadomości i symuluje rzeczywistą interakcję z Twoją zawartością, pozwalając na edycję tekstu bezpośrednio w kontekście Twojej aplikacji.

## Optymalizacja budowania aplikacji

Aby zoptymalizować rozmiar paczki Twojej aplikacji, Intlayer dostarcza dwa wtyczki do optymalizacji budowania aplikacji: wtyczki `@intlayer/babel` oraz `@intlayer/swc`.

Wtyczki Babel i SWC działają poprzez analizę Abstrakcyjnego Drzewa Składni (AST) Twojej aplikacji, aby zastąpić wywołania funkcji Intlayer zoptymalizowanym kodem. Proces ten sprawia, że ostateczny pakiet jest lżejszy w produkcji, zapewniając importowanie tylko tych słowników, które są faktycznie używane, optymalizując podział na części i zmniejszając rozmiar bundle'a.

W trybie deweloperskim Intlayer używa scentralizowanego statycznego importu słowników, aby uprościć proces tworzenia aplikacji.

Aktywując opcję `importMode = "dynamic"` w [konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md), Intlayer będzie używał dynamicznego importu do ładowania słowników. Opcja ta jest domyślnie wyłączona, aby uniknąć asynchronicznego przetwarzania podczas renderowania aplikacji.

- [konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

> `@intlayer/babel` jest dostępny domyślnie w pakiecie `vite-intlayer`,

> `@intlayer/swc` nie jest domyślnie instalowany w pakiecie `next-intlayer`, ponieważ wtyczki SWC są nadal eksperymentalne w Next.js.

Aby dowiedzieć się, jak skonfigurować budowę swojej aplikacji, możesz przeczytać [dokumentację konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

- [dokumentację konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

## Pakiety

Intlayer składa się z kilku pakietów, z których każdy pełni określoną rolę w procesie tłumaczenia. Oto graficzna reprezentacja struktury tego pakietu:

<Tabs group="framework">
  <Tab label="React" value="react">

![pakiety intlayer: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![pakiety intlayer: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![pakiety intlayer: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![pakiety intlayer: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![pakiety intlayer: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![pakiety intlayer: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![pakiety intlayer: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![pakiety intlayer: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="Backend" value="backend">

![pakiety intlayer: Backend](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="Narzędzia deweloperskie" value="dev-tools">

![pakiety intlayer: Narzędzia deweloperskie](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

Pakiet `intlayer` jest używany w aplikacjach do deklarowania treści w plikach zawartości.

### Frameworki frontendowe

<Tabs group="framework">
  <Tab label="React" value="react">

Pakiet `react-intlayer` jest używany do interpretacji słowników Intlayer i umożliwia ich użycie w aplikacjach React.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Pakiet `next-intlayer` jest używany jako warstwa nad `react-intlayer`, aby umożliwić korzystanie ze słowników Intlayer w aplikacjach Next.js. Integruje on niezbędne funkcje, aby Intlayer działał w środowisku Next.js, takie jak middleware tłumaczeń, routing czy konfiguracja pliku `next.config.js`.

  </Tab>
  <Tab label="Vue" value="vue">

Pakiet `vue-intlayer` jest używany do interpretacji słowników Intlayer i umożliwia ich użycie w aplikacjach Vue.

  </Tab>
  <Tab label="Nuxt" value="nuxt">

Pakiet `nuxt-intlayer` jest modułem Nuxt, który umożliwia korzystanie ze słowników Intlayer w aplikacjach Nuxt. Integruje on niezbędne funkcje, aby Intlayer działał w środowisku Nuxt, takie jak middleware tłumaczeń, routing czy konfiguracja pliku `nuxt.config.js`.

  </Tab>
  <Tab label="Svelte" value="svelte">

Pakiet `svelte-intlayer` jest używany do interpretacji słowników Intlayer i umożliwia ich użycie w aplikacjach Svelte.

  </Tab>
  <Tab label="Solid" value="solid">

Pakiet `solid-intlayer` jest używany do interpretacji słowników Intlayer i umożliwia ich użycie w aplikacjach Solid.js.

  </Tab>
  <Tab label="Preact" value="preact">

Pakiet `preact-intlayer` jest używany do interpretacji słowników Intlayer i umożliwia ich użycie w aplikacjach Preact.

  </Tab>
  <Tab label="Angular" value="angular">

Pakiet `angular-intlayer` jest używany do interpretacji słowników Intlayer i umożliwia ich użycie w aplikacjach Angular.

  </Tab>
  <Tab label="Astro" value="astro">

Pakiet `astro-intlayer` dostarcza niezbędnych narzędzi do integracji Intlayer z aplikacjami Astro. Konfiguruje routing zależny od locale oraz zarządzanie słownikami.

  </Tab>
  <Tab label="Remix" value="remix">

Pakiet `remix-intlayer` dostarcza niezbędnych narzędzi do integracji Intlayer z aplikacjami Remix. Konfiguruje routing zależny od locale, kontekst po stronie serwera oraz zarządzanie słownikami.

  </Tab>
  <Tab label="React Native" value="react-native">

Pakiet `react-native-intlayer` dostarcza narzędzia integrujące pluginy, które umożliwiają działanie Intlayer z bundlerem Metro.

  </Tab>
  <Tab label="Lit" value="lit">

Pakiet `lit-intlayer` dostarcza narzędzia i komponenty do interpretacji i używania słowników Intlayer w aplikacjach Lit.

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Pakiet `vanilla-intlayer` dostarcza narzędzia do integracji Intlayer z aplikacjami w czystym JavaScript, HTML lub PHP.

  </Tab>
</Tabs>

### Frameworki backendowe

<Tabs group="backend">
  <Tab label="Express" value="express">

Pakiet `express-intlayer` jest używany do korzystania z Intlayer na backendzie Express.js.

  </Tab>
  <Tab label="Fastify" value="fastify">

Pakiet `fastify-intlayer` udostępnia wtyczkę dla aplikacji Fastify do obsługi internationalization (i18n). Wykrywa locale użytkownika i dekoruje obiekt request.

  </Tab>
  <Tab label="Hono" value="hono">

Pakiet `hono-intlayer` dostarcza middleware dla aplikacji Hono do obsługi internacjonalizacji. Wykrywa język użytkownika i uzupełnia obiekt kontekstu.

  </Tab>
  <Tab label="Elysia" value="elysia">

Pakiet `elysia-intlayer` udostępnia wtyczkę dla aplikacji Elysia do obsługi internationalization (i18n). Wykrywa locale użytkownika i wstrzykuje obiekt `intlayer` do kontekstu route.

  </Tab>
  <Tab label="AdonisJS" value="adonis">

Pakiet `adonis-intlayer` zapewnia oprogramowanie pośredniczące dla aplikacji AdonisJS do obsługi internacjonalizacji. Wykrywa ustawienia regionalne użytkownika i zapewnia funkcje tłumaczenia.

  </Tab>
</Tabs>

### Adaptery kompatybilności

Adaptery kompatybilności zachowują API istniejącej biblioteki i18n i obsługują je ze słowników Intlayer, dzięki czemu możesz przeprowadzić migrację bez przepisywania swoich komponentów.

- [adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- Pakiet `@intlayer/i18next` udostępnia API `i18next` (`init`, `t`, `changeLanguage`). Zobacz [adapter i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/i18next.md).
- Pakiet `@intlayer/react-i18next` udostępnia API `react-i18next` (`useTranslation`, `Trans`, `I18nextProvider`). Zobacz [adapter react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-i18next.md).
- Pakiet `@intlayer/next-i18next` udostępnia API `next-i18next` (`appWithTranslation`, `serverSideTranslations`, `useTranslation`). Zobacz [adapter next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-i18next.md).

  </Tab>
  <Tab label="next-intl" value="next-intl">

- Pakiet `@intlayer/next-intl` udostępnia API `next-intl` (`useTranslations`, `getTranslations`, `NextIntlClientProvider`). Zobacz [adapter next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-intl.md).
- Pakiet `@intlayer/use-intl` udostępnia API `use-intl` (`useTranslations`, `useFormatter`, `IntlProvider`). Na nim opiera się `@intlayer/next-intl`.

  </Tab>
  <Tab label="react-intl" value="react-intl">

Pakiet `@intlayer/react-intl` udostępnia API `react-intl` (`useIntl`, `FormattedMessage`, `IntlProvider`). Zobacz [adapter react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-intl.md).

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

Pakiet `@intlayer/vue-i18n` udostępnia API `vue-i18n` (`createI18n`, `useI18n`). Zobacz [adapter vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/vue-i18n.md).

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

Pakiet `@intlayer/nuxtjs-i18n` udostępnia API `@nuxtjs/i18n` (`useI18n`, `useLocalePath`, `NuxtLinkLocale`). Zobacz [adapter @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/nuxtjs-i18n.md).

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

Pakiet `@intlayer/svelte-i18n` udostępnia API `svelte-i18n` (`_`, `locale`, `format`). Zobacz [adapter svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/svelte-i18n.md).

  </Tab>
  <Tab label="Lingui" value="lingui">

Pakiet `@intlayer/lingui` udostępnia API `Lingui` (`useLingui`, `Trans`, `I18nProvider`). Zobacz [adapter Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/lingui.md).

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

Pakiet `@intlayer/ngx-translate` udostępnia API `ngx-translate` (`TranslateService`, `TranslatePipe`, `provideTranslateService`). Zobacz [adapter ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/ngx-translate.md).

  </Tab>
</Tabs>

### Pakiety wewnętrzne

Te pakiety napędzają pozostałe pakiety Intlayer. Zwykle nie musisz instalować ich samodzielnie.

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

Pakiet `@intlayer/core` jest głównym pakietem Intlayer. Zawiera funkcje zarządzania tłumaczeniami i słownikami. `@intlayer/core` jest multiplatformowy i jest używany przez inne pakiety do interpretacji słowników.

  </Tab>
  <Tab label="@intlayer/cli" value="cli">

Pakiet `@intlayer/cli` jest pakietem NPM, który służy do deklarowania skryptów związanych z interfejsami wiersza poleceń Intlayer. Zapewnia jednolitość wszystkich poleceń CLI Intlayer. Ten pakiet jest szczególnie wykorzystywany przez pakiety [intlayer-cli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer-cli/exports.md) oraz [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/exports.md).

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

Pakiet `@intlayer/engine` służy do monitorowania plików z zawartością i regenerowania zmodyfikowanego słownika przy każdej zmianie.

  </Tab>
  <Tab label="@intlayer/dictionaries-entry" value="dictionaries-entry">

Pakiet `@intlayer/dictionaries-entry` zwraca ścieżkę wejściową słowników Intlayer: połączone słowniki z jego katalogu głównego oraz niescalone, zdalne, dynamiczne i fetch ze ścieżek podrzędnych `/unmerged`, `/remote`, `/dynamic` i `/fetch`. Ponieważ przeszukiwanie systemu plików z poziomu przeglądarki jest niemożliwe, używanie bundlerów takich jak Webpack czy Rollup do pobrania ścieżki wejściowej słowników również nie jest możliwe. Pakiet i jego ścieżki podrzędne zostały zaprojektowane do aliasowania, co pozwala na optymalizację bundlowania w różnych bundlerach, takich jak Vite, Webpack i Turbopack.

  </Tab>
  <Tab label="@intlayer/config" value="config">

Pakiet `@intlayer/config` służy do konfigurowania ustawień Intlayer, takich jak dostępne języki, parametry middleware Next.js lub ustawienia zintegrowanego edytora.

  </Tab>
  <Tab label="@intlayer/types" value="types">

Pakiet `@intlayer/types` zawiera typy TypeScript współdzielone przez pakiety Intlayer.

  </Tab>
  <Tab label="@intlayer/api" value="api">

Pakiet `@intlayer/api` to SDK API do interakcji z backendem.

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

Pakiet `@intlayer/backend-contract` opisuje trasy i schematy API backendu Intlayer. Współdzielą go backend, `@intlayer/api` i dokumentacja OpenAPI.

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

Pakiet `@intlayer/editor` dostarcza narzędzia związane z edytorem słowników. Zawiera w szczególności API do interfejsu aplikacji z edytorem Intlayer oraz narzędzia do manipulacji słownikami. Ten pakiet jest wieloplatformowy.

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

Pakiet `@intlayer/design-system` udostępnia komponenty UI współdzielone przez CMS i edytor wizualny. Dostarcza też stany, konteksty i hooki React, które łączą aplikację z edytorem wizualnym, z `@intlayer/design-system/editor`.

  </Tab>
</Tabs>

### Devtools

Narzędzia dla terminala, edytora kodu, lintera i agentów AI.

<Tabs group="devtools">
  <Tab label="intlayer-cli" value="intlayer-cli">

Pakiet `intlayer-cli` może być używany do generowania słowników za pomocą polecenia `npx intlayer dictionaries build`. Jeśli `intlayer` jest już zainstalowany, CLI jest instalowany automatycznie i ten pakiet nie jest konieczny.

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

Pakiet `@intlayer/mcp` dostarcza serwer MCP (Model Context Protocol), który oferuje wsparcie IDE oparte na sztucznej inteligencji, dostosowane do ekosystemu Intlayer. Automatycznie ładuje dokumentację i integruje się z CLI Intlayer.

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

Pakiet `@intlayer/lsp` dostarcza serwer Language Server Protocol (LSP) dostosowany do Intlayer. Wprowadza funkcje IDE, takie jak Przejdź do definicji, Znajdź odwołania, podgląd po najechaniu, autouzupełnianie kluczy słownika i ostrzeżenia diagnostyczne.

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

Pakiet `eslint-plugin-intlayer` dostarcza reguły ESLint i oxlint do wykrywania nieprzetłumaczonych ciągów, sprawdzania poprawności definicji słowników i egzekwowania najlepszych praktyk i18n.

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

Pakiet `prettier-plugin-intlayer` formatuje pliki deklaracji treści: sortuje locale w `t()`, kategorie w `plural()` i warunki w `enu()`. Zobacz [wtyczkę Prettier](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/prettier.md).

  </Tab>
</Tabs>

### Pakiety rozszerzeń

Opcjonalne pakiety, które dodają funkcje do Intlayer lub optymalizują bundle.

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

Pakiet `intlayer-editor` służy do umożliwienia korzystania z edytora wizualnego. Ten pakiet, opcjonalny, może być zainstalowany w aplikacjach i będzie używany przez pakiet `react-intlayer`.
Składa się z dwóch części: serwera i klienta.

Klient zawiera elementy UI, które będą używane przez `react-intlayer`.

Serwer, oparty na Express, służy do odbierania żądań edytora wizualnego oraz zarządzania lub modyfikowania plików z zawartością.

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

Pakiet `@intlayer/ai` dostarcza funkcje SDK dla aplikacji Intlayer, umożliwiając automatyczne tłumaczenie i generowanie treści za pomocą AI.

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

Pakiet `@intlayer/analytics` dostarcza narzędzia do zbierania metryk wyświetleń treści, analityki na poziomie stron/lokalizacji i węzłów oraz obsługuje testy A/B treści.

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

Pakiet `@intlayer/babel` dostarcza narzędzia optymalizujące bundlowanie słowników dla aplikacji opartych na Vite i Webpack.

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

Pakiet `@intlayer/swc` dostarcza narzędzia optymalizujące bundlowanie słowników dla aplikacji Next.js.

  </Tab>
  <Tab label="@intlayer/vue-compiler" value="vue-compiler">

Pakiet `@intlayer/vue-compiler` pozwala kompilatorowi Intlayer i komendzie `extract` przetwarzać pliki Vue.

  </Tab>
  <Tab label="@intlayer/svelte-compiler" value="svelte-compiler">

Pakiet `@intlayer/svelte-compiler` pozwala kompilatorowi Intlayer i komendzie `extract` przetwarzać pliki Svelte.

  </Tab>
</Tabs>

### Pakiety zgodności z frameworkami

Te pakiety integrują Intlayer z bundlerem.

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

Zawiera plugin Vite do integracji Intlayer z [bundlerem Vite](https://vite.dev/guide/why.html#why-bundle-for-production), a także middleware do wykrywania preferowanego języka użytkownika, zarządzania ciasteczkami oraz obsługi przekierowań URL.

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

Pakiet `@intlayer/webpack` służy do dostarczania konfiguracji Webpack, aby aplikacja oparta na Webpack mogła współpracować z Intlayer. Pakiet ten dostarcza również wtyczkę do dodania do istniejącej aplikacji Webpack.

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

Zawiera polecenia i pluginy `react-scripts-intlayer` do integracji Intlayer z aplikacją opartą na Create React App. Te pluginy bazują na [craco](https://craco.js.org/) i zawierają dodatkową konfigurację dla bundlera [Webpack](https://webpack.js.org/).

  </Tab>
</Tabs>

### Wtyczki

Wtyczki dodaje się w polu `plugins` pliku konfiguracyjnego.

<Tabs group="plugins">
  <Tab label="@intlayer/sync-json-plugin" value="sync-json-plugin">

Pakiet `@intlayer/sync-json-plugin` synchronizuje pliki tłumaczeń JSON ze słownikami Intlayer. Zobacz [wtyczkę sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md).

  </Tab>
  <Tab label="@intlayer/sync-po-plugin" value="sync-po-plugin">

Pakiet `@intlayer/sync-po-plugin` robi to samo dla plików gettext `.po`. Zobacz [wtyczkę sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md).

  </Tab>
</Tabs>

## Rozmowa z naszą inteligentną dokumentacją

- [Zadaj pytania naszej inteligentnej dokumentacji](https://intlayer.org/doc/chat)

## Często Zadawane Pytania

<FAQ>

<Question title="Kiedy budowane są słowniki, w czasie budowy czy w czasie działania?">

W czasie budowy. Wtyczka Intlayer skanuje pliki `.content.ts`, kompiluje je w zoptymalizowane słowniki i zapisuje do folderu `.intlayer`. W środowisku deweloperskim proces ten powtarza się przy każdym zapisie pliku, dzięki czemu HMR natychmiast odzwierciedla zmiany.

</Question>
<Question title="O ile i18n zwiększa rozmiar mojego bundle'a?">

Znacznie mniej niż rozwiązania oparte na przestrzeniach nazw, ponieważ strona nigdy nie pobiera katalogu, którego nie renderuje. Znaczniki renderowane po stronie serwera rozwiązują treść na serwerze, a kompilator czasu budowy zastępuje wywołania `useIntlayer` dokładnymi wpisami, których używa komponent, dzięki czemu nieużywane klucze i nieużywane języki są usuwane. [Słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md) dzielą resztę na poszczególne języki. W porównaniu z typowymi alternatywami, Intlayer zmniejsza rozmiar bundle'a i strony nawet o 50%. Zobacz [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md) oraz [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md).

- [Słowniki dynamiczne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/index.md)
- [optymalizację bundle'a](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/index.md)

</Question>
<Question title="Czy mogę zmigrować z i18next, next-intl lub react-i18next bez przepisywania moich komponentów?">

Tak, i są dwie drogi. Możesz migrować treść stopniowo za pomocą [przewodnika migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md) lub [przewodnika migracji z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md). Możesz także zachować obecne API w całości: [adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md) udostępniają dokładnie to samo API co `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` i `Lingui`, ale zasilane słownikami Intlayer, więc zmieniają się importy, a kod komponentów pozostaje nienaruszony.

- [przewodnika migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md)
- [przewodnika migracji z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md)
- [adaptery kompatybilności](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/index.md)

</Question>
<Question title="Czy mogę zachować moje istniejące pliki tłumaczeń JSON?">

Tak. Wtyczka [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md) utrzymuje Twoje pliki `/messages/{locale}/{namespace}.json` jako źródło prawdy i generuje z nich słowniki Intlayer w obu kierunkach. Wtyczka [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md) robi to samo dla katalogów gettext, a [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md) pozwalają rozdzielić zawartość według języka zamiast grupować lokalizacje w jednym pliku.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/plugins/sync-po.md)
- [pliki per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/per_locale_file.md)

</Question>
<Question title="Czy muszę przenosić moją zawartość klucz po kluczu?">

Nie. Uruchom `npx intlayer extract`, a Intlayer odczyta Twoje pliki źródłowe, wyodrębni ciągi widoczne dla użytkownika i utworzy plik `.content` obok każdego z nich, dzięki czemu przeglądasz diff zamiast ręcznie kopiować ciągi do katalogu pojedynczo. Zobacz [polecenie extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md).

- [polecenie extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/extract.md)

W przypadku w pełni zautomatyzowanego procesu [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compiler.md) robi to samo w czasie budowania w kodzie JSX, TSX, Vue i Svelte, generując słowniki przy każdej zmianie, dzięki czemu nie ma potrzeby ręcznego zarządzania kluczami. Działa on w oparciu o analizę statyczną, więc ciągi istniejące tylko w czasie wykonywania pozostają poza jego zasięgiem i wymaga kilku adnotacji do odróżnienia tekstu dla użytkownika od logiki aplikacji.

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
<Question title="Czym jest folder .intlayer i czy powinienem go zatwierdzać w gicie?">

Jest to wygenerowany wynik: skompilowane słowniki i wygenerowane typy TypeScript. Powstaje on na podstawie Twoich plików treści, więc powinien być zignorowany w `.gitignore` i generowany na nowo w procesie CI/CD za pomocą polecenia `intlayer build`.

</Question>
<Question title="W jaki sposób określana jest aktywna lokalizacja?">

Ze źródeł wymienionych w `routing.storage`, w kolejności: prefiks adresu URL, gdy `routing.mode` go używa, następnie ciasteczko, następnie nagłówek `Accept-Language`, a na końcu domyślny język. Język wybrany jawnie przez użytkownika jest zapamiętywany, więc zostaje zachowany przy następnej wizycie. Zobacz [dokumentację konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

- [dokumentację konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

</Question>
<Question title="Jaka jest różnica między słownikami lokalnymi a zdalnymi?">

Słownik lokalny jest deklarowany w bazie kodu i kompilowany razem z aplikacją. Słownik zdalny jest zarządzany w [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_CMS.md) i rozwiązywany w czasie działania, więc może się zmieniać bez wdrożenia. Oba są odczytywane przez te same hooki, a treść zdalna wraca do deklaracji lokalnej, gdy jest niedostępna.

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_CMS.md)

</Question>
<Question title="Czy Intlayer działa bez TypeScriptu?">

Tak. Pliki zawartości można tworzyć w TypeScript, JavaScript, ESM, CommonJS lub JSON. TypeScript zapewnia jednak automatyczne typowanie i autouzupełnianie kluczy, co stanowi jedną z kluczowych zalet Intlayer.

</Question>
<Question title="Jak renderowanie po stronie serwera i po stronie klienta współdzielą tę samą treść?">

Serwer bezpośrednio rozwiązuje treść komponentów renderowanych na serwerze, więc żaden słownik nie jest dla nich przesyłany do klienta. Komponenty klienckie otrzymują wyłącznie słowniki dla tych elementów, które wymagają interaktywności w przeglądarce.

</Question>
<Question title="W jaki sposób Intlayer unika błędów hydratacji (hydration mismatch) związanych z językiem?">

Lokalizacja jest ustalana jednokrotnie na serwerze i przekazywana do providera kontekstu klienta, zamiast ponownego jej wykrywania w przeglądarce, co gwarantuje identyczny stan HTML serwera i klienta.

</Question>
<Question title="Czy mogę używać Intlayer bez globalnego providera?">

Tak. `getIntlayer` i `getDictionary` to zwykłe funkcje, które nie potrzebują żadnego providera, a `useIntlayer` również działa poza nim. Gdy nie przekazano locale, rozwiązują na serwerze locale bieżącego żądania (przez middleware Intlayer dla Express, Fastify, Hono, AdonisJS, Elysia, Remix i Astro lub `IntlayerProvider` w React Server Components), następnie locale zapisane w przeglądarce przez Twój przełącznik języka, a na końcu `defaultLocale`. Z `await` funkcja `getIntlayer` może też poczekać na locale żądania, gdy da się je odczytać tylko asynchronicznie, jak `headers()` i `cookies()` w Next.js. Każde żądanie rozwiązuje własne cookies i nagłówki, więc równocześni użytkownicy nigdy nie współdzielą locale. Zobacz [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/getIntlayer.md).

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/packages/intlayer/getIntlayer.md)

Różnica dotyczy reaktywności i kosztu renderowania, a nie treści:

- **Z providerem** locale żyje w stanie frameworka. Każde `useIntlayer` je subskrybuje, więc zmiana locale ponownie renderuje komponenty na miejscu, bez przeładowania. Na stronie renderowanej na serwerze provider przekazuje klientowi locale wyrenderowane przez serwer, więc markup zawsze się zgadza. Kosztem jest kod providera w bundlu i ponowne renderowanie jego konsumentów przy każdej zmianie.
- **Bez providera** odczyt to memoizowane wywołanie funkcji: bez odczytu kontekstu, bez subskrypcji, a dla tego samego `key + locale` zwracany jest ten sam obiekt. Przy zmianie locale nic nie jest ponownie renderowane: nowe locale pojawia się przy następnym wywołaniu, zwykle po nawigacji lub przeładowaniu. Zapisane locale jest odczytywane raz i cache'owane do następnej zmiany, co dodaje około 100 bajtów (gzip) do bundla, który już zawiera Intlayer. Kompromis dotyczy stron renderowanych na serwerze poza jakąkolwiek integracją żądań: serwer renderuje `defaultLocale`, a przeglądarka odczytuje zapisane, co może spowodować hydration mismatch.

Zostaw provider w interaktywnych aplikacjach, które zmieniają locale na miejscu lub renderują na serwerze. Zrezygnuj z niego w backendach, skryptach, stronach statycznych, których locale pochodzi z URL (przekaż je jawnie), lub w kodzie, który odczytuje treść tylko raz.

</Question>
<Question title="Czy muszę przebudowywać aplikację po dodaniu tłumaczenia?">

W środowisku deweloperskim nie: wtyczka obserwuje pliki z treścią i przebudowuje zmienione słowniki przy zapisie. Na produkcji słowniki są częścią builda, chyba że treść jest zdalna - wtedy [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_CMS.md) i [synchronizacja na żywo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/live.md) wprowadzają zmianę bez wdrożenia.

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_CMS.md)
- [synchronizacja na żywo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/live.md)

</Question>

</FAQ>
