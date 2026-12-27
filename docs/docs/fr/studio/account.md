---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Gérez votre compte Intlayer Studio : mot de passe, 2FA et suppression"
description: "Changez votre nom, votre avatar ou votre mot de passe Intlayer Studio, activez la 2FA, ajoutez un passkey, connectez GitHub ou supprimez votre compte."
keywords:
  - Compte
  - Profil
  - Mot de passe
  - Authentification à deux facteurs
  - Passkey
  - Supprimer le compte
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Gérez votre compte Intlayer Studio

Tous les réglages personnels sont sur une seule page.

**Où :** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile), ou cliquez sur votre e-mail en bas de la barre latérale, puis sur **Voir le profil**.

## Table des matières

<TOC/>

## Changer de nom ou d'avatar

- **Nom** : cliquez sur **Modifier le profil**.
- **Avatar** : cliquez sur l'image actuelle et choisissez un fichier JPEG, PNG, WebP ou GIF.

<StudioView page="profile" highlight="rename" />

## Changer ou réinitialiser votre mot de passe

- **Vous connaissez votre mot de passe** : cliquez sur **Changer le mot de passe** sur votre profil, ou ouvrez [/auth/password/change](https://studio.intlayer.org/auth/password/change). Cochez **Me déconnecter de mes autres appareils** pour fermer vos autres sessions.
- **Vous n'avez pas encore de mot de passe**, parce que vous vous êtes inscrit avec GitHub, Google ou un autre fournisseur : la même page vous envoie par e-mail un lien pour en définir un.
- **Vous l'avez oublié** : ouvrez [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) et saisissez votre e-mail. Si le lien a expiré, la page en propose un nouveau.

## Activer l'authentification à deux facteurs

1. Sous **Authentification à deux facteurs**, cliquez sur **Activer l'authentification à deux facteurs** et saisissez votre mot de passe.
2. Scannez le QR code avec votre application d'authentification, ou copiez-y la clé, puis saisissez le code à 6 chiffres.
3. Conservez les codes de secours en lieu sûr. Si vous perdez votre appareil, cliquez sur **Utiliser un code de secours** à la connexion.

<StudioView page="profile" highlight="two-factor" />

## Ajouter un passkey

Sous **Clés d'accès** (passkeys), ajoutez un passkey pour vous connecter avec votre empreinte digitale, votre visage ou une clé de sécurité au lieu d'un mot de passe.

## Connecter GitHub, GitLab ou un autre compte

Sous **Comptes connectés**, cliquez sur **Connecter** à côté du fournisseur : Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn ou Microsoft.

Pour lier un dépôt à un projet, voir [Connecter un dépôt Git](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/projects.md#connecter-un-depot-git).

## Utiliser plusieurs comptes

Cliquez sur votre e-mail en bas de la barre latérale, puis sur **Ajouter un autre compte**. Le même menu permet de passer d'un compte à l'autre et de se déconnecter de chacun.

## Supprimer votre compte

> [!WARNING]
> Cette action est irréversible. Vous êtes aussi retiré de toutes les organisations et de tous les projets.

Vos organisations et vos projets ne sont pas supprimés avec votre compte. Si vous êtes le seul admin d'une organisation, commencez par [promouvoir un autre membre](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/members.md#changer-un-role) ou par [supprimer l'organisation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/organization.md#supprimer-une-organisation). Sinon, personne ne pourra la gérer.

1. Ouvrez [votre profil](https://studio.intlayer.org/profile) et faites défiler jusqu'à la zone dangereuse, en bas.
2. Cliquez sur **Supprimer le compte**.
3. Saisissez votre adresse e-mail, puis maintenez le bouton pour confirmer.

<StudioView page="profile" highlight="delete" />

## Liens utiles

- [Où tout trouver dans Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/navigation.md)
- [Membres et rôles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/members.md)
