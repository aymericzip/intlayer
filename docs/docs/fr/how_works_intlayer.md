---
createdAt: 2024-08-12
updatedAt: 2026-12-12
priority: 8
title: "Comment fonctionne Intlayer : architecture"
description: Apprenez comment Intlayer fonctionne en interne. Comprenez l'architecture et les composants qui rendent Intlayer puissant.
keywords:
  - Intlayer
  - Comment ça marche
  - Architecture
  - Composants
  - Fonctionnement interne
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 9.11.0
    date: 2026-12-12
    changes: "Utiliser `await getIntlayer` au lieu de `getIntlayerAsync` (déprécié)"
  - version: 9.10.0
    date: 2026-12-07
    changes: "Ajout des adaptateurs compat, regroupement des packages par catégorie, mise à jour du graphe de dépendances, fusion de @intlayer/editor-react dans @intlayer/design-system"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Comment Intlayer fonctionne

## Table des matières

<TOC/>

## Vue d'ensemble

L'idée principale derrière Intlayer est d'adopter une gestion de contenu par composant. Ainsi, l'idée derrière Intlayer est de vous permettre de déclarer votre contenu n'importe où dans votre base de code, comme dans le même répertoire que votre composant.

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

Pour ce faire, le rôle d'Intlayer est de trouver tous vos `fichiers de déclaration de contenu`, dans tous les formats différents présents dans votre projet, puis de générer les `dictionnaires` à partir de ceux-ci.

Il y a donc deux étapes principales :

- Étape de construction
- Étape d'interprétation

### Étape de construction des dictionnaires

L'étape de construction peut être réalisée de trois manières :

