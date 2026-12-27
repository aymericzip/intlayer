---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "GitHub App Intlayer : automatisez les traductions dans vos pull requests"
description: "Installez la GitHub App Intlayer pour traduire le contenu manquant de vos pull requests, vérifier les locales requises et committer les modifications d'Intlayer Studio dans votre dépôt."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Traduction automatique
  - CI/CD
  - Intlayer
  - Localisation
  - Outils de développement
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Historique initial"
author: aymericzip
---

# GitHub App : automatisez les traductions dans vos pull requests

La [GitHub App Intlayer](https://github.com/apps/intlayer-i18n) connecte votre dépôt à Intlayer. Une fois installée, elle :

- ouvre une pull request avec les workflows qui traduisent et vérifient votre contenu,
- permet à [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md) de committer dans les dépôts que vous avez choisis, sans dépendre du compte GitHub d'un membre de l'équipe.

Votre code est buildé dans vos propres GitHub Actions, pas sur les serveurs d'Intlayer.

## Mettre en place l'app

<Steps>

<Step number={1} title="Préparez votre dépôt">

Votre branche par défaut doit contenir un fichier `intlayer.config`. Si vous n'en avez pas encore, lancez :

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Vous pouvez aussi installer l'app d'abord : elle ouvre sa pull request dès que le fichier arrive sur la branche par défaut.

</Step>

<Step number={2} title="Installez l'app">

L'app s'installe depuis sa page sur GitHub. Cette page n'est pas le dépôt du code source d'Intlayer, et rien n'est ajouté à votre ordinateur ni à vos dépendances.

1. Ouvrez la [page de l'app Intlayer](https://github.com/apps/intlayer-i18n) et cliquez sur **Install**.
2. Choisissez votre compte ou votre organisation.
3. Sélectionnez **Only select repositories**, puis les dépôts qui utilisent Intlayer.
4. Cliquez sur **Install**.

GitHub donne à l'app l'accès à ces dépôts uniquement. L'app ouvre ensuite une pull request dans chacun de ceux qui ont un fichier `intlayer.config`.

Dans une organisation, un propriétaire peut devoir approuver l'installation.

</Step>

<Step number={3} title="Ajoutez une clé d'IA">

Le workflow de traduction a besoin d'accéder à une IA. Dans votre dépôt, ouvrez **Settings → Secrets and variables → Actions** et ajoutez l'un de ces éléments :

- `AI_API_KEY` : la clé de votre fournisseur d'IA. OpenAI est utilisé par défaut. Pour en changer, modifiez `AI_PROVIDER` et `AI_MODEL` dans `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET` : votre [clé d'accès Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/access_keys.md). Décommentez aussi les lignes correspondantes dans `intlayer-fill.yml`.

Sans clé, l'étape de traduction est ignorée et le workflow reste vert.

</Step>

<Step number={4} title="Mergez la pull request">

L'app ouvre une pull request nommée **ci: add Intlayer workflows**. Relisez-la, puis mergez-la. Elle ajoute :

| Fichier                               | À chaque pull request                                                                                                                            |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `.github/workflows/intlayer-fill.yml` | Traduit le contenu manquant et le commite sur la branche                                                                                         |
| `.github/workflows/intlayer-test.yml` | Échoue quand il manque des traductions dans une [locale requise](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md) |

Les commandes correspondent à votre gestionnaire de packages, et à votre monorepo si vous en avez un. Les fichiers déjà présents ne sont pas modifiés.

</Step>

<Step number={5} title="Connectez le dépôt à Studio" isOptional={true}>

Suivez cette étape pour que Studio commite ses modifications dans votre dépôt, ou lance votre pipeline quand le contenu change.

1. Ouvrez [/projects#repository](https://studio.intlayer.org/projects#repository) et cliquez sur **GitHub**.
2. Sélectionnez le dépôt. Votre compte GitHub doit y avoir un accès en écriture.
3. Activez les options souhaitées, par exemple **Committer les modifications de Studio dans le dépôt**.

<StudioView page="projects#repository" highlight="provider" />

Si le dépôt était connecté avant l'installation de l'app, déconnectez-le puis reconnectez-le. Studio utilise alors l'app à la place de votre compte GitHub.

</Step>

</Steps>

## Vérifier que tout fonctionne

Ouvrez une pull request qui ajoute un texte dans votre langue par défaut uniquement. **Intlayer Fill** commite les traductions manquantes sur la branche.

## Permissions

| Permission        | Accès               | Utilité                                                                                                         |
| ----------------- | ------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Contents**      | Lecture et écriture | Trouver votre configuration et committer le contenu                                                             |
| **Pull requests** | Lecture et écriture | Ouvrir la pull request de mise en place, et proposer les modifications de Studio quand une branche est protégée |
| **Workflows**     | Lecture et écriture | Ajouter les fichiers de workflow                                                                                |
| **Metadata**      | Lecture seule       | Exigée par GitHub pour toute app                                                                                |

Pour changer les dépôts sélectionnés ou désinstaller l'app, ouvrez **Settings → Applications → Installed GitHub Apps** sur GitHub. Pour une organisation, ouvrez **Settings → GitHub Apps** dans l'organisation.

## Questions fréquentes

<FAQ>

<Question title="Pourquoi l'app n'a-t-elle pas ouvert de pull request ?">

L'app ne fait rien quand :

- la branche par défaut n'a pas de fichier `intlayer.config`,
- les deux fichiers de workflow existent déjà,
- elle a déjà ouvert cette pull request, même si vous l'avez fermée.

Dans ce dernier cas, ajoutez les workflows vous-même avec `npx intlayer init ci`.

</Question>

<Question title="Faut-il l'app pour utiliser Intlayer dans GitHub Actions ?">

Non. `npx intlayer init ci` écrit les mêmes workflows. Voir [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md).

</Question>

<Question title="Fonctionne-t-elle avec GitLab, Bitbucket ou Codeberg ?">

L'app est réservée à GitHub. Pour les autres fournisseurs, utilisez `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="Pourquoi ma pull request attend-elle ses checks après les traductions ?">

Le commit d'**Intlayer Fill** ne relance pas vos workflows. Si votre branche exige des checks, poussez un autre commit sur la pull request pour les lancer.

</Question>

</FAQ>

## Documentation associée

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md)
- [Projets Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/projects.md)
- [Compléter les traductions avec la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md)
