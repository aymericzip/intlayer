---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "Documentation du package @intlayer/cli"
description: Outil CLI pour Intlayer, fournissant des commandes pour construire et auditer les dictionnaires.
keywords:
  - "@intlayer/cli"
  - cli
  - outils
  - internationalisation
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` supprimé, le CLI est fourni par `@intlayer/cli`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentation unifiée pour tous les exports"
author: aymericzip
---

# Package @intlayer/cli

Le package `@intlayer/cli` fournit un ensemble de commandes pour gérer les dictionnaires et la configuration d'Intlayer.

## Installation

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> Si le paquet `intlayer` est déjà installé, le CLI est automatiquement installé. Vous pouvez ignorer cette étape.

## Exports

### Commandes CLI (fonctions)

Le package exporte des fonctions qui alimentent les commandes CLI, vous permettant de déclencher des opérations Intlayer de manière programmatique.

Import :

```tsx
import { build } from "@intlayer/cli";
```

| Fonction                  | Description                                                                  |
| ------------------------- | ---------------------------------------------------------------------------- |
| `build`                   | Construit les dictionnaires Intlayer.                                        |
| `liveContent`             | Synchronise les dictionnaires en temps réel.                                 |
| `pull`                    | Récupère les dictionnaires depuis une source distante.                       |
| `push`                    | Pousse les dictionnaires vers une source distante.                           |
| `testMissingTranslations` | Exécute des tests sur les dictionnaires.                                     |
| `fill`                    | Remplit les dictionnaires avec les traductions manquantes en utilisant l'IA. |
| `reviewDoc`               | Revoit la documentation pour l'internationalisation.                         |
| `translateDoc`            | Traduit la documentation à l'aide de l'IA.                                   |
