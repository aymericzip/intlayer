---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migracja z next-i18next do Intlayer"
description: "Przenieś aplikację Next.js z next-i18next do Intlayer krok po kroku, zaczynając od adaptera @intlayer/next-i18next, aby niczego nie zepsuć."
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - migracja
  - internacjonalizacja
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Pliki komunikatów odczytywane regułą treści zamiast pluginu `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migracja z next-i18next do Intlayer

## Dlaczego migrować z next-i18next do Intlayer?

<AccordionGroup>
<Accordion header="Rozmiar bundle">

Ładuj tylko treść potrzebną danej stronie, a nie całe pliki JSON. W statycznym buildzie Next.js biblioteka `next-intlayer` waży **5,2 KiB** po gzip, wobec 21,3 KiB dla `next-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md)).

![Rozmiar bibliotek po gzip w statycznym buildzie Next.js: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Łatwość utrzymania">

Treść o ograniczonym zakresie **ułatwia utrzymanie** dużych aplikacji: duplikuj lub usuwaj folder funkcjonalności bez przeglądania całej codebase z treścią. Intlayer jest też **w pełni typowany**, co pomaga zachować poprawność treści.

Intlayer ma też **najaktywniejszy rozwój** w ekosystemie i18n: szybkie poprawki, regularnie nowe adaptery frameworków i core API dopracowywane na podstawie opinii z produkcji.

</Accordion>
<Accordion header="Agent AI">

Kolokacja treści **zmniejsza kontekst** potrzebny LLM-om. **CLI** do wykrywania brakujących tłumaczeń, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)** i **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)** poprawiają też developer experience przy pracy z agentami AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)

</Accordion>
<Accordion header="Automatyzacja">

Użyj automatyzacji do tłumaczenia w pipeline CI/CD korzystając z wybranego LLM za koszt dostawcy AI. Intlayer oferuje również **kompilator** do automatycznego wyodrębniania zawartości, a także [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md), która pomaga **tłumaczyć w tle**.

- [platforma internetowa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
<Accordion header="Wydajność">

Łączenie dużych plików JSON z komponentami może prowadzić do problemów z wydajnością i reaktywnością. Intlayer optymalizuje ładowanie zawartości w czasie budowania.

</Accordion>
<Accordion header="Skalowanie wraz z non-dev">

**Self-hostowany [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)** i **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)** pozwalają tłumaczom, copywriterom i współpracownikom zarządzać wielojęzyczną treścią w **czasie rzeczywistym**. Treść można przechowywać lokalnie, zdalnie lub w obu miejscach.

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Strategie migracji

Ponieważ `next-i18next` opakuje `react-i18next` i `i18next` za kulisami, istnieją dwie komplementarne strategie migracji do Intlayer:

1. **Adapter compat (rekomendowany dla istniejących aplikacji)**: Zainstaluj `@intlayer/next-i18next`, `@intlayer/react-i18next` i `@intlayer/i18next`. Te pakiety ujawniają **dokładnie ten sam API** co ich odpowiedniki, ale delegują całą pracę tłumaczenia do Intlayer za kulisami. Zachowujesz istniejące `useTranslation`, `appWithTranslation`, `serverSideTranslations` i routing Next.js Pages, jedyną zmianą jest inicjalizacja.

2. **Pełna migracja**: Stopniowo zastępuj API `next-i18next` natywnymi hakami Intlayer (`useIntlayer`) i umieszczaj zawartość w plikach `.content.ts` obok komponentów.

Ten przewodnik obejmuje **Strategię 1** najpierw (adapter compat drop-in), a następnie przechodzi przez opcjonalną pełną migrację.

## Spis treści

<TOC/>

## Szybka migracja

Poniższe kroki są minimalne wymagane, aby uruchomić istniejącą aplikację Next.js Pages Router w Intlayer bez zmian kodu w stronach i komponentach.

<Steps>
<Step number={1} title="Szybka konfiguracja z `intlayer init`">

Uruchom polecenie `init` w katalogu głównym projektu:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Wykrywa `next-i18next` i podłącza za nią Intlayer, bez zmieniania Twoich komponentów:

