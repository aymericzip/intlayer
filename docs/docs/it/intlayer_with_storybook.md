---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Guida completa per tradurre la tua applicazione"
description: "Configura Intlayer in Storybook: decorator di story multilingue e cambio di locale, con gli stessi contenuti tipizzati della tua app."
keywords:
  - Internazionalizzazione
  - Documentazione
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
    changes: "Usare le regole di contenuto al posto di `contentDir` e `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aggiornare l'uso dell'API useIntlayer di Solid all'accesso diretto alle proprietà"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer con Storybook

## Sommario

<TOC/>

## Perché Intlayer rispetto alle alternative?

Rispetto a `storybook-react-i18next` o `i18next`, Intlayer include queste ottimizzazioni:

<AccordionGroup>
<Accordion header="Copertura completa di Storybook">

**Decorator per stories multilingue**, **cambio di lingua** e quanto serve per scalare l'internazionalizzazione (i18n) su un intero design system.

</Accordion>
<Accordion header="Dimensione del bundle">

Invece di enormi file JSON, le pagine caricano solo il contenuto necessario, il che aiuta a **ridurre le dimensioni del bundle e delle pagine**.

</Accordion>
<Accordion header="Manutenibilità">

Il contenuto è delimitato per funzionalità, il che **facilita la manutenzione** delle grandi applicazioni: duplica o elimina la cartella di una funzionalità senza rivedere l'intera codebase dei contenuti. Il contenuto è anche **completamente tipizzato**.

</Accordion>
<Accordion header="Agente IA">

I contenuti co-localizzati **riducono il contesto necessario** a un Large Language Model (LLM). Una **CLI** che verifica le traduzioni mancanti, insieme a **LSP**, **MCP** e **agent skills**, rende più fluida l'esperienza di sviluppo (DX) per gli agenti IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)

</Accordion>
<Accordion header="Automazione">

Traduci nella tua pipeline CI/CD con il LLM che preferisci, al costo del tuo provider di IA. Un **compilatore** automatizza l'estrazione dei contenuti e Intlayer Studio aiuta a **tradurre in background**.

