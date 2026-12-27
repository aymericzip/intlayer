---
createdAt: 2025-09-09
updatedAt: 2026-12-26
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
    changes: 'Choisir où va le contenu extrait avec les règles de contenu. `compiler.output`, `compiler.noMetadata` et `compiler.dictionaryKeyPrefix` sont remplacés. L''extraction fonctionne sans chemin de sortie, et vers des fichiers de messages next-intl, i18next, vue-i18n, react-intl ou Lingui. Extraction des templates Angular et Pug de Vue, `translate="no"` ignoré, fichiers Flow analysés, ajout de `intlayer extract --check`'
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

L'**Intlayer Compiler** automatise l'internationalisation (i18n). Il analyse votre code source (JSX, TSX, JS, TS, Vue, Svelte, Astro, ainsi que les templates Angular via `intlayer extract`), extrait le contenu et génère les fichiers de dictionnaire. Le contenu reste co-localisé avec vos composants, et Intlayer synchronise les dictionnaires.

![L'Intlayer Compiler transforme le texte de Home.tsx en un fichier home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Pourquoi utiliser le Intlayer Compiler ?

- **Automatisation** : Élimine le copier-coller manuel du contenu dans les dictionnaires.
- **Rapidité** : Extraction de contenu optimisée garantissant que votre processus de build reste rapide.
- **Expérience développeur** : Gardez les déclarations de contenu là où elles sont utilisées, améliorant ainsi la maintenabilité.
- **Mises à jour en direct** : se branche sur le Hot Module Replacement (HMR), un composant modifié est donc réextrait pendant le développement.

Consultez l'article de blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md) pour une comparaison plus approfondie.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)

## Pourquoi ne pas utiliser l'Intlayer Compiler ?

Le compilateur fonctionne sans configuration complexe, mais il implique des compromis :

- **Ambiguïté heuristique** : le compilateur doit deviner ce qui est du contenu visible par l'utilisateur et ce qui relève de la logique applicative (`className="active"`, codes de statut, identifiants de produits). Dans une codebase complexe, attendez-vous à des faux positifs ou à des strings manquées, à corriger avec des annotations et des exceptions.
- **Extraction statique uniquement** : l'extraction repose sur l'analyse statique. Les strings qui n'existent qu'à l'exécution (codes d'erreur API, champs CMS, etc.) ne peuvent être ni découvertes ni traduites, il vous faut donc une stratégie i18n runtime pour elles.

Pour une comparaison architecturale plus approfondie, consultez l'article de blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)

