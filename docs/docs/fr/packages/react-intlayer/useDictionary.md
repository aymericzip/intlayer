---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentation du Hook useDictionary | react-intlayer
description: "Utilisez useDictionary dans React pour interpréter un objet dictionnaire que vous déclarez vous-même, avec traductions, énumérations et plus résolus."
keywords:
  - useDictionary
  - dictionary
  - Intlayer
  - intlayer
  - Internationalisation
  - Documentation
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 7.5.14
    date: 2026-01-21
    changes: "Documentation unifiée pour tous les exports"
author: aymericzip
---

# Documentation du Hook useDictionary

Le hook `useDictionary` vous permet de traiter un objet qui ressemble à un dictionnaire (contenant des clés et du contenu) et de gérer les traductions, énumérations, etc., en son sein. Contrairement à `useIntlayer`, qui est conçu pour fonctionner avec les déclarations de dictionnaire générées, `useDictionary` est plus flexible et peut être utilisé avec n'importe quel objet qui suit la structure d'un dictionnaire.

## Utilisation

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## Description

Le hook effectue les tâches suivantes :

1. **Détection de la locale** : Il utilise la locale actuelle du contexte `IntlayerProvider`.
2. **Traitement de la traduction** : il résout le contenu en fonction de la locale détectée, en traitant toutes les définitions `t()`, `enu()`, etc., trouvées dans l'objet.
3. **Contenu flexible** : Il travaille directement avec l'objet reçu, ce qui convient aux objets hors des dictionnaires précompilés. Le résultat est mémoïsé selon la `key` du dictionnaire et la locale : modifier seulement `content` ne le recalcule pas.
