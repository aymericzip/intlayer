---
createdAt: 2025-09-09
updatedAt: 2026-12-19
priority: 8
title: Compilateur Intlayer | Extraction automatique de contenu pour l'i18n
description: "Extrayez automatiquement le contenu de vos composants avec le compilateur Intlayer, pour une i18n plus rapide dans Vite, Next.js et plus."
keywords:
  - Intlayer
  - Compilateur
  - Internationalisation
  - i18n
  - Automatisation
  - Extraction
  - Rapidité
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Choisir où va le contenu extrait avec les règles de contenu. `compiler.output`, `compiler.noMetadata` et `compiler.dictionaryKeyPrefix` sont remplacés. L'extraction fonctionne sans chemin de sortie, et vers des fichiers de messages next-intl, i18next, vue-i18n, react-intl ou Lingui"
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Extraction des templates Angular et Pug de Vue, `translate="no"` ignoré, fichiers Flow analysés, ajout de `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "Correction de l'indication de configuration du compilateur avec `intlayer init --interactive`"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Extract `description` by default, add `extractAttributes`, `extractComponentProps` and `cache`, document module-scope strings after a locale switch"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-10
    changes: "Update compiler options, add FilePathPattern support"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Mise à jour des options du compilateur"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Sortie du Compiler"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: Extraction Automatisée de Contenu pour i18n

<iframe title="Tout sur l'i18n : le guide complet de l'internationalisation web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Qu'est-ce que l'Intlayer Compiler ?

Le **Intlayer Compiler** est un outil puissant conçu pour automatiser le processus d'internationalisation (i18n) dans vos applications. Il analyse votre code source (JSX, TSX, Vue, Svelte) à la recherche de déclarations de contenu, les extrait, et génère automatiquement les fichiers de dictionnaire nécessaires. Cela vous permet de garder votre contenu localisé avec vos composants tandis qu'Intlayer gère la gestion et la synchronisation de vos dictionnaires.

## Pourquoi utiliser le Intlayer Compiler ?

- **Automation** : Élimine la copie-collage manuelle du contenu dans les dictionnaires.

- **Speed** : Extraction de contenu optimisée garantissant que votre processus de build reste rapide.

- **Developer Experience** : Gardez les déclarations de contenu là où elles sont utilisées, améliorant ainsi la maintenabilité.

- **Automatisation** : Élimine le copier-coller manuel du contenu dans les dictionnaires.
- **Rapidité** : Extraction de contenu optimisée garantissant que votre processus de build reste rapide.
- **Expérience développeur** : Gardez les déclarations de contenu là où elles sont utilisées, améliorant ainsi la maintenabilité.
- **Mises à jour en direct** : Prend en charge le Hot Module Replacement (HMR) pour un retour instantané pendant le développement.

Consultez l'article de blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md) pour une comparaison plus approfondie.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)

## Pourquoi ne pas utiliser l'Intlayer Compiler ?

Bien que le compilateur offre une excellente expérience "fonctionne tout seul", il introduit également certains compromis dont vous devez être conscient :

- **Ambiguïté heuristique** : Le compilateur doit deviner ce qui est du contenu destiné aux utilisateurs par rapport à la logique de l'application (par exemple, `className="active"`, codes de statut, identifiants de produits). Dans des bases de code complexes, cela peut conduire à de faux positifs ou à des chaînes manquées qui nécessitent des annotations manuelles et des exceptions.
- **Extraction statique uniquement** : L'extraction basée sur le compilateur repose sur l'analyse statique. Les chaînes qui n'existent qu'à l'exécution (codes d'erreur API, champs CMS, etc.) ne peuvent pas être découvertes ou traduites par le compilateur seul, vous avez donc toujours besoin d'une stratégie i18n d'exécution complémentaire.

- **Extraction statique uniquement** : L'extraction basée sur le compilateur repose sur l'analyse statique. Les chaînes qui n'existent qu'à l'exécution (codes d'erreur API, champs CMS, etc.) ne peuvent pas être découvertes ou traduites par le compilateur seul, vous avez donc besoin d'une stratégie i18n runtime complémentaire.

Pour une comparaison architecturale plus approfondie, consultez l'article de blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)

Comme alternative, pour automatiser votre processus i18n tout en gardant un contrôle total de votre contenu, Intlayer fournit également une commande d'auto-extraction `intlayer extract` (voir la [documentation CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)), ou la commande `Intlayer: extract content to Dictionary` de l'extension Intlayer VS Code (voir la [documentation de l'extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)).

- [documentation CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)
- [documentation de l'extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)

## Utilisation

> Le plus rapide pour brancher le compilateur est `npx intlayer init --interactive` : quand la commande demande comment vous déclarez votre contenu, choisissez une organisation et elle écrit la règle de contenu correspondante. Consultez la [référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md). Avec Next.js et Vite, le compilateur s'active dès que `compiler.enabled` est défini. Sans aucune règle, le contenu extrait va dans `./{{fileName}}.content.ts` à côté de chaque composant.

<Tabs>
 <Tab value='vite'>

### Vite

Pour les applications basées sur Vite (React, Vue, Svelte, etc.), la manière la plus simple d'utiliser le compilateur est via le plugin `vite-intlayer`.

#### Installation

```bash
npm install vite-intlayer
```

#### Configuration

Le plugin `intlayer()` inclut déjà le compilateur. Il s'active dès que `compiler.enabled` est défini dans votre `intlayer.config.ts` (voir [Configuration personnalisée](#configuration-personnalisee) ci-dessous) :

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Le plugin autonome `intlayerCompiler()` est toujours exporté pour les configurations avancées. L'enregistrer aux côtés de `intlayer()` est sûr, le compilateur se déduplique lui-même et s'exécute une seule fois.

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md)

#### Support des frameworks

Le plugin Vite détecte et gère automatiquement différents types de fichiers :

- **React / JSX / TSX** : Géré nativement.

- **Vue** : Géré par `@intlayer/vue-compiler`, inclus dans `vue-intlayer`.

- **Svelte** : Géré par `@intlayer/svelte-compiler`, inclus dans `svelte-intlayer`.

- **Vue avec Pug** (`<template lang="pug">`) : lu via le paquet `pug` que votre projet installe déjà pour le compiler.

Aucun paquet supplémentaire n'est nécessaire : les extracteurs Vue et Svelte sont inclus dans `vue-intlayer` et `svelte-intlayer`, que votre projet installe déjà.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Sur Next.js, le compilateur fonctionne comme un bundler loader, `next-intlayer/extractor-loader`. `withIntlayer` l'enregistre pour vous sur **à la fois** Turbopack et webpack, il n'y a aucun fichier `babel.config.js` à écrire.

#### Installation

```bash
npm install @intlayer/babel
```

#### Configuration

Rien à configurer. Tant que votre `next.config.ts` passe par `withIntlayer`, installer `@intlayer/babel` suffit pour que le loader soit enregistré :

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Le loader s'exécute sur les fichiers `.tsx` et `.jsx`, avant `next-swc-loader`, il lit donc votre JSX d'origine. Le contenu déclaré dans vos composants est extrait dans des fichiers `.content` et compilé dans `.intlayer` lors de la compilation du fichier.

 </Tab>

 <Tab value="Babel">

### Babel

Pour les applications basées sur Webpack utilisant Babel, vous pouvez configurer le compilateur en utilisant le plugin `@intlayer/babel`.

#### Installation

```bash
npm install @intlayer/babel
```

#### Configuration

Mettez à jour votre fichier `babel.config.js` (ou `babel.config.json`) pour inclure le plugin d'extraction. Nous fournissons un helper `getExtractPluginOptions` pour charger automatiquement votre configuration Intlayer.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Extract content from components into dictionaries
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Optimize imports by replacing useIntlayer with direct dictionary imports
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

Cette configuration garantit que le contenu déclaré dans vos composants est automatiquement extrait et utilisé pour générer les dictionnaires lors de votre processus de build.

 </Tab>
</Tabs>

### Configuration personnalisée

Pour personnaliser le comportement du compilateur, modifiez le fichier `intlayer.config.ts` à la racine de votre projet. L'emplacement du contenu de chaque composant, sa clé de dictionnaire et le format cible sont définis par les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md). Lancez `npx intlayer config explain <component>` pour voir la règle appliquée à un composant.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Où le contenu extrait est écrit : le glob `code` le plus précis l'emporte.
   * Sans règle, `./{{fileName}}.content.ts` à côté de chaque composant.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Les pages vont dans les fichiers de messages next-intl, une clé par composant
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * Indique si le compilateur doit être activé.
     * Réglez sur 'build-only' pour ignorer le compilateur pendant le développement et accélérer les temps de démarrage.
     */
    enabled: true,

    /**
     * Indique si les composants doivent être enregistrés après avoir été transformés.
     *
     * - Si `true`, le compilateur réécrira le fichier du composant sur le disque. Ainsi, la transformation sera permanente et le compilateur sautera la transformation pour le prochain processus. De cette façon, le compilateur peut transformer l'application, puis être supprimé.
     *
     * - Si `false`, le compilateur injectera l'appel de fonction `useIntlayer()` dans le code du build uniquement et gardera la base de code intacte. La transformation sera effectuée uniquement en mémoire.
     */
    saveComponents: false,

    /**
     * Attributs extraits sur chaque élément, en plus des attributs intégrés
     * `title`, `description`, `placeholder`, `alt`, `aria-label` et `label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Extraire aussi les props de type chaîne des composants qui contiennent du texte rédigé
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Réutiliser l'extraction des composants inchangés d'un build à l'autre.
     */
    cache: true,
  },
};

