---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrer de react-i18next vers Intlayer"
description: "Migrez une app React ou Next.js de react-i18next vers Intlayer pas à pas, en commençant par les adaptateurs de compatibilité pour ne rien casser."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - internationalisation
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
    changes: "Lire les fichiers de messages avec une règle de contenu à la place du plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrer de react-i18next / i18next à Intlayer

## Pourquoi migrer de react-i18next / i18next à Intlayer ?

<AccordionGroup>
<Accordion header="Taille du bundle">

Ne chargez que le contenu utile à chaque page, pas des fichiers JSON entiers. Sur un build TanStack Start (React) statique, la librairie `react-intlayer` pèse **4,8 Ko** gzippés, contre 20,0 Ko pour `react-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)).

![Taille de la bibliothèque sur TanStack Start (React), en gzip : 4,8 Kio pour react-intlayer, 3,7 pour lingui, 13,0 pour use-intl et 20,0 pour react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

</Accordion>
<Accordion header="Maintenabilité">

Un contenu scopé **facilite la maintenance** des grandes applications : dupliquez ou supprimez un dossier de fonctionnalité sans revoir toute votre codebase de contenu. Intlayer est aussi **entièrement typé**, pour garantir l'exactitude de votre contenu.

Intlayer a aussi le **développement le plus actif** de l'écosystème i18n : correctifs rapides, nouveaux adaptateurs de framework réguliers et une API principale affinée grâce aux retours de production.

</Accordion>
<Accordion header="Agent IA">

La colocalisation du contenu **réduit le contexte** nécessaire aux LLM. Une **CLI** pour tester les traductions manquantes, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** et des **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)** améliorent aussi l'expérience développeur avec les agents IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)

</Accordion>
<Accordion header="Automatisation">

Utilisez l'automatisation pour traduire dans votre pipeline CI/CD en utilisant le LLM de votre choix au coût de votre fournisseur d'IA. Intlayer propose également un **compilateur** pour automatiser l'extraction de contenu, ainsi que [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md) pour aider à **traduire en arrière-plan**.

- [plateforme web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Connecter des fichiers JSON massifs aux composants peut entraîner des problèmes de performance et de réactivité. Intlayer optimise le chargement de votre contenu au moment de la construction.

</Accordion>
<Accordion header="Évolutivité avec des non-développeurs">

Un **[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)** auto-hébergé et **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)** permettent aux traducteurs, rédacteurs et collègues de gérer le contenu multilingue en **temps réel**. Le contenu peut être stocké localement, à distance, ou les deux.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## Stratégies de migration

Il existe deux stratégies complémentaires pour migrer de `react-i18next` / `i18next` à Intlayer :

1. **Adaptateur de compatibilité (recommandé pour les applications existantes)**: Installez `@intlayer/react-i18next` (pour les composants React) et/or `@intlayer/i18next` (pour l'instance de base `i18n`). Ces packages exposent **exactement la même API** que `react-i18next` / `i18next` mais délèguent tout le travail de traduction à Intlayer. Vous conservez vos appels existants à `useTranslation`, `Trans`, `withTranslation`, `i18next.t()`, le seul changement est le chemin d'importation.

2. **Migration complète**: Remplacez progressivement les API `react-i18next` par des hooks natifs Intlayer (`useIntlayer`, `IntlayerProvider`) et colocalisez le contenu dans des fichiers `.content.ts` avec vos composants.

Ce guide couvre d'abord la **Stratégie 1** (adaptateur de compatibilité prêt à l'emploi), puis passe en revue la migration complète optionnelle.

## Table des Matières

<TOC/>

## Migration rapide

Les étapes suivantes sont le minimum requis pour faire fonctionner votre application `react-i18next` existante sur Intlayer avec zéro changement de code.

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

Elle détecte `react-i18next` et branche Intlayer derrière, sans modifier vos composants :

- installe Intlayer et les adaptateurs `@intlayer/react-i18next` et `@intlayer/i18next`
- déplace `react-i18next` dans les `devDependencies`, car l'adaptateur prend sa place dans le bundle
- crée `intlayer.config.ts` avec une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) pointant vers vos fichiers de messages existants
- ajoute le plugin de l'adaptateur à `vite.config.ts` ou `next.config.ts`
- laisse vos routes, providers et layouts intacts

Avec `--interactive`, vous pouvez aussi ajouter des outils optionnels : traduction par IA, workflows GitHub Actions, skills pour agents, serveur MCP, extension VS Code et Studio.

> Les agents IA et les jobs de CI ne peuvent pas répondre aux prompts : lancez `npx intlayer init` sans `--interactive`.

La commande ignore ce qui est déjà configuré, vous pouvez donc la relancer sans risque. Consultez la [référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md) pour toutes les options et sous-commandes.

- [Référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md)

Si vous avez lancé `init`, les étapes 2 à 4 sont déjà faites : vérifiez les fichiers générés pour terminer la migration rapide.

</Step>
<Step number={2} title="Installer les packages Intlayer">

Installez les packages principaux d'Intlayer et les adaptateurs de compatibilité :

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

> Gardez `react-i18next` et `i18next` installés : les adaptateurs les déclarent en peer dependencies et utilisent leurs types (`devDependencies` suffit).

</Step>
<Step number={3} title="Configurer Intlayer">

La commande `intlayer init` crée un fichier `intlayer.config.ts` de démarrage. Mettez-le à jour pour qu'il corresponde à vos locales existantes et pointez une règle de contenu vers vos fichiers de messages :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Ajoutez tous vos paramètres régionaux existants ici
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // correspond à la syntaxe d'espace réservé react-i18next : {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** associe une locale au chemin de son fichier JSON, depuis la racine du projet. Intlayer surveille ces fichiers en développement. L'option `format: 'i18next'` garantit que les placeholders comme `{{name}}` sont parsés correctement.

</Step>
<Step number={4} title="Ajouter le Plugin Intlayer à votre Bundler">

Enveloppez votre configuration de bundler existante avec le plugin de compatibilité. Il compose le plugin Intlayer de base, configure la surveillance du contenu, et, point critique, **injecte des alias de module** afin que vos appels existants `import … from 'react-i18next'` (et `'i18next'`) soient redirigés de manière transparente vers `@intlayer/react-i18next` / `@intlayer/i18next` lors de la construction. Aucun changement de fichier source n'est nécessaire.

**Pour Vite :**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` enveloppe le plugin `intlayer()` de `vite-intlayer` et ajoute les alias `react-i18next` / `i18next`. L'utilisation du simple plugin `intlayer()` de `vite-intlayer` compile les dictionnaires mais n'ajoute **pas** ces alias, vous devrez alors renommer les imports vers `@intlayer/*` manuellement (voir l'étape 5).

**Pour Next.js :**

Si vous utilisez `next-i18next` (intégration Pages Router), installez `@intlayer/next-i18next` et `next-intlayer` :

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

Puis ajoutez le plugin de compatibilité à votre `next.config.ts` (il injecte les alias `next-i18next` / `react-i18next` / `i18next`) :

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* vos options */};

