---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Kompletny przewodnik po tłumaczeniu swojej aplikacji"
description: "Konfiguracja Intlayer w Storybook: wielojęzyczne dekoratory historii i zmiana locale z tą samą typowaną treścią co w aplikacji."
keywords:
  - Internacjonalizacja
  - Dokumentacja
  - Intlayer
  - Storybook
  - React
  - i18n
  - TypeScript
  - Vite
  - Webpack
slugs:
  - doc
  - storybook
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Reguły treści zamiast `contentDir` i `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aktualizacja użycia API useIntlayer w Solid do bezpośredniego dostępu do właściwości"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer z Storybook

## Spis treści

<TOC/>

## Dlaczego Intlayer zamiast alternatyw?

W porównaniu z `storybook-react-i18next` lub `i18next` Intlayer ma wbudowane następujące optymalizacje:

<AccordionGroup>
<Accordion header="Pełne pokrycie Storybook">

**Wielojęzyczne dekoratory historii**, **przełączanie języka** i wszystko, czego potrzeba do skalowania internacjonalizacji (i18n) w całym systemie projektowym.

</Accordion>
<Accordion header="Rozmiar bundle'a">

Zamiast ogromnych plików JSON strony ładują tylko potrzebną treść, co pomaga **zmniejszyć rozmiary bundle'a i stron**.

</Accordion>
<Accordion header="Łatwość konserwacji">

Treść jest podzielona według funkcji, co **ułatwia utrzymanie** dużych aplikacji: powiel lub usuń folder funkcji bez przeglądania całej bazy kodu z treścią. Treść jest też **w pełni typowana**.

</Accordion>
<Accordion header="AI Agent">

Treść umieszczona obok komponentów **zmniejsza kontekst** potrzebny dużemu modelowi językowemu (LLM). **CLI** sprawdzające brakujące tłumaczenia oraz **LSP**, **MCP** i **agent skills** usprawniają pracę (DX) agentów AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)

</Accordion>
<Accordion header="Automatyzacja">

Tłumacz w swoim potoku CI/CD przy użyciu wybranego LLM, na koszt Twojego dostawcy AI. **Kompilator** automatyzuje ekstrakcję treści, a Intlayer Studio pomaga **tłumaczyć w tle**.

- [platformę internetową](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
<Accordion header="Wydajność">

Ogromne pliki JSON podłączone do komponentów mogą pogarszać wydajność i reaktywność. Intlayer optymalizuje ładowanie treści w czasie kompilacji.

</Accordion>
<Accordion header="Skalowanie z osobami nietechnicznymi">

**Samodzielnie hostowany edytor wizualny** i **Intlayer Studio** pozwalają tłumaczom, copywriterom i współpracownikom zarządzać razem z Tobą wielojęzyczną treścią w **czasie rzeczywistym**. Treść może być przechowywana lokalnie i/lub zdalnie.

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

![Edytor wizualny: tekst zaznaczony w aplikacji i jego wartości po angielsku, francusku i hiszpańsku w panelu bocznym](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Dlaczego warto używać Intlayer z Storybook?

Storybook służy do tworzenia i dokumentowania komponentów UI w izolacji. Z Intlayer możesz:

- **Podglądać każdy język** w obszarze roboczym za pomocą przełącznika na pasku narzędzi.
- **Wykrywać brakujące tłumaczenia** przed wdrożeniem na produkcję.
- **Dokumentować komponenty wielojęzyczne** typowaną treścią zamiast stringów zakodowanych na sztywno.

## Konfiguracja krok po kroku

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Instalacja zależności">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

| Pakiet           | Rola                                                          |
| ---------------- | ------------------------------------------------------------- |
| `intlayer`       | Rdzeń - konfiguracja, kompilacja treści, interfejs CLI        |
| `react-intlayer` | Powiązania React - `IntlayerProvider`, hook `useIntlayer`     |
| `vite-intlayer`  | Wtyczka Vite - monitoruje i kompiluje pliki deklaracji treści |

</Step>
<Step number={2} title="Tworzenie konfiguracji Intlayer">

Utwórz plik `intlayer.config.ts` w katalogu głównym projektu (lub pakietu systemu projektowania):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // dodaj więcej języków w razie potrzeby
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // Opcjonalnie: wyszukuj pliki *.content.ts tylko w ./src
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> Wszystkie opcje opisuje dokumentacja konfiguracji.

- [dokumentacji konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

</Step>
<Step number={3} title="Dodawanie wtyczki Vite do Storybook">

Rozszerz konfigurację Vite w Storybook o wtyczkę `intlayer()` za pomocą hooka `viteFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …pozostałe wtyczki
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },

  async viteFinal(baseConfig, { configType }) {
    const env = {
      command: configType === "DEVELOPMENT" ? "serve" : "build",
      mode: configType === "DEVELOPMENT" ? "development" : "production",
    } as const;

    const viteConfig = defineConfig(() => ({
      plugins: [
        intlayer({
          proxy: {
            ignore: (req) => req.url?.startsWith("/api"),
          },
        }),
      ],
    }));

    return mergeConfig(baseConfig, viteConfig(env));
  },
};

