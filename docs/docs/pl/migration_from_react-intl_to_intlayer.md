---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migracja z react-intl (FormatJS) do Intlayer"
description: "Przenieś aplikację React z react-intl do Intlayer krok po kroku. useIntl, FormattedMessage i wszystkie komponenty Formatted* działają dalej dzięki compat adapterowi @intlayer/react-intl."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Pliki komunikatów odczytywane regułą treści zamiast pluginu `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migracja z react-intl (FormatJS) do Intlayer

## Dlaczego warto przejść z react-intl na Intlayer?

<AccordionGroup>
<Accordion header="Rozmiar bundla">

W react-intl wszystkie komunikaty danego locale są przekazywane do `IntlProvider`, więc każda strona niesie cały katalog. Intlayer ładuje tylko treść potrzebną danej stronie. W aplikacji TanStack Start (React) z 10 stronami i 10 językami, w trybie statycznym, strona pobiera **135,0 KB** JavaScriptu (gzip) z `react-intlayer`, wobec 196,7 KB z `react-intl` i 117,3 KB bez biblioteki i18n. Przy treści podzielonej na strony i języki różnica maleje do 127,8 wobec 132,9 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/tanstack.md)). Te liczby dotyczą natywnego API `react-intlayer` (krok 7). Adapter `@intlayer/react-intl` nie był mierzony, a zmierzone adaptery innych bibliotek (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) nie osiągają tych wartości.

![JavaScript pobierany na stronę w 13 konfiguracjach i18n dla TanStack Start, static i scoped dynamic: od 120,8 KB z lingo.dev do 199,3 KB z @intlayer/use-intl, wobec 117,3 KB bez i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Łatwość utrzymania">

Id wiadomości są **typowane** na podstawie Twoich słowników, gdy importujesz z `@intlayer/react-intl` (krok 6): nieprawidłowe id nie przechodzi sprawdzania typów. Treść może leżeć obok komponentów, które jej używają.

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

1. **Compat adapter (zalecany dla istniejących aplikacji)**: zainstaluj `@intlayer/react-intl`. Udostępnia to samo API co `react-intl` (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) i serwuje komunikaty ze słowników Intlayer. ICU MessageFormat, liczby mnogie, select i tagi rich text działają jak wcześniej.
2. **Pełna migracja**: stopniowo zastępuj wywołania react-intl przez `useIntlayer` i pliki `.content.ts` obok komponentów.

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

Wykrywa `react-intl` i podłącza za nią Intlayer, bez zmieniania Twoich komponentów:

- instaluje Intlayer i adapter `@intlayer/react-intl`
- przenosi `react-intl` do `devDependencies`, ponieważ adapter zajmuje jej miejsce w bundlu
- tworzy `intlayer.config.ts` z [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazującą na istniejące pliki komunikatów
- dodaje `reactIntl()` do `vite.config.ts`
- nie zmienia Twoich tras, providerów ani layoutów

Z flagą `--interactive` możesz też dodać opcjonalne narzędzia: tłumaczenie przez AI, workflowy GitHub Actions, skille dla agentów, serwer MCP, rozszerzenie VS Code i Studio.

> Agenci AI i joby CI nie mogą odpowiadać na pytania w terminalu: uruchom `npx intlayer init` bez `--interactive`.

Polecenie pomija to, co już jest skonfigurowane, więc można je bezpiecznie uruchomić ponownie. Wszystkie opcje i podpolecenia znajdziesz w [dokumentacji polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md).

- [Dokumentacja polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)

Jeśli uruchomiono `init`, kroki od 2 do 4 są już wykonane: sprawdź wygenerowane pliki, a potem przejdź do kroku 5.

</Step>
<Step number={2} title="Instalacja pakietów Intlayer">

Zainstaluj pakiety Intlayer i adapter zgodności:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> Pozostaw `react-intl` zainstalowane: adapter deklaruje je jako peer dependency i korzysta z jego typów (`devDependencies` wystarczy).

</Step>
<Step number={3} title="Konfiguracja Intlayer">

Skieruj regułę treści na istniejące pliki komunikatów. Katalogi react-intl to płaskie mapy z identyfikatorami z kropkami:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → słownik `home`, klucz `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> Pierwszy segment każdego id (`home`) staje się słownikiem Intlayer, więc każda strona ładuje tylko słowniki, których używa. Gdy Intlayer zapisuje tłumaczenia z powrotem, plik zachowuje płaską strukturę.