export default withIntlayer(nextConfig);
```

> **Vous n'avez plus besoin de `i18next.init()` ou du bootstrap manuel du provider.** Intlayer compile tous les dictionnaires **au moment de la construction**, il n'y a donc pas d'étape de chargement à l'exécution. Le provider aliasé gère l'initialisation pour vous.

</Step>

</Steps>

C'est tout pour la migration rapide. Votre application fonctionne désormais sur Intlayer tout en conservant chaque import et API `react-i18next` intacts.

> **Clés de traduction typées.** Une fois vos dictionnaires compilés, importez `useTranslation` depuis `@intlayer/react-i18next` et votre instance i18next (pour `getFixedT`) depuis `@intlayer/i18next` (voir l’étape 5) pour les typer d'après votre contenu : votre IDE autocomplète les clés et les chemins invalides sont des erreurs TypeScript au build. Les imports `react-i18next` / `i18next` inchangés conservent les types de la bibliothèque d'origine. Aucune autre configuration n'est nécessaire.
>
> ```tsx
> // 'about' est une clé de dictionnaire enregistrée → t() n'accepte que des chemins valides
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autocomplété
> t("does.not.exist"); // ✗ Erreur TypeScript
>
> // Côté serveur (instance i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ typé
> ```

## Migration complète

Les étapes ci-dessous sont facultatives et peuvent être effectuées de manière incrémentielle. Elles débloquent l'ensemble des fonctionnalités d'Intlayer : éditeur visuel, Intlayer Studio, fichiers de contenu typés, traduction alimentée par l'IA, et plus encore.

<Steps>
<Step number={5} title="Renommage explicite des imports (optionnel)" isOptional={true}>

Les plugins Intlayer gèrent déjà l'aliassage au niveau du bundler. Si vous préférez rendre la dépendance explicite dans vos fichiers sources, vous pouvez renommer les imports manuellement :

| Avant                                              | Après                                                        |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Pour Next.js (`next-i18next`) :

| Avant                                                                          | Après                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

</Step>
<Step number={6} title="Activer l'automatisation de la traduction alimentée par l'IA" isOptional={true}>

Une fois Intlayer configuré, utilisez sa CLI pour remplir automatiquement les traductions manquantes :

```bash packageManager="npm"
# Tester les traductions manquantes (ajouter au CI)
npx intlayer test

