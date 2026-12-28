---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: Tester les traductions manquantes
description: Apprenez à tester et identifier les traductions manquantes dans vos dictionnaires.
keywords:
  - Test
  - Traductions manquantes
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# Tester les traductions manquantes

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="Vos fichiers JSON i18n, vérifiés et complétés par l'IA" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Alias :

- `npx intlayer test`

Liste les traductions manquantes dans chaque locale configurée, par clé de dictionnaire. Se termine avec le code 1 lorsqu’une locale requise est manquante.

## Exemple de sortie :

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locales : en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Locales requises : en
Locales manquantes : pl, tr, es
Locales requises manquantes : -
Total des locales manquantes : 3
Total des locales requises manquantes : 0
```

## Arguments :

**Options de configuration :**

- **`--env`** : Spécifiez l'environnement (par exemple, `development`, `production`).
- **`--env-file [envFile]`** : Fournissez un fichier d'environnement personnalisé pour charger les variables.
- **`--base-dir`** : Spécifiez le répertoire de base pour le projet.

  > Exemple : `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`** : Désactive le cache.

  > Exemple : `npx intlayer test --no-cache`

- **`--ci`** : Exécute la commande dans chaque projet Intlayer du monorepo (ou uniquement le projet courant si lancée depuis son répertoire). Des identifiants par projet peuvent être injectés via `INTLAYER_PROJECT_CREDENTIALS`, un objet JSON associant chaque chemin de projet à `{ "clientId", "clientSecret" }`.

  > Exemple : `npx intlayer test --ci`

**Options de préparation :**

- **`--build`** : Construire les dictionnaires avant de tester pour s'assurer que le contenu est à jour. True forcera la construction, false la sautera, undefined permettra d'utiliser le cache de la construction.

**Options de journalisation :**

- **`--verbose`** : Active la journalisation détaillée pour le débogage. (par défaut à true en utilisant la CLI)

  > Exemple : `npx intlayer content test --verbose`

## Exemple :

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
