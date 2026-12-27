---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrer de next-i18next vers Intlayer"
description: "Migrez une app Next.js de next-i18next vers Intlayer pas à pas, en commençant par l'adaptateur @intlayer/next-i18next pour ne rien casser."
keywords:
  - next-i18next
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
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Lire les fichiers de messages avec une règle de contenu à la place du plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrer de next-i18next à Intlayer

## Pourquoi migrer de next-i18next à Intlayer ?

<AccordionGroup>
<Accordion header="Taille du bundle">

Ne chargez que le contenu utile à chaque page, pas des fichiers JSON entiers. Sur un build Next.js statique, la librairie `next-intlayer` pèse **5,2 Ko** gzippés, contre 21,3 Ko pour `next-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md)).

![Taille gzippée des librairies sur un build Next.js statique : next-intlayer 5,2 Ko, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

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

Étant donné que `next-i18next` enveloppe `react-i18next` et `i18next` en coulisses, il existe deux stratégies complémentaires pour migrer vers Intlayer :

1. **Adaptateur de compatibilité (recommandé pour les applications existantes)**: Installez `@intlayer/next-i18next`, `@intlayer/react-i18next`, et `@intlayer/i18next`. Ces packages exposent **exactement la même API** que leurs homologues mais délèguent tout le travail de traduction à Intlayer. Vous conservez vos appels existants à `useTranslation`, `appWithTranslation`, `serverSideTranslations`, et le routage des pages Next.js intacts, le seul changement est l'initialisation.

2. **Migration complète**: Remplacez progressivement les API `next-i18next` par des hooks natifs Intlayer (`useIntlayer`) et colocalisez le contenu dans des fichiers `.content.ts` avec vos composants.

Ce guide couvre d'abord la **Stratégie 1** (adaptateur de compatibilité prêt à l'emploi), puis passe en revue la migration complète optionnelle.

## Table des Matières

<TOC/>

## Migration rapide

Les étapes suivantes sont le minimum requis pour faire fonctionner votre application Next.js Pages Router existante sur Intlayer avec zéro changement de code dans vos pages et composants.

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

Elle détecte `next-i18next` et branche Intlayer derrière, sans modifier vos composants :

- installe Intlayer et les adaptateurs `@intlayer/next-i18next`, `@intlayer/react-i18next` et `@intlayer/i18next`
- déplace `next-i18next` dans les `devDependencies`, car l'adaptateur prend sa place dans le bundle
- crée `intlayer.config.ts` avec une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) pointant vers vos fichiers de messages existants
- enveloppe `next.config.ts` avec le plugin de l'adaptateur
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
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> Gardez `next-i18next`, `react-i18next` et `i18next` installés : les adaptateurs les déclarent en peer dependencies et utilisent leurs types (`devDependencies` suffit).

</Step>
<Step number={3} title="Configurer Intlayer">

La commande `intlayer init` crée un fichier `intlayer.config.ts` de démarrage. Mettez-le à jour pour qu'il corresponde à vos locales existantes et pointez une règle de contenu vers vos fichiers de messages `next-i18next` (généralement dans `public/locales`) :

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
      // correspond à la syntaxe d'espace réservé i18next : {{name}}
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** associe une locale et un namespace (`key`) au chemin de leur fichier JSON, depuis la racine du projet. Intlayer surveille ces fichiers en développement. L'option `format: 'i18next'` garantit que les placeholders sont parsés correctement pour `next-i18next`.

</Step>
<Step number={4} title="Mettre à jour la Configuration Next.js">

Enveloppez votre `next.config.ts` (ou `.js`) existant avec `createNextI18nPlugin` depuis `@intlayer/next-i18next/plugin`. Cette enveloppe compose `withIntlayer` **et** injecte les alias `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`, de sorte que vos appels existants `import { useTranslation } from 'next-i18next'` soient redirigés de manière transparente lors de la construction. Aucun changement de fichier source n'est nécessaire.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router : gardez le bloc i18n intégré, qui route les locales
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **Gardez `next-i18next.config.js` tant que `next.config.ts` importe son bloc `i18n`** : le Pages Router route les locales avec lui, et le plugin lit `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` et `interpolation.escapeValue` dans ce fichier. Le chargement des dictionnaires ne demande aucune configuration : Intlayer compile tous les dictionnaires **au build**.
>
> Préférez-vous le `withIntlayer` simple de `next-intlayer/server` ? Il compile vos dictionnaires mais n'ajoute **pas** les alias `next-i18next` / `react-i18next` / `i18next`, vous devrez alors renommer les imports vers `@intlayer/*` manuellement (voir l'étape 5).

</Step>

</Steps>

C'est tout pour la migration rapide. Votre application Next.js fonctionne désormais sur Intlayer tout en conservant chaque appel à `useTranslation`, `serverSideTranslations`, et `appWithTranslation` intact.

> **Clés de traduction typées.** Une fois vos dictionnaires compilés, importez `useTranslation` depuis `@intlayer/next-i18next` et votre instance i18next (pour `getFixedT`) depuis `@intlayer/i18next` (voir l’étape 5) pour les typer d'après votre contenu : votre IDE autocomplète les clés et les chemins invalides sont des erreurs TypeScript au build. Les imports `next-i18next` / `react-i18next` / `i18next` inchangés conservent les types de la bibliothèque d'origine. Aucune autre configuration n'est nécessaire.
>
> ```tsx
> // Pages Router, 'about' est une clé de dictionnaire enregistrée
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autocomplété
> t("does.not.exist"); // ✗ Erreur TypeScript
>
> // getStaticProps / getServerSideProps (instance i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ typé
> ```

## Migration complète

Les étapes ci-dessous sont facultatives et peuvent être effectuées de manière incrémentielle. Elles débloquent l'ensemble des fonctionnalités d'Intlayer : éditeur visuel, Intlayer Studio, fichiers de contenu typés, traduction alimentée par l'IA, et plus encore.

<Steps>
<Step number={5} title="Renommage explicite des imports (optionnel)" isOptional={true}>

Le plugin Intlayer gère déjà l'aliassage au niveau du bundler. Si vous préférez rendre la dépendance explicite dans vos fichiers sources, vous pouvez renommer les imports manuellement :

| Avant                                                                          | Après                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

Ce sont des **remplacements directs**, aucun changement de signatures d'appel, d'arguments ou de types de retour n'est requis.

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
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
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

Une fois l'adaptateur de compatibilité en place, le code standard `next-i18next` suivant peut être supprimé :

| Fichier / modèle                                 | Pourquoi ce n'est plus nécessaire                                                                                                                                |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                         | Le chargement des dictionnaires passe dans `intlayer.config.ts`. Gardez le fichier pour le bloc de routage `i18n` ou les options d'exécution comme `fallbackNS`. |
| `next-i18next` dans `package.json`               | Déplacez-le dans `devDependencies` : `@intlayer/next-i18next` prend sa place dans le bundle, mais le déclare toujours en peer dependency.                        |
| Bundles de langue JSON (`public/locales/*.json`) | Les bundles JSON ne sont nécessaires que tant qu'une règle de contenu les lit. Une fois passé aux fichiers `.content.ts`, vous pouvez supprimer le dossier JSON. |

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

<Question title="Puis-je migrer depuis next-i18next sans passer au App Router ?">

Oui. Gardez le Pages Router, votre `getStaticProps` et `appWithTranslation`, et enveloppez `next.config.ts` avec `createNextI18nPlugin()`. Vos URL de locale restent identiques, car le bloc `i18n` intégré de Next.js continue de les router. Une migration vers le App Router est un projet distinct, que vous pourrez planifier plus tard.

</Question>

<Question title="Ai-je encore besoin de serverSideTranslations après la migration depuis next-i18next ?">

Vous pouvez laisser les appels en place. La version de l'adaptateur ne charge plus de fichiers JSON : elle renvoie les props au format attendu par `appWithTranslation`, et applique une surcharge de configuration si vous en passez une. En développement, elle indique que l'appel n'a pas d'utilité avec Intlayer. Les nouvelles pages n'en ont pas besoin pour obtenir leurs dictionnaires.

</Question>

<Question title="next-i18next.config.js fonctionne-t-il encore après la migration vers Intlayer ?">

En partie. Le plugin y lit `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` et `interpolation.escapeValue`, et le Pages Router utilise toujours son bloc `i18n`. Le chargement des messages passe dans `intlayer.config.ts`, déclarez-y donc les mêmes locales et faites pointer une règle de contenu vers `public/locales`.

</Question>

</FAQ>

## Aller plus loin

- [Éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Extension VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Intlayer avec Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_page_router.md)
