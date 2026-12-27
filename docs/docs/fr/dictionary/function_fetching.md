---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Function fetching : charger du contenu via des fonctions"
description: "Déclarez du contenu Intlayer à partir de fonctions synchrones ou asynchrones, par exemple pour récupérer des traductions depuis une API au build."
keywords:
  - Récupération par Fonction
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
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Récupération par Fonction

Un champ de contenu peut être une fonction synchrone ou asynchrone. Intlayer l'exécute au build et stocke le résultat, qui doit être un objet JSON ou une valeur simple comme une chaîne ou un nombre.

> Attention : la récupération par fonction n'est actuellement pas disponible dans la déclaration de contenu JSON ni dans les fichiers de déclaration de contenu distant.

## Déclarations de Fonction

Une fonction synchrone :

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "This is the content rendered by a function",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "Ceci est le contenu rendu par une fonction"
  }
}
```

La fonction `text` retourne une chaîne. Affichez-la dans React avec un package interpréteur comme `react-intlayer`.

## Récupération de Fonction Asynchrone

Une fonction asynchrone peut récupérer des données depuis une source externe ou renvoyer des données factices.

Celle-ci simule une requête serveur :

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Attendre 200ms pour simuler une récupération depuis le serveur
  return await setTimeout(200).then(
    () => "Ceci est le contenu récupéré depuis le serveur"
  );
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Impossible de récupérer du contenu depuis un fichier JSON, utilisez plutôt un fichier .ts ou .js
```

`fakeFetch` attend pour imiter le temps de réponse du serveur. Intlayer l'exécute et utilise le résultat comme contenu de `text`.

## Récupération de contenu distant

Vous pouvez aussi assigner une promesse à un champ de contenu. Intlayer l'attend lors de la construction des dictionnaires et insère la valeur résolue :

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Impossible de récupérer du contenu depuis un fichier JSON, utilisez plutôt un fichier .ts ou .js
```

> La requête est exécutée au moment du build, les données récupérées sont donc un instantané intégré au dictionnaire. Reconstruisez vos dictionnaires pour les actualiser.

## Utilisation de contenu basé sur une fonction dans les composants React

Dans un composant React, appelez `useIntlayer` de `react-intlayer` avec l'ID du contenu :

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Sortie : Ceci est le contenu rendu par une fonction */}
      <p>{asyncFunctionContent.text}</p>
      {/* Sortie : Ceci est le contenu récupéré depuis le serveur */}
    </div>
  );
};

export default MyComponent;
```

## Questions fréquentes

<FAQ>

<Question title="Comment rafraîchir des traductions récupérées depuis une API ?">

Reconstruisez les dictionnaires, par exemple avec `npx intlayer build`, ou redéployez. La fonction s'exécute pendant le build et son résultat est un instantané, un changement dans votre API n'atteint donc pas une application en cours d'exécution. Si des éditeurs doivent publier des modifications sans déploiement, utilisez le [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md) avec Intlayer Studio.

</Question>

<Question title="Une fonction de contenu peut-elle recevoir la locale courante ?">

Non. Intlayer l'appelle sans argument, une seule fois pour le dictionnaire. Retournez un nœud `t()` contenant toutes les langues, et le composant qui le lit choisit la bonne.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="Puis-je utiliser une clé API dans une fonction de contenu ?">

Oui, lisez-la depuis `process.env`. La fonction s'exécute dans Node.js sur la machine qui construit les dictionnaires, et seule sa valeur de retour est stockée, la clé n'atteint donc pas le bundle client sauf si vous la retournez. Vérifiez que la variable est aussi définie dans l'environnement de build de votre CI ou de votre hébergeur.

</Question>

<Question title="Que se passe-t-il si la requête API échoue pendant le build ?">

Si la fonction lève une erreur ou si la promesse est rejetée, Intlayer journalise l'erreur et écarte ce dictionnaire, champs statiques compris. Interceptez les erreurs dans la fonction et retournez un texte de fallback quand le contenu doit toujours exister. Vérifiez aussi le statut HTTP, car `fetch` n'est pas rejeté sur un 404 ou un 500.

</Question>

</FAQ>
