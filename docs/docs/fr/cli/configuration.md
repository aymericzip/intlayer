---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration : lire et pousser la config"
description: "Utilisez la CLI Intlayer pour afficher votre configuration résolue et la pousser vers Intlayer Studio, afin que le dashboard et votre projet restent synchronisés."
keywords:
  - Configuration
  - Config
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Documenter `system.dir`, qui remplace les dossiers de `system`. Convertir `codeDir` et `excludedPath` en `code` et `exclude` des règles de contenu dans `configuration migrate`. Convertir `content`, `compiler`, `dictionary.fill` et les plugins sync en règles de contenu dans `configuration migrate`, et ajouter `configuration explain`. Ajout de la commande `configuration migrate`"
author: aymericzip
---

# Gérer la Configuration

## Récupérer la Configuration

La commande `configuration get` affiche votre configuration Intlayer résolue, paramètres de locale compris. Utilisez-la pour vérifier votre installation.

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

La commande `configuration push` envoie votre configuration vers Intlayer Studio et l'éditeur, ainsi que vos feature flags et tables de base de données le cas échéant. Elle est nécessaire pour utiliser les dictionnaires distants dans l'éditeur visuel Intlayer.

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

- **`--env`** : Spécifie l'environnement (par exemple, `development`, `production`). Avec `--env staging`, la configuration est enregistrée uniquement sur l'[environnement](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) `staging`. Par défaut, c'est le projet lui-même qui est mis à jour.
- **`--env-file`** : Fournit un fichier d'environnement personnalisé pour charger les variables.
- **`--base-dir`** : Spécifie le répertoire de base pour le projet.
- **`--verbose`** : Active la journalisation détaillée pour le débogage. (par défaut à true via la CLI)
- **`--no-cache`** : Désactive le cache.
- **`--ci`** : Exécute la commande dans chaque projet Intlayer du monorepo (ou uniquement le projet courant si lancée depuis son répertoire). Des identifiants par projet peuvent être injectés via `INTLAYER_PROJECT_CREDENTIALS`, un objet JSON associant chaque chemin de projet à `{ "clientId", "clientSecret" }`.
- **`--dry-run`** : Liste les changements des tables de base de données sans les appliquer. La configuration et les feature flags ne sont pas envoyés.
- **`--force`** : Applique les changements de tables incompatibles. Les enregistrements qui ne respectent pas le nouveau schéma sont marqués invalides.

Une fois la configuration envoyée, votre projet est connecté à Intlayer Studio et vos équipes peuvent gérer ses dictionnaires.

## Migrer la Configuration

La commande `configuration migrate` déplace les clés v9 de votre fichier de configuration vers leur place en v10. Elle modifie le fichier sur place et garde chaque valeur telle qu'écrite, références `process.env` et commentaires compris. Elle lit les fichiers TypeScript, JavaScript et JSON (`.json`, `.jsonc`, `.json5`, `.intlayerrc`), et migre aussi ceux des workspaces situés sous le projet.

Depuis la v9, lancez plutôt `npx intlayer@latest upgrade` : la commande met à jour les packages, puis lance cette migration.

- La migration renomme `cms` en `studio` et `liveSync` en `liveContent`. Si les deux sections existent, elle vous laisse les fusionner manuellement.
- `build.outputFormat` passe dans `system`. `codeDir` et `excludedPath`, dans `content`, `build` ou `system`, deviennent les `code` et `exclude` des règles de contenu : seuls les répertoires de code hors du projet deviennent des règles, les autres sont abandonnés puisque le projet est toujours lu.
- Les dossiers de `system` (`dictionariesDir`, `mainDir`, `cacheDir`…) deviennent `system.dir` quand ils partagent un même parent, et sont supprimés quand ils gardent leur valeur par défaut.
- Les clés de `editor` passent dans `auth`, `studio` et `liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` et `dictionary.fill` deviennent des [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md). `watch` et `formatCommand` passent dans `build`.
- Les plugins `syncJSON`, `syncPO`, `loadJSON` et `loadPO` deviennent des règles de contenu, leurs imports sont supprimés et les packages à désinstaller sont listés. `format: 'icu'` devient `next-intl`, `react-intl` ou `lingui` quand un seul d'entre eux est installé.
- Ce qui ne peut pas être converti, comme un `contentDir` calculé au runtime, est laissé en place et signalé avec la raison.

Une configuration sans `content` n'en reçoit pas : tous les fichiers `.content.*` sont lus par défaut. Relancer la commande ne change rien.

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

- **`--file`** : Fichier de configuration à migrer, relatif au répertoire de base, par exemple un preset (par défaut : le fichier de configuration du projet et ceux de ses workspaces).
- **`--dry-run`** : Liste les changements sans écrire le fichier.
- **`--base-dir`** : Spécifie le répertoire de base pour le projet.

## Expliquer un Fichier

La commande `configuration explain` montre quelle [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) s'applique à un composant ou à un fichier de contenu, les règles écartées et pourquoi, et où va son contenu. Les règles sont choisies par précision, pas par ordre : utilisez-la quand deux règles se chevauchent.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

Pour un fichier de messages, elle affiche sa règle, sa syntaxe de messages et si chaque clé de premier niveau est un dictionnaire.

## Arguments :

- **`<file>`** : Composant ou fichier de contenu, relatif au répertoire de base.
- **`--base-dir`** : Spécifie le répertoire de base pour le projet.
