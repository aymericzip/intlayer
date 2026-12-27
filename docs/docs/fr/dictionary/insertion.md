---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Insertion : variables dans le contenu traduit"
description: "Insérez des valeurs dynamiques dans vos textes traduits avec le nœud insert() d'Intlayer et des {{placeholders}}, typés depuis votre déclaration."
keywords:
  - Insertion
  - Contenu Dynamique
  - Espaces Réservés
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Les exemples JSON utilisent la clé `$insert`, qui remplace `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Décoration automatique du contenu d'insertion"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Contenu d'Insertion / Insertion dans Intlayer

## Comment fonctionne l'insertion

La fonction `insert` marque des espaces réservés dans une chaîne, comme `{{name}}` ou `{{age}}`, que votre application remplit à l'exécution.

Avec React Intlayer ou Next Intlayer, passez un objet contenant une valeur par espace réservé. Intlayer affiche la chaîne avec les valeurs remplacées.

## Configuration du Contenu d'Insertion

Déclarez les insertions dans un module de contenu.

<Tabs>
  <Tab label="Enveloppement Manuel" value="manual-wrapping">
    Déclarez l'insertion avec la fonction `insert`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert("Bonjour, je m'appelle {{name}} et j'ai {{age}} ans !"),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "Bonjour, je m'appelle {{name}} et j'ai {{age}} ans !",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Détection Automatique" value="automatic-detection">
    Intlayer transforme automatiquement les chaînes qui contiennent des indicateurs d'insertion comme `{{name}}`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Bonjour, je m'appelle {{name}} et j'ai {{age}} ans !",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Bonjour, je m'appelle {{name}} et j'ai {{age}} ans !",
      },
    }
    ```

  </Tab>
</Tabs>

> Dans les fichiers `.content.json` et `.content.yaml`, la clé `$insert` déclare une insertion, comme le fait `insert()` en TypeScript. Sa valeur est une string ou un nœud qui en produit une, comme `{ "$insert": { "$t": { … } } }`. Voir [Nœuds de contenu en JSON et YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md#nœuds-de-contenu-en-json-et-yaml).

## Utilisation du contenu d'insertion avec React Intlayer

Dans un composant React, lisez la clé avec `useIntlayer` de `react-intlayer`, puis appelez l'insertion avec un objet qui associe chaque espace réservé à sa valeur.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Résultat : "Hello, my name is John and I am 30 years old!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* Vous pouvez réutiliser la même insertion avec des valeurs différentes */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Questions fréquentes

<FAQ>

<Question title="Comment ajouter une variable à une string traduite dans Intlayer ?">

Enveloppez `t()` avec `insert()`. Chaque langue place le placeholder là où sa grammaire l'exige :

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

Dans votre composant, appelez `greeting({ name: "Alice" })`. TypeScript connaît alors les noms de placeholders attendus par le nœud.

</Question>

<Question title="Que se passe-t-il si la valeur d'un placeholder est manquante ?">

Intlayer remplace le placeholder par une string vide, les accolades n'apparaissent donc pas à l'écran mais la phrase peut se lire étrangement. Avec TypeScript, les types générés listent les noms de placeholders attendus et signalent un appel qui en omet un. Les valeurs venant d'une API peuvent tout de même être `undefined` au runtime, donnez-leur donc une valeur par défaut avant de les passer.

</Question>

</FAQ>

## Ressources supplémentaires

Documentation associée :

- [Documentation CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Documentation React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_create_react_app.md)
- [Documentation Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_15.md)
