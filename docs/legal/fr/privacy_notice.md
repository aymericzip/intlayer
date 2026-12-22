---
createdAt: 2025-04-18
updatedAt: 2026-12-20
priority: 1
title: Avis de confidentialité Intlayer
description: Découvrez comment Intlayer gère les informations collectées via notre site web et CMS. Suivez la documentation pour comprendre les différents formats et cas d'utilisation.
keywords:
  - Internationalisation
  - Documentation
  - Intlayer
  - Confidentialité
  - Avis
  - Cookies
  - Suivi
  - Analytique
  - Google Analytics
  - Meta (Facebook) Pixel
  - Authentification
  - Données Utilisateur
slugs:
  - privacy-notice
author: aymericzip
---

# Avis de confidentialité Intlayer

## Introduction

Chez Intlayer, nous prenons la confidentialité au sérieux. Cet avis explique comment nous traitons les informations collectées via notre site web et CMS.

## Contact

Si vous avez des questions ou des préoccupations concernant la confidentialité, veuillez nous contacter à l'adresse suivante : [contact@intlayer.org](mailto:contact@intlayer.org).

## Utilisation des cookies et des technologies de suivi

Nous utilisons **Google Analytics** et le **Meta (Facebook) Pixel** pour analyser l'utilisation de notre site web et améliorer nos services. Ces outils génèrent des statistiques et d'autres informations sur le site web en utilisant des cookies stockés sur les appareils des utilisateurs.

Pour plus d'informations :

- [Politique de confidentialité de Google](https://policies.google.com/privacy)
- [Politique de confidentialité de Meta](https://www.facebook.com/privacy/policy)

## Authentification et données utilisateur

L'accès au Intlayer Studio nécessite une authentification utilisateur. Nous proposons à la fois une authentification par email/mot de passe et une connexion tierce via **Google** et **GitHub**.

Lors du processus d'authentification, nous collectons :

- Adresse e-mail
- Nom d'affichage (ou nom choisi)

Les utilisateurs peuvent également accéder au CMS via des jetons d'accès liés à leur compte. Ces jetons sont associés aux mêmes données d'authentification.

## Intlayer i18n Scanner (extension Chrome)

L'extension Chrome **Intlayer i18n Scanner** inspecte la configuration d'internationalisation de la page ouverte dans l'onglet actif.

- **Analyse locale :** Lorsque vous ouvrez la fenêtre de l'extension, celle-ci lit la page courante (attributs de langue, liens hreflang, balises meta, variables globales du framework) directement dans votre navigateur. Ce contenu n'est pas envoyé à nos serveurs.
- **Audit :** Uniquement lorsque vous cliquez sur le bouton d'analyse, l'URL de la page courante est envoyée à l'API Intlayer (`back.intlayer.org`) pour réaliser l'audit. Nous conservons uniquement le **nom de domaine** de la page analysée, le **score** obtenu et la **date** de l'analyse, afin de calculer des statistiques agrégées. Cet enregistrement n'est lié ni à votre identité ni à un compte Intlayer.
- **Aucune autre collecte :** L'extension ne collecte aucune information personnelle, donnée d'authentification ou activité utilisateur, ne suit pas les pages que vous visitez, n'utilise ni cookies ni outils d'analyse, et n'exécute aucun code distant.

## Stockage et sécurité des données

Les données d'authentification des utilisateurs sont stockées dans une **base de données MongoDB** hébergée sur **cloud.mongodb.com** :

- **Région :** AWS / Oregon (us-west-2)
- **Type :** Replica Set (3 nœuds)
- **Sécurité des mots de passe :** Tous les mots de passe sont hachés selon les pratiques standards de l'industrie.

Nous ne stockons aucune donnée personnelle inutile au-delà de ce qui est requis pour l'authentification et l'accès sécurisé au CMS.

## Partage des données avec des tiers

Nous ne vendons ni ne partageons vos données personnelles avec des tiers, sauf si cela est nécessaire pour les analyses (Google Analytics, Facebook Pixel) ou dans le cadre du processus d'authentification (connexion via Google ou GitHub).

## Droits des utilisateurs

En tant qu'utilisateur, vous avez le droit de :

- Accéder aux données personnelles que nous détenons à votre sujet
- Demander la correction ou la suppression de vos données
- Révoquer l'accès ou supprimer votre compte

Pour toute demande concernant vos données, contactez-nous à [contact@intlayer.org](mailto:contact@intlayer.org).

## Modifications de cette notice

Nous pouvons mettre à jour cette notice de confidentialité de temps à autre. Il est conseillé aux utilisateurs de consulter régulièrement cette page pour rester informés de toute modification.
