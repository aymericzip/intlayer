---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Mettre à jour les packages Intlayer
description: Découvrez comment utiliser la commande upgrade du CLI Intlayer pour mettre à jour tous les packages Intlayer de votre projet ou monorepo, et migrer ses fichiers de configuration et de contenu.
keywords:
  - CLI
  - Upgrade
  - Mettre à jour
  - Packages
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Supprimer les packages Intlayer dépréciés. Convertir les fichiers de déclaration de contenu vers la syntaxe `$`. Migrer les fichiers de configuration vers la v10. Supprimer les plugins sync convertis en règles de contenu. Actualiser les skills Intlayer installés"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Installe et enregistre les plugins lint / Prettier, met à jour les entrées du serveur MCP"
  - version: 9.5.8
    date: 2026-09-23
    changes: "Ajouter la commande upgrade"
author: aymericzip
---

# Mettre à jour les packages Intlayer

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

La commande `upgrade` liste les packages Intlayer déclarés dans chaque `package.json` de votre projet, workspaces de monorepo compris, et les met à jour vers la dernière version publiée : intégrations de frameworks, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` et tous les autres packages `@intlayer/*`. Elle migre ensuite vos fichiers de configuration et de déclaration de contenu, et met à jour l'outillage qui les entoure.

> **Vous passez de la v9 à la v10 ?** Lancez `npx intlayer@latest upgrade`. Sans `@latest`, c'est votre CLI v9 installé qui s'exécute, et il ne migre ni la configuration ni les fichiers de contenu. Consultez les [notes de migration v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/releases/v10.md#migrer-en-une-commande).

## Arguments :

- `--project-root [projectRoot]` - Optionnel. Le répertoire racine du projet. Par défaut, la commande démarre à partir du `package.json` le plus proche au-dessus du répertoire de travail actuel.
- `--dry-run` - Optionnel. Liste les packages avec leur version cible, les clés de configuration et les fichiers de contenu à migrer, ainsi que les skills Intlayer obsolètes, sans modifier aucun fichier.
- `--tag <tag>` - Optionnel. Le dist-tag npm vers lequel effectuer la mise à jour (par exemple `canary`). Par défaut à `latest`.
- `--no-eslint` - Optionnel. N'installe pas et n'enregistre pas les règles de lint Intlayer.
- `--no-prettier` - Optionnel. N'installe pas et n'enregistre pas le plugin Prettier Intlayer.

## Ce qu'elle fait :

1. **Liste les packages Intlayer** - Analyse chaque `package.json` du projet (en ignorant `node_modules` et les sorties de build) à la recherche des dépendances et devDependencies `intlayer`, `@intlayer/*`, `*-intlayer` et `intlayer-*`.
2. **Récupère la version cible** - Lit la version du dist-tag sélectionné (`latest` par défaut) de chaque package depuis le registre npm.
3. **Réécrit les plages de versions** - Met à jour chaque plage obsolète directement dans le fichier, en conservant son opérateur (`^`, `~` ou aucun) ainsi que l'indentation du fichier. Un dist-tag (`latest`, `canary`) est remplacé par une plage avec `^` : npm conserve pour un tag toute version déjà installée ou en cache, les anciens packages pourraient donc rester en place sur votre CI. Les packages qui ne font plus partie d'Intlayer, comme `@intlayer/dictionaries-entry`, `@intlayer/chokidar` ou `intlayer-cli`, sont retirés du `package.json` : `intlayer` fournit déjà ce qu'ils apportaient.
4. **Installe en une seule fois** - Exécute une seule installation depuis la racine du workspace (le répertoire le plus proche contenant un lock file), en utilisant le gestionnaire de packages propriétaire du lock file :

| Lock file                    | Commande       |
| ---------------------------- | -------------- |
| `bun.lock` / `bun.lockb`     | `bun install`  |
| `pnpm-lock.yaml`             | `pnpm install` |
| `yarn.lock`                  | `yarn install` |
| `package-lock.json` ou aucun | `npm install`  |

S'il n'y a pas de lock file, le champ `packageManager` du `package.json` (par exemple `"bun@1.2.0"`) est utilisé avant de basculer vers npm par défaut.

Les plages qui ne pointent pas vers le registre, telles que `workspace:*`, `file:`, `link:`, `catalog:` ou les URLs git, ne sont jamais modifiées.

5. **Fichiers de configuration** - Migre le fichier `intlayer.config.*` ou `.intlayerrc` du projet et de chaque workspace vers les clés actuelles, comme le fait [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/configuration.md#migrer-la-configuration). Quand elle convertit tous les plugins `syncJSON`, `loadJSON`, `syncPO` ou `loadPO` en règles de contenu, `@intlayer/sync-json-plugin` ou `@intlayer/sync-po-plugin` est supprimé du `package.json` et l'installation est relancée. Le package reste si un autre fichier du projet le mentionne encore.
6. **Déclarations de contenu** - Convertit les nœuds de contenu de chaque fichier `.json`, `.jsonc`, `.json5`, `.yaml` et `.yml` du projet (déclarations `.content.*` comme sources des règles de contenu), de la forme v9 `nodeType` vers la [syntaxe `$`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/releases/v10.md#les-nœuds-de-contenu-utilisent-la-syntaxe-dollar) : `{ "nodeType": "translation", "translation": { … } }` devient `{ "$t": { … } }`. Les commentaires et l'ordre des clés sont conservés. Un fichier où c'est impossible est réécrit à partir de ses données, avec un avertissement. Les objets écrits à la main avec `nodeType` dans un fichier `.content.ts` ou `.content.js` sont listés avec leur fichier et leur ligne, sans être réécrits : remplacez-les par la fonction correspondante (`t()`, `enu()`…). Les fichiers déjà dans la syntaxe `$` restent inchangés.
7. **Plugins de lint et Prettier** - Quand le projet utilise ESLint / oxlint pour le lint ou Prettier pour le formatage, installe `eslint-plugin-intlayer` / `prettier-plugin-intlayer` s'ils manquent et les enregistre : `...intlayer.configs.recommended` dans la flat config ESLint, les règles dans `.oxlintrc.json`, et le plugin dans la config Prettier (JSON, YAML, JavaScript ou TypeScript). Pour une config dont la forme ne peut pas être modifiée sans risque, la commande affiche le snippet à coller.
8. **Serveur MCP** - Pointe les entrées MCP Intlayer stdio du projet (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) vers `@intlayer/mcp@<tag>`, pour que `npx` démarre le serveur à jour au lieu d'une copie en cache.
9. **Skills** - Recherche les skills Intlayer (`intlayer-usage`, `intlayer-react`…) installés par [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md) dans le dossier de chaque outil IA (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), workspaces inclus. Les fichiers qui diffèrent de la version actuelle, références de documentation comprises, sont réécrits : les modifications que vous y avez faites sont donc remplacées. Aucun nouveau skill n'est ajouté, et vos autres skills restent inchangés.

## Exemples :

### Lister les mises à jour disponibles sans les appliquer :

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### Mettre à jour vers la version canary :

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## Exemple de sortie :

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## Notes :

- Exécutez la commande depuis la racine de votre dépôt pour mettre à jour tous les workspaces. Exécutez-la depuis un workspace pour ne mettre à jour que ce workspace.
- Si votre propre code importe directement un package déprécié, mettez à jour cet import : le package est retiré sans vérification de vos fichiers sources.
- Les packages dont la version ne peut pas être récupérée (package privé ou non publié) sont listés et laissés inchangés. Si aucune ne peut l'être (hors ligne, proxy, dist-tag inconnu), la commande s'arrête avant d'écrire le moindre fichier.
- Les skills proviennent de la version de la CLI que vous exécutez. Utilisez `npx intlayer@latest upgrade` pour obtenir les plus récents.
- Si l'installation échoue, les plages mises à jour sont conservées dans `package.json`. Exécutez manuellement la commande d'installation de votre gestionnaire de packages.
