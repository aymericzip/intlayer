---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrer de vue-i18n vers Intlayer"
description: "Migrez une app Vue ou Nuxt de vue-i18n vers Intlayer pas à pas, en commençant par l'adaptateur @intlayer/vue-i18n pour ne rien casser."
keywords:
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
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Lire les fichiers de messages avec une règle de contenu à la place du plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrer de vue-i18n à Intlayer

## Pourquoi migrer de vue-i18n à Intlayer ?

<AccordionGroup>
<Accordion header="Taille du bundle">

Ne chargez que le contenu utile à chaque page, pas des fichiers JSON entiers. La librairie native `vue-intlayer` pèse **5,3 Kio** gzippés, contre 27,3 Kio pour `vue-i18n` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/vue.md)).

![Taille de la bibliothèque (gzip) : 5,3 Kio pour vue-intlayer, 27,3 Kio pour vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

Il existe deux stratégies complémentaires pour migrer de `vue-i18n` à Intlayer :

1. **Adaptateur de compatibilité (recommandé pour les applications existantes)**: Installez `@intlayer/vue-i18n` (pour les composants Vue). Ce package expose **exactement la même API** que `vue-i18n` mais délègue tout le travail de traduction à Intlayer en coulisses. Vous conservez vos appels existants à `$t`, `useI18n()`, et `<i18n-t>`, le seul changement est le chemin d'importation et l'initialisation.

2. **Migration complète**: Remplacez progressivement les API `vue-i18n` par des hooks natifs Intlayer (`useIntlayer`) et colocalisez le contenu dans des fichiers `.content.ts` avec vos composants.

Ce guide couvre d'abord la **Stratégie 1** (adaptateur de compatibilité prêt à l'emploi), puis passe en revue la migration complète optionnelle.

## Table des Matières

<TOC/>

## Migration rapide

Les étapes suivantes sont le minimum requis pour faire fonctionner votre application `vue-i18n` existante sur Intlayer avec zéro changement de code dans vos composants.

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

Elle détecte `vue-i18n` et branche Intlayer derrière, sans modifier vos composants :

- installe Intlayer et l'adaptateur `@intlayer/vue-i18n`
- déplace `vue-i18n` dans les `devDependencies`, car l'adaptateur prend sa place dans le bundle
- crée `intlayer.config.ts` avec une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) pointant vers vos fichiers de messages existants
- ajoute `vueI18nVitePlugin` à `vite.config.ts`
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
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> Gardez `vue-i18n` installé : l'adaptateur le déclare en peer dependency et utilise ses types (`devDependencies` suffit).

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** associe une locale au chemin de son fichier JSON, depuis la racine du projet. Intlayer surveille ces fichiers en développement. L'option `format: 'vue-i18n'` garantit que les placeholders sont parsés correctement pour `vue-i18n`.

</Step>
<Step number={4} title="Ajouter le Plugin Intlayer à votre Bundler">

Enveloppez la configuration de votre bundler avec le plugin de compatibilité. Il compose le plugin Intlayer de base, surveille le contenu et **injecte un alias de module** qui redirige au build vos `import … from 'vue-i18n'` vers `@intlayer/vue-i18n`. Aucun changement dans vos sources.

**Pour Vite :**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()` enveloppe le plugin `intlayer()` de `vite-intlayer` et ajoute l'alias `vue-i18n`. Le plugin `intlayer()` simple compile les dictionnaires mais n'ajoute **pas** l'alias : renommez alors les imports vous-même (étape 5).

**Pour Nuxt :**

Si vous utilisez `@nuxtjs/i18n`, remplacez-le par [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/nuxtjs-i18n.md), qui inclut `nuxt-intlayer` :

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // Remplace "@nuxtjs/i18n"
});
```

> **Aucun message de locale à charger.** Intlayer compile tous les dictionnaires **au build**. Dans une app Vue, gardez `createI18n()` et `app.use(i18n)` : ils enregistrent `$t`, `<i18n-t>` et `v-t`.

</Step>

</Steps>

C'est tout pour la migration rapide. Votre application fonctionne désormais sur Intlayer tout en conservant chaque import et API `vue-i18n` intacts.

