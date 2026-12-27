---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migracja z Lingui do Intlayer"
description: "Przenieś aplikację React z Lingui do Intlayer krok po kroku. Makra Lingui, useLingui i <Trans> działają dalej dzięki compat adapterowi @intlayer/lingui."
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Konfiguracja makr za pomocą `@rolldown/plugin-babel` dla `@vitejs/plugin-react` 6. Pliki komunikatów odczytywane regułą treści zamiast pluginu `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migracja z Lingui do Intlayer

## Dlaczego warto przejść z Lingui na Intlayer?

<AccordionGroup>
<Accordion header="Rozmiar bundla">

Lingui ładuje jeden skompilowany katalog na locale, zawierający wszystkie komunikaty aplikacji. Intlayer dzieli treść na słowniki i dostarcza tylko to, czego używa dana strona.

W statycznym buildzie TanStack Start (React) strona z `react-intlayer` pobiera **135,0 KB** JavaScriptu po gzip, a z Lingui 181,6 KB. Gdy treść jest podzielona na strony i locale, strona z Lingui jest lżejsza: 121,8 KB wobec 127,8 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)).

</Accordion>
<Accordion header="Łatwość utrzymania">

Słowniki Intlayer są **w pełni typowane** i mogą leżeć obok komponentów, które z nich korzystają. Nie trzeba pamiętać o kroku `compile`: słowniki buduje plugin bundlera, a pliki `.content.ts` nie wymagają też `extract`.

</Accordion>
<Accordion header="Agent AI">

Treść obok komponentów **zmniejsza potrzebny kontekst** dla LLM. Intlayer udostępnia **CLI** do wykrywania brakujących tłumaczeń, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**, **[serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)** oraz **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**.

</Accordion>
<Accordion header="Automatyzacja">

Tłumacz brakujące komunikaty w pipeline CI/CD za pomocą wybranego LLM albo w tle przez [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md).

</Accordion>
<Accordion header="Skalowanie z osobami nietechnicznymi">

Intlayer udostępnia self-hosted **[edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)** i **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)**, dzięki którym tłumacze i copywriterzy edytują treść w czasie rzeczywistym.

</Accordion>
</AccordionGroup>

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj [historię i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md).

## Strategie migracji

1. **Compat adapter (zalecany dla istniejących aplikacji)**: zainstaluj `@intlayer/lingui`. Udostępnia to samo API co `@lingui/core` i `@lingui/react` (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`) i serwuje komunikaty ze słowników Intlayer. Twoje makra (`` t`…` ``, `<Trans>`, `msg`, `plural`) kompilują się dokładnie tak jak wcześniej.
2. **Pełna migracja**: stopniowo zastępuj wywołania Lingui przez `useIntlayer` i pliki `.content.ts` obok komponentów.

## Spis treści

<TOC/>

## Szybka migracja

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

Wykrywa Lingui i podłącza za nią Intlayer, bez zmieniania Twoich komponentów:

