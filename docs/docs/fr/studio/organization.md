---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Gérez votre organisation Intlayer Studio : plan, facturation et SSO"
description: "Changez de plan Intlayer Studio, retrouvez vos factures, suivez les crédits IA et le stockage, configurez le SSO ou un mailer, et supprimez une organisation."
keywords:
  - Organisation
  - Facturation
  - Plan
  - Factures
  - Crédits IA
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# Gérez votre organisation Intlayer Studio

Une organisation regroupe vos membres, vos projets et votre plan. Seuls les admins de l'organisation peuvent modifier ses paramètres.

**Où :** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Ses sections apparaissent dans la barre latérale quand vous ouvrez la page.

## Table des matières

<TOC/>

## Créer ou changer d'organisation

Ouvrez le menu des organisations dans la barre supérieure. Sélectionnez une autre organisation, ou cliquez sur **Créer une nouvelle organisation**. Un nom comme `my-company` devient **My Company**.

Pour renommer l'organisation actuelle, ouvrez [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## Changer de plan et retrouver les factures

**Où :** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Mettre à niveau** : ouvre la [page des tarifs](https://studio.intlayer.org/pricing).
- **Voir la facturation** : affiche vos factures et votre moyen de paiement. Le bouton apparaît une fois que vous êtes abonné.
- **Annuler le plan** : met fin à l'abonnement.

Une instance auto-hébergée n'a pas de plan : cette section n'affiche que les crédits IA.

<StudioView page="organization#plan" highlight="upgrade" />

## Suivre les crédits IA et le stockage

- [/organization#plan](https://studio.intlayer.org/organization#plan) : crédits utilisés ce mois-ci et stockage de l'organisation.
- [/projects#usage](https://studio.intlayer.org/projects#usage) : utilisation de l'IA par jour. Les admins de l'organisation peuvent passer de **Projet** à **Organisation**. Voir [Suivre l'utilisation d'un projet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/projects.md#suivre-l'utilisation-d'un-projet).
- **Utilisation personnelle** affiche le fournisseur, le modèle et la clé IA du projet actuel, dès qu'il a sa propre clé. Un admin du projet peut cliquer sur le crayon à côté de **Modèle** pour le changer.
- L'anneau dans la barre supérieure indique ce qu'il reste.

Une fois tous les crédits consommés, les fonctionnalités IA s'arrêtent jusqu'à la remise à zéro mensuelle. Pour continuer, changez de plan ou [utilisez votre propre clé IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/projects.md#configurer-l'ia-et-l'auto-fill).

## Configurer le SSO

**Où :** [/organization#security](https://studio.intlayer.org/organization#security)

1. Activez **Activer SSO** et choisissez le type de fournisseur : OIDC ou SAML.
2. Saisissez les domaines e-mail de votre entreprise. Les utilisateurs de ces domaines devront se connecter par SSO.
3. Saisissez les informations de votre fournisseur d'identité : issuer URL, client ID et client secret pour OIDC, ou entity ID, SSO URL et certificat pour SAML.
4. Cliquez sur **Enregistrer la configuration SSO**.

## Envoyer les e-mails avec votre propre fournisseur

**Où :** [/organization#email](https://studio.intlayer.org/organization#email)

Activez **Utiliser un service de messagerie personnalisé** pour envoyer les invitations et les notifications via SMTP ou Resend au lieu du mailer Intlayer par défaut.

## Supprimer une organisation

> [!WARNING]
> Cette action est irréversible. Les comptes de ses membres sont conservés.

1. [Supprimez d'abord tous les projets](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/projects.md#supprimer-un-projet) de l'organisation. Une organisation qui a encore des projets ne peut pas être supprimée.
2. Ouvrez [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), cliquez sur **Supprimer l'organisation**, puis maintenez le bouton pour confirmer.

<StudioView page="organization#danger-zone" highlight="delete" />

## Liens utiles

- [Où tout trouver dans Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/navigation.md)
- [Membres et rôles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/members.md)
- [Auto-hébergement](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)