export default config;
```

### Référence de la configuration du compilateur

Les propriétés suivantes peuvent être configurées dans le bloc `compiler` de votre fichier `intlayer.config.ts` :

- **enabled**:
  - _Type_: `boolean | 'build-only'`
  - _Par défaut_: `true`
  - _Description_: Indique si le compilateur doit être activé.

- **saveComponents**:
  - _Type_: `boolean`
  - _Par défaut_: `false`
  - _Description_: Indique si les composants doivent être enregistrés après avoir été transformés.
    - Si `true`, le compilateur réécrira le fichier du composant sur le disque. La transformation sera permanente et le compilateur pourra ensuite être supprimé.
    - Si `false`, le compilateur injectera l'appel de fonction `useIntlayer()` dans le code du build uniquement et gardera la base de code intacte. La transformation sera effectuée uniquement en mémoire.

- **extractAttributes**:
  - _Type_: `string[]`
  - _Par défaut_: `undefined`
  - _Description_: Attributs extraits sur chaque élément, en plus des attributs intégrés `title`, `description`, `placeholder`, `alt`, `aria-label` et `label`. S'applique aux composants React, Vue et Svelte.
  - _Exemple_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Type_: `boolean`
  - _Par défaut_: `false`
  - _Description_: Extrait aussi les props de type chaîne des composants qui contiennent du texte rédigé, comme `<SettingsRow hint="Shown in the sidebar" />`.
  - _Note_: S'applique uniquement aux éléments dont le nom commence par une majuscule (`SettingsRow`, `Menu.Item`) et aux valeurs de deux mots ou plus. Les props d'identifiant et de style ne sont jamais extraites : `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Type_: `boolean`
  - _Par défaut_: `true`
  - _Description_: Réutilise l'extraction d'un composant lorsque ni sa source, ni la configuration du compilateur, ni sa déclaration de contenu n'ont changé depuis le dernier build : un second build n'extrait donc pas à nouveau les mêmes composants. Les résultats sont stockés dans `.intlayer/cache/compiler`.
  - _Note_: Modifier un composant, ou le fichier de contenu vers lequel il a été extrait, ne réextrait que ce composant. Passez-le à `false` pour extraire tous les composants à chaque build.

