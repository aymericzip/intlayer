---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrer d'i18next vers Intlayer"
description: "Migrez une app JavaScript ou TypeScript d'i18next vers Intlayer pas à pas, en commençant par l'adaptateur @intlayer/i18next pour ne rien casser."
keywords:
  - i18next
  - intlayer
  - migration
  - internationalisation
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Lire les fichiers de messages avec une règle de contenu à la place du plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrer de i18next à Intlayer

## Pourquoi migrer de i18next à Intlayer ?

<AccordionGroup>
<Accordion header="Taille du bundle">

Ne chargez que le contenu utile à chaque page, pas des fichiers JSON entiers. Intlayer aide à **réduire la taille de votre bundle et de vos pages jusqu'à 50 %**.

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

Il existe deux stratégies complémentaires pour migrer de `i18next` à Intlayer :

1. **Adaptateur de compatibilité (recommandé pour les applications existantes)**: Installez `@intlayer/i18next`. Ce package expose **exactement la même API** que `i18next` mais délègue tout le travail de traduction à Intlayer en coulisses. Vous conservez vos appels existants à `i18next.t()`, `i18next.changeLanguage()`, et `createInstance()`, le seul changement est le chemin d'importation et l'initialisation.

2. **Migration complète**: Remplacez progressivement les API `i18next` par des outils natifs Intlayer et colocalisez le contenu dans des fichiers `.content.ts`.

Ce guide couvre d'abord la **Stratégie 1** (adaptateur de compatibilité prêt à l'emploi), puis passe en revue la migration complète optionnelle.

## Table des Matières

<TOC/>

## Migration rapide

Les étapes suivantes sont le minimum requis pour faire fonctionner votre application `i18next` existante sur Intlayer avec zéro changement de code.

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

Elle détecte `i18next` et branche Intlayer derrière, sans modifier vos composants :

- installe Intlayer et l'adaptateur `@intlayer/i18next`
- déplace `i18next` dans les `devDependencies`, car l'adaptateur prend sa place dans le bundle
- crée `intlayer.config.ts` avec une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) pointant vers vos fichiers de messages existants
- ajoute `i18nextVitePlugin` à `vite.config.ts`
- laisse vos routes, providers et layouts intacts

Avec `--interactive`, vous pouvez aussi ajouter des outils optionnels : traduction par IA, workflows GitHub Actions, skills pour agents, serveur MCP, extension VS Code et Studio.

> Les agents IA et les jobs de CI ne peuvent pas répondre aux prompts : lancez `npx intlayer init` sans `--interactive`.

La commande ignore ce qui est déjà configuré, vous pouvez donc la relancer sans risque. Consultez la [référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md) pour toutes les options et sous-commandes.

- [Référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md)

Si vous avez lancé `init`, les étapes 2 à 4 sont déjà faites : vérifiez les fichiers générés pour terminer la migration rapide.

</Step>
<Step number={2} title="Installer les packages Intlayer">

Installez les packages principaux d'Intlayer et l'adaptateur de compatibilité :

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> Gardez `i18next` installé : l'adaptateur le déclare en peer dependency et utilise ses types (`devDependencies` suffit).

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
      // correspond à la syntaxe d'espace réservé i18next : {{name}}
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
<Step number={4} title="Mettre à jour les alias du bundle (Optionnel)">

Si vous utilisez un bundle (Vite, Webpack, esbuild), vous pouvez injecter un alias de module afin que `import ... from 'i18next'` se résolve automatiquement vers `@intlayer/i18next`. Cela élimine le besoin de modifier manuellement les imports dans votre base de code.

