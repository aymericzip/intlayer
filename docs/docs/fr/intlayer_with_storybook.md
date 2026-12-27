---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Guide complet pour traduire votre application"
description: "Configurez Intlayer dans Storybook : décorateurs de stories multilingues et changement de locale, avec le même contenu typé que votre app."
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
    changes: "Utiliser les règles de contenu à la place de `contentDir` et `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Mettre à jour l'utilisation de l'API useIntlayer de Solid pour un accès direct aux propriétés"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer avec Storybook

## Table des matières

<TOC/>

## Pourquoi Intlayer plutôt que des alternatives ?

Par rapport à `storybook-react-i18next` ou `i18next`, Intlayer intègre ces optimisations :

<AccordionGroup>
<Accordion header="Couverture complète de Storybook">

Des **décorateurs de stories multilingues**, le **changement de locale** et ce qu'il faut pour étendre l'internationalisation (i18n) à tout un design system.

</Accordion>
<Accordion header="Taille du bundle">

Au lieu de lourds fichiers JSON, les pages ne chargent que le contenu nécessaire, ce qui aide à **réduire la taille du bundle et des pages**.

</Accordion>
<Accordion header="Maintenabilité">

Le contenu est déclaré par fonctionnalité, ce qui **facilite la maintenance** des grandes applications : dupliquez ou supprimez le dossier d'une fonctionnalité sans passer en revue toute votre codebase de contenu. Le contenu est aussi **entièrement typé**.

</Accordion>
<Accordion header="Prêt pour les agents IA">

La colocalisation du contenu **réduit le contexte nécessaire** à un grand modèle de langage (LLM). Une **CLI** qui teste les traductions manquantes, ainsi que le **LSP**, le **MCP** et les **agent skills**, rendent l'expérience développeur (DX) plus fluide pour les agents IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)

</Accordion>
<Accordion header="Automatisation">

Traduisez dans votre pipeline CI/CD avec le LLM de votre choix, au coût de votre fournisseur d'IA. Un **compilateur** automatise l'extraction de contenu, et Intlayer Studio aide à **traduire en arrière-plan**.

