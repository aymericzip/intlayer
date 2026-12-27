---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Contenu fichier : intégrer des fichiers externes"
description: "Intégrez des fichiers externes comme du markdown ou du texte dans vos dictionnaires Intlayer avec la fonction file(), synchronisés avec le fichier source."
keywords:
  - Fichier
  - Internationalisation
  - Documentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Les exemples JSON utilisent la clé `$file`, qui remplace `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Contenu de fichier / Intégration de fichiers dans Intlayer

La fonction `file()` intègre un fichier externe dans un dictionnaire. Intlayer connaît le fichier source et fonctionne donc avec l'éditeur visuel et Studio d'Intlayer.

## Comment fonctionne l'intégration de fichiers

Contrairement à `import`, `require` ou `fs`, `file` lie le fichier au dictionnaire. Intlayer le suit et met à jour le contenu quand vous modifiez le fichier, ce qui s'intègre mieux avec l'éditeur visuel et Studio.

## Configuration du contenu de fichier

Appelez `file()` dans un fichier de contenu :

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> Dans les fichiers `.content.json` et `.content.yaml`, la clé `$file` contient le chemin du fichier, comme le fait `file()` en TypeScript. Voir [Nœuds de contenu en JSON et YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md#nœuds-de-contenu-en-json-et-yaml).

## Utilisation du contenu de fichier dans React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Lisez-le avec `useIntlayer` de `react-intlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Dans un Client Component, lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Lisez-le avec `useIntlayer` :

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Lisez-le avec `useIntlayer` et accédez au store avec `$` :

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Lisez-le avec `useIntlayer` :

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Avec `vanilla-intlayer`, lisez-le avec `useIntlayer` :

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Initial render
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## Exemple de Markdown multilingue

Combinez `file` avec `t()` et `md()` pour déclarer un fichier Markdown éditable par langue :

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "ma-clef-multilingue",
  content: {
    myContent: md(
      t({
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

Le contenu suit la langue de l'utilisateur. L'éditeur visuel et Studio reconnaissent qu'il provient de ces fichiers Markdown et les gardent éditables.

## Différents types de chemins

`file` accepte trois types de chemin :

- `file("./path/to/file.txt")` - Chemin relatif au fichier actuel
- `file("path/to/file.txt")` - Chemin relatif au répertoire racine du projet
- `file("/users/username/path/to/file.txt")` - Chemin absolu

## Comment Intlayer gère le contenu des fichiers

`file` lit le fichier avec le module `fs` de Node.js et l'insère dans le dictionnaire. Avec l'éditeur visuel ou Studio, Intlayer suit le lien entre les deux et peut ainsi :

- Reconnaître que le contenu provient d'un fichier spécifique.
- Mettre automatiquement à jour le contenu du dictionnaire lorsque le fichier lié est modifié.
- Assurer la synchronisation entre le fichier et le dictionnaire, préservant ainsi l'intégrité du contenu.

## Questions fréquentes

<FAQ>

<Question title="La fonction `file()` d'Intlayer fonctionne-t-elle dans le navigateur ?">

Oui, car le navigateur ne lit jamais le fichier. `file()` s'exécute dans Node.js quand Intlayer construit vos dictionnaires : elle lit le fichier comme du texte UTF-8 et stocke ce texte dans le dictionnaire. Votre composant React, Vue ou Svelte reçoit une string, sans module `fs` ni loader de bundler côté client.

</Question>

<Question title="Que se passe-t-il si le fichier passé à `file()` n'existe pas ?">

La déclaration de contenu échoue au chargement avec une erreur `File not found` dans la sortie du build, et son dictionnaire n'est pas construit à partir de ce fichier. Vérifiez la façon dont le chemin est écrit : `./` et `../` se résolvent depuis le fichier de contenu, un chemin sans eux se résout depuis la racine du projet, et un chemin absolu ne fonctionne que sur des machines ayant la même arborescence.

</Question>

<Question title="Les gros fichiers chargés avec `file()` augmentent-ils la taille de mon bundle ?">

Oui, le texte du fichier fait partie du dictionnaire, un long article pèse donc autant que si vous l'aviez écrit en ligne, une fois par langue. Pour les longs documents, définissez `importMode: 'dynamic'` sur le dictionnaire pour le charger à la demande et uniquement pour la locale courante. Consultez l'[optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md).

</Question>

</FAQ>

## Ressources supplémentaires

- [Documentation CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Documentation React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_create_react_app.md)
- [Documentation Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_15.md)
- [Documentation Contenu Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md)
- [Documentation du contenu de traduction](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/translation.md)