# Remplir les traductions manquantes avec l'IA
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

Ajoutez la configuration de l'IA à `intlayer.config.ts` :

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

> Consultez la [documentation de la CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md) pour toutes les options disponibles.

- [documentation de la CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)

</Step>

</Steps>

## Ce que vous pouvez supprimer après la migration

Une fois les adaptateurs de compatibilité en place, le code standard `react-i18next` / `i18next` suivant peut être supprimé :

| Fichier / modèle                          | Pourquoi ce n'est plus nécessaire                                                                                                                                |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| appels `i18next.init()`                   | Le provider d'Intlayer initialise tout automatiquement ; il n'y a pas d'étape de chargement à l'exécution.                                                       |
| `I18nextProvider` / `initReactI18next`    | Le plugin Intlayer gère l'injection et le bootstrap en coulisses.                                                                                                |
| Bundles de langue JSON (`locales/*.json`) | Les bundles JSON ne sont nécessaires que tant qu'une règle de contenu les lit. Une fois passé aux fichiers `.content.ts`, vous pouvez supprimer le dossier JSON. |

Pour aller plus loin, Intlayer **découvre tous les fichiers `.content.ts` et `.content.json`** de votre codebase (partout dans le projet, sauf `node_modules` et les sorties de build). Placez `my-component.content.ts` à côté de `MyComponent.tsx` et il est pris en compte au build : sans configuration, import, enregistrement ni index central.

## Configurer TypeScript

Intlayer utilise l'augmentation de module pour fournir une intellisense TypeScript complète pour vos clés de traduction. Assurez-vous que votre `tsconfig.json` inclut les types générés automatiquement :

```json5 fileName="tsconfig.json"
{
  // ... Vos configurations TypeScript existantes
  "include": [
    // ... Vos configurations TypeScript existantes
    ".intlayer/**/*.ts", // Inclure les types générés automatiquement
  ],
}
```

## Configuration Git

Ajoutez le répertoire généré par Intlayer à votre `.gitignore` :

```plaintext fileName=".gitignore"
# Ignorer les fichiers générés par Intlayer
.intlayer
```

## Questions fréquentes

<FAQ>

<Question title="Comment faire du lazy loading des traductions après la migration depuis react-i18next ?">

Vous n'avez plus besoin de `i18next-http-backend`, et `loadNamespaces()` ne fait rien dans l'adaptateur. Intlayer découpe le contenu par dictionnaire au build. Pour charger chaque locale à la demande, définissez `dictionary.importMode` sur `'dynamic'` dans `intlayer.config.ts`. Le mode dynamic s'appuie sur Suspense, gardez donc une limite `<Suspense>` autour des composants traduits.

</Question>

<Question title="Puis-je utiliser useIntlayer et le useTranslation de react-i18next dans la même application ?">

Oui. Une fois l'adaptateur en place, les deux hooks lisent les dictionnaires Intlayer, vous pouvez donc migrer un composant à la fois. Les composants existants gardent `useTranslation`, tandis que les nouveaux déclarent un fichier `.content.ts` et appellent `useIntlayer` de `react-intlayer`. Quand vous déplacez un namespace, supprimez ses entrées JSON pour qu'une seule source déclare chaque clé.

</Question>

<Question title="La traduction par IA va-t-elle écraser mes fichiers JSON react-i18next existants ?">

`intlayer fill` s'exécute en mode `complete` par défaut : il ajoute ce qui manque et laisse les traductions existantes telles quelles. Il écrit dans vos fichiers JSON et conserve l'ordre des clés, l'imbrication et l'indentation. `--mode review` repasse aussi sur les clés existantes. Consultez la [commande `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md).

</Question>

</FAQ>

## Aller plus loin

- [Éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Extension VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Intlayer avec React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md)
- [Intlayer avec Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)