- [plateforme web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
<Accordion header="Performances">

De gros fichiers JSON reliés aux composants peuvent nuire aux performances et à la réactivité. Intlayer optimise le chargement du contenu au build.

</Accordion>
<Accordion header="Collaboration avec les non-développeurs">

Un **éditeur visuel auto-hébergé** et **Intlayer Studio** permettent aux traducteurs, rédacteurs et collègues de gérer le contenu multilingue avec vous en **temps réel**. Le contenu peut être stocké localement et/ou à distance.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

![Éditeur visuel : un texte sélectionné dans l'application, avec ses valeurs en anglais, français et espagnol dans un panneau latéral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Pourquoi utiliser Intlayer avec Storybook ?

Storybook sert à développer et documenter des composants UI de manière isolée. Avec Intlayer, vous pouvez :

- **Prévisualiser chaque langue** dans le canvas depuis un sélecteur de la barre d'outils.
- **Détecter les traductions manquantes** avant la production.
- **Documenter des composants multilingues** avec du contenu typé plutôt que des strings codées en dur.

## Configuration étape par étape

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Installer les dépendances">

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

| Paquet           | Rôle                                                       |
| ---------------- | ---------------------------------------------------------- |
| `intlayer`       | Cœur - configuration, compilation de contenu, CLI          |
| `react-intlayer` | Liaisons React - `IntlayerProvider`, hook `useIntlayer`    |
| `vite-intlayer`  | Plugin Vite - surveille et compile les fichiers de contenu |

</Step>
<Step number={2} title="Créer une configuration Intlayer">

Créez `intlayer.config.ts` à la racine de votre projet (ou de votre package design-system) :

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ajoutez d'autres langues si nécessaire
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // Optionnel : ne chercher les fichiers *.content.ts que dans ./src
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> Toutes les options sont dans la référence de configuration.

- [référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

</Step>
<Step number={3} title="Ajouter le plugin Vite à Storybook">

Étendez la configuration Vite de Storybook avec le plugin `intlayer()` via le hook `viteFinal` :

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …autres addons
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

`intlayer()` surveille vos fichiers `*.content.ts` et reconstruit les dictionnaires à chaque changement.

</Step>
<Step number={4} title="Ajouter le décorateur `IntlayerProvider` et une barre d'outils de langue">

Dans le fichier `preview`, enveloppez chaque story avec `IntlayerProvider` et ajoutez un sélecteur de langue à la barre d'outils :

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Envelopper chaque story dans l'IntlayerProvider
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

  // Exposer un sélecteur de langue dans la barre d'outils Storybook
  globalTypes: {
    locale: {
      description: "Langue active",
      defaultValue: "en",
      toolbar: {
        title: "Langue",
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

> Les valeurs de `locale` doivent correspondre aux langues déclarées dans votre `intlayer.config.ts`.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Installer les dépendances">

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
<Step number={2} title="Créer une configuration Intlayer">

Créez `intlayer.config.ts` à la racine de votre projet :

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
<Step number={3} title="Configurer le Webpack de Storybook">

Avec un builder Webpack (par ex. `@storybook/react-webpack5`), ajoutez le plugin Intlayer via `webpackFinal` :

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
<Step number={4} title="Ajouter le décorateur `IntlayerProvider` et une barre d'outils de langue">

Ajoutez le même décorateur et la même globale de langue dans `.storybook/preview.tsx` :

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
      description: "Langue active",
      defaultValue: "en",
      toolbar: {
        title: "Langue",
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

## Déclaration de contenu

Créez un fichier `*.content.ts` à côté de chaque composant. Intlayer le détecte à la compilation.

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

> Les autres formats et fonctionnalités sont dans la documentation de déclaration de contenu.

- [documentation de déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)

## Utilisation de `useIntlayer` dans un composant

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
      Copier
    </button>
  );
};
```

`useIntlayer` renvoie le dictionnaire dans la langue du `IntlayerProvider` le plus proche. Changer de langue dans la barre d'outils rafraîchit la story avec cette traduction.

## Écrire des stories pour des composants internationalisés

Avec le décorateur en place, les stories ne changent pas. La barre d'outils définit la langue de tout le canvas :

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

/** Story par défaut - changez la langue dans la barre d'outils pour prévisualiser les traductions. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Affiche le bouton à l'intérieur d'un bloc de code, un cas d'utilisation courant. */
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

> Les stories héritent de la globale `locale` de la barre d'outils : vous vérifiez chaque langue sans toucher au code des stories.

## Tester les traductions dans les stories

Utilisez les fonctions `play` de Storybook pour vérifier le texte traduit affiché dans une langue donnée :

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

    // Vérifier que le bouton a un nom accessible non vide
    await expect(button).toHaveAccessibleName();
    // Vérifier que le bouton n'est pas désactivé
    await expect(button).not.toBeDisabled();
    // Vérifier l'accessibilité au clavier
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Questions fréquentes

<FAQ>

<Question title="Comment prévisualiser les langues de droite à gauche comme l'arabe dans Storybook ?">

Ajoutez la locale à `intlayer.config.ts` et aux `items` de la toolbar, puis définissez la direction du texte dans votre decorator avec `getHTMLTextDir` :

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Pourquoi mes traductions ne s'affichent-elles pas dans Storybook ?">

Vérifiez que le plugin Intlayer est ajouté dans `viteFinal` ou `webpackFinal`. Confirmez ensuite que vos fichiers `*.content.*` correspondent au motif `content` de `intlayer.config.ts` (`/src/**` dans ce guide), et que chaque valeur de la toolbar est une locale déclarée. Les stories ont aussi besoin du decorator `IntlayerProvider`.

</Question>

<Question title="Puis-je partager le contenu traduit entre mon application et le Storybook de mon design system ?">

Oui. Chaque composant conserve son contenu dans un fichier `.content.ts` à côté de lui, et Storybook le lit avec le même hook `useIntlayer` que l'application. Les stories n'ont besoin d'aucune copie des traductions : la toolbar passe la locale à `IntlayerProvider`, et le composant se re-render avec le texte correspondant. Dans un monorepo, placez `intlayer.config.ts` dans le package du design system.

</Question>

</FAQ>

## Ressources supplémentaires

- [Référence de configuration Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)
- [Documentation de déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)
- [Documentation CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Documentation Storybook](https://storybook.js.org/docs)