- en utilisant la CLI avec `npx intlayer build`
- en utilisant [l'extension vscode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- en utilisant les plugins d'application tels que le package [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/vite-intlayer/exports.md), ou leurs équivalents pour [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/next-intlayer/exports.md). Lorsque vous utilisez l'un de ces plugins, Intlayer construira automatiquement vos dictionnaires lorsque vous démarrez (dev) ou construisez (prod) votre application.

1. Déclaration des fichiers de contenu
   - Les fichiers de contenu peuvent être définis dans divers formats, tels que TypeScript, ECMAScript, CommonJS ou JSON.
   - Les fichiers de contenu peuvent être définis partout dans le projet, ce qui permet une meilleure maintenance et évolutivité. Il est important de respecter les conventions d'extension de fichier pour les fichiers de contenu. Cette extension est par défaut `*.content.{js|cjs|mjs|ts|tsx|json}`, mais elle peut être modifiée dans le [fichier de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

2. Génération des `dictionnaires`
   - Les dictionnaires sont générés à partir des fichiers de contenu. Par défaut, les dictionnaires Intlayer sont générés dans le répertoire `.intlayer/dictionaries` du projet.
   - Ces dictionnaires sont générés dans différents formats pour répondre à tous les besoins et optimiser les performances de l'application.

3. Génération des types de dictionnaires

Basé sur vos `dictionnaires`, Intlayer générera des types pour les rendre utilisables dans votre application.

- Les types de dictionnaires sont générés à partir des `fichiers de déclaration de contenu` d'Intlayer. Par défaut, les types de dictionnaires Intlayer sont générés dans le répertoire `.intlayer/types` du projet.

Parmi les types générés, les types de dictionnaires Intlayer ou même les types de configuration de langue sont ajoutés au fichier `types/intlayer.d.ts` et utilisés par d'autres packages. Pour cela, il est nécessaire que le fichier `tsconfig.json` soit configuré pour inclure le répertoire `types` du projet.

### Étape d'interprétation des dictionnaires

Avec Intlayer, vous accéderez à votre contenu dans votre application en utilisant le hook `useIntlayer`.

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

Ce hook gérera pour vous la détection de la locale et renverra le contenu pour la locale actuelle. En utilisant ce hook, vous pourrez également interpréter le markdown, gérer la pluralisation, et bien plus encore.

> Pour voir toutes les fonctionnalités d'Intlayer, vous pouvez lire la [documentation des dictionnaires](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md).

- [documentation des dictionnaires](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)

## Contenu distant

Intlayer vous permet de déclarer du contenu localement, puis de l'exporter vers le CMS pour le rendre éditable par votre équipe non technique.

Ainsi, vous pourrez pousser et tirer du contenu depuis le CMS vers votre application, de manière similaire à ce que vous faites avec Git pour votre code.

Pour les dictionnaires externalisés utilisant le CMS, Intlayer effectue une opération de récupération basique pour obtenir les dictionnaires distants et les fusionne avec vos dictionnaires locaux. Si configuré sur votre projet, Intlayer gérera automatiquement la récupération du contenu depuis le CMS au démarrage de l'application (dev) ou lors de la construction (prod).

## Éditeur visuel

Intlayer fournit également un éditeur visuel pour vous permettre d'éditer votre contenu de manière visuelle. Cet [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) est disponible dans le package externe `intlayer-editor`.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)

![éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.gif?raw=true)

- Le serveur est une simple application Express qui écoute les requêtes du client et récupère le contenu de votre application, tels que les `dictionaries` et la configuration pour les rendre accessibles côté client.
- D'autre part, le client est une application React qui est utilisée pour interagir avec votre contenu via une interface visuelle.

- Le serveur est une simple application Express qui écoute les requêtes du client et récupère le contenu de votre application, tels que les `dictionaries` et la configuration pour le rendre accessible côté client.
- D'autre part, le client est une application React utilisée pour interagir avec votre contenu via une interface visuelle.
  Lorsque vous appelez votre contenu en utilisant `useIntlayer` et que l'éditeur est activé, il enveloppe automatiquement vos chaînes avec un objet Proxy nommé `IntlayerNode`. Ce nœud utilise `window.postMessage` pour communiquer avec un iframe encapsulé contenant l'interface de l'éditeur visuel.  
  Du côté de l'éditeur, celui-ci écoute ces messages et simule une interaction réelle avec votre contenu, vous permettant d'éditer le texte directement dans le contexte de votre application.

## Optimisation de la construction de l'application

Pour optimiser la taille du bundle de votre application, Intlayer fournit deux plugins pour optimiser la construction de votre application : les plugins `@intlayer/babel` et `@intlayer/swc`.
Les plugins Babel et SWC fonctionnent en analysant l'arbre de syntaxe abstraite (AST) de votre application pour remplacer les appels aux fonctions Intlayer par du code optimisé. Ce processus rend votre bundle final plus léger en production en s'assurant que seuls les dictionnaires réellement utilisés sont importés, optimisant ainsi le découpage des chunks et réduisant la taille du bundle.

Les plugins Babel et SWC fonctionnent en analysant l'Abstract Syntax Tree (AST) de votre application pour remplacer les appels des fonctions Intlayer par du code optimisé. Ce processus rend votre bundle final plus léger en production en garantissant que seuls les dictionnaires réellement utilisés sont importés, en optimisant le chunking et en réduisant la taille du bundle.

En mode développement, Intlayer utilise une importation statique centralisée pour les dictionnaires afin de simplifier l'expérience de développement.

En activant l'option `importMode = "dynamic"` dans la configuration `dictionary` de la [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md), Intlayer utilisera l'importation dynamique pour charger les dictionnaires. Cette option est désactivée par défaut pour éviter le traitement asynchrone lors du rendu de l'application.

- [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

> `@intlayer/babel` est disponible par défaut dans le package `vite-intlayer`,

> `@intlayer/swc` n'est pas installé par défaut dans le package `next-intlayer` car les plugins SWC sont encore expérimentaux sur Next.js.

Pour voir comment configurer la construction de votre application, vous pouvez lire la [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

## Packages

Intlayer est composé de plusieurs packages, chacun ayant un rôle spécifique dans le processus de traduction. Voici une représentation graphique de la structure de ce package :

<Tabs group="framework">
  <Tab label="React" value="react">

![packages d'intlayer: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![packages d'intlayer: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![packages d'intlayer: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![packages d'intlayer: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![packages d'intlayer: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![packages d'intlayer: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![packages d'intlayer: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![packages d'intlayer: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="Backend" value="backend">

![packages d'intlayer: Backend](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="Outils de dev" value="dev-tools">

![packages d'intlayer: Outils de dev](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

Le package `intlayer` est utilisé dans les applications pour déclarer du contenu dans des fichiers de contenu.

### Frameworks Frontend

<Tabs group="framework">
  <Tab label="React" value="react">

Le package `react-intlayer` est utilisé pour interpréter les dictionnaires Intlayer et les rendre utilisables dans les applications React.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Le package `next-intlayer` est utilisé comme une couche au-dessus de `react-intlayer` pour rendre les dictionnaires Intlayer utilisables dans les applications Next.js. Il intègre des fonctionnalités essentielles pour faire fonctionner Intlayer dans un environnement Next.js, telles que le middleware de traduction, le routage ou la configuration du fichier `next.config.js`.

  </Tab>
  <Tab label="Vue" value="vue">

Le package `vue-intlayer` est utilisé pour interpréter les dictionnaires Intlayer et les rendre utilisables dans les applications Vue.

  </Tab>
  <Tab label="Nuxt" value="nuxt">

Le package `nuxt-intlayer` est un module Nuxt permettant de rendre les dictionnaires Intlayer utilisables dans les applications Nuxt. Il intègre des fonctionnalités essentielles pour faire fonctionner Intlayer dans un environnement Nuxt, telles que le middleware de traduction, le routage ou la configuration du fichier `nuxt.config.js`.

  </Tab>
  <Tab label="Svelte" value="svelte">

Le package `svelte-intlayer` est utilisé pour interpréter les dictionnaires Intlayer et les rendre utilisables dans les applications Svelte.

  </Tab>
  <Tab label="Solid" value="solid">

Le package `solid-intlayer` est utilisé pour interpréter les dictionnaires Intlayer et les rendre utilisables dans les applications Solid.js.

  </Tab>
  <Tab label="Preact" value="preact">

Le package `preact-intlayer` est utilisé pour interpréter les dictionnaires Intlayer et les rendre utilisables dans les applications Preact.

  </Tab>
  <Tab label="Angular" value="angular">

Le package `angular-intlayer` est utilisé pour interpréter les dictionnaires Intlayer et les rendre utilisables dans les applications Angular.

  </Tab>
  <Tab label="Astro" value="astro">

Le paquet `astro-intlayer` fournit les outils nécessaires pour intégrer Intlayer dans des applications Astro. Il configure le routage par locale et la gestion des dictionnaires.

  </Tab>
  <Tab label="Remix" value="remix">

Le paquet `remix-intlayer` fournit les outils nécessaires pour intégrer Intlayer dans des applications Remix. Il configure le routage par locale, le contexte côté serveur et la gestion des dictionnaires.

  </Tab>
  <Tab label="React Native" value="react-native">

Le package `react-native-intlayer` fournit des outils qui intègrent des plugins pour qu'Intlayer fonctionne avec le bundler Metro.

  </Tab>
  <Tab label="Lit" value="lit">

Le package `lit-intlayer` fournit des outils et des composants pour interpréter et utiliser les dictionnaires Intlayer dans les applications Lit.

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Le package `vanilla-intlayer` fournit des outils pour intégrer Intlayer dans des applications en JavaScript vanilla, HTML ou PHP.

  </Tab>
</Tabs>

### Frameworks Backend

<Tabs group="backend">
  <Tab label="Express" value="express">

Le package `express-intlayer` est utilisé pour utiliser Intlayer sur un backend Express.js.

  </Tab>
  <Tab label="Fastify" value="fastify">

Le package `fastify-intlayer` fournit un plugin pour les applications Fastify afin de gérer l'internationalisation. Il détecte la locale de l'utilisateur et décore l'objet request.

  </Tab>
  <Tab label="Hono" value="hono">

Le paquet `hono-intlayer` fournit un middleware pour les applications Hono afin de gérer l'internationalisation. Il détecte la langue de l'utilisateur et remplit l'objet de contexte.

  </Tab>
  <Tab label="Elysia" value="elysia">

Le package `elysia-intlayer` fournit un plugin pour les applications Elysia afin de gérer l'internationalisation. Il détecte la locale de l'utilisateur et injecte un objet `intlayer` dans le contexte de route.

  </Tab>
  <Tab label="AdonisJS" value="adonis">

Le package `adonis-intlayer` fournit un middleware pour les applications AdonisJS afin de gérer l'internationalisation. Il détecte la locale de l'utilisateur et fournit des fonctions de traduction.

  </Tab>
</Tabs>

### Adaptateurs compat

Les adaptateurs compat conservent l'API d'une librairie i18n existante et la servent depuis les dictionnaires Intlayer, pour migrer sans réécrire vos composants.

- [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- Le package `@intlayer/i18next` expose l'API de `i18next` (`init`, `t`, `changeLanguage`). Voir l'[adaptateur i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/i18next.md).
- Le package `@intlayer/react-i18next` expose l'API de `react-i18next` (`useTranslation`, `Trans`, `I18nextProvider`). Voir l'[adaptateur react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-i18next.md).
- Le package `@intlayer/next-i18next` expose l'API de `next-i18next` (`appWithTranslation`, `serverSideTranslations`, `useTranslation`). Voir l'[adaptateur next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-i18next.md).

  </Tab>
  <Tab label="next-intl" value="next-intl">

- Le package `@intlayer/next-intl` expose l'API de `next-intl` (`useTranslations`, `getTranslations`, `NextIntlClientProvider`). Voir l'[adaptateur next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-intl.md).
- Le package `@intlayer/use-intl` expose l'API de `use-intl` (`useTranslations`, `useFormatter`, `IntlProvider`). `@intlayer/next-intl` est construit dessus.

  </Tab>
  <Tab label="react-intl" value="react-intl">

Le package `@intlayer/react-intl` expose l'API de `react-intl` (`useIntl`, `FormattedMessage`, `IntlProvider`). Voir l'[adaptateur react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-intl.md).

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

Le package `@intlayer/vue-i18n` expose l'API de `vue-i18n` (`createI18n`, `useI18n`). Voir l'[adaptateur vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/vue-i18n.md).

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

Le package `@intlayer/nuxtjs-i18n` expose l'API de `@nuxtjs/i18n` (`useI18n`, `useLocalePath`, `NuxtLinkLocale`). Voir l'[adaptateur @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/nuxtjs-i18n.md).

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

Le package `@intlayer/svelte-i18n` expose l'API de `svelte-i18n` (`_`, `locale`, `format`). Voir l'[adaptateur svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/svelte-i18n.md).

  </Tab>
  <Tab label="Lingui" value="lingui">

Le package `@intlayer/lingui` expose l'API de `Lingui` (`useLingui`, `Trans`, `I18nProvider`). Voir l'[adaptateur Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/lingui.md).

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

Le package `@intlayer/ngx-translate` expose l'API de `ngx-translate` (`TranslateService`, `TranslatePipe`, `provideTranslateService`). Voir l'[adaptateur ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/ngx-translate.md).

  </Tab>
</Tabs>

### Packages internes

Ces packages font fonctionner les autres packages Intlayer. Vous n'avez généralement pas besoin de les installer vous-même.

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

Le package `@intlayer/core` est le package principal d'Intlayer. Il contient des fonctions de gestion de traduction et de dictionnaires. `@intlayer/core` est multiplateforme et est utilisé par d'autres packages pour effectuer l'interprétation des dictionnaires.

  </Tab>
  <Tab label="@intlayer/cli" value="cli">

Le package `@intlayer/cli` est un package NPM utilisé pour déclarer les scripts liés aux interfaces en ligne de commande d'Intlayer. Il garantit l'uniformité de toutes les commandes CLI d'Intlayer. Ce package est notamment consommé par les packages [intlayer-cli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer-cli/exports.md) et [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/exports.md).

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

Le package `@intlayer/engine` est utilisé pour surveiller les fichiers de contenu et régénérer le dictionnaire modifié à chaque modification.

  </Tab>
  <Tab label="@intlayer/dictionaries-entry" value="dictionaries-entry">

Le package `@intlayer/dictionaries-entry` renvoie le chemin d'entrée des dictionnaires Intlayer : les dictionnaires fusionnés depuis sa racine, et les versions non fusionnées, distantes, dynamiques et fetch depuis ses sous-chemins `/unmerged`, `/remote`, `/dynamic` et `/fetch`. Comme il est impossible de rechercher dans le système de fichiers depuis le navigateur, l'utilisation de bundlers tels que Webpack ou Rollup pour récupérer le chemin d'entrée des dictionnaires n'est pas possible. Le package et ses sous-chemins sont conçus pour être aliasés, permettant une optimisation du bundling avec différents bundlers comme Vite, Webpack et Turbopack.

  </Tab>
  <Tab label="@intlayer/config" value="config">

Le package `@intlayer/config` est utilisé pour configurer les paramètres d'Intlayer, tels que les langues disponibles, les paramètres du middleware Next.js ou les paramètres de l'éditeur intégré.

  </Tab>
  <Tab label="@intlayer/types" value="types">

Le package `@intlayer/types` contient les types TypeScript partagés par les packages Intlayer.

  </Tab>
  <Tab label="@intlayer/api" value="api">

Le package `@intlayer/api` est un SDK API pour interagir avec le backend.

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

Le package `@intlayer/backend-contract` décrit les routes et les schémas de l'API du backend Intlayer. Il est partagé par le backend, `@intlayer/api` et la documentation OpenAPI.

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

Le package `@intlayer/editor` fournit les utilitaires liés à l'éditeur de dictionnaires. Il inclut notamment l'API pour interfacer une application avec l'éditeur Intlayer, ainsi que des utilitaires pour manipuler les dictionnaires. Ce package est multiplateforme.

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

Le package `@intlayer/design-system` partage les composants UI entre le CMS et l'éditeur visuel. Il fournit aussi les états, contextes et hooks React qui connectent une application à l'éditeur visuel, via `@intlayer/design-system/editor`.

  </Tab>
</Tabs>

### Devtools

Outils pour votre terminal, votre éditeur de code, votre linter et vos agents IA.

<Tabs group="devtools">
  <Tab label="intlayer-cli" value="intlayer-cli">

Le package `intlayer-cli` peut être utilisé pour générer des dictionnaires en utilisant la commande `npx intlayer dictionaries build`. Si `intlayer` est déjà installé, le CLI est automatiquement installé et ce package n'est pas nécessaire.

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

Le package `@intlayer/mcp` fournit un serveur MCP (Model Context Protocol) qui offre une assistance IDE alimentée par l'IA, adaptée à l'écosystème Intlayer. Il charge automatiquement la documentation et s'intègre avec la CLI Intlayer.

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

Le package `@intlayer/lsp` fournit un serveur Language Server Protocol (LSP) dédié à Intlayer. Il apporte des fonctionnalités d'EDI telles que l'accès à la définition, la recherche de références, les aperçus au survol, l'autocomplétion des clés de dictionnaire et les diagnostics.

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

Le package `eslint-plugin-intlayer` fournit des règles ESLint et oxlint pour détecter les chaînes non traduites, valider les définitions de dictionnaire et appliquer les meilleures pratiques d'internationalisation.

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

Le package `prettier-plugin-intlayer` formate vos fichiers de déclaration de contenu : il trie les locales de `t()`, les catégories de `plural()` et les conditions de `enu()`. Voir le [plugin Prettier](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/prettier.md).

  </Tab>
</Tabs>

### Packages d'extension

Packages optionnels qui ajoutent des fonctionnalités à Intlayer ou optimisent votre bundle.

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

Le package `intlayer-editor` est utilisé pour permettre l'utilisation de l'éditeur visuel. Ce package, optionnel, peut être installé dans les applications et sera utilisé par le package `react-intlayer`.
Il se compose de deux parties : le serveur et le client.

Le client contient des éléments d'interface utilisateur qui seront utilisés par `react-intlayer`.

Le serveur, basé sur Express, est utilisé pour recevoir les requêtes de l'éditeur visuel et gérer ou modifier les fichiers de contenu.

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

Le package `@intlayer/ai` fournit des fonctionnalités de SDK pour les applications Intlayer, permettant la traduction automatisée et la génération de contenu par IA.

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

Le package `@intlayer/analytics` fournit des outils pour collecter des métriques d'impression de contenu, des analyses par page/locale et au niveau des nœuds, et alimente les tests A/B de contenu.

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

Le package `@intlayer/babel` fournit des outils qui optimisent le bundling des dictionnaires pour les applications basées sur Vite et Webpack.

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

Le package `@intlayer/swc` fournit des outils qui optimisent le bundling des dictionnaires pour les applications Next.js.

  </Tab>
  <Tab label="@intlayer/vue-compiler" value="vue-compiler">

Le package `@intlayer/vue-compiler` permet au compilateur Intlayer et à la commande `extract` de traiter les fichiers Vue.

  </Tab>
  <Tab label="@intlayer/svelte-compiler" value="svelte-compiler">

Le package `@intlayer/svelte-compiler` permet au compilateur Intlayer et à la commande `extract` de traiter les fichiers Svelte.

  </Tab>
</Tabs>

### Packages de compatibilité framework

Ces packages intègrent Intlayer à votre bundler.

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

Inclut le plugin Vite pour intégrer Intlayer avec le [bundler Vite](https://vite.dev/guide/why.html#why-bundle-for-production), ainsi que le middleware pour détecter la locale préférée de l'utilisateur, gérer les cookies et gérer la redirection des URL.

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

Le package `@intlayer/webpack` est utilisé pour fournir une configuration Webpack afin de faire fonctionner une application basée sur Webpack avec Intlayer. Le package fournit également un plugin à ajouter à une application Webpack existante.

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

Inclut les commandes et plugins `react-scripts-intlayer` pour intégrer Intlayer dans les applications basées sur Create React App. Ces plugins sont basés sur [craco](https://craco.js.org/) et incluent une configuration supplémentaire pour le bundler [Webpack](https://webpack.js.org/).

  </Tab>
</Tabs>

### Plugins

Les plugins s'ajoutent dans le champ `plugins` de votre fichier de configuration.

<Tabs group="plugins">
  <Tab label="@intlayer/sync-json-plugin" value="sync-json-plugin">

Le package `@intlayer/sync-json-plugin` synchronise vos fichiers de traduction JSON avec les dictionnaires Intlayer. Voir le [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md).

  </Tab>
  <Tab label="@intlayer/sync-po-plugin" value="sync-po-plugin">

Le package `@intlayer/sync-po-plugin` fait de même pour les fichiers gettext `.po`. Voir le [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md).

  </Tab>
</Tabs>

## Discutez avec notre documentation intelligente

- [Posez vos questions à notre documentation intelligente](https://intlayer.org/doc/chat)

## Questions fréquentes

<FAQ>

<Question title="Quand les dictionnaires sont-ils construits, au moment du build ou à l'exécution ?">

Au moment du build. Le plugin du bundler, ou `npx intlayer build`, analyse vos fichiers `.content.ts`, les résout en dictionnaires dans le dossier `.intlayer`, et génère les types TypeScript correspondants. À l'exécution, vos composants ne font que lire le résultat, si bien qu'aucune analyse ni chargement de fichier ne se produit sur le chemin de la requête.

</Question>
<Question title="Quel poids l'i18n ajoute-t-elle à la taille de mon bundle ?">

Bien moins qu'une configuration basée sur des espaces de noms, car une page ne télécharge jamais un catalogue qu'elle n'affiche pas. Le balisage rendu côté serveur résout son contenu sur le serveur, et le compilateur au moment du build remplace les appels `useIntlayer` par les entrées de dictionnaire exactes qu'un composant utilise, si bien que les clés inutilisées et les langues inutilisées sont éliminées. Les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md) répartissent le reste par locale. Mesuré face aux alternatives habituelles, Intlayer réduit la taille du bundle et des pages jusqu'à 50 %. Voir l'[optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) et le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md).

- [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md)
- [optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)

</Question>
<Question title="Puis-je migrer depuis `i18next`, `next-intl` ou `react-i18next` sans réécrire mes composants ?">

Oui, et il existe deux voies. Vous pouvez migrer le contenu progressivement avec le [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md) ou le [guide de migration next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-intl_to_intlayer.md). Ou vous pouvez conserver entièrement votre API actuelle : les [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md) exposent exactement la même API que `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` et `Lingui`, mais servie par des dictionnaires Intlayer : seuls les imports changent, pas le code des composants.

- [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md)
- [guide de migration next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-intl_to_intlayer.md)
- [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)

</Question>
<Question title="Puis-je conserver mes fichiers de traduction JSON existants ?">

Oui. Le [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) conserve vos fichiers `/messages/{locale}/{namespace}.json` comme source de vérité et génère les dictionnaires Intlayer à partir d'eux, dans les deux sens. Un [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md) fait de même pour les catalogues gettext, et les [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md) permettent de séparer le contenu par langue au lieu de regrouper les locales dans un seul fichier.

- [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)
- [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md)
- [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md)

</Question>
<Question title="Dois-je déplacer mon contenu clé par clé ?">

Non. Lancez `npx intlayer extract` et Intlayer lit vos fichiers source, en extrait les chaînes destinées aux utilisateurs et écrit un fichier `.content` à côté de chacun, de sorte que vous relisez un diff plutôt que de copier des chaînes dans un catalogue une par une. Voir la [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md).

- [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)

Pour un pipeline entièrement automatisé, le [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) fait la même chose au moment du build sur du code source JSX, TSX, Vue et Svelte, en générant les dictionnaires à chaque changement, de sorte qu'il n'y a aucune clé à maintenir à la main. Il fonctionne par analyse statique : les chaînes qui n'existent qu'à l'exécution restent hors de portée, et il a besoin de quelques annotations pour distinguer le texte destiné aux utilisateurs de la logique applicative.

- [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

</Question>
<Question title="Quels outils d'éditeur et d'agent IA sont disponibles ?">

Cinq éléments, tous optionnels :

- **[Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)** : passez d'une clé `useIntlayer` au fichier de contenu qui la déclare, extrayez du contenu depuis un composant, et lancez build, fill, test, push et pull depuis la palette de commandes ou un onglet Intlayer dédié.
- **[Serveur LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)** : la même connaissance dans tout éditeur qui parle LSP, avec aller à la définition, rechercher toutes les références, aperçus au survol d'une valeur traduite, autocomplétion des clés et des champs, et un avertissement lorsqu'une clé n'est déclarée nulle part. Il résout aussi les appels `i18next`, `react-i18next`, `next-intl` et `use-intl`, ce qui aide pendant la migration.
- **[Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** : expose la documentation et la CLI d'Intlayer à Cursor, VS Code, Claude Desktop, Claude Code et ChatGPT, afin qu'un assistant réponde à partir de la documentation actuelle au lieu de deviner, et puisse exécuter lui-même des commandes telles que `intlayer fill`.
- **[Compétences d'agent](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)** : des compétences ciblées telles que `intlayer-config`, `intlayer-cli` et `intlayer-content`, plus une par framework, qui apprennent à un agent votre configuration de routage et les types de nœuds de contenu.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/eslint.md)** : `no-raw-text` signale les chaînes codées en dur, avec d'autres règles pour les clés de dictionnaire statiques et le contenu inutilisé.

</Question>
<Question title="Qu'est-ce que le dossier .intlayer et dois-je le versionner ?">

C'est la sortie générée : les dictionnaires compilés et les types générés. Il est dérivé de vos fichiers de contenu, il doit donc figurer dans `.gitignore` et être reconstruit par votre étape de build, exactement comme un dossier `dist`.

</Question>
<Question title="Comment la locale active est-elle déterminée ?">

À partir des sources listées dans `routing.storage`, dans l'ordre : le préfixe d'URL lorsque `routing.mode` en utilise un, puis un cookie, puis l'en-tête `Accept-Language`, puis votre locale par défaut. Une locale que l'utilisateur choisit explicitement est persistée, elle survit donc à la visite suivante. Voir la [référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

</Question>
<Question title="Quelle est la différence entre les dictionnaires locaux et distants ?">

Un dictionnaire local est déclaré dans votre base de code et compilé avec votre application. Un dictionnaire distant est géré dans le [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_CMS.md) et résolu à l'exécution, il peut donc changer sans déploiement. Les deux sont lus via les mêmes hooks, et le contenu distant se replie sur la déclaration locale lorsqu'il est indisponible.

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_CMS.md)

</Question>
<Question title="Intlayer fonctionne-t-il sans TypeScript ?">

Oui. Les fichiers de contenu peuvent être écrits en TypeScript, JavaScript, ESM, CommonJS ou JSON. C'est TypeScript qui débloque les types générés et l'autocomplétion, c'est donc la configuration recommandée, mais elle n'est pas obligatoire.

</Question>
<Question title="Comment le rendu serveur et le rendu client partagent-ils le même contenu ?">

Le serveur résout directement le contenu des composants rendus côté serveur, si bien qu'aucun dictionnaire n'est envoyé au client pour ce balisage. Les composants client lisent les mêmes dictionnaires via le provider, qui reçoit la locale résolue sur le serveur, si bien que le premier rendu client correspond au HTML du serveur et n'affiche pas brièvement une autre langue.

</Question>
<Question title="Comment Intlayer évite-t-il une incohérence d'hydratation sur la locale ?">

La locale est résolue une seule fois sur le serveur et transmise au provider, plutôt que d'être à nouveau détectée dans le navigateur. Comme le client part de la même locale que celle rendue par le serveur, le balisage correspond, ce qui est justement ce qui casse habituellement avec la détection de locale côté client.

</Question>
<Question title="Puis-je utiliser Intlayer sans provider global ?">

Oui. `getIntlayer` et `getDictionary` sont de simples fonctions qui n'ont besoin d'aucun provider, et `useIntlayer` fonctionne aussi en dehors d'un provider. Lorsqu'aucune locale n'est passée, elles résolvent la locale de la requête en cours côté serveur (via le middleware Intlayer d'Express, Fastify, Hono, AdonisJS, Elysia, Remix et Astro, ou `IntlayerProvider` dans les React Server Components), puis la locale stockée dans le navigateur par votre sélecteur de langue, puis la `defaultLocale`. Avec `await`, `getIntlayer` peut aussi attendre la locale de la requête lorsqu'elle n'est lisible que de façon asynchrone, comme les `headers()` et `cookies()` de Next.js. Chaque requête résout ses propres cookies et headers : des utilisateurs simultanés ne partagent jamais leur locale. Voir [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/getIntlayer.md).

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/getIntlayer.md)

La différence porte sur la réactivité et le coût de rendu, pas sur le contenu :

- **Avec un provider**, la locale vit dans l'état du framework. Chaque `useIntlayer` s'y abonne, donc un changement de locale re-rend les composants sur place, sans rechargement. Sur une page rendue côté serveur, le provider transmet au client la locale rendue par le serveur, donc le balisage correspond toujours. Le coût est le code du provider dans le bundle et le re-rendu de ses consommateurs à chaque changement.
- **Sans provider**, une lecture est un appel de fonction mémoïsé : pas de lecture de contexte, pas d'abonnement, et le même objet est renvoyé pour le même `key + locale`. Rien n'est re-rendu lors d'un changement de locale : la nouvelle locale apparaît au prochain appel, typiquement après une navigation ou un rechargement. La locale stockée est lue une fois puis mise en cache jusqu'au prochain changement, ce qui ajoute environ 100 octets (gzip) à un bundle qui embarque déjà Intlayer. Le compromis concerne les pages rendues côté serveur en dehors de toute intégration de requête : le serveur rend la `defaultLocale` tandis que le navigateur lit la locale stockée, ce qui peut provoquer une incohérence d'hydratation.

Gardez le provider pour les applications interactives qui changent de locale sur place ou qui font du rendu côté serveur. Passez-vous-en pour les backends, les scripts, les pages statiques dont la locale vient de l'URL (passez-la explicitement), ou le code qui lit le contenu une seule fois.

</Question>
<Question title="Dois-je reconstruire lorsque j'ajoute une traduction ?">

En développement, non : le plugin surveille vos fichiers de contenu et reconstruit les dictionnaires affectés à l'enregistrement. En production, les dictionnaires font partie du build, sauf si le contenu est distant, auquel cas le [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_CMS.md) et la [synchronisation en direct](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/live.md) appliquent le changement sans déploiement.

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_CMS.md)
- [synchronisation en direct](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/live.md)

</Question>

</FAQ>