- [piattaforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

</Accordion>
<Accordion header="Prestazioni">

Enormi file JSON collegati ai componenti possono peggiorare prestazioni e reattività. Intlayer ottimizza il caricamento dei contenuti in fase di build.

</Accordion>
<Accordion header="Scalabilità con i non sviluppatori">

Un **editor visivo self-hosted** e **Intlayer Studio** permettono a traduttori, copywriter e colleghi di gestire con te i contenuti multilingue in **tempo reale**. I contenuti possono essere archiviati localmente e/o in remoto.

- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

![Editor visuale: un testo selezionato nell'app, con i suoi valori in inglese, francese e spagnolo in un pannello laterale](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Perché usare Intlayer con Storybook?

Storybook serve a sviluppare e documentare componenti UI in isolamento. Con Intlayer puoi:

- **Vedere l'anteprima di ogni lingua** nel canvas da un selettore nella toolbar.
- **Individuare le traduzioni mancanti** prima della produzione.
- **Documentare componenti multilingue** con contenuti tipizzati invece di stringhe hard-coded.

## Configurazione passo dopo passo

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Installa le dipendenze">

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

| Pacchetto        | Ruolo                                                                 |
| ---------------- | --------------------------------------------------------------------- |
| `intlayer`       | Core - configurazione, compilazione dei contenuti, CLI                |
| `react-intlayer` | Binding React - `IntlayerProvider`, hook `useIntlayer`                |
| `vite-intlayer`  | Plugin Vite - osserva e compila i file di dichiarazione dei contenuti |

</Step>
<Step number={2} title="Crea una configurazione Intlayer">

Crea `intlayer.config.ts` nella root del progetto (o del package del tuo design system):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // aggiungi altre lingue se necessario
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // Opzionale: cercare i file *.content.ts solo in ./src
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> Tutte le opzioni sono nel riferimento alla configurazione.

- [riferimento alla configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

</Step>
<Step number={3} title="Aggiungi il plugin Vite a Storybook">

Estendi la configurazione Vite di Storybook con il plugin `intlayer()` tramite l'hook `viteFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …altri addon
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

`intlayer()` osserva i tuoi file `*.content.ts` e ricostruisce i dizionari quando cambiano.

</Step>
<Step number={4} title="Aggiungi il Decorator `IntlayerProvider` e una Toolbar per la lingua">

Nel file `preview`, avvolgi ogni story con `IntlayerProvider` e aggiungi un selettore di lingua alla toolbar:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Avvolgi ogni story nell'IntlayerProvider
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

  // Esponi un selettore di lingua nella toolbar di Storybook
  globalTypes: {
    locale: {
      description: "Lingua attiva",
      defaultValue: "en",
      toolbar: {
        title: "Lingua",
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

> I valori di `locale` devono corrispondere alle lingue dichiarate nel tuo `intlayer.config.ts`.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Installa le dipendenze">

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
<Step number={2} title="Crea una configurazione Intlayer">

Crea `intlayer.config.ts` nella root del tuo progetto:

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
<Step number={3} title="Configura il Webpack di Storybook">

Con un builder Webpack (ad es. `@storybook/react-webpack5`), aggiungi il plugin di Intlayer tramite `webpackFinal`:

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
<Step number={4} title="Aggiungi il Decorator `IntlayerProvider` e una Toolbar per la lingua">

Aggiungi lo stesso decorator e lo stesso global di lingua in `.storybook/preview.tsx`:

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
      description: "Lingua attiva",
      defaultValue: "en",
      toolbar: {
        title: "Lingua",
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

## Dichiarazione dei contenuti

Crea un file `*.content.ts` accanto a ogni componente. Intlayer lo rileva in fase di compilazione.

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

> Gli altri formati e funzionalità sono nella documentazione sulla dichiarazione dei contenuti.

- [documentazione sulla dichiarazione dei contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)

## Utilizzo di `useIntlayer` in un componente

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
      Copia
    </button>
  );
};
```

`useIntlayer` restituisce il dizionario nella lingua del `IntlayerProvider` più vicino. Cambiando lingua nella toolbar, la story viene renderizzata di nuovo con quella traduzione.

## Scrivere stories per componenti internazionalizzati

Con il decorator configurato, le stories non cambiano. La toolbar imposta la lingua dell'intero canvas:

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

/** Story predefinita - cambia la lingua nella toolbar per visualizzare l'anteprima delle traduzioni. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Renderizza il pulsante all'interno di un blocco di codice, un caso d'uso comune nel mondo reale. */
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

> Le stories ereditano il global `locale` dalla toolbar, quindi puoi verificare ogni lingua senza toccare il codice delle stories.

## Testare le traduzioni nelle stories

Usa le funzioni `play` di Storybook per verificare il testo tradotto visualizzato per una determinata lingua:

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

    // Verifica che il pulsante abbia un nome accessibile non vuoto
    await expect(button).toHaveAccessibleName();
    // Verifica che il pulsante non sia disabilitato
    await expect(button).not.toBeDisabled();
    // Verifica l'accessibilità da tastiera
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Domande frequenti

<FAQ>

<Question title="Come visualizzo in Storybook le lingue da destra a sinistra come l'arabo?">

Aggiungi la locale a `intlayer.config.ts` e agli `items` della toolbar, poi imposta la direzione del testo nel decorator con `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Perché le mie traduzioni non compaiono in Storybook?">

Controlla che il plugin Intlayer sia aggiunto in `viteFinal` o `webpackFinal`. Poi verifica che i tuoi file `*.content.*` corrispondano al pattern `content` di `intlayer.config.ts` (`/src/**` in questa guida) e che ogni valore della toolbar sia una locale dichiarata. Le stories richiedono anche il decorator `IntlayerProvider`.

</Question>

<Question title="Posso condividere il contenuto tradotto tra la mia app e lo Storybook del mio design system?">

Sì. Ogni componente tiene il contenuto in un file `.content.ts` accanto a sé, e Storybook lo legge con lo stesso hook `useIntlayer` dell'app. Le stories non richiedono una copia delle traduzioni: la toolbar passa la locale a `IntlayerProvider` e il componente viene renderizzato di nuovo con il testo corrispondente. In un monorepo, metti `intlayer.config.ts` nel package del design system.

</Question>

</FAQ>

## Risorse aggiuntive

- [Riferimento alla configurazione di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)
- [Documentazione sulla dichiarazione dei contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md)
- [Documentazione CLI di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Documentazione di Storybook](https://storybook.js.org/docs)