export default config;
```

`intlayer()` monitoruje pliki `*.content.ts` i przebudowuje słowniki po każdej zmianie.

</Step>
<Step number={4} title="Dodawanie dekoratora `IntlayerProvider` i przełącznika języków">

W pliku `preview` opakuj każdą historię w `IntlayerProvider` i dodaj przełącznik języków do paska narzędzi:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Opakuj każdą historię w IntlayerProvider
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  // Udostępnij przełącznik języków na pasku narzędzi Storybook
  globalTypes: {
    locale: {
      description: "Aktywny język",
      defaultValue: "en",
      toolbar: {
        title: "Język",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
```

> Wartości `locale` muszą odpowiadać językom zadeklarowanym w `intlayer.config.ts`.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Instalacja zależności">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install @intlayer/webpack --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add @intlayer/webpack --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add @intlayer/webpack --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add @intlayer/webpack --dev
```

</Step>
<Step number={2} title="Tworzenie konfiguracji Intlayer">

Utwórz plik `intlayer.config.ts` w katalogu głównym projektu:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

</Step>
<Step number={3} title="Konfiguracja Webpack dla Storybook">

Z builderem Webpack (np. `@storybook/react-webpack5`) dodaj wtyczkę Intlayer za pomocą `webpackFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-webpack5";
import { IntlayerPlugin } from "@intlayer/webpack";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: ["@storybook/addon-essentials"],
  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },

  webpackFinal: async (baseConfig) => {
    baseConfig.plugins = [...(baseConfig.plugins ?? []), new IntlayerPlugin()];
    return baseConfig;
  },
};

export default config;
```

</Step>
<Step number={4} title="Dodawanie dekoratora `IntlayerProvider` i przełącznika języków">

Dodaj ten sam dekorator i tę samą globalną zmienną języka w `.storybook/preview.tsx`:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  globalTypes: {
    locale: {
      description: "Aktywny język",
      defaultValue: "en",
      toolbar: {
        title: "Język",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;
```

</Step>
</Steps>
</Tab>
</Tabs>

## Deklarowanie treści

Utwórz plik `*.content.ts` obok każdego komponentu. Intlayer wykryje go podczas kompilacji.

```typescript fileName="src/components/CopyButton/CopyButton.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const copyButtonContent = {
  key: "copy-button",
  content: {
    label: t({
      en: "Copy content",
      fr: "Copier le contenu",
      es: "Copiar contenido",
    }),
  },
} satisfies Dictionary;

export default copyButtonContent;
```

> Pozostałe formaty i funkcje opisuje dokumentacja deklaracji treści.

- [dokumentacji deklaracji treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)

## Używanie `useIntlayer` w komponencie

