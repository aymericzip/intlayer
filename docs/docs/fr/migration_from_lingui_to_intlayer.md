---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrer de Lingui vers Intlayer"
description: "Migrez une application React de Lingui vers Intlayer étape par étape. Gardez vos macros Lingui, useLingui et <Trans> fonctionnels grâce au compat adapter @intlayer/lingui."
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
    changes: "Configuration des macros avec `@rolldown/plugin-babel` pour `@vitejs/plugin-react` 6. Lire les fichiers de messages avec une règle de contenu à la place du plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrer de Lingui vers Intlayer

## Pourquoi migrer de Lingui vers Intlayer ?

<AccordionGroup>
<Accordion header="Taille du bundle">

Lingui charge un catalogue compilé par locale, contenant tous les messages de l'application. Intlayer découpe le contenu par dictionnaire et ne livre que ce que chaque page utilise.

Sur un build TanStack Start (React) statique, une page télécharge **135,0 Ko** de JavaScript gzippé avec `react-intlayer`, contre 181,6 Ko avec Lingui. Une fois le contenu découpé par page et par locale, la page Lingui est plus légère : 121,8 Ko contre 127,8 Ko ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)).

</Accordion>
<Accordion header="Maintenabilité">

Les dictionnaires Intlayer sont **entièrement typés** et peuvent être co-localisés avec les composants qui les utilisent. Plus d'étape `compile` à retenir : le plugin du bundler builde les dictionnaires, et les fichiers `.content.ts` ne demandent pas non plus d'`extract`.

</Accordion>
<Accordion header="Agent IA">

Le contenu co-localisé **réduit le contexte nécessaire** aux LLM. Intlayer fournit une **CLI** pour tester les traductions manquantes, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)**, un **[serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** et des **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)**.

</Accordion>
<Accordion header="Automatisation">

Traduisez les messages manquants dans votre pipeline CI/CD avec le LLM de votre choix, ou en arrière-plan avec [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md).

</Accordion>
<Accordion header="Passage à l'échelle avec les non-développeurs">

Intlayer fournit un **[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)** auto-hébergé et **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)** pour que traducteurs et rédacteurs modifient le contenu en temps réel.

</Accordion>
</AccordionGroup>

> Pour comprendre d'où viennent ces bibliothèques, lisez [l'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md).

## Stratégies de migration

