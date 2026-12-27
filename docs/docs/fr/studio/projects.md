---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Gérer les projets Intlayer Studio : environnements, Git et réglages"
description: "Créez un projet Intlayer Studio, changez ses langues et son URL, ajoutez des environnements, connectez un dépôt Git, configurez l'IA et supprimez le projet."
keywords:
  - Projet
  - Environnements
  - Dépôt Git
  - Configuration
  - Webhooks
  - Auto-fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Gérer les projets dans Intlayer Studio

Un projet regroupe le contenu, les clés d'accès et la configuration d'une application.

Un projet par application permet de garder séparés les analytics, les feature flags et les clés d'accès. Des projets peuvent [partager des dictionnaires](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md#projectids-string).

**Où :** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). La page affiche les paramètres du projet sélectionné, avec leurs sections dans la barre latérale, ou la liste des projets si aucun n'est sélectionné. Cliquez sur **Retour à tous les projets** dans la barre latérale pour revenir à la liste.

## Table des matières

<TOC/>

## Trouver un projet

Cherchez dans la liste par nom, puis cliquez sur un projet pour l'ouvrir. Pour changer de projet depuis une autre page, ouvrez le menu des projets dans la barre supérieure.

Le logo à côté d'un nom est le framework du projet. Pour TanStack Start, c'est la bibliothèque d'interface : React ou Solid. Studio le détecte, et prend la capture d'écran du projet, lorsque l'URL de l'application est définie ou modifiée. [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/configuration.md) le lit plutôt dans votre `package.json`. En attendant, Studio affiche la première lettre du nom.

## Créer un projet

Cliquez sur **Créer un projet** dans la liste, ou ouvrez le menu des projets dans la barre supérieure et cliquez sur **Créer un nouveau projet**. Ensuite, au choix :

- **Importez un dépôt Git** : Studio trouve votre `intlayer.config` et crée le projet à partir de celui-ci.
- **Commencez avec un projet vide** : saisissez un nom.

