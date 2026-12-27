---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migracja z i18next do Intlayer"
description: "Przenieś aplikację JavaScript lub TypeScript z i18next do Intlayer krok po kroku, zaczynając od adaptera @intlayer/i18next, aby niczego nie zepsuć."
keywords:
  - i18next
  - intlayer
  - migracja
  - internacjonalizacja
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Pliki komunikatów odczytywane regułą treści zamiast pluginu `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migracja z i18next do Intlayer

## Dlaczego migrować z i18next do Intlayer?

<AccordionGroup>
<Accordion header="Rozmiar bundle">

Ładuj tylko treść potrzebną danej stronie, a nie całe pliki JSON. Intlayer pomaga **zmniejszyć bundle i rozmiary stron nawet o 50%**.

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

Istnieją dwie komplementarne strategie migracji z `i18next` do Intlayer:

1. **Adapter compat (rekomendowany dla istniejących aplikacji)**: Zainstaluj `@intlayer/i18next`. Ten pakiet ujawnia **dokładnie ten sam API** co `i18next`, ale deleguje całą pracę tłumaczenia do Intlayer za kulisami. Zachowujesz istniejące `i18next.t()`, `i18next.changeLanguage()` i `createInstance()`, jedyną zmianą jest ścieżka importu i inicjalizacja.

2. **Pełna migracja**: Stopniowo zastępuj API `i18next` natywnymi narzędziami Intlayer i umieszczaj zawartość w plikach `.content.ts`.

Ten przewodnik obejmuje **Strategię 1** najpierw (adapter compat drop-in), a następnie przechodzi przez opcjonalną pełną migrację.

## Spis treści

<TOC/>

## Szybka migracja

Następujące kroki są minimalne wymagane aby uruchomić istniejącą aplikację `i18next` na Intlayer bez zmian kodu.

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

Wykrywa `i18next` i podłącza za nią Intlayer, bez zmieniania Twoich komponentów:

- instaluje Intlayer i adapter `@intlayer/i18next`
- przenosi `i18next` do `devDependencies`, ponieważ adapter zajmuje jej miejsce w bundlu
- tworzy `intlayer.config.ts` z [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazującą na istniejące pliki komunikatów
- dodaje `i18nextVitePlugin` do `vite.config.ts`
- nie zmienia Twoich tras, providerów ani layoutów

Z flagą `--interactive` możesz też dodać opcjonalne narzędzia: tłumaczenie przez AI, workflowy GitHub Actions, skille dla agentów, serwer MCP, rozszerzenie VS Code i Studio.

> Agenci AI i joby CI nie mogą odpowiadać na pytania w terminalu: uruchom `npx intlayer init` bez `--interactive`.

Polecenie pomija to, co już jest skonfigurowane, więc można je bezpiecznie uruchomić ponownie. Wszystkie opcje i podpolecenia znajdziesz w [dokumentacji polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md).

- [Dokumentacja polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)

Jeśli uruchomiono `init`, kroki od 2 do 4 są już wykonane: sprawdź wygenerowane pliki, aby dokończyć szybką migrację.

</Step>
<Step number={2} title="Instalacja pakietów Intlayer">

Zainstaluj pakiety rdzenia Intlayer i adapter compat:

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> Pozostaw `i18next` zainstalowany: adapter deklaruje go jako peer dependency i korzysta z jego typów (`devDependencies` wystarczy).

</Step>
<Step number={3} title="Skonfiguruj Intlayer">

Polecenie `intlayer init` tworzy początkowy plik `intlayer.config.ts`. Zaktualizuj go, aby odpowiadał istniejącym locale, i skieruj regułę treści na swoje pliki komunikatów:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Dodaj tutaj wszystkie istniejące lokalizacje
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // pasuje do składni placeholdera i18next: {{name}}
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
<Step number={4} title="Zaktualizuj aliasy bundlera (opcjonalnie)">

Jeśli używasz bundlera (Vite, Webpack, esbuild), możesz wstrzyknąć alias modułu, aby `import ... from 'i18next'` automatycznie rozpoznawał `@intlayer/i18next`. To eliminuje potrzebę ręcznej zmiany jakichkolwiek importów w Twoim codebase.

**Dla Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` opakowuje plugin `intlayer()` z `vite-intlayer` i dodaje
> alias `i18next` → `@intlayer/i18next` dla Ciebie. Użycie zwykłego pluginu `intlayer()`
> z `vite-intlayer` kompiluje słowniki, ale **nie** dodaje tego aliasu, musisz wtedy
> ręcznie zmienić nazwy importów na `@intlayer/i18next` (zobacz następny krok).

</Step>

</Steps>

To jest szybka migracja. Twoja aplikacja teraz działa na Intlayer, zachowując wszystkie `i18next` importy i API w niezmienionej formie.

## Pełna migracja

Poniższe kroki są opcjonalne i można je wykonywać stopniowo. Odblokowują one pełny zestaw funkcji Intlayer: edytor wizualny, Intlayer Studio, pliki zawartości z typami, automatyczne tłumaczenie oparte na AI i wiele więcej.

