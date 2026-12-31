---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Navigation dans Intlayer Studio : où trouver chaque page et réglage"
description: "Trouvez la bonne URL Intlayer Studio pour chaque tâche : créer une clé d'accès, ajouter des membres, gérer des dictionnaires ou supprimer votre compte."
keywords:
  - Intlayer Studio
  - Navigation
  - Tableau de bord
  - Clés d'accès
  - Membres
  - Dictionnaires
  - Paramètres du compte
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Navigation dans Intlayer Studio

L'URL directe de chaque tâche dans [Intlayer Studio](https://studio.intlayer.org).

En auto-hébergement ? Remplacez `https://studio.intlayer.org` par votre URL. Les chemins sont identiques.

## Table des matières

<TOC/>

## Avant de commencer : organisation, projet, environnement

Studio comporte trois niveaux :

- Une **organisation** regroupe les membres, le plan et les projets.
- Un **projet** regroupe le contenu, les clés d'accès et la configuration d'une application.
- Un **environnement** (`production`, `staging`…) contient sa propre version du contenu d'un projet.

Les URL de Studio ne contiennent pas le nom du projet. **Chaque page affiche l'organisation, le projet et l'environnement sélectionnés dans la barre supérieure** : si un lien ouvre le mauvais contenu, vérifiez-les d'abord.

<StudioView page="overview" highlight="projects" />

## Trouver une page par tâche

### Compte

