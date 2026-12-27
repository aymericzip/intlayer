---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Auto Fill : traduire automatiquement le contenu manquant"
description: "Utilisez l'auto fill d'Intlayer pour générer les traductions manquantes depuis votre locale source et les écrire dans les bons fichiers de contenu."
keywords:
  - Remplissage automatique
  - Automatisation du contenu
  - Contenu dynamique
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Remplacer `dictionary.fill` par le `fill` des règles de contenu. Les fichiers de messages (next-intl, i18next…) sont aussi remplis"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Renommer `autoFill` en `fill` et mettre à jour le comportement"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Ajout de la configuration globale. Ajout de la variable `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Remplir les fichiers de déclaration de contenu traduits

Remplissez automatiquement vos fichiers de déclaration de contenu dans votre CI pour accélérer le développement.

![La commande npx intlayer fill qui traduit un titre en anglais, français et espagnol](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Comprendre le comportement

La commande `fill` a deux modes, choisis avec `--mode` :

- **Complete** (par défaut) : remplit uniquement le contenu manquant de chaque locale, dans le fichier actuel ou celui que vous indiquez. Les traductions existantes sont ignorées.
- **Review** : remplit **tout** le contenu de chaque locale, dans le fichier actuel ou celui que vous indiquez.

La commande `fill` traite vos fichiers de déclaration de contenu locaux, pas le contenu distant de Studio, qui gère ses propres traductions.
Les fichiers de messages lus via les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) sont aussi remplis, dans leur propre format.

Les fichiers générés à côté d'une déclaration de contenu portent `filled` dans leurs métadonnées de dictionnaire. Intlayer ne retraduit pas un tel fichier.

Intlayer lit l'instruction d'auto fill dans cet ordre :

- De votre `.content.{ts|js|json}` → instruction `fill`
- Depuis votre fichier de configuration `intlayer.config.ts` → `fill` de la règle de contenu du fichier
- Sera défini à `true` par défaut autrement

Pour un fichier de déclaration de contenu par locale, chaque autre locale est écrite à côté : `example.en.content.ts` donne `example.fr.content.json`, `example.es.content.json`…

## Comportement par défaut

`fill` vaut `true` par défaut : `intlayer fill` écrit les traductions dans le fichier de contenu lui-même, sauf si sa règle de contenu les envoie ailleurs. Vous pouvez changer ce comportement :

### Options de Configuration Globale

1. **`fill: true` (par défaut)** - Remplir automatiquement toutes les locales et éditer le fichier courant
2. **`fill: false`** - Désactiver le remplissage automatique pour ce fichier de contenu
3. **`fill: "./relative/path/to/file"`** - Écrire dans ce fichier, résolu depuis le fichier actuel, qui reste inchangé
4. **`fill: "/absolute/path/to/file"`** - Écrire dans ce fichier, résolu depuis la racine du projet (`baseDir` dans `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - Écrire dans ce chemin absolu de votre système d'exploitation, à l'intérieur du projet
6. **`fill: { [key in Locales]?: string }`** - Créer/mettre à jour le fichier spécifié pour chaque locale

### Changements de comportement v7

En v7, `autoFill` a été renommé `fill` et son comportement a changé :

- **`fill: true`** - Réécrit le fichier courant avec le contenu rempli pour toutes les locales
- **`fill: "path/to/file"`** - Remplit le fichier spécifié sans modifier le fichier courant
- **`fill: false`** - Désactive complètement le remplissage automatique

Avec un chemin, les fichiers de déclaration de contenu forment une relation _maître-esclave_ : le fichier principal (maître) est la source de vérité. Après l'avoir modifié, lancez `intlayer fill` pour appliquer les changements aux fichiers dérivés (remplis).

### Personnalisation par locale

Vous pouvez également personnaliser le comportement pour chaque locale en utilisant un objet :

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Recommandé : évite les erreurs de type "Property 'pl' is missing" sur t()
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // Remplir et modifier le fichier courant pour l'anglais
      fr: "./translations/fr.json", // Créer un fichier séparé pour le français
      pl: false, // Désactiver le fill pour le polonais
    },
  },
};

