---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "Fichiers de déclaration de contenu par locale"
description: Découvrez comment déclarer du contenu par langue dans Intlayer. Suivez la documentation pour comprendre les différents formats et cas d'utilisation.
keywords:
  - Internationalisation
  - Documentation
  - Intlayer
  - Par-Langue
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Déclaration de contenu `Par-Langue` dans Intlayer

Intlayer prend en charge deux manières de déclarer du contenu multilingue :

- Un seul fichier avec toutes les traductions
- Un fichier par langue (format par-langue)

Cela permet :

- Migration facile depuis d'autres outils i18n
- Support des flux de travail de traduction automatisés
- Organisation claire des traductions dans des fichiers distincts spécifiques à chaque langue

## Fichier unique avec plusieurs traductions

Utilisez ce format quand :

- Itération rapide dans le code.
- Intégration fluide avec Studio.

Définissez le champ `locale` pour écrire un fichier par langue :

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// Contenu pour "Bonjour le monde"
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.fr.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "fr", // Important
  "content": {
    "multilingualContent": "Titre de mon composant",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> Important : le champ `locale` indique à Intlayer la langue représentée par le fichier.

> Note : dans les deux formats, le nom du fichier doit correspondre à `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`. Le suffixe `.[locale]` n'est qu'une convention facultative.

### Configuration globale pour les fichiers par locale

Définissez la locale par défaut des fichiers par langue dans `intlayer.config.ts` :

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

Ces fichiers sont alors en anglais par défaut, y compris les `.content` générés par la commande `extract` et le compilateur. (Voir [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md).)

- [Compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

## Format par locale

Idéal pour :

- Vous souhaitez versionner ou remplacer les traductions de manière indépendante.
- Vous intégrez des flux de travail de traduction automatique ou humaine.

Recommandé dans la plupart des cas : toutes les traductions restent au même endroit.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // Important
  content: { multilingualContent: "Titre de mon composant" }, // Titre traduit en français dans le commentaire
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // Important
  content: { multilingualContent: "Título de mi componente" }, // Texte original en espagnol conservé
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // Important
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Idéal avec l'éditeur visuel d'Intlayer, ou si vous gérez les traductions dans le code.

## Mélange des formats

Vous pouvez combiner les deux formats pour une même clé de contenu. Par exemple :

- Déclarez votre contenu de base de manière statique dans un fichier comme index.content.ts.
- Ajoutez ou remplacez des traductions spécifiques dans des fichiers séparés tels que index.fr.content.ts ou index.content.json.

Utile quand :

- Vous souhaitez définir la structure initiale du contenu dans le code.
- Vous prévoyez d'enrichir ou de compléter les traductions plus tard en utilisant Studio ou des outils automatisés.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### Exemple

Un fichier par langue et un fichier multilingue partageant la même clé :

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Titre de mon composant",
    projectName: "Mon projet",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer fusionne automatiquement les fichiers multilingues et par locale.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // La locale par défaut est ANGLAIS, donc cela retournera le contenu en ANGLAIS

console.log(JSON.stringify(intlayer, null, 2));
// Résultat :
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "Mon projet"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// Résultat :
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "Mon projet"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// Résultat :
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "Mon projet"
// }
```

### Génération automatique de traduction

Utilisez la [CLI intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md) pour compléter les traductions manquantes avec le service de votre choix.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)

## Questions fréquentes

<FAQ>

<Question title="Que se passe-t-il si une traduction manque dans un fichier de langue avec Intlayer ?">

Le champ manquant est lu dans votre `defaultLocale`. Pour une locale régionale comme `fr-CA`, Intlayer essaie d'abord `fr`. Pour générer les valeurs manquantes au lieu de vous rabattre sur le fallback, lancez `npx intlayer fill`. Consultez la [commande fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md).

</Question>

<Question title="Quel fichier l'emporte quand deux fichiers de contenu déclarent la même clé et le même champ ?">

Intlayer fusionne tous les dictionnaires qui partagent une clé, les champs différents sont donc combinés. Pour un même champ, le dictionnaire avec la `priority` la plus élevée l'emporte, et les dictionnaires écrits à la main écrasent ceux remplis automatiquement. Par défaut, les fichiers locaux écrasent aussi le contenu distant. Consultez la [fusion des dictionnaires](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md).

</Question>

</FAQ>