Un nom de type dépôt devient un nom lisible : `intlayer-vite-react-template` crée **Intlayer Vite React Template**. Pour renommer le projet, ouvrez [/projects#general](https://studio.intlayer.org/projects#general).

Le nombre de projets dépend de votre [plan](https://studio.intlayer.org/pricing). Ensuite, [créez une clé d'accès](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/access_keys.md) pour connecter votre application.

## Changer la configuration

**Où :** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

Cette section contient les langues, les URL de l'application et les réglages IA du projet. Pour les mettre à jour :

- Envoyez-les depuis votre code avec [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/configuration.md).
- En tant qu'admin du projet, utilisez les boutons de la section : **Modifier la configuration**, **Uploader le fichier de configuration** ou **Importer depuis un dépôt**. Ils apparaissent dès que le projet a une configuration.

<StudioView page="projects#configuration" highlight="locales" />

L'[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/content.md#modifier-le-contenu-sur-votre-site) a besoin de l'URL de l'application.

## Utiliser les environnements

**Où :** [/projects#general](https://studio.intlayer.org/projects#general), sous **Environnements**

Chaque environnement a son propre contenu. `production` existe toujours et ne peut pas être supprimé. Seuls les admins du projet peuvent créer, migrer ou supprimer un environnement.

- **Créer** : cliquez sur **Ajouter un environnement**, saisissez un nom comme `staging`, puis cliquez sur **Créer**.
- **Changer** : sélectionnez-le dans la liste, ou utilisez le menu des environnements dans la barre supérieure.
- **Définir son URL** : cliquez sur l'icône crayon et saisissez l'adresse où tourne l'application, par exemple `https://my-app-staging.vercel.app`. Les analytics, l'éditeur visuel et les requêtes du navigateur utilisant la clé publique fonctionnent alors sur ce domaine. Sans URL, l'environnement utilise celle du projet.
- **Copier le contenu** : cliquez sur **Migrer**, choisissez la source et la cible, puis ce qu'il faut copier. **Remplir uniquement les manquants** conserve le contenu existant de la cible, **Tout écraser** le remplace.
- **Supprimer** : cliquez sur l'icône corbeille, puis maintenez le bouton pour confirmer. Le contenu et les réglages de l'environnement sont perdus.

Dans la CLI, `--env staging` charge `.env.staging` :

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` enregistre la configuration sur l'environnement, y compris `auth.applicationURL`. Les réglages du projet ne changent pas.

<StudioView page="projects#general" highlight="environments" />

## Configurer l'IA et l'auto-fill

**Où :** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **Utiliser OpenRouter** : exécutez les fonctionnalités IA avec votre propre clé et votre propre modèle OpenRouter. Elles ne consomment plus les crédits IA de votre plan.
- **Remplissage automatique à la mise à jour** : traduit automatiquement le contenu manquant quand un dictionnaire change.

<StudioView page="projects#ai" highlight="auto-fill" />

Voir [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/autoFill.md) pour traduire depuis votre codebase.

## Connecter un dépôt Git

**Où :** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio prend en charge GitHub, GitLab (auto-hébergé compris), Bitbucket, Codeberg et Gitee. Cliquez sur un fournisseur : si votre compte n'est pas encore connecté, sa page d'autorisation s'ouvre aussitôt. Sélectionnez ensuite le dépôt. S'il ne contient qu'un seul fichier de configuration Intlayer, Studio l'utilise sans vous le demander.

Après la connexion, une boîte de dialogue propose de créer une [clé d'accès](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/access_keys.md) si le projet n'en a aucune.

Vous pouvez aussi :

- **Changer de branche** : modifiez **Branche** dans le dépôt connecté, puis cliquez sur **Enregistrer**. La branche doit contenir le fichier de configuration.
- **Committer les modifications de Studio dans le dépôt** : quand un dictionnaire avec l'emplacement `hybrid` est modifié dans Studio, son fichier `.content` est mis à jour et commité.
- **Utiliser le code des composants comme contexte de traduction** : quand Studio traduit un dictionnaire extrait par le [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md), l'IA reçoit la source du composant depuis le dépôt et sait donc où chaque texte est affiché. Les classes CSS sont retirées et les secrets détectés sont masqués. Activé par défaut.
- **Configurer CI** : vérifie si le dépôt a un workflow CI, et en ajoute un qui build votre application quand le contenu change.
- **Ajouter un webhook** : appelez Vercel, Netlify ou votre propre pipeline quand le contenu change.

<StudioView page="projects#repository" highlight="provider" />

Voir [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md).

## Suivre l'utilisation d'un projet

**Où :** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **Utilisation de l'IA** : crédits, tokens et requêtes des 7, 30 ou 90 derniers jours, jour par jour. Les appels sur votre propre clé IA comptent dans les tokens, pas dans les crédits.
- **Fonctionnalités**, **Modèles** et **Clés d'accès** répartissent cette utilisation. Les membres ne voient que les clés d'accès qu'ils ont créées.
- **Membres** affiche l'utilisation de chaque membre, aux admins uniquement.
- **Stockage** : taille des tables de base de données et des ressources du projet, et ce qu'il reste sur le plan de l'organisation. Une instance auto-hébergée n'a pas de limite de stockage : la rubrique est donc masquée.

Les admins de l'organisation peuvent passer de **Projet** à **Organisation** pour voir tous les projets ensemble.

<StudioView page="projects#usage" />

## Supprimer un projet

> [!WARNING]
> Cette action est irréversible. Tout ce que contient le projet est supprimé, dans tous les environnements : dictionnaires, tags, ressources et leurs fichiers, tables de base de données, feature flags, expériences, analytics, clés d'accès et réglages.

Seuls les admins du projet voient cette section.

1. Ouvrez [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) et cliquez sur **Supprimer le projet**.
2. Vérifiez la liste de ce qui sera supprimé avec le projet.
3. Saisissez le nom du projet, ou copiez-le avec le bouton et collez-le.
4. Maintenez **Supprimer** pour confirmer.

Un dictionnaire partagé avec d'autres projets est conservé. Il est seulement retiré de celui-ci. Les comptes des membres du projet sont aussi conservés.

<StudioView page="projects#danger-zone" highlight="delete" />

## Liens utiles

- [Où tout trouver dans Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/navigation.md)
- [Clés d'accès](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/access_keys.md)
- [Membres et rôles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/members.md)
- [Référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)
