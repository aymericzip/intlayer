---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Guia completo para traduzir seu aplicativo"
description: "Configure o Intlayer no Storybook: decorators de stories multilíngues e troca de locale, com o mesmo conteúdo tipado do seu app."
keywords:
  - Internacionalização
  - Documentação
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
    changes: "Usar regras de conteúdo em vez de `contentDir` e `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Atualizar o uso da API useIntlayer do Solid para acesso direto a propriedades"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer com Storybook

## Índice

<TOC/>

## Por que Intlayer em vez de alternativas?

Em comparação com `storybook-react-i18next` ou `i18next`, o Intlayer traz estas otimizações:

<AccordionGroup>
<Accordion header="Cobertura completa do Storybook">

**Decoradores de stories multilíngues**, **troca de local** e o necessário para escalar a internacionalização (i18n) em todo um sistema de design.

</Accordion>
<Accordion header="Tamanho do bundle">

As páginas carregam apenas o conteúdo necessário em vez de arquivos JSON enormes, o que ajuda a **reduzir o tamanho do bundle e das páginas**.

</Accordion>
<Accordion header="Manutenção">

O conteúdo é delimitado por funcionalidade, o que **facilita a manutenção** de aplicações grandes: duplique ou exclua a pasta de uma funcionalidade sem revisar toda a sua codebase de conteúdo. O conteúdo também é **totalmente tipado**.

</Accordion>
<Accordion header="Agente de IA">

O conteúdo co-localizado **reduz o contexto necessário** a um Large Language Model (LLM). Uma **CLI** que testa traduções ausentes, além de **LSP**, **MCP** e **agent skills**, tornam a experiência do desenvolvedor (DX) mais fluida para os agentes de IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)

</Accordion>
<Accordion header="Automação">

Traduza no seu pipeline de CI/CD com o LLM da sua escolha, ao custo do seu provedor de IA. Um **compilador** automatiza a extração de conteúdo, e o Intlayer Studio ajuda a **traduzir em segundo plano**.

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Accordion>
<Accordion header="Desempenho">

Arquivos JSON enormes ligados a componentes podem prejudicar o desempenho e a reatividade. O Intlayer otimiza o carregamento do conteúdo no momento do build.

</Accordion>
<Accordion header="Escalar com não desenvolvedores">

Um **editor visual auto-hospedado** e o **Intlayer Studio** permitem que tradutores, redatores e colegas gerenciem com você o conteúdo multilíngue em **tempo real**. O conteúdo pode ser armazenado local e/ou remotamente.