**Pour Vite :**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` enveloppe le plugin `intlayer()` de `vite-intlayer` et ajoute l'alias `i18next` → `@intlayer/i18next` pour vous. L'utilisation du simple plugin `intlayer()` de `vite-intlayer` compile les dictionnaires mais n'ajoute **pas** cet alias, vous devrez alors renommer les imports vers `@intlayer/i18next` manuellement (voir l'étape suivante).

</Step>

</Steps>

C'est tout pour la migration rapide. Votre application fonctionne désormais sur Intlayer tout en conservant chaque import et API `i18next` intacts.

## Migration complète

Les étapes ci-dessous sont facultatives et peuvent être effectuées de manière incrémentielle. Elles débloquent l'ensemble des fonctionnalités d'Intlayer : éditeur visuel, Intlayer Studio, fichiers de contenu typés, traduction alimentée par l'IA, et plus encore.

<Steps>
<Step number={5} title="Renommage explicite des imports (optionnel)" isOptional={true}>

Si vous préférez rendre la dépendance explicite dans vos fichiers sources, ou si vous n'utilisez pas de plugin de bundle pour aliasser les imports, vous pouvez renommer les imports manuellement :

| Avant                                      | Après                                                |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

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

Une fois l'adaptateur de compatibilité en place, le code standard `i18next` suivant peut être supprimé :

| Fichier / modèle                          | Pourquoi ce n'est plus nécessaire                                                                                                                                                                         |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| appels `i18next.init()`                   | Intlayer initialise tout automatiquement ; il n'y a pas d'étape de chargement à l'exécution. Conservez un appel qui définit des options comme `defaultNS` ou `interpolation` : l'adaptateur les applique. |
| `i18next.use(...)`                        | Intlayer n'utilise pas de plugins, de backends ou de détecteurs de langue i18next.                                                                                                                        |
| Bundles de langue JSON (`locales/*.json`) | Les bundles JSON ne sont nécessaires que tant qu'une règle de contenu les lit. Une fois passé aux fichiers `.content.ts`, vous pouvez supprimer le dossier JSON.                                          |

Pour aller plus loin, Intlayer **découvre tous les fichiers `.content.ts` et `.content.json`** de votre codebase (partout dans le projet, sauf `node_modules` et les sorties de build). Placez `my-component.content.ts` à côté de `my-component.ts` et il est pris en compte au build : sans configuration, import, enregistrement ni index central.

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

<Question title="Qu'est-ce qui remplace i18next-browser-languagedetector et i18next-http-backend après la migration ?">

Rien n'a besoin d'être chargé en HTTP : Intlayer compile vos dictionnaires au build. La détection de la langue, c'est différent. L'instance `@intlayer/i18next` démarre sur `lng`, ou sur votre `defaultLocale`, et n'exécute aucun détecteur. Lisez vous-même la locale du visiteur et passez-la à `i18next.changeLanguage()`.

</Question>

<Question title="Pourquoi les resources passées à i18next.init() sont-elles ignorées après la migration ?">

L'adaptateur lit les messages dans les dictionnaires Intlayer compilés, les `resources` passées à `init()` ou `createInstance()` sont donc ignorées et un warning est affiché. Faites pointer une règle de contenu vers les fichiers JSON qui alimentaient `resources`, puis supprimez l'option. Conservez le reste de l'appel `init()`, comme `defaultNS` ou `interpolation`.

</Question>

<Question title="Comment les namespaces i18next correspondent-ils aux dictionnaires Intlayer ?">

Un namespace devient un dictionnaire, `t('common:title')` lit donc le champ `title` du dictionnaire `common`. Avec un fichier par namespace, utilisez un chemin comme `./src/locales/{{locale}}/{{key}}.json`. Avec tous les namespaces en clés de premier niveau d'un fichier unique par locale, gardez `splitKeys: true`. Consultez les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md).

</Question>

<Question title="Puis-je migrer un backend Node.js depuis i18next sans bundler ?">

Oui. Il n'y a pas de bundler pour aliaser les imports, renommez donc `from 'i18next'` en `from '@intlayer/i18next'` dans vos fichiers serveur, et lancez `npx intlayer build` avant de démarrer le serveur pour que les dictionnaires existent. Dans les handlers de requête, `i18next.getFixedT(locale)` limite la langue à une seule requête.

</Question>

</FAQ>

## Aller plus loin

- [Éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Extension VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
