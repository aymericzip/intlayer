---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrer de @nuxtjs/i18n vers Intlayer"
description: "Migrez une app Nuxt de @nuxtjs/i18n vers Intlayer pas à pas, en commençant par l'adaptateur @intlayer/nuxtjs-i18n pour ne rien casser."
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - migration
  - internationalisation
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Lire les fichiers de messages avec une règle de contenu à la place du plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrer de @nuxtjs/i18n à Intlayer

## Pourquoi migrer de @nuxtjs/i18n à Intlayer ?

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

Étant donné que `@nuxtjs/i18n` est propulsé par `vue-i18n` en coulisses, il existe deux stratégies complémentaires pour migrer vers Intlayer :

1. **Adaptateur de compatibilité (recommandé pour les applications existantes)** : installez `@intlayer/nuxtjs-i18n`, qui inclut `@intlayer/vue-i18n` et `nuxt-intlayer`. Il expose la **même API** que `@nuxtjs/i18n` mais traduit avec Intlayer. Vos `$t`, `useI18n()` et le routage Nuxt restent inchangés ; seul le module change.

2. **Migration complète**: Remplacez progressivement les API `@nuxtjs/i18n` par des hooks natifs Intlayer (`useIntlayer`) et colocalisez le contenu dans des fichiers `.content.ts` avec vos composants.

Ce guide couvre d'abord la **Stratégie 1** (adaptateur de compatibilité prêt à l'emploi), puis passe en revue la migration complète optionnelle.

## Table des Matières

<TOC/>

## Migration rapide

Les étapes suivantes sont le minimum requis pour faire fonctionner votre application Nuxt existante sur Intlayer avec zéro changement de code dans vos composants.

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

Elle détecte `@nuxtjs/i18n` et branche Intlayer derrière, sans modifier vos composants :

- installe Intlayer et l'adaptateur `@intlayer/nuxtjs-i18n`
- déplace `@nuxtjs/i18n` dans les `devDependencies`, car l'adaptateur prend sa place dans le bundle
- crée `intlayer.config.ts` avec une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) pointant vers vos fichiers de messages existants
- ajoute le module `@intlayer/nuxtjs-i18n` à `nuxt.config.ts`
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
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` inclut `nuxt-intlayer` et `@intlayer/vue-i18n`. `@nuxtjs/i18n` peut rester installé (`devDependencies`) une fois retiré de votre configuration Nuxt.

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
      // correspond à la syntaxe d'espace réservé vue-i18n : {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** associe une locale au chemin de son fichier JSON, depuis la racine du projet. Intlayer surveille ces fichiers en développement. L'option `format: 'vue-i18n'` garantit que les placeholders sont parsés correctement pour `vue-i18n`.

</Step>
<Step number={4} title="Mettre à jour la Configuration Nuxt">

Remplacez le module `@nuxtjs/i18n` par `@intlayer/nuxtjs-i18n` dans votre `nuxt.config.ts`. Il installe `nuxt-intlayer`, fournit `$t` et `<NuxtLinkLocale>`, auto-importe `useI18n()`, `useLocalePath()` et les autres composables, et crée l'alias `#i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // Remplace "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **Plus de configuration i18n à maintenir.** Les dictionnaires sont compilés au **build**. Les locales, la locale par défaut et le routage viennent de `intlayer.config.ts` (`routing.mode` remplace `strategy`) ; une clé `i18n` restante est ignorée.

</Step>

</Steps>

C'est tout pour la migration rapide. Votre application Nuxt fonctionne désormais sur Intlayer tout en conservant chaque `$t` et `useI18n()` intacts.

## Migration complète

Les étapes ci-dessous sont facultatives et peuvent être effectuées de manière incrémentielle. Elles débloquent l'ensemble des fonctionnalités d'Intlayer : éditeur visuel, Intlayer Studio, fichiers de contenu typés, traduction alimentée par l'IA, et plus encore.

<Steps>
<Step number={5} title="Renommage explicite des imports (optionnel)" isOptional={true}>

Le module crée l'alias `#i18n` et auto-importe `useI18n()`, mais ne crée **pas** d'alias pour `vue-i18n`. Si votre code importe depuis `vue-i18n`, renommez ces imports :

| Avant                                | Après                                          |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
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

Une fois l'adaptateur de compatibilité en place, le code standard suivant peut être supprimé :

| Fichier / modèle                            | Pourquoi ce n'est plus nécessaire                                                                                                                                |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| configurations `i18n` dans `nuxt.config.ts` | Le module les ignore : les locales, la locale par défaut et le routage viennent de `intlayer.config.ts`.                                                         |
| `@nuxtjs/i18n` dans `package.json`          | Remplacé par `@intlayer/nuxtjs-i18n`. Ce n'est plus qu'une peer dependency optionnelle, pour ses types.                                                          |
| Bundles de langue JSON (`locales/*.json`)   | Les bundles JSON ne sont nécessaires que tant qu'une règle de contenu les lit. Une fois passé aux fichiers `.content.ts`, vous pouvez supprimer le dossier JSON. |

Pour aller plus loin, Intlayer **découvre tous les fichiers `.content.ts` et `.content.json`** de votre codebase (partout dans le projet par défaut, hors `node_modules` et sorties de build). Placez `my-component.content.ts` à côté de `MyComponent.vue` et il est pris en compte au build : sans configuration, import, enregistrement ni index central.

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

Le module Nuxt les ajoute déjà au tsconfig généré par Nuxt.

## Configuration Git

Ajoutez le répertoire généré par Intlayer à votre `.gitignore` :

```plaintext fileName=".gitignore"
# Ignorer les fichiers générés par Intlayer
.intlayer
```

## Questions fréquentes

<FAQ>

<Question title="Comment convertir l'option strategy de @nuxtjs/i18n vers Intlayer ?">

Définissez `routing.mode` dans `intlayer.config.ts` : `prefix_except_default` devient `'prefix-no-default'` (la valeur par défaut), `prefix` devient `'prefix-all'` et `no_prefix` devient `'no-prefix'`. Il n'y a pas d'équivalent de `prefix_and_default`, prévoyez donc des redirections si vous en dépendez.

</Question>

<Question title="Les visiteurs conservent-ils leur préférence de langue après l'abandon de @nuxtjs/i18n ?">

Pas par défaut. `@nuxtjs/i18n` la stocke généralement dans le cookie `i18n_redirected`, et Intlayer lit `INTLAYER_LOCALE`. Pour respecter les cookies existants, nommez le vôtre dans la config : `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. Utilisez votre propre nom si vous aviez modifié `cookieKey`.

</Question>

<Question title="Dois-je modifier mes imports #i18n et vue-i18n dans Nuxt ?">

Les imports `#i18n` continuent de fonctionner : le module les aliase, et il auto-importe `useI18n()`, `useLocalePath()` et `useSwitchLocalePath()`. Il n'aliase pas `vue-i18n`, renommez donc tout import direct depuis `vue-i18n` en `@intlayer/vue-i18n`.

</Question>

</FAQ>

## Aller plus loin

- [Éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Extension VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Intlayer avec Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nuxt.md)
- [Intlayer avec Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+vue.md)