- instaluje Intlayer i adapter `@intlayer/lingui`
- przenosi Lingui do `devDependencies`, ponieważ adapter zajmuje jej miejsce w bundlu
- tworzy `intlayer.config.ts` z [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazującą na istniejące pliki komunikatów
- przekierowuje import pluginu Vite od Lingui na `@intlayer/lingui/plugin`
- nie zmienia Twoich tras, providerów ani layoutów

Z flagą `--interactive` możesz też dodać opcjonalne narzędzia: tłumaczenie przez AI, workflowy GitHub Actions, skille dla agentów, serwer MCP, rozszerzenie VS Code i Studio.

> Agenci AI i joby CI nie mogą odpowiadać na pytania w terminalu: uruchom `npx intlayer init` bez `--interactive`.

Polecenie pomija to, co już jest skonfigurowane, więc można je bezpiecznie uruchomić ponownie. Wszystkie opcje i podpolecenia znajdziesz w [dokumentacji polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md).

- [Dokumentacja polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)

Jeśli uruchomiono `init`, kroki od 2 do 4 są już wykonane: sprawdź wygenerowane pliki, aby dokończyć szybką migrację.

</Step>
<Step number={2} title="Instalacja pakietów Intlayer">

Zainstaluj pakiety Intlayer i adapter zgodności:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> Pozostaw zainstalowane `@lingui/core`, `@lingui/react` (≥ 6.3) i plugin makr (`@lingui/babel-plugin-lingui-macro` lub `@lingui/swc-plugin`). Makra nadal działają, a packages Lingui dostarczają typy TypeScript.

</Step>
<Step number={3} title="Konfiguracja Intlayer">

Intlayer odczytuje katalogi Lingui jako źródło prawdy. Przy domyślnym układzie Lingui (`src/locales/{locale}/messages.po`) skieruj na nie regułę treści:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="Użycie katalogów JSON">

Z `@lingui/format-json` skieruj regułę na pliki JSON:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> Używaj jawnych id komunikatów (`t({ id: "hero.title", message: "Welcome" })` lub `<Trans id="hero.title">`). Id generowane z tekstu źródłowego nie są rozwiązywane w katalogach.

</Step>
<Step number={4} title="Zastąpienie pluginu Vite od Lingui">

Zamień `@lingui/vite-plugin` na `@intlayer/lingui/plugin`. Nazwa pozostaje `lingui()`: plugin uruchamia build Intlayer i tworzy aliasy `@lingui/core` i `@lingui/react` na `@intlayer/lingui`, bez zmian w plikach źródłowych.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> Zostaw plugin makr w pluginie React (Babel lub `@lingui/swc-plugin`), aby makra były kompilowane do wywołań `i18n._()`, zanim Intlayer je rozwiąże.

`@vitejs/plugin-react` 6 (Vite 8) nie ma opcji `babel`. Zamiast tego uruchom plugin makr przez `@rolldown/plugin-babel`:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> Plugin makr odczytuje `lingui.config.js` i bez niego kończy się błędem: zachowaj ten plik, nawet jeśli `lingui compile` nie jest już potrzebne.

</Step>
</Steps>

Twoje komponenty działają dalej bez zmian:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

Zmiana locale nadal odbywa się przez `i18n.activate(locale)`, które aktualizuje każdego konsumenta `useLingui()`.

## Pełna migracja

<Steps>
<Step number={5} title="Usunięcie ładowania katalogów w runtime" isOptional={true}>

Komunikaty pochodzą teraz ze słowników Intlayer kompilowanych podczas buildu. Wywołania `i18n.load()` / `i18n.loadAndActivate()` służą tylko jako fallback, a `i18n.load()` wyświetla ostrzeżenie w trybie deweloperskim. Zastąp je przez `i18n.activate(locale)` i usuń krok `lingui compile`. Zachowaj `lingui extract`, aby zbierać nowe id komunikatów.

</Step>
<Step number={6} title="Jawna zmiana nazw importów (opcjonalnie)" isOptional={true}>

Plugin Vite już obsługuje aliasy. Aby zależność była jawna:

| Przed                                              | Po                                                    |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="Przeniesienie treści do plików .content.ts" isOptional={true}>

Nowe komponenty mogą używać natywnej treści Intlayer obok istniejących wywołań Lingui:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

</Step>
<Step number={8} title="Włączenie tłumaczenia przez AI" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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

Uzupełnione tłumaczenia są zapisywane z powrotem w Twoich katalogach Lingui. Konfigurację AI opisuje [dokumentacja CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md).

</Step>
</Steps>

## Co możesz usunąć po migracji

| Plik / wzorzec                                 | Dlaczego nie jest już potrzebny                           |
| ---------------------------------------------- | --------------------------------------------------------- |
| `i18n.load()` / dynamiczne importy katalogów   | Słowniki kompiluje i ładuje Intlayer.                     |
| `lingui compile` i skompilowane katalogi `.js` | Intlayer buduje słowniki bezpośrednio z Twoich katalogów. |
| `@lingui/vite-plugin`                          | Zastąpiony przez `lingui()` z `@intlayer/lingui/plugin`.  |

## Konfiguracja TypeScript

Dodaj wygenerowane typy do `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Konfiguracja Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Często Zadawane Pytania

<FAQ>

<Question title="Dlaczego po migracji na Intlayer komunikaty Lingui pokazują tekst źródłowy?">

Najczęściej komunikat nie ma jawnego id. Id, które Lingui generuje z tekstu źródłowego, nie są rozwiązywane względem katalogów, więc adapter sięga po komunikat źródłowy. Zapisz `t({ id: "hero.title", message: "Welcome" })` lub `<Trans id="hero.title">`, a potem uruchom `lingui extract`, aby zaktualizować katalogi.

</Question>

<Question title="Czy po migracji nadal potrzebuję lingui extract i lingui compile?">

Zostaw `lingui extract`: nadal zbiera nowe id komunikatów do katalogów. Usuń `lingui compile`, bo Intlayer buduje słowniki bezpośrednio z katalogów PO lub JSON. Zachowaj też `lingui.config.js` i plugin makr, ponieważ makra nadal muszą się kompilować do wywołań `i18n._()`.

</Question>

<Question title="Jak używać @intlayer/lingui z Vite 8 i @vitejs/plugin-react 6?">

Wersja 6 `@vitejs/plugin-react` usunęła opcję `babel`, więc uruchom plugin makr Lingui przez `@rolldown/plugin-babel` i dodaj po nim `lingui()` z `@intlayer/lingui/plugin`:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Compat adapter dla Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/lingui.md)
- [Reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md)
- [Intlayer z Vite i React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)
- [Edytor wizualny Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