</Step>
<Step number={4} title="Dodanie pluginu Vite">

`reactIntl()` uruchamia build Intlayer i tworzy alias `react-intl` na `@intlayer/react-intl`, bez zmian w plikach źródłowych.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> Używasz innego bundlera? Zmień importy na `@intlayer/react-intl` (patrz krok 6) i użyj pluginu Intlayer dla swojego bundlera, na przykład `withIntlayer` z `next-intlayer/server` dla Next.js.

</Step>
<Step number={5} title="Przestań przekazywać komunikaty do IntlProvider">

`IntlProvider` działa dalej, ale komunikaty ładuje teraz Intlayer. Usuń prop `messages` i import katalogu:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> Jeśli `messages` nadal jest przekazywany, zostanie zignorowany, a w trybie deweloperskim pojawi się ostrzeżenie.

</Step>
</Steps>

Twoje komponenty działają dalej bez zmian (o typowanych id mowa w kroku 6):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## Pełna migracja

<Steps>
<Step number={6} title="Jawna zmiana nazw importów (opcjonalnie)" isOptional={true}>

Plugin Vite już obsługuje aliasy. Zmień nazwy importów, aby zależność była jawna, a id wiadomości typowane na podstawie Twoich słowników:

| Przed                                           | Po                                                        |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="Przeniesienie treści do plików .content.ts" isOptional={true}>

Nowe komponenty mogą używać natywnej treści Intlayer obok istniejących wywołań react-intl:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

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

Uzupełnione tłumaczenia są zapisywane z powrotem w Twoich plikach JSON. Konfigurację AI opisuje [dokumentacja CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md).

</Step>
</Steps>

## Co możesz usunąć po migracji

| Plik / wzorzec                               | Dlaczego nie jest już potrzebny                                    |
| -------------------------------------------- | ------------------------------------------------------------------ |
| Prop `messages` i ładowanie katalogu         | Słowniki kompiluje i ładuje Intlayer.                              |
| Krok `formatjs compile`                      | Intlayer parsuje komunikaty ICU bezpośrednio z plików JSON.        |
| Generowanie id przez `babel-plugin-formatjs` | Używaj jawnych id z kropkami, aby każde id odpowiadało słownikowi. |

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

<Question title="Dlaczego po migracji na Intlayer brakuje komunikatów react-intl?">

Sprawdź id komunikatów. Pierwszy segment id przed kropką nazywa słownik, więc `home.title` czyta `title` w `home`. Id generowane przez `babel-plugin-formatjs` to hashe, które nie pasują do żadnego wpisu w katalogach. Nadaj każdemu komunikatowi jawne id z kropką. Brakujący komunikat spada na `defaultMessage`, a potem na id.

</Question>

<Question title="Czy mogę migrować z react-intl w projekcie Next.js lub Webpack?">

Tak, z jednym dodatkowym krokiem. `reactIntl()` obejmuje tylko Vite, więc w innych przypadkach zmień importy z `react-intl` na `@intlayer/react-intl` i dodaj plugin Intlayer swojego bundlera, aby budował słowniki, np. `withIntlayer` z `next-intlayer/server` dla Next.js.

</Question>

<Question title="Czy po migracji z react-intl zostawić IntlProvider?">

Tak. `IntlProvider` nadal dostarcza komponentom locale i ustawienia formatowania, więc przekazuj dalej `locale` i `defaultLocale`. Znika tylko prop `messages`: Intlayer ładuje komunikaty ze swoich słowników, ignoruje ten prop i ostrzega w trybie developerskim. Możesz potem usunąć kod importujący po jednym katalogu na locale.

</Question>

</FAQ>

## Go Further

- [Compat adapter dla react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-intl.md)
- [Reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md)
- [Intlayer z Vite i React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+react.md)
- [Migracja z react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_react-i18next_to_intlayer.md)
- [Edytor wizualny Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
