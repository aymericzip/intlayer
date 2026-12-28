---
createdAt: 2025-02-07
updatedAt: 2026-12-27
priority: 8
title: "Fichiers de déclaration de contenu (.content.ts)"
description: "Déclarez votre contenu multilingue dans des fichiers .content à côté de vos composants : formats supportés, extensions et découverte par Intlayer."
keywords:
  - Fichier de Contenu
  - Documentation
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=21lyBmHzGnE
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Documenter la syntaxe `$` des nœuds de contenu dans les fichiers JSON et YAML"
  - version: 9.9.0
    date: 2026-11-25
    changes: "Lien vers le guide de validation par schéma"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Ajouter le type de contenu select"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Ajout du support des formats de fichiers YAML et Markdown"
  - version: 8.9.0
    date: 2026-05-12
    changes: "Ajouter le type de nœud de contenu `plural`"
  - version: 8.0.0
    date: 2026-01-28
    changes: "Ajout du type de nœud de contenu `html`. Rename `live` import mode to `fetch` to better describe the underlying mechanism. Ajout des options de dictionnaire `location` et `schema`"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Ajout du support des formats ICU et i18next"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Ajout de la documentation des champs"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Fichier de Contenu

<iframe title="Pluriels, genre, texte riche : sortez les if de votre UI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/21lyBmHzGnE?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Qu'est-ce qu'un Fichier de Contenu ?

Un fichier de contenu dans Intlayer est un fichier qui contient des définitions de dictionnaires.  
Ces fichiers déclarent le contenu textuel de votre application, les traductions et les ressources.  
Les fichiers de contenu sont traités par Intlayer pour générer des dictionnaires.

Les dictionnaires seront le résultat final que votre application importera en utilisant le hook `useIntlayer`.

