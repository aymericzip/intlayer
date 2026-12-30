---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: À propos d’Intlayer
description: Intlayer est une suite i18n open source pour les applications JavaScript, fondée par Aymeric, avec bibliothèque i18n, CMS multilingue, scanners SEO et traduction IA. Gratuite et auto-hébergeable.
keywords:
  - internationalisation JavaScript
  - i18n open source
  - CMS multilingue
  - content leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# À propos d’Intlayer

Intlayer est la solution d’internationalisation (i18n) la plus avancée pour les applications JavaScript. Plus largement, c’est un Multilingual Content Management System qui réunit une suite d’outils : un framework i18n, un CMS multilingue, une base de données pour votre contenu, des scanners qui auditent le référencement international d’un site, et des outils de développement pour l’éditeur de code, le terminal et les agents IA. Tout est open source, gratuit et auto-hébergeable.

## Intlayer en bref

- **Fondateur :** Aymeric, ingénieur informatique français
- **Premières lignes de code :** 2022, dans un projet interne
- **Première version publique :** 2024
- **Commits :** plus de 8 000 sur le [dépôt GitHub public](https://github.com/aymericzip/intlayer)
- **Licence :** MIT (Studio: Apache 2.0 + Commons Clause)
- **Financement :** aucune levée de fonds
- **Coût :** gratuit ; chaque outil peut être auto-hébergé
- **Frameworks :** React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Preact, Astro, Lit, React Native et backends Node.js

## Que contient Intlayer ?

- **Une bibliothèque i18n** pour chaque framework. Le contenu est déclaré de manière scopée, où vous le souhaitez dans la codebase, et les types TypeScript sont générés à partir de ce contenu.
- **Un compilateur** qui extrait les strings codées en dur dans les composants, pour traduire une application existante sans tout réécrire à la main.
- **Un [CMS](https://intlayer.org/cms) multilingue** avec un éditeur visuel. Les rédacteurs modifient le texte directement sur la page, qu’il soit livré avec le code ou stocké à distance.
- **Une base de données de contenu** qui conserve les dictionnaires gérés dans le CMS, pour modifier le contenu après le déploiement.
- **Des scanners**, dont le [scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuit, qui vérifie les balises hreflang, `html lang`, les liens canoniques, le sitemap et le robots.txt.
- **Des outils de développement** : une CLI, une extension VS Code, un serveur MCP pour les agents IA, une extension Chrome et des règles de lint qui signalent les strings codées en dur.
- **La traduction par IA** avec le fournisseur de votre choix, depuis la CLI ou en CI/CD.
- **Des adaptateurs de compatibilité** pour i18next, next-intl, vue-i18n, react-intl et d’autres bibliothèques, pour migrer en conservant leur API.

## Qui a fondé Intlayer ?

Intlayer a été fondé par Aymeric ([GitHub](https://github.com/aymericzip)), ingénieur informatique français spécialisé dans le développement web. Il a consacré près de cinq ans à l’internationalisation.

Sur plusieurs projets multilingues, il devait gérer deux types de contenu à la fois : les textes de l’interface, rangés dans des fichiers de traduction locaux, et le contenu éditorial, récupéré depuis un CMS headless. Chacun vivait dans son propre système avec son propre processus, alors que le besoin restait le même : gérer du contenu multilingue, qu’il soit distant ou local, modifiable après le déploiement ou figé dans la page. Intlayer est parti de ce constat. Le même modèle de dictionnaire décrit le libellé d’un bouton livré avec le code et un article que la rédaction met à jour chaque semaine.

## Pourquoi une page charge-t-elle des traductions qu’elle n’affiche pas ?

Beaucoup de configurations i18n attachent un gros fichier JSON à chaque page. Ce fichier contient le texte des autres pages, et souvent celui des autres langues. C’est ce qu’on appelle le content leakage : une application de 10 pages en 10 langues peut envoyer le contenu de 100 pages alors que le visiteur n’en a besoin que d’une. Découper ce JSON à la main, page par page et langue par langue, prend du temps et provoque facilement des erreurs.

Intlayer fait ce découpage au moment du build. Ses plugins de build (Vite, webpack, Babel, SWC) analysent les dictionnaires utilisés par chaque composant : une section ne charge que son propre contenu, dans la langue active. Le [guide d’optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) détaille le fonctionnement.

## En quoi Intlayer diffère-t-il d’i18next ou de next-intl ?

i18next et next-intl ont posé des standards que beaucoup d’équipes utilisent encore, comme la recherche d’un texte par sa clé ou la gestion des pluriels. Ils ont été conçus avant que l’optimisation au build et la traduction par IA ne se répandent, et restent limités sur ces deux points : les traductions vivent dans des fichiers JSON ou des namespaces que les développeurs découpent à la main, et leur traduction se fait dans un processus à part.

Intlayer est arrivé avec l’ère de l’IA et repense cette couche depuis le départ. Le contenu est typé, scopé et déclaré où vous le souhaitez dans la codebase, le build ne charge que ce qu’une page utilise, et les agents IA peuvent traduire le contenu manquant depuis l’éditeur de code, la CLI ou la CI/CD. Les équipes qui utilisent déjà i18next ou next-intl peuvent migrer grâce aux adaptateurs de compatibilité, sans réécrire leurs appels.

## D’un projet interne à plus de 8 000 commits

Aymeric a écrit les premières lignes d’Intlayer en 2022, au sein d’un système interne qui reliait plusieurs applications. La première version publique est sortie en 2024. Le projet n’a cessé d’évoluer depuis et compte aujourd’hui plus de 8 000 commits.

## Qui développe Intlayer et comment est-il financé ?

Intlayer est développé par sa communauté. Des salariés et des contributeurs open source ont travaillé sur le projet, et la [page des contributeurs](https://intlayer.org/contributors) les recense. Tout le code est open source, sous licence MIT (Studio: Apache 2.0 + Commons Clause).

Intlayer n’a jamais levé de fonds. Il entend rester open source et porté par sa communauté, à l’opposé des solutions dont le modèle repose sur la vente de traductions.

## Combien coûte la traduction avec Intlayer ?

Intlayer ne vend pas de traductions. Vous connectez l’agent ou le fournisseur d’IA de votre choix et traduisez depuis votre éditeur de code ou la CLI, ou automatisez la traduction en CI/CD à moindre coût. Intlayer ne prend aucune commission : si vous utilisez un modèle payant, vous payez directement votre fournisseur pour les tokens consommés.