- instaluje Intlayer oraz adaptery `@intlayer/next-i18next`, `@intlayer/react-i18next` i `@intlayer/i18next`
- przenosi `next-i18next` do `devDependencies`, ponieważ adapter zajmuje jej miejsce w bundlu
- tworzy `intlayer.config.ts` z [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazującą na istniejące pliki komunikatów
- opakowuje `next.config.ts` w plugin adaptera
- nie zmienia Twoich tras, providerów ani layoutów

Z flagą `--interactive` możesz też dodać opcjonalne narzędzia: tłumaczenie przez AI, workflowy GitHub Actions, skille dla agentów, serwer MCP, rozszerzenie VS Code i Studio.

> Agenci AI i joby CI nie mogą odpowiadać na pytania w terminalu: uruchom `npx intlayer init` bez `--interactive`.

Polecenie pomija to, co już jest skonfigurowane, więc można je bezpiecznie uruchomić ponownie. Wszystkie opcje i podpolecenia znajdziesz w [dokumentacji polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md).

- [Dokumentacja polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)

Jeśli uruchomiono `init`, kroki od 2 do 4 są już wykonane: sprawdź wygenerowane pliki, aby dokończyć szybką migrację.

</Step>
<Step number={2} title="Instalacja pakietów Intlayer">

Zainstaluj pakiety rdzenia Intlayer i adaptery kompatybilności:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> Pozostaw `next-i18next`, `react-i18next` i `i18next` zainstalowane: adaptery deklarują je jako peer dependencies i korzystają z ich typów (`devDependencies` wystarczy).

</Step>
<Step number={3} title="Skonfiguruj Intlayer">

Polecenie `intlayer init` tworzy początkowy plik `intlayer.config.ts`. Zaktualizuj go, aby odpowiadał istniejącym locale, i skieruj regułę treści na pliki komunikatów `next-i18next` (zwykle w `public/locales`):

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Dodaj wszystkie istniejące lokalizacje tutaj
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // pasuje do składni placeholder i18next: {{name}}
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** mapuje locale i namespace (`key`) na ścieżkę ich pliku JSON od katalogu głównego projektu. Intlayer obserwuje te pliki podczas developmentu. Opcja `format: 'i18next'` zapewnia poprawne parsowanie placeholderów `next-i18next`.

</Step>
<Step number={4} title="Zaktualizuj konfigurację Next.js">

Opatrz istniejący `next.config.ts` (lub `.js`) funkcją `createNextI18nPlugin` z `@intlayer/next-i18next/plugin`. Ten wrapper komponuje `withIntlayer` **i** wstrzykuje aliasy `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`, dzięki czemu istniejące wywołania `import { useTranslation } from 'next-i18next'` są transparentnie przekierowane podczas budowania. Nie są wymagane żadne zmiany w plikach źródłowych.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: zachowaj wbudowany blok i18n, który routuje lokalizacje
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **Zachowaj `next-i18next.config.js`, dopóki `next.config.ts` importuje z niego blok `i18n`**: Pages Router routuje nim lokalizacje, a plugin czyta z pliku `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` i `interpolation.escapeValue`. Ładowanie słowników nie wymaga konfiguracji: Intlayer kompiluje wszystkie słowniki w **czasie budowania**.
>
> Wolisz zwykły `withIntlayer` z `next-intlayer/server`? Kompiluje twoje słowniki, ale **nie** dodaje aliasów `next-i18next` / `react-i18next` / `i18next`, musisz wówczas ręcznie zmienić importy na `@intlayer/*` (patrz krok 5).

</Step>

</Steps>

To wszystko dla szybkiej migracji. Twoja aplikacja Next.js teraz działa na Intlayer, zachowując każde wywołanie `useTranslation`, `serverSideTranslations` i `appWithTranslation`.

> **Typowane klucze tłumaczeń.** Po skompilowaniu słowników zaimportuj `useTranslation` z `@intlayer/next-i18next` oraz swoją instancję i18next (dla `getFixedT`) z `@intlayer/i18next` (patrz krok 5), aby były typowane na podstawie Twojej treści: IDE podpowiada klucze, a błędne ścieżki to błędy TypeScript podczas builda. Niezmienione importy z `next-i18next` / `react-i18next` / `i18next` zachowują typy oryginalnej biblioteki. Żadna inna konfiguracja nie jest potrzebna.
>
> ```tsx
> // Pages Router, 'about' to zarejestrowany klucz słownika
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autouzupełniane
> t("does.not.exist"); // ✗ błąd TypeScript
>
> // getStaticProps / getServerSideProps (instancja i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ typizowane
> ```

## Pełna migracja

Poniższe kroki są opcjonalne i można je wykonywać przyrostowo. Odblokowują one pełny zestaw funkcji Intlayer: edytor wizualny, Intlayer Studio, typed content files, tłumaczenie zasilane sztuczną inteligencją i wiele więcej.

<Steps>
<Step number={5} title="Explicit import renaming (opcjonalnie)" isOptional={true}>

Plugin Intlayer już obsługuje aliasing na poziomie bundlera. Jeśli wolisz uczynić zależność jawną w swoich plikach źródłowych, możesz ręcznie zmienić nazwy importów:

| Przed                                                                          | Po                                                                |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

Są to **drop-in replacements**, nie są wymagane żadne zmiany w sygnaturach funkcji, argumentach ani zwracanych typach.

</Step>
<Step number={6} title="Enable AI-Powered Translation Automation" isOptional={true}>

Po podłączeniu Intlayer, użyj jego CLI, aby automatycznie uzupełnić brakujące tłumaczenia:

```bash packageManager="npm"
# Testuj brakujące tłumaczenia (dodaj do CI)
npx intlayer test

# Uzupełnij brakujące tłumaczenia za pomocą AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Dodaj konfigurację AI do `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> Więcej informacji: [Dokumentacja Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md) zawiera wszystkie dostępne opcje.

- [Dokumentacja Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)

</Step>

</Steps>

## Co możesz usunąć po migracji

Po wdrożeniu adaptera kompatybilności, poniższy boilerplate `next-i18next` można usunąć:

| Plik / pattern                         | Dlaczego już nie jest potrzebny                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`               | Ładowanie słowników przechodzi do `intlayer.config.ts`. Zachowaj plik dla bloku routingu `i18n` lub opcji runtime, takich jak `fallbackNS`. |
| `next-i18next` z `package.json`        | Przenieś do `devDependencies`: `@intlayer/next-i18next` zajmuje jego miejsce w bundlu, ale nadal deklaruje go jako peer dependency.         |
| Pakiety JSON (`public/locales/*.json`) | Paczki JSON są potrzebne tylko tak długo, jak reguła treści je odczytuje. Po migracji do plików `.content.ts` możesz usunąć folder JSON.    |

Co więcej, Intlayer **wykrywa każdy plik `.content.ts` i `.content.json`** w Twojej codebase (w dowolnym miejscu projektu, poza `node_modules` i wynikami builda). Umieść `my-component.content.ts` obok `MyComponent.tsx`, a zostanie uwzględniony podczas builda: bez konfiguracji, importów, rejestracji i centralnego indeksu.

## Konfigurowanie TypeScript

Intlayer korzysta z augmentacji modułów (module augmentation), aby zapewnić pełne podpowiedzi IntelliSense w TypeScript dla Twoich kluczy tłumaczeń. Upewnij się, że Twój plik `tsconfig.json` uwzględnia automatycznie generowane typy:

```json5 fileName="tsconfig.json"
{
  // ... Twoje istniejące konfiguracje TypeScript
  "include": [
    // ... Twoje istniejące konfiguracje TypeScript
    ".intlayer/**/*.ts", // Dołącz auto-generowane typy
  ],
}
```

## Konfiguracja Git

Dodaj wygenerowany przez Intlayer katalog do pliku `.gitignore`:

```plaintext fileName=".gitignore"
# Ignoruj pliki wygenerowane przez Intlayer
.intlayer
```

## Często Zadawane Pytania

<FAQ>

<Question title="Czy mogę migrować z next-i18next bez przechodzenia na App Router?">

Tak. Zostaw Pages Router, `getStaticProps` i `appWithTranslation`, i opakuj `next.config.ts` w `createNextI18nPlugin()`. Adresy URL z locale pozostają takie same, bo nadal routuje je wbudowany blok `i18n` Next.js. Migracja na App Router to osobny projekt, który możesz zaplanować później.

</Question>

<Question title="Czy po migracji z next-i18next nadal potrzebuję serverSideTranslations?">

Możesz zostawić te wywołania. Wersja z adaptera nie ładuje już plików JSON: zwraca kształt propsów oczekiwany przez `appWithTranslation` i stosuje nadpisanie konfiguracji, jeśli je przekażesz. W trybie developerskim loguje, że przy Intlayer to wywołanie nie jest potrzebne. Nowe strony nie potrzebują go, aby dostać swoje słowniki.

</Question>

<Question title="Czy next-i18next.config.js nadal działa po migracji na Intlayer?">

Częściowo. Plugin odczytuje z niego `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` i `interpolation.escapeValue`, a Pages Router nadal używa jego bloku `i18n`. Ładowanie komunikatów przenosi się do `intlayer.config.ts`, więc zadeklaruj tam te same locales i wskaż regułą treści `public/locales`.

</Question>

</FAQ>

## Idź dalej

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Intlayer with Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_page_router.md)