![Un dossier Home contenant le composant Home.tsx et son fichier de contenu home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

### Concepts Clés

#### Dictionnaire

Un dictionnaire est une collection structurée de contenu organisée par clés. Chaque dictionnaire contient :

- Clé : Un identifiant unique pour le dictionnaire
- Contenu : Les valeurs de contenu réelles (texte, nombres, objets, etc.)
- Métadonnées : Informations supplémentaires comme le titre, la description, les tags, etc.

#### Fichier de Contenu

Exemple de fichier de contenu :

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  html,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: string;
  htmlContent: string;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Bonjour le monde",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "Contenu français",
      es: "Contenido en español",
    }),
    quantityContent: enu({
      "<-1": "Moins d'une voiture négative",
      "-1": "Moins une voiture",
      "0": "Pas de voitures",
      "1": "Une voiture",
      ">19": "Beaucoup de voitures",
      ">5": "Quelques voitures",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "La validation est activée",
      false: "La validation est désactivée",
    }),
    selectContent: select({
      draft: "Cet article est un brouillon",
      published: "Cet article est en ligne",
      fallback: "Statut inconnu",
    }),
    genderContent: gender({
      male: "Il est développeur",
      female: "Elle est développeuse",
      fallback: "Ils sont développeurs",
    }),
    insertionContent: insert("Bonjour {{name}} !"),
    nestedContent: nest(
      "navbar", // La clé du dictionnaire à imbriquer
      "login.button" // [Optionnel] Le chemin vers le contenu à imbriquer
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: () =>
      fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# Exemple Markdown"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * Disponible uniquement avec `react-intlayer` ou `next-intlayer`
     */
    jsxContent: <h1>Mon titre</h1>,
  },
} satisfies Dictionary<Content>; // [optionnel] Dictionary est générique et vous permet de renforcer le formatage de votre dictionnaire
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "Bonjour le monde",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "Contenu français",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "Pas de voitures",
        "1": "Une voiture",
        "<-1": "Moins d'une voiture négative",
        "-1": "Moins une voiture",
        ">19": "Beaucoup de voitures",
        ">5": "Quelques voitures",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "La validation est activée",
        "false": "La validation est désactivée",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "Cet article est un brouillon",
        "published": "Cet article est en ligne",
        "fallback": "Statut inconnu",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "Il est développeur",
        "female": "Elle est développeuse",
        "fallback": "Ils sont développeurs",
      },
    },
    "insertionContent": { "$insert": "Bonjour {{name}} !" },
    "nestedContent": { "$nest": "app" },
    "markdownContent": { "$md": "# Exemple de Markdown" },
    "htmlContent": { "$html": "<p>Hello <strong>World</strong></p>" },
    "fileContent": { "$file": "./path/to/file.txt" },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["Mon titre"],
      },
    },
  },
}
```

#### Nœuds de contenu

Les nœuds de contenu sont les éléments de base du contenu du dictionnaire. Ils peuvent être :

- Valeurs primitives : chaînes de caractères, nombres, booléens, null, undefined
- Nœuds typés : Types de contenu spéciaux comme les traductions, conditions, markdown, etc.
- Fonctions : Contenu dynamique, exécuté au build [voir Récupération de fonctions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/function_fetching.md)
- Contenu imbriqué : Références à d'autres dictionnaires

#### Types de contenu

Intlayer prend en charge divers types de contenu via des nœuds typés :

- Contenu de traduction : Texte multilingue avec des valeurs spécifiques à chaque locale [voir Contenu de traduction](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/translation.md)
- Contenu conditionnel : Contenu conditionnel basé sur des expressions booléennes [voir Contenu conditionnel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/condition.md)
- Contenu d'énumération : Contenu qui varie selon un nombre [voir Contenu d'énumération](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/enumeration.md)
- Contenu Pluriel : Contenu qui varie selon les règles de pluriel [Voir Contenu Pluriel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md)
- Contenu d'insertion : Strings avec des `{{placeholders}}` remplis à l'exécution [voir Contenu d'insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md)
- Contenu Markdown : Contenu en texte enrichi au format Markdown [voir Contenu Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md)
- Contenu HTML : Contenu HTML riche avec des composants personnalisés optionnels [voir Contenu HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/html.md)
- Contenu Imbriqué : Références à d’autres dictionnaires [voir Contenu Imbriqué](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/nesting.md)
- Contenu Genré : Contenu qui varie selon le genre [voir Contenu Genré](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/gender.md)
- Contenu Select : Contenu qui varie en fonction d'une valeur de chaîne arbitraire [voir Contenu Select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/select.md)
- Contenu Fichier : Références à des fichiers externes [voir Contenu Fichier](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/file.md)

## Structure du Dictionnaire

Un dictionnaire dans Intlayer est défini par le type `Dictionary` et contient plusieurs propriétés qui contrôlent son comportement :

### Propriétés requises

#### `key` (string)

L'identifiant du dictionnaire. Si plusieurs dictionnaires ont la même clé, Intlayer les fusionnera automatiquement.

> Utilisez la convention de nommage kebab-case (par exemple, `"about-page-meta"`).

#### Content (string | number | boolean | object | array | function)

La propriété `content` contient les données réelles du dictionnaire et supporte :

- Valeurs primitives : chaînes de caractères, nombres, booléens, null, undefined
- Nœuds typés : types de contenu spéciaux utilisant les fonctions d'aide d'Intlayer
- Objets imbriqués : structures de données complexes
- Tableaux : collections de contenu
- Fonctions : Contenu dynamique, exécuté au build

### Propriétés optionnelles

#### `title` (string)

Nom lisible qui identifie le dictionnaire dans les éditeurs et les CMS, utile quand vous en gérez beaucoup.

**Exemple :**

```typescript
{
  key: "about-page-meta",
  title: "Métadonnées de la page À propos",
  content: { /* ... */ }
}
```

#### `description` (string)

Explique le rôle du dictionnaire, ses règles d'usage et les cas particuliers. La traduction par IA s'en sert comme contexte, ce qui garde les traductions cohérentes.

**Exemple :**

```typescript
{
  key: "about-page-meta",
  description: [
    "Ce dictionnaire gère les métadonnées de la page À propos",
    "Considérez les bonnes pratiques pour le SEO :",
    "- Le titre doit comporter entre 50 et 60 caractères",
    "- La description doit comporter entre 150 et 160 caractères",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

Strings pour classer les dictionnaires. Elles ajoutent du contexte et permettent de filtrer, rechercher et organiser les dictionnaires dans les éditeurs et les CMS.

**Exemple :**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Spécifie le formateur à utiliser pour le contenu du dictionnaire. Cela permet d'utiliser différentes syntaxes de formatage de messages.

- `'intlayer'`: Le formateur Intlayer par défaut.
- `'icu'`: Utilise le formatage de messages ICU.
- `'i18next'`: Utilise le formatage de messages i18next.
- `'vue-i18n'`: Utilise le formatage de messages vue-i18n.
- `'po'`: Utilise le formatage PO de GNU gettext.

**Exemple :**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

Transforme le dictionnaire en un dictionnaire par locale où chaque champ déclaré dans le contenu sera automatiquement transformé en un nœud de traduction. Lorsque cette propriété est définie :

- Le dictionnaire est traité comme un dictionnaire à langue unique
- Chaque champ devient un nœud de traduction pour cette langue spécifique
- Vous ne devez PAS utiliser de nœuds de traduction (`t()`) dans le contenu lorsque cette propriété est utilisée
- En l'absence de cette propriété, le dictionnaire sera traité comme un dictionnaire multilingue

- [Déclaration de contenu par langue dans Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md)

**Exemple :**

```jsonc
// Dictionnaire par langue
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // Ceci devient un nœud de traduction pour 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

Le nom d'un schéma déclaré dans le champ `schemas` de votre configuration Intlayer. S'il est défini, le contenu est validé par ce schéma pour chaque locale au build, et typé à partir de celui-ci dans votre éditeur. Voir [Valider les dictionnaires avec des schémas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/schema.md).

**Exemple :**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('remote' | 'local' | 'hybrid' | 'plugin')

Indique l'emplacement du dictionnaire et contrôle la façon dont il se synchronise avec le CMS :

- `'local'` : Le dictionnaire est géré localement uniquement. Il ne sera pas poussé vers le CMS distant. Utilisez ceci pour le contenu qui doit rester dans votre codebase.
- `'remote'` : Le dictionnaire est géré à distance uniquement. Une fois poussé vers le CMS, il sera détaché du fichier local. Au moment du chargement du contenu, le dictionnaire distant sera récupéré depuis le CMS. Un fichier `.content` avec l'emplacement `remote` sera ignoré après le push initial.
- `'hybrid'` : Le dictionnaire est géré à la fois localement et à distance. Une fois poussé vers le CMS, il restera synchronisé, les modifications du fichier local sont poussées vers le CMS, et les modifications distantes peuvent être récupérées dans le fichier local.
- `string` (par ex., `'plugin'`) : Le dictionnaire est géré par un plugin ou une source personnalisée. Lorsque vous essayez de le pousser, le système vous demandera quoi faire.

**Exemple :**

```typescript
{
  key: "about-page",
  location: "local", // Le contenu reste uniquement dans votre codebase
  content: {
    title: "About Us"
  }
}
```

#### `fill` (Fill)

Remplit automatiquement le contenu du dictionnaire. À définir par dictionnaire, ou globalement avec le `fill` d'une règle de contenu dans `intlayer.config.ts`. Valeurs acceptées :

- `true` : Remplir toutes les locales
- `false` : Désactiver le remplissage pour toutes les locales
- `string` : Chemin vers un fichier unique, ou modèle avec des variables
- `object` : Chemins de fichiers par locale

**Exemples :**

```jsonc
// Désactiver le remplissage
{
  "fill": false
}
// Fichier unique
{
  "fill": "./translations/aboutPage.content.json"
}
// Modèle avec variables
{
  "fill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Configuration par locale
{
  "fill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**Variables disponibles :**

- `{{locale}}` – Code de la locale (ex. `fr`, `es`)
- `{{fileName}}` – Nom du fichier (ex. `example`)
- `{{key}}` – Clé du dictionnaire (ex. `example`)

- [Configuration de l’auto-remplissage dans Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/autoFill.md)

##### `priority` (nombre)

Quand des dictionnaires partagent une clé, celui qui a le numéro de `priority` le plus élevé l'emporte. Utile pour les hiérarchies de contenu et les surcharges.

**Exemple :**

```typescript
// Dictionnaire de base
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Welcome!" }
}

// Dictionnaire de surcharge
{
  key: "welcome-message",
  priority: 10,
  content: { message: "Bienvenue dans notre service premium !" }
}
// Ceci remplacera le dictionnaire de base
```

#### `item` (nombre)

Utilisé en conjonction avec les [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/collections.md), ce champ définit la position de l'élément dans une collection. Il vous permet de construire des collections ordonnées d'éléments localisés sélectionnables par index à l'exécution. La valeur est une position (à partir de 1) ou un identifiant string.

- [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/collections.md)

**Exemple :**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

- [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/collections.md)

#### `variant` (chaîne)

Utilisé en conjonction avec les [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md), ce champ définit des alternatives de contenu nommées. Il vous permet de basculer entre différentes variations de la même clé de dictionnaire à l'exécution sans modification de code (par exemple, pour des tests A/B, des bannières saisonnières). S'il n'est pas fourni, il est considéré comme la variante par défaut. La valeur est une string, un objet, ou un tableau de ceux-ci.

- [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md)

**Exemple :**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

- [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md)

### Propriétés CMS

#### `version` (string)

Version du dictionnaire distant en cours d'utilisation. Utile pour la suivre avec un système de gestion de contenu distant.

#### `importMode` ('static' | 'dynamic' | 'fetch')

Le mode d'importation détermine comment votre dictionnaire est importé dans votre application.

- `'static'`: Le dictionnaire est importé statiquement au moment de la compilation. C'est le mode par défaut.
- `'dynamic'`: Le dictionnaire est importé dynamiquement à l'exécution en utilisant l'API de suspense.
- `'fetch'`: Le dictionnaire est importé dynamiquement en utilisant l'API Live Content.

Si défini, cette propriété remplace le `importMode` global défini dans `dictionary.importMode` (`intlayer.config.ts`).

### Propriétés Système (Générées automatiquement)

Ces propriétés sont générées automatiquement par Intlayer et ne doivent pas être modifiées manuellement :

#### `$schema` (string)

Schéma JSON utilisé pour la validation de la structure du dictionnaire. Ajouté automatiquement par Intlayer pour garantir l'intégrité du dictionnaire.

#### `id` (string)

Pour les dictionnaires distants, il s'agit de l'identifiant unique du dictionnaire sur le serveur distant. Utilisé pour récupérer et gérer le contenu distant.

#### `projectIds` (string[])

Pour les dictionnaires distants, ce tableau contient les IDs des projets qui peuvent utiliser ce dictionnaire. Un dictionnaire distant peut être partagé entre plusieurs projets.

#### `localId` (LocalDictionaryId)

Identifiant unique pour les dictionnaires locaux. Généré automatiquement par Intlayer pour aider à identifier le dictionnaire et déterminer s'il est local ou distant, ainsi que sa localisation.

#### `localIds` (LocalDictionaryId[])

Pour les dictionnaires fusionnés, ce tableau contient les identifiants de tous les dictionnaires qui ont été fusionnés ensemble. Utile pour suivre la source du contenu fusionné.

#### `filePath` (string)

Le chemin du fichier du dictionnaire local, indiquant à partir de quel fichier `.content` le dictionnaire a été généré. Aide au débogage et au suivi de la source.

#### `versions` (string[])

Pour les dictionnaires distants, ce tableau contient toutes les versions disponibles du dictionnaire. Aide à suivre quelles versions sont disponibles pour utilisation.

#### `filled` (true)

Indique si le dictionnaire a été automatiquement rempli à partir de sources externes. En cas de conflits, les dictionnaires de base prévaudront sur les dictionnaires auto-remplis.

## Types de nœuds de contenu

Intlayer fournit plusieurs types de nœuds de contenu spécialisés qui étendent les valeurs primitives de base :

### Contenu de traduction (`t`)

Contenu multilingue qui varie selon la locale :

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

- [Contenu de traduction (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/translation.md)

### Contenu conditionnel (`cond`)

Contenu qui change en fonction de conditions booléennes :

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "User is logged in",
  false: "Please log in to continue",
});
```

- [Contenu conditionnel (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/condition.md)

### Contenu Pluriel (`plural`)

Contenu qui varie selon les règles de pluriel :

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

- [Contenu Pluriel Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md)

### Contenu d'énumération (`enu`)

Contenu qui varie selon un nombre :

```typescript
import { enu } from "intlayer";

itemCountContent: enu({
  "0": "Aucun article",
  "1": "Un article",
  ">1": "Plusieurs articles",
});
```

- [Contenu d'énumération (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/enumeration.md)

### Contenu d'insertion (`insert`)

Strings avec des `{{placeholders}}` remplis à l'exécution :

```typescript
import { insert } from "intlayer";

insertionContent: insert("Bonjour {{name}} !");
```

- [Contenu d'insertion (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md)

### Contenu imbriqué (`nest`)

Références à d'autres dictionnaires :

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

- [Contenu imbriqué (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/nesting.md)

### Contenu Markdown (`md`)

Contenu riche au format Markdown :

```typescript
import { md, file, t } from "intlayer";

markdownContent: md(
  "# Bienvenue\n\nCeci est un texte en **gras** avec des [liens](https://example.com)"
);

localizedMarkdownContent: t({
  en: md(file("./content.en.md")),
  fr: md(file("./content.fr.md")),
});
```

- [Contenu Markdown (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md)

### Contenu HTML (`html`)

Contenu HTML riche pouvant utiliser des balises standard ou des composants personnalisés :

```typescript
import { html, file, t } from "intlayer";

// HTML en ligne
htmlContent: html("<p>Hello <strong>World</strong></p>");

// HTML par locale à partir de fichiers externes
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  fr: html(file("./content.fr.html")),
});
```

- [Contenu HTML (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/html.md)

### Contenu selon le genre (`gender`)

Contenu qui varie selon le genre :

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "Il est développeur",
  female: "Elle est développeuse",
  fallback: "Ils sont développeurs",
});
```

- [Contenu selon le genre (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/gender.md)

### Contenu Select (`select`)

Contenu qui varie en fonction d'une valeur de chaîne arbitraire, l'équivalent de `select` d'ICU :

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Utilisez `select` lorsque le discriminant n'est ni une quantité (`enu`), ni un booléen (`cond`), ni un genre (`gender`). Préférez-le à l'indexation d'un objet simple avec une valeur d'exécution : un accès calculé dynamique ne peut pas être résolu de manière statique par le compilateur Intlayer.

- [Contenu Select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/select.md)

### Contenu de fichier (`file`)

Références à des fichiers externes :

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

- [Contenu de fichier (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/file.md)

## Création de fichiers de contenu

### Structure de base d’un fichier de contenu

Un fichier de contenu exporte un objet par défaut qui satisfait le type `Dictionary` :

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "Contenu de la page d’accueil",
  description:
    "Contenu pour la page d'accueil principale incluant la section héro et les fonctionnalités",
  tags: ["page", "accueil", "page-d-accueil"],
  content: {
    hero: {
      title: t({
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          en: "Intuitive interface for all skill levels",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### Fichier de contenu JSON

Vous pouvez également créer des fichiers de contenu au format JSON :

```json
{
  "key": "welcome-page",
  "title": "Contenu de la page d'accueil",
  "description": "Contenu pour la page d'accueil principale",
  "tags": ["page", "accueil"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "Welcome to Our Platform",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "Build amazing applications with ease",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### Nœuds de contenu en JSON et YAML

Dans les fichiers `.content.json` et `.content.yaml`, un nœud de contenu est un objet contenant une seule clé `$`, nommée d'après la fonction que vous appelez en TypeScript :

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **Une seule clé de nœud par objet.** Les options d'un nœud sont des attributs `$` placés à côté : `$variable` sur `$plural` et `$select`, `$path` sur `$nest`.
- **Les nœuds s'imbriquent.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` est une insertion traduite.
- **Toute clé `$` dans `content` fait partie de la syntaxe.** Une clé `$` inconnue, une clé de nœud à côté d'un champ simple, deux clés de nœud dans un même objet ou un attribut sur le mauvais nœud est une erreur qui indique le fichier et le chemin du contenu (`content.title.$t.en`).
- **Échappez les champs commençant par `$`.** Écrivez `"$$price"` pour déclarer le champ `$price`. `$schema` à la racine du fichier n'est pas concerné.
- **L'insertion reste explicite.** Une string contenant `{{name}}` reste une string, sauf si vous l'enveloppez dans `$insert` ou activez `contentAutoTransformation`.

> Les fichiers écrits dans la forme v9, `{ "nodeType": "translation", "translation": { … } }`, sont convertis par `npx intlayer upgrade`. Voir les [notes de migration v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/releases/v10.md#les-nœuds-de-contenu-utilisent-la-syntaxe-dollar).

### Fichier de contenu Markdown

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### Fichier de contenu YAML

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### Fichiers de contenu par langue

Pour les dictionnaires par langue, spécifiez la propriété `locale` :

```typescript fileName="welcome-page.en.content.ts"
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "Welcome to Our Platform",
      subtitle: "Build amazing applications with ease",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## Extensions des fichiers de contenu

Vous pouvez changer l'extension de vos fichiers de contenu, par exemple pour éviter les conflits avec d'autres modules.

### Extensions par défaut

Par défaut, Intlayer surveille tous les fichiers avec les extensions suivantes pour les déclarations de contenu :

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

Les extensions par défaut conviennent à la plupart des projets. Pour en utiliser une autre, comme `.i18n.ts`, déclarez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) dans le champ `content` de votre configuration Intlayer.

> Sur les grands projets, limitez ce qu'Intlayer lit avec le `exclude` d'une règle pour améliorer les performances de build.

## Concepts Avancés

### Fusion de Dictionnaires

Les dictionnaires ayant la même clé sont fusionnés automatiquement. Les conflits sont résolus dans cet ordre :

- Auto-remplissage vs Base : Les dictionnaires de base remplacent les dictionnaires auto-remplis
- Priorité : Les dictionnaires avec des valeurs de `priority` plus élevées remplacent ceux avec des valeurs plus basses
- Emplacement : par défaut, les dictionnaires locaux remplacent les distants (voir `studio.dictionaryPriorityStrategy`)

### Sécurité de type

Intlayer offre un support complet de TypeScript pour les fichiers de contenu :

```typescript
import { type Dictionary } from "intlayer";

// Définissez votre type de contenu
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// Utilisez-le dans votre dictionnaire
export default {
  key: "welcome-page",
  content: {
    // TypeScript fournira l'autocomplétion et la vérification de type
    hero: {
      title: "Bienvenue",
      subtitle: "Créez des applications incroyables",
      cta: "Commencer",
    },
    features: [],
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Imbrication de nœuds

Vous pouvez sans problème imbriquer des fonctions les unes dans les autres.

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` retourne `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // Contenu composite imbriquant condition, énumération et contenu multilingue
    // `getIntlayer('page','en').advancedContent(true)(10)` retourne 'Multiple items found'
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          en: "One item found",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          en: "Multiple items found",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        en: "No valid data available",
        fr: "Aucune donnée valide disponible",
        es: "No hay datos válidos disponibles",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          "en": "Hi",
          "fr": "Salut",
          "es": "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        "true": {
          "$enu": {
            "0": {
              "$t": {
                "en": "No items found",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
              },
            },
            "1": {
              "$t": {
                "en": "One item found",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
              },
            },
            ">1": {
              "$t": {
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### Bonnes pratiques

1. Conventions de nommage :
   - Utilisez le kebab-case pour les clés du dictionnaire (`"about-page-meta"`)
   - Regroupez le contenu lié sous le même préfixe de clé

2. Organisation du contenu :
   - Gardez le contenu lié ensemble dans le même dictionnaire
   - Utilisez des objets imbriqués pour organiser des structures de contenu complexes
   - Exploitez les tags pour la catégorisation
   - Utilisez `fill` pour remplir automatiquement les traductions manquantes

3. Performance :
   - Ajustez la configuration du contenu pour limiter la portée des fichiers surveillés
   - Utilisez des dictionnaires en direct uniquement lorsque des mises à jour en temps réel sont nécessaires (par exemple, tests A/B, etc.)
   - Assurez-vous que le plugin de transformation de build (`@intlayer/swc` ou `@intlayer/babel`) est activé pour optimiser le dictionnaire au moment de la compilation

## Questions fréquentes

<FAQ>

<Question title="Où placer les fichiers `.content` dans mon projet ?">

N'importe où dans vos sources. Par défaut, Intlayer scanne le projet à la recherche des extensions listées ci-dessus et ignore les dossiers comme `node_modules`, `dist` et `.next`, la plupart des équipes placent donc `home.content.ts` à côté de `Home.tsx`. Pour lire un autre dossier ou une autre extension, déclarez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) dans votre configuration.

</Question>

<Question title="Faut-il utiliser `.content.ts` ou `.content.json` pour les traductions ?">

Utilisez TypeScript quand vous voulez des imports, des fonctions, une vérification de types par rapport à une interface `Dictionary<Content>`, ou du JSX. Utilisez JSON ou YAML quand un outil de traduction ou un processus sans développeur écrit les fichiers, puisque ce sont de simples données. Les deux produisent les mêmes dictionnaires, `$t`, `$plural` et les autres clés `$` remplaçant les fonctions TypeScript, et vous pouvez les mélanger dans un même projet.

</Question>

<Question title="Puis-je avoir un fichier de traduction par langue au lieu de toutes les langues dans un seul fichier ?">

Oui. Définissez la propriété `locale` sur le dictionnaire et écrivez des valeurs simples sans `t()`. Déclarez ensuite un fichier par langue avec la même `key`, comme `welcome-page.en.content.ts` et `welcome-page.fr.content.ts`, et Intlayer les fusionne en un seul dictionnaire multilingue. Consultez la [déclaration de contenu par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md) pour comparer les deux organisations.

</Question>

</FAQ>