### Attributs extraits

Dans les templates JSX, Vue et Svelte, le compilateur extrait la valeur texte de ces attributs sur chaque élément : `title`, `description`, `placeholder`, `alt`, `aria-label` et `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Ajoutez d'autres attributs avec `compiler.extractAttributes`, ou laissez le compilateur choisir les props textuelles de vos composants avec `compiler.extractComponentProps`. Pour garder une valeur hors du dictionnaire, marquez-la avec `intlayer-ignore-next-line` (voir ci-dessous).

### Chaînes déclarées au niveau du module

Les chaînes déclarées en dehors d'un composant (une constante, un tableau de configuration) sont lues au chargement du module. Le compilateur lit plutôt leur dictionnaire à chaque accès, pour qu'elles suivent un changement de locale :

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Compilé en :
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

Les propriétés d'objet deviennent des getters, et les fonctions lisent le dictionnaire lorsqu'elles sont appelées. Une valeur calculée une seule fois au niveau du module, comme `const LABEL = "Theme"` ou une chaîne dans un tableau, conserve la locale de ce moment-là. Le build liste ces chaînes dans un avertissement. Déplacez-les dans un composant, une fonction ou une propriété d'objet pour qu'elles suivent la locale.

### Exclure des chaînes de l'extraction

Le compilateur extrait toute chaîne qui ressemble à du texte affiché, y compris les mots seuls comme `Save`, `Settings` ou `Counter`. Il ne peut pas distinguer un libellé d'un nom propre ou d'une marque : marquez ces derniers avec une directive en commentaire :

- `intlayer-ignore-next-line`: ignore les chaînes de la ligne suivante. Placée au-dessus d'un élément JSX, Vue ou Svelte, elle ignore aussi le texte et les attributs de l'élément.
- `intlayer-ignore-line`: ignore les chaînes de sa propre ligne.
- `intlayer-ignore-file`: ignore tout le fichier. Placez-la en haut du fichier.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

Dans les templates Vue, Svelte et Angular, utilisez un commentaire HTML : `<!-- intlayer-ignore-next-line -->`. Dans un template Pug, utilisez `//- intlayer-ignore-next-line`.

