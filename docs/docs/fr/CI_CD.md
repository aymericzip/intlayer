---
createdAt: 2025-05-20
updatedAt: 2026-12-25
priority: 8
title: "Intégration CI/CD d'Intlayer pour les traductions"
description: Apprenez comment intégrer Intlayer dans votre pipeline CI/CD pour la gestion et le déploiement automatisés du contenu.
keywords:
  - CI/CD
  - Intégration Continue
  - Déploiement Continu
  - Automatisation
  - Internationalisation
  - Documentation
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Génération Automatique des Traductions dans un Pipeline CI/CD

Intlayer permet la génération automatique des traductions pour vos fichiers de déclaration de contenu. Plusieurs méthodes existent selon votre flux de travail.

## Table des matières

<TOC/>

## Utilisation de Studio

Avec Intlayer, vous pouvez adopter un flux de travail où une seule locale est déclarée localement, tandis que toutes les traductions sont gérées à distance via Studio. Cela permet de détacher complètement le contenu et les traductions de la base de code, offrant plus de flexibilité aux éditeurs de contenu et permettant le rechargement dynamique du contenu (pas besoin de reconstruire l'application pour appliquer les modifications).

<StudioView page="translate" />

### Exemple de Configuration

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Les locales optionnelles seront gérées à distance
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Identifiants Studio, si vous utilisez Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Aide à garantir une génération cohérente des traductions
  },
};

export default config;
```

Pour en savoir plus sur Studio, consultez la [documentation officielle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

## Utilisation de Husky

Vous pouvez intégrer la génération de traductions dans votre flux de travail Git local en utilisant [Husky](https://typicode.github.io/husky/).

### Exemple de Configuration

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Les locales optionnelles seront gérées à distance
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Aide à garantir une génération cohérente des traductions
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # Pour s'assurer que les dictionnaires sont à jour
npx intlayer fill --unpushed --mode complete    # Remplit uniquement le contenu manquant, sans mettre à jour l'existant
```

> Pour plus d'informations sur les commandes CLI d'Intlayer et leur utilisation, consultez la [documentation CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md).

- [documentation CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)

> Si vous avez plusieurs applications dans votre dépôt utilisant des instances intlayer séparées, vous pouvez utiliser l'argument `--base-dir` comme ceci :

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## Dans votre pipeline CI

`intlayer init ci` écrit deux jobs, exécutés à chaque pull request ou merge request :

- **fill** traduit avec l'IA le contenu manquant de la pull request, puis le commite sur la branche.
- **test** échoue quand des traductions manquent pour des locales requises.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

Le fournisseur est déduit de votre remote `origin`. Forcez-le avec `--provider <github|gitlab|bitbucket|codeberg>`.

| Fournisseur                                   | Fichiers                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions                                | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, instances auto-hébergées comprises | `.gitlab/intlayer.gitlab-ci.yml`, inclus depuis `.gitlab-ci.yml`               |
| Bitbucket Pipelines                           | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)                    | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

Un fichier `.gitlab-ci.yml` ou `bitbucket-pipelines.yml` existant n'est jamais modifié : la commande affiche les lignes à ajouter.

### Donner au pipeline un accès à l'IA

Ajoutez l'un de ces éléments aux secrets ou variables de votre dépôt :

- `AI_API_KEY` : votre propre clé de fournisseur IA. `AI_PROVIDER` et `AI_MODEL` choisissent le modèle.
- `INTLAYER_CLIENT_ID` et `INTLAYER_CLIENT_SECRET` : votre [clé d'accès Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/access_keys.md). Sur GitHub et Codeberg, décommentez aussi ces lignes dans le workflow.

Où les ajouter :

- **GitHub** : Settings → Secrets and variables → Actions
- **GitLab** : Settings → CI/CD → Variables. Laissez « Protect variable » décoché.
- **Bitbucket** : Repository settings → Repository variables
- **Codeberg** : Settings → Actions → Secrets

### Permettre à GitLab de pousser les traductions

Le job GitLab a besoin du droit de push. Autorisez les requêtes Git push dans Settings → CI/CD → Job token permissions, ou ajoutez une variable `INTLAYER_GIT_TOKEN` contenant un token d'accès projet avec le scope `write_repository`.

### Le code des composants comme contexte

Le job s'exécute dans un checkout de votre code : `intlayer fill` envoie donc à l'IA, comme en local, le code source des composants extraits par le [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md). Modifier un composant suffit à sélectionner son dictionnaire. Ajoutez `--no-component-context` à la commande pour désactiver ce comportement.

> Dans un monorepo, `--ci` exécute chaque commande dans tous les projets Intlayer du dépôt.

> `--git-diff` sélectionne uniquement le contenu modifié depuis la branche cible, définie avec `--git-diff-base` (par défaut `origin/main`).

- [documentation CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