export default config;
```

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

Le fichier ci-dessus est un [fichier de déclaration de contenu par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md) qui utilise l'instruction `fill`.

- [fichier de déclaration de contenu par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md)

Lancez :

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer générera automatiquement le fichier de déclaration dérivé à `src/components/example/example.content.json`, en remplissant toutes les locales non déclarées dans le fichier principal.

```json5 fileName="src/components/example/example.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
}
```

Après cela, les deux fichiers de déclaration seront fusionnés en un seul dictionnaire, accessible à l'aide du hook `useIntlayer("example")` standard (react) / composable (vue).

## Configuration globale

Définissez où vont les traductions avec le champ `fill` des [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) dans `intlayer.config.ts`. `fill: true` est la valeur par défaut, `fill: false` désactive le fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // Tous les fichiers .content : traductions écrites dans un autre fichier
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // Fichiers de messages d'une bibliothèque : un fichier par locale
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Une source en lecture seule, ses traductions dans un autre dossier
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // Pas d'espagnol
      },
    },
  ],
};

export default config;
```

Les traductions vont, dans cet ordre, vers le `fill` du fichier de contenu, le `fill` de sa règle, le `content` de la règle s'il dépend de `{{locale}}`, sinon dans le même fichier.

## Format du fichier rempli automatiquement

Le format recommandé pour les fichiers de déclaration remplis automatiquement est **JSON**, ce qui permet d'éviter les contraintes de formatage. Cependant, Intlayer prend également en charge les formats `.ts`, `.js`, `.mjs`, `.cjs` et d'autres.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // Votre contenu
  },
};
```

Cela générera le fichier à l'emplacement suivant :

```
src/components/example/example.filled.content.ts
```

> La génération des fichiers `.js`, `.ts` et similaires fonctionne comme suit :
>
> - Si le fichier existe déjà, Intlayer l'analysera en utilisant l'AST (Abstract Syntax Tree) pour localiser chaque champ et insérer les traductions manquantes.
> - Si le fichier n'existe pas, Intlayer le générera en utilisant le modèle de fichier de déclaration de contenu par défaut.

## Chemins Absolus

Le champ `fill` accepte aussi les chemins absolus, résolus depuis la racine du projet (`baseDir`).

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // Votre contenu
  },
};
```

Cela générera le fichier à l'emplacement :

```
/messages/example.content.json
```

## Génération Automatique de Fichiers de Déclaration de Contenu Par Locale

Le champ `fill` supporte également la génération de fichiers de déclaration de contenu **par locale**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // Votre contenu
  },
};
```

Cela générera deux fichiers séparés :

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> Dans ce cas, si l'objet ne contient pas toutes les locales, Intlayer ignore la génération des locales restantes.

## Filtrer le remplissage automatique pour une locale spécifique

Utiliser un objet pour le champ `fill` vous permet d'appliquer des filtres et de générer uniquement certains fichiers de locale.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Votre contenu
  },
};
```

Cela ne générera que le fichier de traduction français.

## Variables de chemin

Vous pouvez utiliser des variables dans le chemin `fill` pour résoudre dynamiquement les chemins cibles des fichiers générés.

**Variables disponibles :**

- `{{locale}}` – Code de la locale (ex. `fr`, `es`)
- `{{fileName}}` – Nom du fichier (ex. `index`)
- `{{key}}` – Clé du dictionnaire (ex. `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // Votre contenu
  },
};
```

Cela générera :

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // Votre contenu
  },
};
```

Cela générera :

- `./index.fr.content.json`
- `./index.es.content.json`

## Questions fréquentes

<FAQ>

<Question title="Intlayer peut-il traduire automatiquement avec l'IA des fichiers JSON next-intl ou i18next ?">

Oui. Déclarez les fichiers avec une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md), puis lancez `npx intlayer fill`. La commande écrit les traductions manquantes au format de la bibliothèque et conserve les traductions existantes.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="intlayer fill écrase-t-il mes traductions existantes ?">

Pas par défaut. Le mode `complete` ne remplit que ce qui manque dans chaque locale et ignore les traductions existantes. Passez `--mode review` si vous voulez que l'IA repasse sur tout le contenu de chaque locale. Pour protéger entièrement un fichier, définissez `fill: false` dans sa déclaration de contenu, ou sur la règle de contenu qui couvre ce fichier.

</Question>

<Question title="Pourquoi intlayer fill ignore-t-il l'un de mes fichiers de contenu ?">

Vérifiez trois points. Le fichier, ou sa règle de contenu, peut définir `fill: false`. Un fichier généré par une exécution précédente porte `filled: true` dans ses métadonnées et Intlayer ne le retraduit pas, modifiez donc plutôt le fichier source. Enfin, la commande ne lit que les fichiers de déclaration locaux : le contenu géré dans Studio a son propre workflow de traduction.

</Question>

</FAQ>