```tsx fileName="src/components/CopyButton/index.tsx" codeFormat="typescript"
"use client";

import { type FC } from "react";
import { useIntlayer } from "react-intlayer";

type CopyButtonProps = {
  content: string;
};

export const CopyButton: FC<CopyButtonProps> = ({ content }) => {
  const { label } = useIntlayer("copy-button");

  return (
    <button
      onClick={() => navigator.clipboard.writeText(content)}
      aria-label={label.value}
      title={label.value}
    >
      Kopiuj
    </button>
  );
};
```

`useIntlayer` zwraca słownik w języku najbliższego `IntlayerProvider`. Zmiana języka na pasku narzędzi ponownie renderuje historię z tym tłumaczeniem.

## Pisanie historii dla komponentów zinternacjonalizowanych

Po dodaniu dekoratora historii nie trzeba zmieniać. Pasek narzędzi ustawia język całego obszaru roboczego:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  argTypes: {
    content: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

/** Domyślna historia - przełącz język na pasku narzędzi, aby zobaczyć tłumaczenia. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Renderuje przycisk wewnątrz bloku kodu, co jest częstym przypadkiem użycia w rzeczywistych projektach. */
export const InsideCodeBlock: Story = {
  render: (args) => (
    <div style={{ position: "relative", display: "inline-block" }}>
      <pre style={{ background: "#1e1e1e", color: "#fff", padding: "1rem" }}>
        <code>{args.content}</code>
      </pre>
      <div style={{ position: "absolute", top: 8, right: 8 }}>
        <CopyButton content={args.content} />
      </div>
    </div>
  ),
  args: {
    content: "npx intlayer init",
  },
};
```

> Historie dziedziczą globalny parametr `locale` z paska narzędzi, więc sprawdzisz każdy język bez ruszania kodu historii.

## Testowanie tłumaczeń w historiach

Użyj funkcji `play` w Storybook, aby sprawdzić przetłumaczony tekst renderowany dla danego języka:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

export const AccessibleLabel: Story = {
  args: { content: "Hello World" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    // Sprawdź, czy przycisk posiada niepustą nazwę dostępności (accessible name)
    await expect(button).toHaveAccessibleName();
    // Sprawdź, czy przycisk nie jest wyłączony
    await expect(button).not.toBeDisabled();
    // Sprawdź dostępność klawiatury
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Często Zadawane Pytania

<FAQ>

<Question title="Jak podejrzeć w Storybook języki pisane od prawej do lewej, np. arabski?">

Dodaj locale do `intlayer.config.ts` i do `items` paska narzędzi, a potem ustaw kierunek tekstu w dekoratorze przez `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Dlaczego tłumaczenia nie wyświetlają się w Storybook?">

Sprawdź, czy plugin Intlayer jest dodany w `viteFinal` lub `webpackFinal`. Potem upewnij się, że pliki `*.content.*` pasują do wzorca `content` w `intlayer.config.ts` (`/src/**` w tym przewodniku) i że każda wartość paska narzędzi to zadeklarowane locale. Stories potrzebują też dekoratora `IntlayerProvider`.

</Question>

<Question title="Czy mogę współdzielić przetłumaczoną treść między aplikacją a Storybook systemu projektowego?">

Tak. Każdy komponent trzyma treść w pliku `.content.ts` obok siebie, a Storybook czyta ją tym samym hookiem `useIntlayer` co aplikacja. Stories nie potrzebują kopii tłumaczeń: pasek narzędzi przekazuje locale do `IntlayerProvider`, a komponent renderuje się ponownie z pasującym tekstem. W monorepo umieść `intlayer.config.ts` w pakiecie systemu projektowego.

</Question>

</FAQ>

## Dodatkowe zasoby

- [Dokumentacja konfiguracji Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)
- [Dokumentacja deklaracji treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md)
- [Dokumentacja CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Dokumentacja Storybook](https://storybook.js.org/docs)
