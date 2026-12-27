---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migracja z react-i18next do Intlayer"
description: "Przenieś aplikację React lub Next.js z react-i18next do Intlayer krok po kroku, zaczynając od adapterów zgodności, aby niczego nie zepsuć."
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Pliki komunikatów odczytywane regułą treści zamiast pluginu `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migracja z react-i18next / i18next do Intlayer

## Dlaczego migrować z react-i18next / i18next do Intlayer?

<AccordionGroup>
<Accordion header="Rozmiar bundle">

Ładuj tylko treść potrzebną danej stronie, a nie całe pliki JSON. W statycznym buildzie TanStack Start (React) biblioteka `react-intlayer` waży **4,8 KiB** po gzip, wobec 20,0 KiB dla `react-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)).

![Rozmiar biblioteki na TanStack Start (React), gzip: 4,8 KiB dla react-intlayer, 3,7 dla lingui, 13,0 dla use-intl i 20,0 dla react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

Istnieją dwie komplementarne strategie migracji z `react-i18next` / `i18next` do Intlayer:

1. **Adapter compat (rekomendowany dla istniejących aplikacji)**: Zainstaluj `@intlayer/react-i18next` (dla komponentów React) i/lub `@intlayer/i18next` (dla instancji `i18n`). Te pakiety ujawniają **dokładnie ten sam API** co `react-i18next` / `i18next`, ale delegują całą pracę tłumaczenia do Intlayer za kulisami. Zachowujesz istniejące `useTranslation`, `Trans`, `withTranslation`, `i18next.t()`, jedyną zmianą jest ścieżka importu.

2. **Pełna migracja**: Stopniowo zastępuj API `react-i18next` natywnymi hakami Intlayer (`useIntlayer`, `IntlayerProvider`) i umieszczaj zawartość w plikach `.content.ts` obok komponentów.

Ten przewodnik obejmuje **Strategię 1** najpierw (adapter compat drop-in), a następnie przechodzi przez opcjonalną pełną migrację.

## Spis treści

<TOC/>

## Szybka migracja

Poniższe kroki to minimum wymagane, aby uruchomić istniejącą aplikację `react-i18next` na Intlayer bez żadnych zmian w kodzie.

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

Wykrywa `react-i18next` i podłącza za nią Intlayer, bez zmieniania Twoich komponentów:

- instaluje Intlayer oraz adaptery `@intlayer/react-i18next` i `@intlayer/i18next`
- przenosi `react-i18next` do `devDependencies`, ponieważ adapter zajmuje jej miejsce w bundlu
- tworzy `intlayer.config.ts` z [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazującą na istniejące pliki komunikatów
- dodaje plugin adaptera do `vite.config.ts` lub `next.config.ts`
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> Pozostaw `react-i18next` i `i18next` zainstalowane: adaptery deklarują je jako peer dependencies i korzystają z ich typów (`devDependencies` wystarczy).

</Step>
<Step number={3} title="Konfiguracja Intlayer">

Polecenie `intlayer init` tworzy początkowy plik `intlayer.config.ts`. Zaktualizuj go, aby odpowiadał istniejącym locale, i skieruj regułę treści na swoje pliki komunikatów:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Dodaj wszystkie twoje istniejące lokalizacje tutaj
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // pasuje do składni placeholderów react-i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** mapuje locale na ścieżkę jego pliku JSON od katalogu głównego projektu. Intlayer obserwuje te pliki podczas developmentu. Opcja `format: 'i18next'` zapewnia poprawne parsowanie placeholderów takich jak `{{name}}`.

</Step>
<Step number={4} title="Dodaj wtyczkę Intlayer do twojego bundlera">

Opakuj istniejącą konfigurację bundlera wtyczką kompatybilności. Kompiluje rdzeń wtyczki Intlayer, podłącza obserwowanie treści i, co krityczne, **wstrzykuje aliasy modułów**, aby twoje istniejące wywołania `import … from 'react-i18next'` (i `'i18next'`) były przezroczyście przekierowywane do `@intlayer/react-i18next` / `@intlayer/i18next` w czasie budowania. Żadne zmiany pliku źródłowego nie są potrzebne.

**Dla Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` opakuje wtyczkę `intlayer()` z `vite-intlayer` i dodaje aliasy `react-i18next` / `i18next`. Użycie zwykłej wtyczki `intlayer()` z `vite-intlayer` kompiluje słowniki, ale **nie** dodaje tych aliasów, musiałbyś wtedy ręcznie zmienić nazwy importów na `@intlayer/*` (patrz Krok 5).

**Dla Next.js:**

Jeśli używasz `next-i18next` (integracja Pages Router), zainstaluj `@intlayer/next-i18next` i `next-intlayer`:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

Następnie dodaj wtyczkę kompatybilności do twojego `next.config.ts` (wstrzykuje aliasy `next-i18next` / `react-i18next` / `i18next`):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* twoje opcje */};

export default withIntlayer(nextConfig);
```

> **Nie potrzebujesz już `i18next.init()` ani ręcznego bootstrappingu providera.** Intlayer kompiluje wszystkie słowniki w **czasie budowania**, więc nie ma kroku ładowania w czasie wykonania. Aliasowany provider obsługuje inicjalizację za ciebie.

</Step>

</Steps>

To wszystko w kwestii szybkiej migracji. Twoja aplikacja teraz działa na Intlayer, zachowując każdy import i API `react-i18next`.

> **Typowane klucze tłumaczeń.** Po skompilowaniu słowników zaimportuj `useTranslation` z `@intlayer/react-i18next` oraz swoją instancję i18next (dla `getFixedT`) z `@intlayer/i18next` (patrz krok 5), aby były typowane na podstawie Twojej treści: IDE podpowiada klucze, a błędne ścieżki to błędy TypeScript podczas builda. Niezmienione importy z `react-i18next` / `i18next` zachowują typy oryginalnej biblioteki. Żadna inna konfiguracja nie jest potrzebna.
>
> ```tsx
> // 'about' to zarejestrowany klucz słownika → t() akceptuje tylko prawidłowe ścieżki z kropkami
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ auto-uzupełniane
> t("does.not.exist"); // ✗ błąd TypeScript
>
> // Po stronie serwera (instancja i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ wpisane
> ```

## Kompletna migracja

Poniższe kroki są opcjonalne i mogą być wykonywane stopniowo. Odblokowują pełny zestaw funkcji Intlayer: edytor wizualny, Intlayer Studio, pliki treści z typami, tłumaczenie wspomagane przez AI i wiele więcej.

<Steps>
<Step number={5} title="Jawne zmieniane nazw importów (opcjonalnie)" isOptional={true}>

Wtyczki Intlayer już obsługują aliasowanie na poziomie bundlera. Jeśli wolisz uczynić zależność jawną w plikach źródłowych, możesz ręcznie zmienić nazwy importów:

| Przed                                              | Po                                                           |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Dla Next.js (`next-i18next`):

| Przed                                                                          | Po                                                                |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

</Step>
<Step number={6} title="Włącz automatyzację tłumaczenia wspomaganą przez AI" isOptional={true}>

Gdy Intlayer jest podłączony, użyj jego CLI, aby automatycznie wypełnić brakujące tłumaczenia:

```bash packageManager="npm"
# Test brakujących tłumaczeń (dodaj do CI)
npx intlayer test

# Wypełnij brakujące tłumaczenia za pomocą AI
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
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> Zapoznaj się z [dokumentacją CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md), aby zapoznać się ze wszystkimi dostępnymi opcjami.

- [dokumentacją CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)

</Step>

</Steps>

## Co możesz usunąć po migracji

Po umieszczeniu adapterów kompatybilności można usunąć następujący boilerplate `react-i18next` / `i18next`:

| Plik / pattern                           | Dlaczego już nie jest potrzebny                                                                                                          |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` calls                   | Provider Intlayer inicjalizuje wszystko automatycznie; nie ma kroku ładowania podczas wykonywania.                                       |
| `I18nextProvider` / `initReactI18next`   | Plugin Intlayer obsługuje wstrzyknięcie i bootstrap pod maską.                                                                           |
| JSON language bundles (`locales/*.json`) | Paczki JSON są potrzebne tylko tak długo, jak reguła treści je odczytuje. Po migracji do plików `.content.ts` możesz usunąć folder JSON. |

Co więcej, Intlayer **wykrywa każdy plik `.content.ts` i `.content.json`** w Twojej codebase (w dowolnym miejscu projektu, poza `node_modules` i wynikami builda). Umieść `my-component.content.ts` obok `MyComponent.tsx`, a zostanie uwzględniony podczas builda: bez konfiguracji, importów, rejestracji i centralnego indeksu.

## Konfiguracja TypeScript

Intlayer używa module augmentation, aby zapewnić pełny intellisense TypeScript dla Twoich kluczy tłumaczenia. Upewnij się, że Twój plik `tsconfig.json` zawiera automatycznie wygenerowane typy:

```json5 fileName="tsconfig.json"
{
  // ... Twoje istniejące konfiguracje TypeScript
  "include": [
    // ... Twoje istniejące konfiguracje TypeScript
    ".intlayer/**/*.ts", // Dołącz automatycznie wygenerowane typy
  ],
}
```

## Konfiguracja Git

Dodaj wygenerowany przez Intlayer katalog do `.gitignore`:

```plaintext fileName=".gitignore"
# Ignoruj pliki wygenerowane przez Intlayer
.intlayer
```

## Często Zadawane Pytania

<FAQ>

<Question title="Jak ładować tłumaczenia leniwie po migracji z react-i18next?">

Nie potrzebujesz już `i18next-http-backend`, a `loadNamespaces()` w adapterze nic nie robi. Intlayer dzieli treść na słowniki w czasie budowania. Aby ładować każde locale na żądanie, ustaw `dictionary.importMode` na `'dynamic'` w `intlayer.config.ts`. Tryb dynamiczny opiera się na Suspense, więc wokół przetłumaczonych komponentów zachowaj granicę `<Suspense>`.

</Question>

<Question title="Czy mogę używać useIntlayer i useTranslation z react-i18next w tej samej aplikacji?">

Tak. Po wdrożeniu adaptera oba hooki czytają słowniki Intlayer, więc możesz migrować po jednym komponencie. Istniejące komponenty zachowują `useTranslation`, a nowe deklarują plik `.content.ts` i wywołują `useIntlayer` z `react-intlayer`. Gdy przenosisz przestrzeń nazw, usuń jej wpisy JSON, aby każdy klucz deklarowało jedno źródło.

</Question>

<Question title="Czy tłumaczenie AI nadpisze moje istniejące pliki JSON z react-i18next?">

`intlayer fill` domyślnie działa w trybie `complete`: dodaje to, czego brakuje, i zostawia istniejące tłumaczenia bez zmian. Zapisuje do Twoich plików JSON i zachowuje kolejność kluczy, zagnieżdżenie i wcięcia. `--mode review` sprawdza też istniejące klucze. Zobacz [polecenie `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/fill.md).

</Question>

</FAQ>

## Idź dalej

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Intlayer with React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)
