---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Membres et rôles : invitez votre équipe dans Intlayer Studio"
description: "Invitez des membres dans votre organisation Intlayer Studio, ajoutez-les à un projet, choisissez leur rôle et limitez leur accès à des environnements ou langues."
keywords:
  - Membres
  - Rôles
  - Permissions
  - Équipe
  - Invitation
  - Relecteur
  - Accès traducteur
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Membres et rôles dans Intlayer Studio

Invitez une personne dans l'**organisation**, puis ajoutez-la à chaque **projet** sur lequel elle travaille.

| Niveau       | Où                                                                        |
| ------------ | ------------------------------------------------------------------------- |
| Organisation | [/organization#members](https://studio.intlayer.org/organization#members) |
| Projet       | [/projects#members](https://studio.intlayer.org/projects#members)         |

## Table des matières

<TOC/>

## Inviter quelqu'un

<Steps>
<Step number={1} title="Invitez la personne dans l'organisation">

Ouvrez [Organisation > Membres](https://studio.intlayer.org/organization#members), saisissez son e-mail sous **Inviter un membre**, choisissez un rôle et cliquez sur **Inviter**. Elle reçoit un e-mail. Si elle n'a pas encore de compte, un compte est créé pour cette adresse.

Seuls les admins de l'organisation peuvent inviter. Le nombre de membres dépend de votre [plan](https://studio.intlayer.org/pricing).

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="Ajoutez-la au projet">

Sélectionnez le projet, ouvrez [Projet > Membres](https://studio.intlayer.org/projects#members), choisissez la personne sous **Ajouter un membre**, choisissez un rôle et cliquez sur **Ajouter**.

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## Rôles d'organisation

| Rôle       | Peut                                                                                |
| ---------- | ----------------------------------------------------------------------------------- |
| **Admin**  | Gérer les membres, les rôles, la facturation, le SSO et tous les projets            |
| **Membre** | Faire partie de l'organisation et travailler sur les projets auxquels il est ajouté |

## Rôles de projet

| Rôle          | Peut                                                                                                                                                                        |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Admin**     | Gérer les paramètres, les membres, les clés d'accès et tout le contenu du projet, dictionnaires compris                                                                     |
| **Membre**    | Créer et modifier des dictionnaires, des tags et des enregistrements de la base de données, consulter les statistiques, activer des feature flags et lancer des expériences |
| **Relecteur** | Lire le contenu et les statistiques, et modifier les traductions des dictionnaires et des enregistrements, pas leur langue source                                           |

Les admins de l'organisation ont les droits d'un admin de projet sur tous les projets, sauf sur les enregistrements de la base de données, qui demandent un rôle sur le projet.

> Seuls les admins peuvent supprimer des dictionnaires et des tags.

## Changer un rôle

Ouvrez la liste des membres de l'organisation ou du projet et choisissez un autre rôle dans la colonne **Rôle**. Le changement est enregistré immédiatement.

Vous pouvez aussi cliquer sur l'avatar d'un membre dans l'en-tête de la page de l'organisation ou du projet. Son profil s'ouvre, et les admins peuvent y changer son rôle ou le retirer.

Une organisation et un projet gardent toujours au moins un admin. Pour quitter le rôle de dernier admin, promouvez d'abord quelqu'un d'autre.

<StudioView page="projects#members" highlight="role" />

## Limiter un membre à certains environnements ou langues

Par exemple, une personne qui ne travaille que sur la version française de votre contenu, ou un prestataire qui ne doit pas toucher à la production.

1. Ouvrez [Projet > Membres](https://studio.intlayer.org/projects#members).
2. Cliquez sur **Configurer l'accès** sur la ligne du membre. Les admins de projet ont toujours un accès complet : le bouton n'est donc pas affiché pour eux.
3. Sélectionnez **Limiter à des environnements spécifiques** ou **Limiter à des langues spécifiques**, puis cochez ceux que la personne peut utiliser.
4. Cliquez sur **Enregistrer**.

Un membre limité à certaines langues ne modifie que les traductions de ces langues dans les dictionnaires. Il ne peut pas créer de dictionnaire, ajouter ou retirer un champ, ni changer une valeur partagée par toutes les langues. Ses [clés d'accès](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/access_keys.md#choisir-les-droits) ne peuvent pas écrire de dictionnaires.

Un membre qui ne peut pas utiliser la production ouvre Studio sur le premier environnement auquel il a accès.

## Retirer un membre

- **D'un projet** : cliquez sur **Retirer le membre** dans [Projet > Membres](https://studio.intlayer.org/projects#members). La personne reste dans l'organisation.
- **De l'organisation** : cliquez sur **Retirer le membre** dans [Organisation > Membres](https://studio.intlayer.org/organization#members), puis maintenez le bouton pour confirmer.
- **Depuis un profil** : cliquez sur l'avatar du membre dans l'en-tête de la page, puis maintenez **Retirer le membre**. Cela le retire du projet ou de l'organisation que vous consultez.

Les clés d'accès appartiennent au projet, pas à la personne. Si le membre connaissait un client secret, [actualisez la clé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/access_keys.md#actualiser-une-cle).

## Liens utiles

- [Où tout trouver dans Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/navigation.md)
- [Clés d'accès](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/access_keys.md)
- [Configurer le SSO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/organization.md#configurer-le-sso)