- [Editor visual do Intlayer: edite o conteúdo em contexto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

![Editor visual: um texto selecionado na aplicação, com seus valores em inglês, francês e espanhol em um painel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Porquê usar o Intlayer com o Storybook?

O Storybook serve para desenvolver e documentar componentes de UI isoladamente. Com o Intlayer, você pode:

- **Visualizar cada local** no canvas a partir de um seletor na barra de ferramentas.
- **Detetar traduções em falta** antes da produção.
- **Documentar componentes multilíngues** com conteúdo tipado em vez de strings hard-coded.

## Configuração Passo a Passo

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Instalar Dependências">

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

| Pacote           | Função                                                                 |
| ---------------- | ---------------------------------------------------------------------- |
| `intlayer`       | Core - configuração, compilação de conteúdo, CLI                       |
| `react-intlayer` | Bindings React - `IntlayerProvider`, hook `useIntlayer`                |
| `vite-intlayer`  | Plugin Vite - monitoriza e compila ficheiros de declaração de conteúdo |

</Step>
<Step number={2} title="Criar uma Configuração do Intlayer">

Crie `intlayer.config.ts` na raiz do seu projeto (ou do seu pacote de design system):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // adicione mais locais conforme necessário
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // Opcional: procurar arquivos *.content.ts apenas em ./src
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> Todas as opções estão na referência de configuração.

- [referência de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)

</Step>
<Step number={3} title="Adicionar o Plugin Vite ao Storybook">

Estenda a configuração Vite do Storybook com o plugin `intlayer()` através do hook `viteFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …outros addons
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

O `intlayer()` monitoriza os seus ficheiros `*.content.ts` e reconstrói os dicionários quando mudam.

</Step>
<Step number={4} title="Adicionar o Decorador `IntlayerProvider` e uma Barra de Ferramentas de Local">

No ficheiro `preview`, envolva cada story com o `IntlayerProvider` e adicione um seletor de local à barra de ferramentas:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Envolver cada story dentro do IntlayerProvider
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

  // Expor um seletor de local na barra de ferramentas do Storybook
  globalTypes: {
    locale: {
      description: "Local ativo",
      defaultValue: "en",
      toolbar: {
        title: "Local",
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

> Os valores de `locale` devem coincidir com os locais declarados no seu `intlayer.config.ts`.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Instalar Dependências">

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
<Step number={2} title="Criar uma Configuração do Intlayer">

Crie `intlayer.config.ts` na raiz do seu projeto:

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
<Step number={3} title="Configurar o Webpack do Storybook">

Com um builder Webpack (por exemplo, `@storybook/react-webpack5`), adicione o plugin do Intlayer através de `webpackFinal`:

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
<Step number={4} title="Adicionar o Decorador `IntlayerProvider` e uma Barra de Ferramentas de Local">

Adicione o mesmo decorador e o mesmo global de local em `.storybook/preview.tsx`:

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
      description: "Local ativo",
      defaultValue: "en",
      toolbar: {
        title: "Local",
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

## Declarar Conteúdo

Crie um ficheiro `*.content.ts` ao lado de cada componente. O Intlayer deteta-o na compilação.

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

> Os outros formatos e funcionalidades estão na documentação de declaração de conteúdo.

- [documentação de declaração de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md)

## Usar `useIntlayer` num Componente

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
      Copiar
    </button>
  );
};
```

O `useIntlayer` retorna o dicionário do local do `IntlayerProvider` mais próximo. Mudar o local na barra de ferramentas volta a renderizar a story com essa tradução.

## Escrever Stories para Componentes Internacionalizados

Com o decorador configurado, as stories não mudam. A barra de ferramentas define o local de todo o canvas:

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

/** Story padrão - altere o local na barra de ferramentas para visualizar as traduções. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Renderiza o botão dentro de um bloco de código, um caso de uso comum no mundo real. */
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

> As stories herdam o global `locale` da barra de ferramentas, para que possa verificar cada local sem tocar no código das stories.

## Testar Traduções em Stories

Use as funções `play` do Storybook para verificar o texto traduzido renderizado para um determinado local:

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

    // Verificar se o botão tem um nome acessível não vazio
    await expect(button).toHaveAccessibleName();
    // Verificar se o botão não está desativado
    await expect(button).not.toBeDisabled();
    // Verificar a acessibilidade do teclado
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Perguntas Frequentes

<FAQ>

<Question title="Como visualizar idiomas da direita para a esquerda, como o árabe, no Storybook?">

Adicione o locale em `intlayer.config.ts` e nos `items` da toolbar e depois defina a direção do texto no seu decorator com `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Por que minhas traduções não aparecem no Storybook?">

Verifique se o plugin do Intlayer foi adicionado em `viteFinal` ou `webpackFinal`. Depois, confirme que seus arquivos `*.content.*` correspondem ao padrão `content` de `intlayer.config.ts` (`/src/**` neste guia) e que cada valor da toolbar é um locale declarado. As stories também precisam do decorator com `IntlayerProvider`.

</Question>

<Question title="Posso compartilhar conteúdo traduzido entre meu app e o Storybook do meu design system?">

Sim. Cada componente mantém seu conteúdo em um arquivo `.content.ts` ao lado, e o Storybook o lê com o mesmo hook `useIntlayer` do app. As stories não precisam de cópias das traduções: a toolbar passa o locale para o `IntlayerProvider`, e o componente renderiza novamente com o texto correspondente. Em um monorepo, coloque o `intlayer.config.ts` no pacote do design system.

</Question>

</FAQ>

## Recursos Adicionais

- [Referência de configuração do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)
- [Documentação de declaração de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md)
- [Documentação da CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
- [Documentação do Storybook](https://storybook.js.org/docs)
