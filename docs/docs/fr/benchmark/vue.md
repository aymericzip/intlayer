---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: La meilleure solution i18n pour Vue en 2027 - Rapport de Benchmark
description: Comparez les bibliothèques d'internationalisation (i18n) pour Vue comme vue-i18n, fluent-vue, Tolgee et Intlayer. Rapport de performance détaillé sur la taille du bundle, les fuites et la réactivité.
keywords:
  - benchmark
  - i18n
  - intl
  - vue
  - performance
  - intlayer
slugs:
  - doc
  - benchmark
  - vue
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-vue-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Mise à jour des résultats du benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Mise à jour des résultats du benchmark et ajout de Tolgee"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Mise à jour des résultats du benchmark"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Ajout du comparatif des étoiles GitHub"
  - version: 8.7.12
    date: 2026-01-06
    changes: "Initialisation du benchmark"
---

# Bibliothèques i18n Vue - Rapport de Benchmark 2027

J'ai construit la même application Vue (10 pages, 10 langues) avec chaque bibliothèque i18n, puis mesuré ce que le navigateur télécharge.

## Table des Matières

<Toc/>

## Benchmark Interactif

<I18nBenchmark framework="vite-vue" vertical/>

## Référence des résultats :

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Voir les données complètes du benchmark](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md)
- [Voir le dépôt complet du benchmark](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Introduction

Les solutions d'internationalisation figurent parmi les dépendances les plus lourdes d'une application Vue. Le risque principal est d'embarquer du contenu inutile : les traductions d'autres pages et d'autres locales dans le bundle d'une seule route.

À mesure que votre application grandit, ce problème peut rapidement faire exploser la quantité de JavaScript envoyée au client et ralentir la navigation.

En pratique, pour les implémentations les moins optimisées, une page internationalisée peut finir par être plusieurs fois plus lourde que la version sans i18n.

L'autre impact concerne l'expérience développeur (DX) : la façon dont vous déclarez le contenu, les types, l'organisation des namespaces, le chargement dynamique et la réactivité lors du changement de langue.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## TL;DR

- **Intlayer** (v9.5.10) : la bibliothèque la plus petite du rapport de décembre (5.3 Ko gzip), avec découpage (scoping) et chargement dynamique natifs.
- **Tolgee** : Chargement dynamique efficace sans fuite de locale en mode dynamique, mais plus lourd (~2.6× Intlayer) et manque de sécurité de type au moment de la compilation.
- **vue-i18n** : Le standard de l'industrie avec un riche écosystème, mais peut être nettement plus lourd et difficile à optimiser pour le code-splitting dans les grandes applications.
- **fluent-vue** : Organisation innovante des messages mais manque de sécurité de type et s'avère extrêmement lourd.

## Testez votre application

Le [scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuit vérifie ces problèmes sur vos propres pages.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Le problème

Deux leviers sont essentiels pour limiter le coût d'une application multilingue :

- Découper le contenu par page / namespace afin de ne pas charger des dictionnaires entiers quand on n'en a pas besoin
- Charger la bonne locale dynamiquement, uniquement quand nécessaire

Comprendre les limitations techniques de ces approches :

**Chargement dynamique**

Sans chargement dynamique, la plupart des solutions gardent les messages en mémoire dès le premier rendu, ce qui ajoute un surcoût important pour les applications ayant beaucoup de routes et de langues.

Avec le chargement dynamique, vous acceptez un compromis : moins de JS initial, mais parfois une requête supplémentaire lors du changement de langue.

**Découpage du contenu (Splitting)**

Les syntaxes basées sur `const { t } = useI18n()` + `t('a.b.c')` sont très pratiques mais encouragent souvent la conservation de gros objets JSON au runtime. Ce modèle rend le tree-shaking difficile à moins que la bibliothèque ne propose une réelle stratégie de découpage par page.

## Méthodologie

Pour ce benchmark, nous avons comparé les bibliothèques suivantes :

- `Base App` (Pas de bibliothèque i18n)
- [`vue-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/vue-intlayer/exports.md) (v9.5.10)
- [`@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/vue-i18n.md) (v9.5.10)
- [`vue-i18n`](https://github.com/intlify/vue-i18n) (v11.4.0)
- [`fluent-vue`](https://github.com/fluent-vue/fluent-vue) (v3.8.2)
- [`@tolgee/vue`](https://github.com/tolgee/tolgee-js) (v7.2.0)

Ce sont les versions que j'ai évaluées. Le rapport de décembre en a mesuré de plus récentes.

Le framework utilisé est `Vue` avec une application multilingue de **10 pages** et **10 langues**.

Nous avons comparé **quatre stratégies de chargement** :

| Stratégie                | Sans namespaces (global)                          | Avec namespaces (scoped)                                             |
| :----------------------- | :------------------------------------------------ | :------------------------------------------------------------------- |
| **Chargement statique**  | **Static** : Tout en mémoire au démarrage.        | **Scoped static** : Divisé par namespace ; tout chargé au démarrage. |
| **Chargement dynamique** | **Dynamic** : Chargement à la demande par locale. | **Scoped dynamic** : Chargement granulaire par namespace et locale.  |

## Résumé des stratégies

- **Static** : Simple ; pas de latence réseau après le chargement initial. Inconvénient : taille de bundle importante.
- **Dynamic** : Réduit le poids initial (lazy-loading). Idéal lorsque vous avez de nombreuses locales.
- **Scoped static** : Organise bien le code (séparation logique) sans requêtes réseau supplémentaires complexes.
- **Scoped dynamic** : Meilleure approche pour le _code splitting_ et la performance. Minimise la mémoire en ne chargeant que ce dont la vue actuelle et la locale active ont besoin.

### Ce que j'ai mesuré :

Chaque page a été ouverte dans un vrai navigateur, et les tailles sont en gzip.

- **Taille de la bibliothèque d'internationalisation** : Après bundling, tree-shaking et minification, la taille de la bibliothèque i18n est la taille du code des providers + composables dans un composant vide. Cela n'inclut pas le chargement des fichiers de traduction.

- **JavaScript par page** : Pour chaque route du benchmark, quelle quantité de scripts le navigateur récupère pour cette visite, en moyenne sur les pages du test (et sur les locales).

- **Fuite des autres locales (Leakage)** : C'est le contenu de la même page mais dans une autre langue qui serait chargé par erreur dans la page auditée. Ce contenu est inutile et doit être évité (ex: contenu de la page `/fr/about` dans le bundle de la page `/en/about`).

- **Fuite des autres routes** : Même idée pour les **autres écrans** de l'application : si leurs textes sont embarqués alors que vous n'avez ouvert qu'une seule page (ex: contenu de la page `/en/about` dans le bundle de la page `/en/contact`). Un score élevé indique un faible découpage ou des bundles trop larges.

- **Taille moyenne du bundle d'un composant** : Les éléments UI communs sont mesurés **un par un**, au lieu d'être cachés dans un seul chiffre global d'application. Cela montre si l'internationalisation gonfle discrètement les composants du quotidien. Par exemple, si votre composant se re-rend, il chargera toutes ces données depuis la mémoire. Attacher un JSON géant à n'importe quel composant revient à connecter un grand entrepôt de données inutilisées qui ralentira les performances de vos composants.

- **Réactivité du changement de langue** : Je change la langue via le contrôle de l'application et je mesure le temps nécessaire pour que la page ait clairement basculé, ce qu'un visiteur remarquerait.

- **Travail de rendu après un changement de langue** : Un indicateur plus précis : quel effort l'interface a fourni pour se redessiner dans la nouvelle langue une fois le changement lancé. Utile lorsque le temps "ressenti" et le coût du framework divergent.

- **Temps de chargement initial de la page** : De la navigation jusqu'au moment où le navigateur considère la page comme entièrement chargée pour les scénarios testés. Utile pour comparer les démarrages à froid.

- **Temps d'hydratation (Hydration)** : Temps que le client passe à transformer le HTML du serveur en interface interactive. Un tiret dans les tableaux signifie que l'implémentation n'a pas fourni de chiffre d'hydratation fiable dans ce test.

## Étoiles GitHub

Les étoiles GitHub sont un indicateur fort de la popularité d'un projet, de la confiance de la communauté et de sa pertinence à long terme. Bien qu'elles ne soient pas une mesure directe de la qualité technique, elles reflètent le nombre de développeurs qui trouvent le projet utile, suivent ses progrès et sont susceptibles de l'adopter.

<GithubStars repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

## Activité des commits

Les étoiles mesurent la popularité. Les commits mesurent le travail investi dans un projet. Au moment de l'écriture, Intlayer compte environ 8 700 commits, plus que la plupart des bibliothèques comparées ici, et environ 5 fois plus que `next-intl` ou `next-i18next`.

<GithubCommits repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer est un monorepo : ce total inclut chaque package de framework, la CLI et la documentation. Lisez les commits comme un signal d'activité, pas de qualité.

## Téléchargements npm

<NpmDownloads packages="vue-i18n,fluent-vue,@tolgee/vue,vue-intlayer" period="last-6-months" />

Le nombre de téléchargements récompense les solutions les plus anciennes, pas les meilleures. Une bibliothèque publiée il y a des années est toujours installée par chaque projet qui l'a choisie à l'époque, par chaque exécution de CI et par chaque package qui en dépend. Ce chiffre mesure l'inertie plus qu'un choix réfléchi.

Les assistants IA amplifient cet effet. `next-intl`, `i18next` et `vue-i18n` sont omniprésents dans le code sur lequel ils ont été entraînés : ils les proposent donc par défaut, sans faire l'effort de comparer les alternatives. Chaque suggestion ajoute des téléchargements, qui alimentent la suggestion suivante. Comparez sur le benchmark plutôt que sur le nombre de téléchargements.

## Résultats en détail

### 1 - Solutions à éviter

> Aucune solution claire à éviter dans l'écosystème Vue.

### 2 - Solutions acceptables

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/vue@7.2.0`) :

`Tolgee` traite bon nombre des problèmes mentionnés plus haut, en proposant un chargement dynamique qui élimine avec succès les fuites de locale (réduisant le JS de page à environ 60.8 Ko ; les fuites de page restent à 90 %). Cependant, il n'offre pas de sécurité de type au moment de la compilation pour les clés par défaut, ce qui rend la détection des clés manquantes plus difficile. De plus, l'empreinte de la bibliothèque est relativement lourde (~13.7 Ko, soit environ 2.6× `vue-intlayer`).

</Tab>
<Tab label="vue-i18n" value="vue-i18n">

**(vue-i18n)** (`vue-i18n@11.4.0`) :

- **vue-i18n** est sans conteste la bibliothèque i18n la plus utilisée pour Vue, elle possède énormément de fonctionnalités et un immense écosystème. Mais sous le capot, la solution est assez lourde. Même si vue-i18n intègre le lazy loading des messages, il lui manque une fonctionnalité de découpage (scoping). Dans le cas d'une application Vue SPA classique, cela ne pose pas de problème, mais pour une application Nuxt utilisant @nuxt/i18n, cela conduit à inclure les messages de toutes les pages dans une seule. Pour une grosse application Nuxt de plus de 10 pages, cela peut devenir vraiment problématique.

Le paquet est très lourd (~27.3 Ko, soit environ 5.2× `vue-intlayer`).

</Tab>
<Tab label="fluent-vue" value="fluent-vue">

**(fluent-vue)** (`fluent-vue@3.8.2`) :

- **fluent-vue** propose une tentative d'innovation via le format .ftl. L'organisation des messages est excellente, plus facile pour débuter. Mais en pratique, le manque de sécurité de type augmente le risque d'erreur et peut vite devenir chronophage à déboguer. De plus, cette solution charge les messages via un plugin vite qui force le chargement de tout le contenu dans toutes les langues dans chaque page. Enfin, c'est une solution extrêmement lourde (~29.5 Ko, soit environ 5.6× `vue-intlayer`).

</Tab>
</Tabs>

### 3 - Recommandations

<Tabs>

<Tab label="vue-intlayer" value="vue-intlayer">

**(Intlayer)** (`vue-intlayer@9.5.10`) :

Je ne jugerai pas personnellement `vue-intlayer` par souci d'objectivité, puisqu'il s'agit de ma propre solution.

</Tab>
</Tabs>

## Questions fréquentes

<FAQ>

<Question title="Quelle est la meilleure librairie i18n pour Vue 3 ?">

`vue-i18n` est l'option la plus utilisée, avec de nombreuses fonctionnalités et un large écosystème, mais sa librairie pèse environ 27,3 Ko dans ce benchmark. `vue-intlayer` est la plus légère, à environ 5,3 Ko, avec un contenu par composant et un chargement dynamique intégrés. Tolgee, à environ 13,7 Ko, convient aux équipes qui veulent une plateforme de traduction. À noter : je suis l'auteur d'Intlayer.

</Question>

<Question title="Comment réduire la taille du bundle de vue-i18n ?">

Chargez les messages en lazy loading par locale, pour que les visiteurs ne téléchargent pas toutes les langues. `vue-i18n` ne limite pas les messages par composant, leur découpage par page est donc à votre charge, en particulier avec Nuxt où les messages des pages peuvent finir dans un seul fichier. Pour garder l'API `vue-i18n` tout en passant aux dictionnaires Intlayer, utilisez l'[adaptateur `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/vue-i18n.md).

</Question>

<Question title="Le lazy loading des traductions dans Vue supprime-t-il tout le contenu inutilisé ?">

Non. Charger une locale à la fois supprime les autres langues, mais le fichier peut toujours contenir le texte de toutes les pages. Dans ce benchmark, le chargement dynamique de Tolgee élimine la fuite de locales et ramène le JavaScript d'une page à environ 60,8 Ko, mais il reste 90 % de fuite entre pages. Supprimer les deux demande de découper le contenu par page ou par composant et de le charger par locale.

</Question>

</FAQ>
