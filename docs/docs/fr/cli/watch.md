---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer watch : reconstruire les dictionnaires"
description: Apprenez à surveiller les modifications dans vos fichiers de déclaration de contenu et à construire automatiquement les dictionnaires.
keywords:
  - Surveiller
  - Dictionnaires
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - watch
author: aymericzip
---

# Surveiller les dictionnaires

```bash packageManager="npm"
npx intlayer watch
```

```bash packageManager="yarn"
yarn intlayer watch
```

```bash packageManager="pnpm"
pnpm intlayer watch
```

```bash packageManager="bun"
bun x intlayer watch
```

Reconstruit les dictionnaires dans `.intlayer` quand un fichier de déclaration de contenu change. Équivaut à `npx intlayer build --watch --skip-prepare`.

## Alias :

- `npx intlayer dictionaries watch`
- `npx intlayer dictionary watch`
- `npx intlayer dic watch`

## Arguments :

- **`--with`** : Démarrer une commande en parallèle avec la surveillance.

> Exemple : `npx intlayer watch --with "next dev --turbopack"`

- **`--ci`** : Exécute la commande dans chaque projet Intlayer du monorepo (ou uniquement le projet courant si lancée depuis son répertoire). Des identifiants par projet peuvent être injectés via `INTLAYER_PROJECT_CREDENTIALS`, un objet JSON associant chaque chemin de projet à `{ "clientId", "clientSecret" }`.

> Exemple : `npx intlayer watch --ci`