<Steps>
<Step number={5} title="Jawne zmiana nazwy importu (opcjonalnie)" isOptional={true}>

Jeśli wolisz uczynić zależność jawną w swoich plikach źródłowych lub jeśli nie używasz wtyczki bundlera do aliasowania importów, możesz zmienić nazwy importów ręcznie:

| Przed                                      | Po                                                   |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

Są to **drop-in replacements**, nie wymagane są żadne zmiany w sygnaturach funkcji, argumentach ani typach zwracanych.

</Step>
<Step number={6} title="Włącz automatyzację tłumaczenia opartą na AI" isOptional={true}>

Gdy Intlayer jest już skonfigurowany, użyj jego CLI do automatycznego wypełnienia brakujących tłumaczeń:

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

> Zapoznaj się z [dokumentacją CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md), aby uzyskać wszystkie dostępne opcje.

- [dokumentacją CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)

</Step>

</Steps>

## Co możesz usunąć po migracji

Po umieszczeniu adaptera kompatybilności można usunąć poniższe boilerplate'y `i18next`:

| Plik / pattern                           | Dlaczego już nie jest potrzebny                                                                                                                                                          |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` calls                   | Intlayer inicjuje wszystko automatycznie; nie ma kroku ładowania w czasie wykonania. Zachowaj wywołanie ustawiające opcje takie jak `defaultNS` czy `interpolation`: adapter je stosuje. |
| `i18next.use(...)`                       | Intlayer nie używa pluginów i18next, backendów ani detektorów języka.                                                                                                                    |
| JSON language bundles (`locales/*.json`) | Paczki JSON są potrzebne tylko tak długo, jak reguła treści je odczytuje. Po migracji do plików `.content.ts` możesz usunąć folder JSON.                                                 |

Co więcej, Intlayer **wykrywa każdy plik `.content.ts` i `.content.json`** w Twojej codebase (w dowolnym miejscu projektu, poza `node_modules` i wynikami builda). Umieść `my-component.content.ts` obok `my-component.ts`, a zostanie uwzględniony podczas builda: bez konfiguracji, importów, rejestracji i centralnego indeksu.

## Konfiguracja TypeScript

Intlayer wykorzystuje module augmentation, aby zapewnić pełną intellisense TypeScript dla twoich kluczy tłumaczeń. Upewnij się, że twój plik `tsconfig.json` zawiera auto-generowane typy:

```json5 fileName="tsconfig.json"
{
  // ... Twoje istniejące konfiguracje TypeScript
  "include": [
    // ... Twoje istniejące konfiguracje TypeScript
    ".intlayer/**/*.ts", // Załącz auto-generowane typy
  ],
}
```

## Konfiguracja Git

Dodaj wygenerowany katalog Intlayer do `.gitignore`:

```plaintext fileName=".gitignore"
# Ignoruj pliki wygenerowane przez Intlayer
.intlayer
```

## Często Zadawane Pytania

<FAQ>

<Question title="Co po migracji zastępuje i18next-browser-languagedetector i i18next-http-backend?">

Nic nie trzeba ładować przez HTTP: Intlayer kompiluje słowniki w czasie budowania. Z wykrywaniem języka jest inaczej. Instancja `@intlayer/i18next` startuje na `lng` lub na Twoim `defaultLocale` i nie uruchamia detektora. Odczytaj locale odwiedzającego samodzielnie i przekaż je do `i18next.changeLanguage()`.

</Question>

<Question title="Dlaczego resources przekazane do i18next.init() są po migracji ignorowane?">

Adapter czyta komunikaty ze skompilowanych słowników Intlayer, więc `resources` podane do `init()` lub `createInstance()` są ignorowane i wypisywane jest ostrzeżenie. Wskaż regułą treści pliki JSON, które zasilały `resources`, a potem usuń tę opcję. Resztę wywołania `init()`, np. `defaultNS` czy `interpolation`, zachowaj.

</Question>

<Question title="Jak przestrzenie nazw i18next odpowiadają słownikom Intlayer?">

Jedna przestrzeń nazw staje się jednym słownikiem, więc `t('common:title')` czyta pole `title` słownika `common`. Przy jednym pliku na przestrzeń użyj ścieżki takiej jak `./src/locales/{{locale}}/{{key}}.json`. Gdy wszystkie przestrzenie są kluczami pierwszego poziomu w jednym pliku na locale, zostaw `splitKeys: true`. Zobacz [reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md).

</Question>

<Question title="Czy mogę migrować backend Node.js z i18next bez bundlera?">

Tak. Nie ma bundlera, który aliasowałby importy, więc w plikach serwera zmień `from 'i18next'` na `from '@intlayer/i18next'` i uruchom `npx intlayer build` przed startem serwera, aby słowniki istniały. W handlerach żądań `i18next.getFixedT(locale)` ogranicza język do jednego żądania.

</Question>

</FAQ>

## Idź dalej

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