1. **Compat adapter (recommandé pour les applications existantes)** : installez `@intlayer/lingui`. Il expose la même API que `@lingui/core` et `@lingui/react` (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`) et sert les messages depuis les dictionnaires Intlayer. Vos macros (`` t`…` ``, `<Trans>`, `msg`, `plural`) continuent de compiler exactement comme avant.
2. **Migration complète** : remplacez progressivement les appels Lingui par `useIntlayer` et des fichiers `.content.ts` co-localisés avec vos composants.

## Table des matières

<TOC/>

## Migration rapide

<Steps>
<Step number={1} title="Installation rapide avec `intlayer init`">

Lancez la commande `init` à la racine de votre projet :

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

Elle détecte Lingui et branche Intlayer derrière, sans modifier vos composants :

- installe Intlayer et l'adaptateur `@intlayer/lingui`
- déplace Lingui dans les `devDependencies`, car l'adaptateur prend sa place dans le bundle
- crée `intlayer.config.ts` avec une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) pointant vers vos fichiers de messages existants
- fait pointer l'import du plugin Vite de Lingui vers `@intlayer/lingui/plugin`
- laisse vos routes, providers et layouts intacts

Avec `--interactive`, vous pouvez aussi ajouter des outils optionnels : traduction par IA, workflows GitHub Actions, skills pour agents, serveur MCP, extension VS Code et Studio.

> Les agents IA et les jobs de CI ne peuvent pas répondre aux prompts : lancez `npx intlayer init` sans `--interactive`.

La commande ignore ce qui est déjà configuré, vous pouvez donc la relancer sans risque. Consultez la [référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md) pour toutes les options et sous-commandes.

- [Référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md)

Si vous avez lancé `init`, les étapes 2 à 4 sont déjà faites : vérifiez les fichiers générés pour terminer la migration rapide.

</Step>
<Step number={2} title="Installer les packages Intlayer">

Installez les packages Intlayer et l'adaptateur de compatibilité :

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

> Gardez `@lingui/core`, `@lingui/react` (≥ 6.3) et votre plugin de macros (`@lingui/babel-plugin-lingui-macro` ou `@lingui/swc-plugin`) installés. Les macros s'exécutent toujours, et les packages Lingui fournissent les types TypeScript.

</Step>
<Step number={3} title="Configurer Intlayer">

Intlayer lit vos catalogues Lingui comme source de vérité. Avec l'organisation par défaut de Lingui (`src/locales/{locale}/messages.po`), pointez une règle de contenu vers eux :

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

<Accordion header="Utiliser des catalogues JSON">

Avec `@lingui/format-json`, pointez la règle vers les fichiers JSON :

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> Utilisez des ids de message explicites (`t({ id: "hero.title", message: "Welcome" })` ou `<Trans id="hero.title">`). Les ids générés à partir du texte source ne sont pas résolus dans les catalogues.

</Step>
<Step number={4} title="Remplacer le plugin Vite de Lingui">

Remplacez `@lingui/vite-plugin` par `@intlayer/lingui/plugin`. Le binding reste `lingui()` : il lance le build Intlayer et crée des alias de `@lingui/core` et `@lingui/react` vers `@intlayer/lingui`, sans aucune modification de vos fichiers source.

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

> Gardez le plugin de macros dans le plugin React (Babel ou `@lingui/swc-plugin`), afin que les macros soient compilées en appels `i18n._()` avant qu'Intlayer ne les résolve.

`@vitejs/plugin-react` 6 (Vite 8) n'a pas d'option `babel`. Faites passer le plugin de macros par `@rolldown/plugin-babel` à la place :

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

> Le plugin de macros lit `lingui.config.js` et échoue sans lui : gardez ce fichier, même si `lingui compile` n'est plus nécessaire.

</Step>
</Steps>

Vos composants continuent de fonctionner sans changement :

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

Le changement de locale passe toujours par `i18n.activate(locale)`, qui met à jour chaque consommateur de `useLingui()`.

## Migration complète

<Steps>
<Step number={5} title="Supprimer le chargement des catalogues au runtime" isOptional={true}>

Les messages proviennent désormais des dictionnaires Intlayer compilés au build. Les appels à `i18n.load()` / `i18n.loadAndActivate()` ne servent plus que de fallback, et `i18n.load()` affiche un avertissement en développement. Remplacez-les par `i18n.activate(locale)` et supprimez l'étape `lingui compile`. Gardez `lingui extract` pour collecter les nouveaux ids de message.

</Step>
<Step number={6} title="Renommage explicite des imports (optionnel)" isOptional={true}>

Le plugin Vite gère déjà les alias. Pour rendre la dépendance explicite :

| Avant                                              | Après                                                 |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="Déplacer le contenu dans des fichiers .content.ts" isOptional={true}>

Les nouveaux composants peuvent utiliser le contenu Intlayer natif, à côté des appels Lingui existants :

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
<Step number={8} title="Activer la traduction par IA" isOptional={true}>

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

Les traductions complétées sont réécrites dans vos catalogues Lingui. Consultez la [documentation de la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md) pour la configuration de l'IA.

</Step>
</Steps>

## Ce que vous pouvez supprimer après la migration

| Fichier / pattern                                | Pourquoi ce n'est plus nécessaire                                   |
| ------------------------------------------------ | ------------------------------------------------------------------- |
| `i18n.load()` / imports dynamiques de catalogues | Les dictionnaires sont compilés et chargés par Intlayer.            |
| `lingui compile` et catalogues `.js` compilés    | Intlayer build les dictionnaires directement depuis vos catalogues. |
| `@lingui/vite-plugin`                            | Remplacé par `lingui()` de `@intlayer/lingui/plugin`.               |

## Configurer TypeScript

Incluez les types générés dans votre `tsconfig.json` :

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Configuration Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Questions fréquentes

<FAQ>

<Question title="Pourquoi mes messages Lingui affichent-ils le texte source après la migration vers Intlayer ?">

Le plus souvent, le message n'a pas d'id explicite. Les ids que Lingui génère à partir du texte source ne sont pas résolus par rapport aux catalogues, l'adaptateur se rabat donc sur le message source. Écrivez `t({ id: "hero.title", message: "Welcome" })` ou `<Trans id="hero.title">`, puis lancez `lingui extract` pour mettre à jour les catalogues.

</Question>

<Question title="Ai-je encore besoin de lingui extract et lingui compile après la migration ?">

Gardez `lingui extract` : il collecte toujours les nouveaux ids de messages dans vos catalogues. Abandonnez `lingui compile`, puisqu'Intlayer construit les dictionnaires directement à partir des catalogues PO ou JSON. Conservez aussi `lingui.config.js` et le plugin de macros, car les macros doivent toujours être compilées en appels `i18n._()`.

</Question>

<Question title="Comment utiliser @intlayer/lingui avec Vite 8 et @vitejs/plugin-react 6 ?">

La version 6 de `@vitejs/plugin-react` a supprimé l'option `babel`, faites donc passer le plugin de macros Lingui par `@rolldown/plugin-babel` et ajoutez ensuite `lingui()` de `@intlayer/lingui/plugin` :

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

- [Compat adapter Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/lingui.md)
- [Règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md)
- [Intlayer avec Vite et React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md)
- [Éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
