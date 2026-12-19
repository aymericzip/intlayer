---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration : lire et pousser la config"
description: "Utilisez la CLI Intlayer pour afficher votre configuration résolue et la pousser vers le CMS Intlayer, afin que le dashboard et votre projet restent synchronisés."
keywords:
  - Configuration
  - Config
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Ajout de la commande `configuration migrate`"
author: aymericzip
---

# Gérer la Configuration

## Récupérer la Configuration

La commande `configuration get` récupère la configuration actuelle pour Intlayer, en particulier les paramètres de locale. Ceci est utile pour vérifier votre configuration.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Alias :

- `npx intlayer config get`
- `npx intlayer conf get`

## Arguments :

- **`--env`** : Spécifie l'environnement (par exemple, `development`, `production`).
- **`--env-file`** : Fournit un fichier d'environnement personnalisé pour charger les variables.
- **`--base-dir`** : Spécifie le répertoire de base pour le projet.
- **`--verbose`** : Active la journalisation détaillée pour le débogage. (par défaut à true via la CLI)
- **`--no-cache`** : Désactive le cache.
- **`--ci`** : Exécute la commande dans chaque projet Intlayer du monorepo (ou uniquement le projet courant si lancée depuis son répertoire). Des identifiants par projet peuvent être injectés via `INTLAYER_PROJECT_CREDENTIALS`, un objet JSON associant chaque chemin de projet à `{ "clientId", "clientSecret" }`.

## Pousser la Configuration

La commande `configuration push` télécharge votre configuration vers le CMS et l'éditeur Intlayer. Cette étape est nécessaire pour permettre l'utilisation des dictionnaires distants dans l'éditeur visuel Intlayer.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Alias :

- `npx intlayer config push`
- `npx intlayer conf push`

## Arguments :

- **`--env`** : Spécifie l'environnement (par exemple, `development`, `production`).
- **`--env-file`** : Fournit un fichier d'environnement personnalisé pour charger les variables.
- **`--base-dir`** : Spécifie le répertoire de base pour le projet.
- **`--verbose`** : Active la journalisation détaillée pour le débogage. (par défaut à true via la CLI)
- **`--no-cache`** : Désactive le cache.
- **`--ci`** : Exécute la commande dans chaque projet Intlayer du monorepo (ou uniquement le projet courant si lancée depuis son répertoire). Des identifiants par projet peuvent être injectés via `INTLAYER_PROJECT_CREDENTIALS`, un objet JSON associant chaque chemin de projet à `{ "clientId", "clientSecret" }`.

En poussant la configuration, votre projet est entièrement intégré au CMS Intlayer, permettant une gestion fluide des dictionnaires entre les équipes.

## Migrer la Configuration

La commande `configuration migrate` déplace les clés v9 de votre fichier de configuration à leur place v10 : `editor` vers `auth`, `cms` et `liveSync`. Elle modifie le fichier sur place et conserve chaque valeur telle qu'écrite, références `process.env` comprises. `npx intlayer upgrade` la lance pour vous.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Alias :

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Arguments :

- **`--file`**: Fichier de configuration à migrer, relatif au répertoire de base, par exemple un preset (par défaut : `intlayer.config.*`).
- **`--dry-run`**: Liste les clés à déplacer sans écrire le fichier.
- **`--base-dir`** : Spécifie le répertoire de base pour le projet.
