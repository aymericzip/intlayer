---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Complete guide to translate your app"
description: "Set up Intlayer in Storybook: multilingual story decorators and locale switching, using the same typed content as your app."
keywords:
  - Internationalisation
  - Documentation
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
    changes: "Use content rules instead of `contentDir` and `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Update Solid useIntlayer API usage to direct property access"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer with Storybook

## Table of Contents

<TOC/>

## Why Intlayer over alternatives?

Compared with `storybook-react-i18next` or `i18next`, Intlayer ships with these optimisations:

<AccordionGroup>
<Accordion header="Full Storybook coverage">

**Multilingual story decorators**, **locale switching**, and what you need to scale internationalisation (i18n) across a design system.

</Accordion>
<Accordion header="Bundle size">

Pages load only the content they need instead of massive JSON files, which helps **reduce bundle and page sizes**.

</Accordion>
<Accordion header="Maintainability">

Content is scoped per feature, which **eases maintenance** of large applications: duplicate or delete a feature folder without reviewing your whole content codebase. Content is also **fully typed**.

</Accordion>
<Accordion header="AI Agent">

Co-located content **reduces the context** a Large Language Model (LLM) needs. A **CLI** that tests for missing translations, plus **LSP**, **MCP** and **agent skills**, make the developer experience (DX) smoother for AI agents.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)

</Accordion>
<Accordion header="Automation">

Translate in your CI/CD pipeline with the LLM of your choice, at your AI provider's cost. A **compiler** automates content extraction, and Intlayer Studio helps **translate in the background**.

- [web platform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Massive JSON files connected to components can hurt performance and reactivity. Intlayer optimises content loading at build time.

</Accordion>
<Accordion header="Scaling with non-dev">

A **self-hosted visual editor** and **Intlayer Studio** let translators, copywriters and teammates manage multilingual content with you in **real-time**. Content can be stored locally and/or remotely.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

![Visual editor: a text selected in the app, with its English, French and Spanish values in a side panel](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Why use Intlayer with Storybook?

Storybook develops and documents UI components in isolation. With Intlayer you can:

- **Preview every locale** in the canvas from a toolbar switcher.
- **Catch missing translations** before production.
- **Document multilingual components** with type-safe content instead of hard-coded strings.

## Step-by-Step Setup

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Install Dependencies">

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

| Package          | Role                                                         |
| ---------------- | ------------------------------------------------------------ |
| `intlayer`       | Core - config, content compilation, CLI                      |
| `react-intlayer` | React bindings - `IntlayerProvider`, `useIntlayer` hook      |
| `vite-intlayer`  | Vite plugin - watches and compiles content declaration files |

</Step>
<Step number={2} title="Create an Intlayer Configuration">

Create `intlayer.config.ts` at the root of your project (or of your design-system package):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // add more locales as needed
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // Optional: only search *.content.ts files under ./src
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> All options are in the configuration reference.

- [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)

</Step>
<Step number={3} title="Add the Vite Plugin to Storybook">

Extend Storybook's Vite config with the `intlayer()` plugin through the `viteFinal` hook:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …other addons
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

`intlayer()` watches your `*.content.ts` files and rebuilds dictionaries when they change.

</Step>
<Step number={4} title="Add the `IntlayerProvider` Decorator and a Locale Toolbar">

In the `preview` file, wrap every story with `IntlayerProvider` and add a locale switcher to the toolbar:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Wrap every story inside the IntlayerProvider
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

  // Expose a locale switcher in the Storybook toolbar
  globalTypes: {
    locale: {
      description: "Active locale",
      defaultValue: "en",
      toolbar: {
        title: "Locale",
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

> The `locale` values must match the locales declared in your `intlayer.config.ts`.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Install Dependencies">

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
<Step number={2} title="Create an Intlayer Configuration">

Create `intlayer.config.ts` at the root of your project:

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
<Step number={3} title="Configure Storybook's Webpack">

With a Webpack builder (e.g. `@storybook/react-webpack5`), add the Intlayer plugin through `webpackFinal`:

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
<Step number={4} title="Add the `IntlayerProvider` Decorator and a Locale Toolbar">

Add the same decorator and locale global to `.storybook/preview.tsx`:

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
      description: "Active locale",
      defaultValue: "en",
      toolbar: {
        title: "Locale",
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

## Declaring Content

Create a `*.content.ts` file next to each component. Intlayer picks it up at compilation.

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

> Other formats and features are in the content declaration documentation.

- [content declaration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md)

## Using `useIntlayer` in a Component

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
      Copy
    </button>
  );
};
```

`useIntlayer` returns the dictionary for the locale of the nearest `IntlayerProvider`. Changing the toolbar locale re-renders the story with that translation.

## Writing Stories for Internationalised Components

With the decorator in place, stories need no change. The toolbar sets the locale of the whole canvas:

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

/** Default story - switch the locale in the toolbar to preview translations. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Renders the button inside a code block, a common real-world use case. */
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

> Stories inherit the toolbar's `locale` global, so you can check each locale without touching story code.

## Testing Translations in Stories

Use Storybook's `play` functions to assert the translated text rendered for a given locale:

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

    // Verify the button has a non-empty accessible name
    await expect(button).toHaveAccessibleName();
    // Verify the button is not disabled
    await expect(button).not.toBeDisabled();
    // Verify keyboard accessibility
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Frequently Asked Questions

<FAQ>

<Question title="How do I preview right to left languages such as Arabic in Storybook?">

Add the locale to `intlayer.config.ts` and to the toolbar `items`, then set the text direction in your decorator with `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Why are my translations not showing in Storybook?">

Check that the Intlayer plugin is added in `viteFinal` or `webpackFinal`. Then confirm your `*.content.*` files match the `content` pattern of `intlayer.config.ts` (`/src/**` in this guide), and that each toolbar value is a declared locale. Stories also need the `IntlayerProvider` decorator.

</Question>

<Question title="Can I share translated content between my app and my design system Storybook?">

Yes. Each component keeps its content in a `.content.ts` file next to it, and Storybook reads it with the same `useIntlayer` hook as the app. Stories need no copy of the translations: the toolbar passes the locale to `IntlayerProvider`, and the component re-renders with the matching text. In a monorepo, put `intlayer.config.ts` in the design system package.

</Question>

</FAQ>

## Additional Resources

- [Intlayer configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)
- [Content declaration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md)
- [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
- [Storybook documentation](https://storybook.js.org/docs)