| Je veux…                                    | Aller sur                                                                               |
| ------------------------------------------- | --------------------------------------------------------------------------------------- |
| Me connecter                                | [/auth/login](https://studio.intlayer.org/auth/login)                                   |
| Créer un compte                             | [/auth/register](https://studio.intlayer.org/auth/register)                             |
| Réinitialiser un mot de passe oublié        | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset)         |
| Changer de nom, d'avatar ou de mot de passe | [/profile](https://studio.intlayer.org/profile)                                         |
| Activer la 2FA ou ajouter un passkey        | [/profile](https://studio.intlayer.org/profile)                                         |
| Connecter GitHub, GitLab ou Google          | [/profile](https://studio.intlayer.org/profile), **Comptes connectés**                  |
| Supprimer mon compte                        | [/profile](https://studio.intlayer.org/profile), **Supprimer le compte** en bas de page |

Voir [Gérez votre compte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/account.md).

### Projet

| Je veux…                                         | Aller sur                                                                     |
| ------------------------------------------------ | ----------------------------------------------------------------------------- |
| Créer, ouvrir ou renommer un projet              | [/projects](https://studio.intlayer.org/projects)                             |
| Créer, actualiser ou supprimer une clé d'accès   | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Ajouter un membre au projet, limiter son accès   | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Changer les langues ou l'URL de l'application    | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Créer, migrer ou supprimer un environnement      | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Utiliser ma clé IA, activer l'auto-fill          | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Connecter un dépôt Git, la CI ou des webhooks    | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| Voir l'utilisation de l'IA par jour, le stockage | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Supprimer un projet                              | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

Voir [Gérer les projets](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/projects.md) et [Clés d'accès](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/access_keys.md).

### Organisation

| Je veux…                                      | Aller sur                                                                         |
| --------------------------------------------- | --------------------------------------------------------------------------------- |
| Renommer l'organisation                       | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Inviter ou retirer un membre, changer un rôle | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Changer de plan, voir les factures            | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Voir les crédits IA et le stockage            | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Configurer le SSO                             | [/organization#security](https://studio.intlayer.org/organization#security)       |
| Envoyer les e-mails avec mon fournisseur      | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Supprimer l'organisation                      | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

Voir [Membres et rôles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/members.md) et [Gérez votre organisation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/organization.md).

### Contenu

| Je veux…                                       | Aller sur                                                           |
| ---------------------------------------------- | ------------------------------------------------------------------- |
| Voir l'avancement des traductions              | [/](https://studio.intlayer.org), la page **Vue d’ensemble**        |
| Créer, modifier ou supprimer un dictionnaire   | [/dictionary](https://studio.intlayer.org/dictionary)               |
| Ouvrir un dictionnaire                         | `/dictionary/<dictionary-key>`                                      |
| Traduire plusieurs dictionnaires côte à côte   | [/translate](https://studio.intlayer.org/translate)                 |
| Modifier le contenu directement sur mon site   | [/editor](https://studio.intlayer.org/editor)                       |
| Gérer les collections                          | [/collection](https://studio.intlayer.org/collection)               |
| Gérer les variantes                            | [/variants](https://studio.intlayer.org/variants)                   |
| Donner des instructions à l'IA avec des tags   | [/tags](https://studio.intlayer.org/tags)                           |
| Définir le glossaire suivi par l'IA            | [/glossary](https://studio.intlayer.org/glossary)                   |
| Téléverser des images                          | [/assets](https://studio.intlayer.org/assets)                       |
| Parcourir les tables et les enregistrements    | [/database](https://studio.intlayer.org/database)                   |
| Importer ou exporter des enregistrements       | `/database/<table>`                                                 |
| Importer ou exporter toute autre liste en JSON | **Importer un JSON** et **Exporter en JSON** dans sa barre d'outils |
| Lire le schéma d'une table                     | `/database/<table>/schema`                                          |
| Vider ou supprimer une table                   | `/database/<table>/settings`                                        |

Voir [Gérer le contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/content.md) et [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_database.md).

### Publier et mesurer

| Je veux…                                   | Aller sur                                                                   | Guide                                                                                                                     |
| ------------------------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Activer ou désactiver un feature flag      | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/feature_flags.md)                           |
| Voir ou démarrer un test A/B               | [/experiments](https://studio.intlayer.org/experiments)                     | [Tests A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/ab_testing.md)                                  |
| Créer un test A/B                          | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [Tests A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/ab_testing.md)                                  |
| Voir les visiteurs, les pages, les langues | [/analytics](https://studio.intlayer.org/analytics)                         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md)                                   |
| Voir les objectifs envoyés avec `track()`  | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md)                                   |
| Créer un funnel de conversion              | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md#funnels)                           |
| Supprimer les données d'analytics          | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md#supprimer-les-donnees)             |
| Réinitialiser les résultats d'un test A/B  | `/experiments/<experiment-key>/setup`                                       | [Tests A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/ab_testing.md#modifier-une-experience-en-cours) |
| Analyser le SEO i18n de mon site           | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                           |
| Modifier mon dépôt GitHub en ligne         | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                           |

## Se déplacer dans l'interface

### Barre supérieure

- **Menus organisation, projet et environnement** : passez de l'un à l'autre, ou créez une organisation ou un projet. Le menu des environnements ne s'ouvre que si le projet en a plusieurs.
- **Menu des applications** : affiché quand `auth.applicationURL` contient plusieurs URL. Il choisit celle qu'ouvrent l'éditeur visuel, le scanner et le lien de visite. Analytics garde son propre filtre par domaine.
- **Recherche** (`Ctrl + K` ou `⌘ K`) : ouvre n'importe quelle page, dictionnaire, table ou tag, et change le thème.
- **Anneau d'utilisation** : crédits IA et stockage restants.
- **Assistant IA** : répond aux questions sur votre projet et peut effectuer des modifications, que vous approuvez d'abord.

Cliquez sur l'icône d'information à côté du titre d'une page (**À propos de cette page**) pour voir à quoi elle sert et ouvrir son guide.

La langue et le thème de Studio se trouvent en bas de page.

<StudioView page="assistant" />

### Barre latérale

La barre latérale regroupe les pages en **Contenu**, **Développement**, **Analyses** et **Paramètres**.

- Cliquez sur **Retour à tous les projets** pour quitter le projet en cours et voir la liste. De là, **Retour à toutes les organisations** affiche vos organisations.
- Cliquez sur votre e-mail en bas pour ouvrir votre profil, ajouter un autre compte ou vous déconnecter.
- Survolez une page de dictionnaire, de tag, de table ou d'éditeur et ouvrez **Plus d'actions** pour l'épingler ou la renommer. Glissez les éléments pour les réordonner.
- Ouvrez un dictionnaire, un tag, une table ou un enregistrement et cliquez sur l'icône d'épingle (**Épingler à la barre latérale**) pour le garder dans la barre latérale.
- Appuyez sur `Alt + ←` pour réduire la barre latérale.

<StudioView page="dictionary" />

### Afficher une section masquée

Masquées par défaut :

| Section                                              | Comment l'afficher                                                                                                                                                               |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base de données, Variantes, Feature flags, Tests A/B | Affichées dès que votre configuration poussée les déclare. Pour les afficher avant, cliquez sur l'icône des réglages (**Sections visibles**).                                    |
| Collections, Tags                                    | Affichées dès qu'un dictionnaire les utilise. Pour les afficher avant, utilisez **Sections visibles**.                                                                           |
| Glossaire                                            | Toujours masqué au départ. Pour l'afficher, utilisez **Sections visibles**.                                                                                                      |
| Éditeur                                              | Affiché dès que `editor.enabled` vaut `true` dans votre configuration poussée. Pour l'afficher avant, utilisez **Sections visibles**.                                            |
| IDE                                                  | Affiché dès qu'un dépôt GitHub est connecté dans [/projects#repository](https://studio.intlayer.org/projects#repository). Pour l'afficher avant, utilisez **Sections visibles**. |
| Ressources                                           | Affichées dès que le projet a une ressource. Pour téléverser la première, utilisez **Sections visibles**.                                                                        |
| Scanner                                              | Affiché dès que l'URL de l'application du projet est publique. Une URL `localhost` ne peut pas être analysée.                                                                    |
| Analytique                                           | Affichée dès que `@intlayer/analytics` est activé dans votre configuration poussée, ou que des visites sont collectées. Pour l'afficher avant, utilisez **Sections visibles**.   |

**Dictionnaires** et **Traduire** sont affichés par défaut. Pour en masquer un, décochez-le dans **Sections visibles**.

Lancez `npx intlayer config push` pour mettre à jour ces valeurs par défaut depuis votre `intlayer.config.ts`. Vous pouvez toujours cocher ou décocher une section dans **Sections visibles** : votre navigateur garde vos choix, jusqu'à ce qu'un push change les valeurs par défaut.

Votre rôle peut aussi masquer une section : Base de données, Feature flags et Tests A/B demandent le droit de lecture correspondant.

## Questions fréquentes

<FAQ>

<Question title="Pourquoi /projects ouvre-t-il les paramètres d'un projet au lieu de la liste ?">

Un projet est sélectionné. Cliquez sur **Retour à tous les projets** en haut de la barre latérale pour voir la liste.

</Question>
<Question title="Pourquoi est-ce que j'arrive sur la page des projets ou de l'organisation en ouvrant un lien ?">

La page nécessite un projet, et aucun n'est sélectionné. Sélectionnez une organisation, puis un projet, et ouvrez de nouveau le lien.

</Question>
<Question title="Pourquoi un bouton est-il désactivé ou une section absente ?">

Votre rôle n'autorise pas l'action. La suppression d'un projet, par exemple, n'est proposée qu'aux admins du projet. Voir [Membres et rôles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/members.md).

</Question>

</FAQ>
