---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentation du Hook useIntlayer | react-intlayer
description: "Utilisez useIntlayer dans React pour lire le contenu localisé d'un dictionnaire par sa clé, typé depuis vos fichiers de déclaration de contenu."
keywords:
  - useIntlayer
  - dictionnaire
  - clé
  - Intlayer
  - Internationalisation
  - Documentation
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Documentation du Hook useIntlayer

Le hook `useIntlayer` récupère le contenu localisé d’un dictionnaire à partir de sa clé. Il repose sur `useDictionary` mais injecte automatiquement une version optimisée du dictionnaire issue des déclarations générées.

## Utilisation

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## Description

Le hook effectue les tâches suivantes :

1. **Détection de la locale** : Il utilise la locale actuelle du contexte `IntlayerProvider`.
2. **Injection du dictionnaire** : Il injecte automatiquement le contenu du dictionnaire correspondant à la clé fournie, à partir des déclarations optimisées générées par le compilateur Intlayer.
3. **Traitement de la traduction** : Il résout le contenu selon la locale détectée, en traitant les définitions `t()`, `enu()`, etc. du dictionnaire.