L'[extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md) écrit ces commentaires pour vous : chaque ligne contenant du texte en dur se termine par `Extract · Ignore`, dans les fichiers React, Vue, Svelte et Angular.

- [extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)

Un élément marqué `translate="no"` conserve son texte et ses attributs tels quels, dans les templates JSX, Vue, Svelte et Angular :

```html
<span translate="no">Intlayer</span>
```

La règle ESLint `intlayer/no-raw-text` lit les mêmes directives : les chaînes ignorées ne sont pas signalées non plus.

### Remplir les traductions manquantes

Intlayer fournit un outil CLI pour vous aider à remplir les traductions manquantes. Vous pouvez utiliser la commande `intlayer` pour tester et remplir les traductions manquantes à partir de votre code.

```bash packageManager="npm"
npx intlayer test         # Tester s'il y a des traductions manquantes
```

```bash packageManager="yarn"
yarn intlayer test         # Tester s'il y a des traductions manquantes
```

```bash packageManager="pnpm"
pnpm intlayer test         # Tester s'il y a des traductions manquantes
```

```bash packageManager="bun"
bun x intlayer test         # Tester s'il y a des traductions manquantes
```

```bash packageManager="npm"
npx intlayer fill         # Remplir les traductions manquantes
```

```bash packageManager="yarn"
yarn intlayer fill         # Remplir les traductions manquantes
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Remplir les traductions manquantes
```

```bash packageManager="bun"
bun x intlayer fill         # Remplir les traductions manquantes
```

### Extraction

Intlayer propose un outil CLI pour extraire le contenu de votre code. Vous pouvez utiliser la commande `intlayer extract` pour extraire le contenu de votre code.

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

Dans un projet Angular, `intlayer extract` réécrit chaque composant avec son template, en ligne (`template`) ou dans son fichier `templateUrl`. La classe lit son contenu via un champ signal, `content = useIntlayer('key')` : le template avec `content().title`, les méthodes avec `this.content().title.value`. Un champ texte devient un getter pour suivre la locale ; un champ que le code réassigne garde le texte de la locale dans laquelle il a été construit.

### Vérifier en CI

`intlayer extract --check` extrait tous les composants en mémoire et n'écrit rien. Il se termine avec le code 1 lorsqu'un texte manque dans son dictionnaire (extraction au build), ou lorsqu'un composant contient encore du texte à extraire (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> Pour plus de détails, consultez la [documentation CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)

- [documentation CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