> **Clés de traduction typées.** Une fois vos dictionnaires compilés, importez `useI18n` depuis `@intlayer/vue-i18n` (voir l’étape 5) et passez une option `namespace` pour le typer d'après votre contenu : votre IDE autocomplète les clés et les chemins invalides sont des erreurs TypeScript au build. Les imports `vue-i18n` inchangés conservent les types de la bibliothèque d'origine. Aucune autre configuration n'est nécessaire.
>
> ```ts
> // 'about' est une clé de dictionnaire enregistrée
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ autocomplété
> t("does.not.exist"); // ✗ Erreur TypeScript
> ```

## Migration complète

Les étapes ci-dessous sont facultatives et peuvent être effectuées de manière incrémentielle. Elles débloquent l'ensemble des fonctionnalités d'Intlayer : éditeur visuel, Intlayer Studio, fichiers de contenu typés, traduction alimentée par l'IA, et plus encore.

<Steps>
<Step number={5} title="Renommage explicite des imports (optionnel)" isOptional={true}>

`vueI18nVitePlugin()` crée déjà l'alias `vue-i18n` → `@intlayer/vue-i18n` dans le bundler. Pour rendre la dépendance explicite dans vos sources, renommez les imports :

| Avant                                   | Après                                             |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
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

Une fois l'adaptateur de compatibilité en place, voici le code standard `vue-i18n` à supprimer et celui à garder :

| Fichier / modèle                               | Que faire                                                                                                                                                                       |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Option `messages` de `createI18n()`            | Supprimez-la : les dictionnaires sont compilés au build, `messages` n'est qu'un fallback. Gardez l'appel `createI18n()`.                                                        |
| Enregistrement du plugin Vue (`app.use(i18n)`) | Gardez-le avec l'adaptateur : il enregistre `$t`, `<i18n-t>` et `v-t`. Après une migration complète vers `useIntlayer`, remplacez-le par `app.use(intlayer)` de `vue-intlayer`. |
| Bundles de langue JSON (`locales/*.json`)      | Les bundles JSON ne sont nécessaires que tant qu'une règle de contenu les lit. Une fois passé aux fichiers `.content.ts`, vous pouvez supprimer le dossier JSON.                |

Pour aller plus loin, Intlayer **découvre tous les fichiers `.content.ts` et `.content.json`** de votre codebase (partout dans le projet, sauf `node_modules` et les sorties de build). Placez `my-component.content.ts` à côté de `MyComponent.vue` et il est pris en compte au build : sans configuration, import, enregistrement ni index central.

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

<Question title="Dois-je passer à la Composition API pour migrer depuis vue-i18n ?">

Non. Le `createI18n()` de l'adaptateur accepte `legacy: true` et enregistre `$t`, `$tc`, `$te`, `$d`, `$n` et `$i18n` pour les composants en Options API. Vous pouvez garder ce style pendant la migration et passer les composants à `useI18n()` ou `useIntlayer` quand vous les retravaillez.

</Question>

<Question title="Puis-je migrer une application Vue de vue-i18n vers useIntlayer un composant à la fois ?">

Oui. Avec l'adaptateur, `app.use(i18n)` installe aussi Intlayer, les composants qui utilisent `$t` et ceux qui appellent `useIntlayer` de `vue-intlayer` fonctionnent donc côte à côte. Déplacez une clé de premier niveau de votre JSON à la fois dans un fichier `.content.ts`, et supprimez-la du JSON pour qu'une seule source la déclare.

</Question>

<Question title="Pourquoi les modifications de l'option messages de createI18n sont-elles ignorées après la migration ?">

`messages` n'est plus qu'un fallback une fois l'adaptateur en place : le contenu vient des dictionnaires compilés à partir de vos fichiers. Modifiez le fichier de messages vers lequel pointe votre règle de contenu, puis supprimez l'option `messages` et ses imports JSON, qui resteraient sinon dans votre bundle.

</Question>

</FAQ>

## Aller plus loin

- [Éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Extension VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Intlayer avec Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+vue.md)
- [Intlayer avec Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nuxt.md)
