---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer standalone : Intlayer pour toute page"
description: "Générez un bundle JavaScript unique d'Intlayer et des paquets nécessaires, pour l'utiliser dans des pages sans gestionnaire de paquets ni bundler."
keywords:
  - Standalone
  - Bundle
  - CLI
  - Intlayer
  - Editor
  - Studio
slugs:
  - doc
  - concept
  - cli
  - standalone
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Ajout du drapeau `--ci`"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Initialisation de la documentation de la commande standalone"
author: aymericzip
---

# Bundle Standalone

La commande `standalone` regroupe Intlayer et les paquets choisis dans un seul fichier JavaScript, pour les pages sans gestionnaire de paquets ni bundler (HTML/JS simple).

Elle utilise [esbuild](https://esbuild.github.io/) pour combiner ces paquets et leurs dépendances.

## Utilisation

```bash packageManager="npm"
npx intlayer standalone --packages [paquets...] [options]
```

```bash packageManager="yarn"
yarn intlayer standalone --packages [paquets...] [options]
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages [paquets...] [options]
```

```bash packageManager="bun"
bun x intlayer standalone --packages [paquets...] [options]
```

## Options

- `-o, --outfile [outfile]` - Optionnel. Le nom du fichier de sortie. Par défaut : `intlayer-bundle.js`.
- `--packages [paquets...]` - Optionnel. Paquets à inclure (`intlayer`, `vanilla-intlayer`). Par défaut, tous les paquets Intlayer.
- `--version [version]` - Optionnel. La version des paquets à regrouper. Si non spécifiée, elle correspond par défaut à la version du CLI Intlayer.
- `--minify` - Optionnel. Indique s'il faut minifier la sortie. Par défaut : `true`.
- `--platform [platform]` - Optionnel. La plateforme cible pour le bundle (par exemple, `browser`, `node`). Par défaut : `browser`.
- `--format [format]` - Optionnel. Le format de sortie du bundle (par exemple, `esm`, `cjs`, `iife`). Par défaut : `esm`.

## Options Communes

- `--env-file [envFile]` - Fichier d'environnement.
- `-e, --env [env]` - Environnement.
- `--base-dir [baseDir]` - Répertoire de base.
- `--no-cache` - Désactiver le cache.
- `--ci` - Exécute la commande dans chaque projet Intlayer du monorepo (ou uniquement le projet courant si lancée depuis son répertoire). Des identifiants par projet peuvent être injectés via `INTLAYER_PROJECT_CREDENTIALS`, un objet JSON associant chaque chemin de projet à `{ "clientId", "clientSecret" }`.
- `--verbose` - Sortie verbeuse.

## Exemples :

### Créer un bundle pour Vanilla JS :

```bash packageManager="npm"
npx intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

Cela crée `intlayer.js` avec `intlayer` et `vanilla-intlayer`, minifié, au format ESM, prêt pour une balise `<script>`.

### Regrouper une version spécifique :

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --version 8.6.4
```

### Regrouper avec un format différent :

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --format iife
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --format iife
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --format iife
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --format iife
```

## Ce qu'il fait :

1. **Crée un environnement temporaire** - Configure un répertoire temporaire pour gérer les dépendances.
2. **Installe les paquets** - Utilise `npm` ou `bun` (si disponible) pour installer les paquets demandés et leurs dépendances.
3. **Génère un point d'entrée** - Crée un fichier d'entrée temporaire qui exporte tous les paquets demandés et les expose en tant que variables globales lors de l'exécution dans un navigateur.
4. **Regroupe avec esbuild** - Utilise esbuild pour tout regrouper en un seul fichier, en appliquant la minification et le formatage demandés.
5. **Sort le fichier** - Écrit le bundle résultant dans le chemin de sortie spécifié.

## Variables Globales

Dans le navigateur, chaque paquet est exposé sur `window` sous un nom dérivé du nom du paquet (`intlayer` devient `Intlayer`, `vanilla-intlayer` devient `VanillaIntlayer`).

```javascript
// Accéder à Intlayer depuis le bundle
const { getLocaleName } = window.Intlayer;
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;
```
