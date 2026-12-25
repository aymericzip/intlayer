---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer editor : commandes de l'éditeur visuel"
description: "Lancez et configurez l'éditeur visuel Intlayer depuis la CLI pour modifier votre contenu en contexte, directement sur votre application."
keywords:
  - Éditeur
  - Éditeur Visuel
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - editor
author: aymericzip
---

# Commandes de l'éditeur

La commande `editor` encapsule les commandes `intlayer-editor`.

> Elle lance le package `intlayer-editor` installé. S’il n’y en a aucun, la CLI en exécute la version correspondante avec `bun x` ou `npx`. (Voir [Éditeur Visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md))

- [Éditeur Visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)

```json fileName="package.json"
"scripts": {
  "intlayer:editor:start": "npx intlayer editor start --with 'next dev --turbopack'"
}
```