Pour automatiser l'i18n en gardant le contrôle total de votre contenu, vous pouvez plutôt lancer la commande `intlayer extract` (voir la [documentation CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)), ou la commande `Intlayer: extract content to Dictionary` de l'extension Intlayer VS Code (voir la [documentation de l'extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)).

- [documentation CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)
- [documentation de l'extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)

## Utilisation

> Le plus rapide pour brancher le compilateur est `npx intlayer init --interactive` : quand la commande demande comment vous déclarez votre contenu, choisissez une organisation et elle écrit la règle de contenu correspondante. Consultez la [référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md). Avec Next.js et Vite, le compilateur s'active dès que `compiler.enabled` est défini. Sans aucune règle, le contenu extrait va dans `./{{fileName}}.content.ts` à côté de chaque composant.

<Tabs>
 <Tab value='vite'>

### Vite

Dans les applications Vite (React, Vue, Svelte, etc.), le compilateur fait partie du plugin `intlayer()` de `vite-intlayer`. Aucun plugin séparé n'est à enregistrer.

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

Consultez le tutoriel complet : [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md)

#### Support des frameworks

Le plugin Vite détecte et gère automatiquement différents types de fichiers :

- **React / JSX / TSX** : Géré nativement.

- **Vue** : Géré par `@intlayer/vue-compiler`, inclus dans `vue-intlayer`.

- **Svelte** : Géré par `@intlayer/svelte-compiler`, inclus dans `svelte-intlayer`.

- **Vue avec Pug** (`<template lang="pug">`) : lu via le paquet `pug` que votre projet installe déjà pour le compiler.

Aucun package supplémentaire n'est requis : les deux extracteurs sont fournis avec le package de framework déjà installé.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Avec Next.js, le compilateur s'exécute comme un loader du bundler, `next-intlayer/extractor-loader`. `withIntlayer` l'enregistre sur Turbopack **et** webpack, il n'y a donc aucun `babel.config.js` à écrire.

#### Installation

```bash
npm install @intlayer/babel
```

#### Configuration

Installez `@intlayer/babel` et enveloppez votre `next.config.ts` avec `withIntlayer`, qui enregistre alors le loader :

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Le loader s'exécute sur les fichiers `.tsx`, `.jsx` et `.js` (seulement `.tsx` et `.jsx` avec Turbopack avant Next.js 16), pas sur les `.ts`. Il passe avant `next-swc-loader` et lit donc votre JSX d'origine. À la compilation de chaque fichier, son contenu est extrait dans des fichiers `.content` puis buildé dans `.intlayer`.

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

Le contenu de vos composants est alors extrait dans des dictionnaires pendant le build.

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

Définissez ces options dans le bloc `compiler` de `intlayer.config.ts` :

- **enabled**:
  - _Type_: `boolean | 'build-only'`
  - _Par défaut_: `false`
  - _Description_: Indique si le compilateur doit être activé.

- **saveComponents**:
  - _Type_: `boolean`
  - _Par défaut_: `false`
  - _Description_: Indique si les composants doivent être enregistrés après avoir été transformés.
    - Si `true`, le compilateur réécrit le fichier du composant sur le disque. La modification est permanente, vous pouvez ensuite retirer le compilateur.
    - Si `false`, il injecte l'appel `useIntlayer()` uniquement dans la sortie du build, en mémoire. Vos fichiers sources restent intacts.

- **extractAttributes**:
  - _Type_: `string[]`
  - _Par défaut_: `undefined`
  - _Description_ : attributs extraits sur chaque élément, en plus des attributs natifs `title`, `description`, `placeholder`, `alt`, `aria-label` et `label`. S'applique aux composants React, Vue, Svelte et Angular.
  - _Exemple_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Type_: `boolean`
  - _Par défaut_: `false`
  - _Description_: Extrait aussi les props de type chaîne des composants qui contiennent du texte rédigé, comme `<SettingsRow hint="Shown in the sidebar" />`.
  - _Note_: S'applique uniquement aux éléments dont le nom commence par une majuscule (`SettingsRow`, `Menu.Item`) et aux valeurs de deux mots ou plus. Les props d'identifiant et de style ne sont jamais extraites : `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Type_: `boolean`
  - _Par défaut_: `true`
  - _Description_ : réutilise l'extraction d'un composant si sa source, la configuration du compilateur et sa déclaration de contenu n'ont pas changé depuis le dernier build. Les résultats sont stockés dans `.intlayer/cache/compiler`.
  - _Note_: Modifier un composant, ou le fichier de contenu vers lequel il a été extrait, ne réextrait que ce composant. Passez-le à `false` pour extraire tous les composants à chaque build.

### Attributs extraits

Dans les templates JSX, Vue, Svelte et Angular, le compilateur extrait la valeur texte de ces attributs sur chaque élément : `title`, `description`, `placeholder`, `alt`, `aria-label` et `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Ajoutez d'autres attributs avec `compiler.extractAttributes`, ou laissez le compilateur choisir les props textuelles de vos composants avec `compiler.extractComponentProps`. Pour garder une valeur hors du dictionnaire, marquez-la avec `intlayer-ignore-next-line` (voir ci-dessous).

### Chaînes déclarées au niveau du module

Les strings déclarées hors d'un composant (une constante, un tableau de configuration) sont lues une seule fois, au chargement du module. Le compilateur lit donc leur dictionnaire à chaque accès, et elles suivent le changement de locale :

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

Les propriétés d'objet deviennent des getters, et les fonctions lisent le dictionnaire à l'appel. Une valeur calculée une seule fois au niveau du module (`const LABEL = "Theme"`, ou une string dans un tableau) conserve la locale de ce moment-là, et le build la liste dans un avertissement. Déplacez-la dans un composant, une fonction ou une propriété d'objet pour qu'elle suive la locale.

### Exclure des chaînes de l'extraction

Le compilateur extrait toute string qui ressemble à du texte destiné à l'utilisateur, même un mot seul (`Save`, `Settings`, `Counter`). Il ne distingue pas un libellé d'un nom propre ou d'une marque, marquez-les donc avec une directive en commentaire :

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

L'[extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md) écrit ces commentaires pour vous : dans les fichiers React, Vue, Svelte et Angular, chaque ligne contenant du texte codé en dur se termine par `Extract · Ignore` (`Ignore` apparaît quand le compilateur est activé).

- [extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)

Un élément marqué `translate="no"` conserve son texte et ses attributs tels quels, dans les templates JSX, Vue, Svelte et Angular :

```html
<span translate="no">Intlayer</span>
```

La règle ESLint `intlayer/no-raw-text` lit les mêmes directives : les chaînes ignorées ne sont pas signalées non plus.

### Remplir les traductions manquantes

Utilisez la CLI pour trouver les traductions manquantes, puis les compléter :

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

Pour extraire le contenu de votre code, lancez :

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

Dans un projet Angular, `intlayer extract` réécrit chaque composant avec son template, inline (`template`) ou dans son fichier `templateUrl`. La classe lit son contenu via un champ signal, `content = useIntlayer('key')` : `content().title` dans le template, `this.content().title.value` dans les méthodes. Un champ texte devient un getter pour suivre la locale ; un champ que le code assigne garde la locale dans laquelle il a été construit.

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

## Questions fréquentes

<FAQ>

<Question title="Comment extraire automatiquement les strings en dur vers des fichiers de traduction ?">

Lancez `npx intlayer extract` pour déplacer une fois le texte de vos composants dans des fichiers de contenu. Pour le faire à chaque build, définissez `compiler.enabled: true` dans `intlayer.config.ts` : sur Vite, le plugin `intlayer()` se charge alors de l'extraction, et sur Next.js c'est `withIntlayer`, une fois `@intlayer/babel` installé. Par défaut, chaque composant reçoit un fichier `.content.ts` à côté de lui.

</Question>

<Question title="Pourquoi certains textes en dur ne sont-ils pas extraits par le Compiler Intlayer ?">

L'extraction repose sur l'analyse statique, un texte qui n'existe qu'au runtime, comme un message d'erreur d'API, ne peut donc pas être trouvé. Un attribut personnalisé nécessite `compiler.extractAttributes`, et du texte passé en prop de composant peut nécessiter `compiler.extractComponentProps`. Vérifiez aussi la présence d'un `translate="no"` ou d'un commentaire `intlayer-ignore`. Sur Next.js, le loader ne traite pas les fichiers `.ts`.

</Question>

<Question title="Le Compiler Intlayer traduit-il mon contenu ?">

L'extraction et la traduction sont deux étapes. Le compiler déplace votre texte dans des dictionnaires, dans la langue où vous l'avez écrit. Pour ajouter les autres locales, lancez `npx intlayer test` pour lister les traductions manquantes, puis [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md) pour les traduire avec l'IA. Relisez les traductions générées comme n'importe quelle autre modification de code.

</Question>

<Question title="Le Compiler Intlayer peut-il écrire dans des fichiers JSON next-intl ou i18next ?">

Oui. Une règle de contenu avec un `format` envoie le texte extrait vers les fichiers de messages de next-intl, i18next, vue-i18n, react-intl ou Lingui au lieu de fichiers `.content.ts`. Vous ciblez les composants avec un glob `code`, vous pouvez donc conserver votre organisation actuelle pour une partie de l'application. Consultez les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md).

</Question>

</FAQ>
