---
createdAt: 2025-01-02
updatedAt: 2026-09-27
priority: 9
title: react-i18next vs react-intl vs Intlayer
description: Intégrer react-i18next avec next-intl et Intlayer pour l'internationalisation (i18n) d'une application React
keywords:
  - next-intl
  - react-i18next
  - Intlayer
  - Internationalisation
  - Blog
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - react-i18next-vs-react-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# react-Intl VS react-i18next VS intlayer

<iframe title="Tout sur l'i18n : le guide complet de l'internationalisation web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![react-i18next VS react-intl VS Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/react-i18next_vs_react-intl_vs_intlayer.svg?raw=true)

Ce guide compare trois options i18n établies pour **React** : **react-intl** (FormatJS), **react-i18next** (i18next), et **Intlayer**.
Nous nous concentrons sur les applications **React pures** (par exemple, Vite, CRA, SPA). Si vous utilisez Next.js, consultez notre comparaison dédiée à Next.js.

Nous évaluons :

- Architecture et organisation du contenu
- TypeScript et sécurité
- Gestion des traductions manquantes
- Contenu riche et capacités de formatage
- Performance et comportement de chargement
- Expérience développeur (DX), outils et maintenance
- SEO/routage (dépendant du framework)

<TOC/>

> **En résumé** : Les trois solutions peuvent localiser une application React. Si vous souhaitez un **contenu scoped par composant**, des **types TypeScript stricts**, des **vérifications des clés manquantes à la compilation**, des **dictionnaires optimisés par tree-shaking**, ainsi qu’un outil éditorial intégré (Éditeur Visuel/CMS + traduction IA optionnelle), **Intlayer** est le choix le plus complet pour des bases de code React modulaires.

## Positionnement général

- **react-intl** - Formatage priorisant ICU, conforme aux standards (dates/nombres/pluriels) avec une API mature. Les catalogues sont généralement centralisés ; la sécurité des clés et la validation à la compilation dépendent en grande partie de vous.
- **react-i18next** - Extrêmement populaire et flexible ; namespaces, détecteurs, et de nombreux plugins (ICU, backends). Puissant, mais la configuration peut devenir complexe à mesure que les projets grandissent.
- **Intlayer** - Modèle de contenu centré sur les composants pour React, **typage TS strict**, **vérifications à la compilation**, **tree-shaking**, plus **éditeur visuel/CMS** et **traductions assistées par IA**. Fonctionne avec React Router, Vite, CRA, etc.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## Matrice des fonctionnalités (focus React)

| Fonctionnalité                                              | `react-intlayer` (Intlayer)                                                                                                                                         | `react-i18next` (i18next)                                                                                                                       | `react-intl` (FormatJS)                                                                                                    |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Traductions Près des Composants**                         | ✅ Oui, contenu collé avec chaque composant                                                                                                                         | ❌ Non                                                                                                                                          | ❌ Non                                                                                                                     |
| **Intégration TypeScript**                                  | ✅ Avancée, types stricts auto-générés                                                                                                                              | ⚠️ Basique ; configuration supplémentaire pour la sécurité                                                                                      | ✅ Bonne, mais moins stricte                                                                                               |
| **Détection des Traductions Manquantes**                    | ✅ Mise en évidence des erreurs TypeScript et erreur/avertissement à la compilation                                                                                 | ⚠️ Principalement des chaînes de secours à l'exécution                                                                                          | ⚠️ Chaînes de secours                                                                                                      |
| **Contenu Riche (JSX/Markdown/composants)**                 | ✅ Support direct                                                                                                                                                   | ⚠️ Limité / interpolation uniquement                                                                                                            | ⚠️ Syntaxe ICU, pas de vrai JSX                                                                                            |
| **Traduction alimentée par IA**                             | ✅ Oui, prend en charge plusieurs fournisseurs d'IA. Utilisable avec vos propres clés API. Prend en compte le contexte de votre application et la portée du contenu | ❌ Non                                                                                                                                          | ❌ Non                                                                                                                     |
| **Éditeur Visuel**                                          | ✅ Oui, éditeur visuel local + CMS optionnel ; peut externaliser le contenu de la base de code ; intégrable                                                         | ❌ Non / disponible via des plateformes de localisation externes                                                                                | ❌ Non / disponible via des plateformes de localisation externes                                                           |
| **Routage localisé**                                        | ✅ Oui, prend en charge les chemins localisés nativement (fonctionne avec Next.js & Vite)                                                                           | ⚠️ Pas intégré, nécessite des plugins (ex. `next-i18next`) ou une configuration personnalisée du routeur                                        | ❌ Non, uniquement le formatage des messages, le routage doit être manuel                                                  |
| **Génération dynamique de routes**                          | ✅ Oui                                                                                                                                                              | ⚠️ Plugin/écosystème ou configuration manuelle                                                                                                  | ❌ Non fourni                                                                                                              |
| **Pluriel**                                                 | ✅ Modèles basés sur des énumérations                                                                                                                               | ✅ Configurable (plugins comme i18next-icu)                                                                                                     | ✅ (ICU)                                                                                                                   |
| **Formatage (dates, nombres, devises)**                     | ✅ Formateurs optimisés (Intl en interne)                                                                                                                           | ⚠️ Via des plugins ou usage personnalisé d’Intl                                                                                                 | ✅ Formateurs ICU                                                                                                          |
| **Format de contenu**                                       | ✅ .tsx, .ts, .js, .json, .md, .txt, (.yaml en cours de développement)                                                                                              | ⚠️ .json                                                                                                                                        | ✅ .json, .js                                                                                                              |
| **Support ICU**                                             | ⚠️ En cours de développement                                                                                                                                        | ⚠️ Via plugin (i18next-icu)                                                                                                                     | ✅ Oui                                                                                                                     |
| **Aides SEO (hreflang, sitemap)**                           | ✅ Outils intégrés : aides pour sitemap, robots.txt, métadonnées                                                                                                    | ⚠️ Plugins communautaires / manuel                                                                                                              | ❌ Pas dans le cœur                                                                                                        |
| **Écosystème / Communauté**                                 | ⚠️ Plus petit mais en croissance rapide et réactif                                                                                                                  | ✅ Le plus grand et mature                                                                                                                      | ✅ Important                                                                                                               |
| **Rendu côté serveur & Composants Serveur**                 | ✅ Oui, optimisé pour SSR / Composants Serveur React                                                                                                                | ⚠️ Pris en charge au niveau de la page mais nécessite de passer les fonctions t dans l'arbre des composants pour les composants serveur enfants | ❌ Non pris en charge, nécessite de passer les fonctions t dans l'arbre des composants pour les composants serveur enfants |
| **Tree-shaking (chargement uniquement du contenu utilisé)** | ✅ Oui, par composant au moment de la compilation via les plugins Babel/SWC                                                                                         | ⚠️ Charge généralement tout (peut être amélioré avec des namespaces / découpage du code)                                                        | ⚠️ Charge généralement tout                                                                                                |
| **Chargement paresseux**                                    | ✅ Oui, par locale / par dictionnaire                                                                                                                               | ✅ Oui (par exemple, backends/namespaces à la demande)                                                                                          | ✅ Oui (bundles de locale séparés)                                                                                         |
| **Purge du contenu inutilisé**                              | ✅ Oui, par dictionnaire au moment de la compilation                                                                                                                | ❌ Non, uniquement via une segmentation manuelle des namespaces                                                                                 | ❌ Non, tous les messages déclarés sont inclus dans le bundle                                                              |
| **Gestion des grands projets**                              | ✅ Encourage la modularité, adapté aux design-systems                                                                                                               | ⚠️ Nécessite une bonne discipline des fichiers                                                                                                  | ⚠️ Les catalogues centraux peuvent devenir volumineux                                                                      |

## Comparaison approfondie

### 1) Architecture et évolutivité

- **react-intl / react-i18next** : La plupart des configurations maintiennent des **dossiers de locale centralisés** par langue, parfois divisés par **espaces de noms** (namespaces) (i18next). Cela fonctionne bien au début mais devient une surface partagée à mesure que les applications grandissent.
- **Intlayer** : Favorise les **dictionnaires par composant (ou par fonctionnalité)** **co-localisés** avec l’interface utilisateur qu’ils servent. Cela maintient une propriété claire, facilite la duplication/migration des composants, et réduit les changements de clés entre équipes. Le contenu inutilisé est plus facile à identifier et à supprimer.

**Pourquoi c’est important :** Le contenu modulaire reflète une interface modulaire. Les grandes bases de code React restent plus propres lorsque les traductions vivent avec les composants auxquels elles appartiennent.

### 2) TypeScript & sécurité

- **react-intl** : Typages solides, mais **pas de typage automatique des clés** ; vous devez appliquer vous-même les bonnes pratiques de sécurité.
- **react-i18next** : Typages forts pour les hooks ; un **typage strict des clés** nécessite généralement une configuration supplémentaire ou des générateurs.
- **Intlayer** : **Génère automatiquement des types stricts** à partir de votre contenu. L’autocomplétion de l’IDE et les **erreurs à la compilation** détectent les fautes de frappe et les clés manquantes avant l’exécution.

**Pourquoi c’est important :** Déplacer les erreurs **en amont** (vers la compilation/CI) réduit les problèmes en production et accélère les boucles de retour pour les développeurs.

### 3) Gestion des traductions manquantes

- **react-intl / react-i18next** : Par défaut, recours aux **solutions de repli à l’exécution** (répétition de la clé ou locale par défaut). Vous pouvez ajouter du linting/plugins, mais ce n’est pas garanti à la compilation.
- **Intlayer** : **Détection à la compilation** avec avertissements ou erreurs lorsque des locales/clés requises sont manquantes.

**Pourquoi c’est important :** Un CI qui échoue sur les chaînes manquantes empêche la fuite d’« anglais mystère » dans les interfaces non anglophones.

### 4) Contenu riche & formatage

- **react-intl** : Excellente prise en charge de **ICU** pour les pluriels, sélections, dates/nombres et composition de messages. JSX peut être utilisé, mais le modèle mental reste centré sur le message.
- **react-i18next** : Interpolation flexible et **`<Trans>`** pour intégrer des éléments/composants ; ICU disponible via un plugin.
- **Intlayer** : Les fichiers de contenu peuvent inclure des **nœuds riches** (JSX/Markdown/composants) et des **métadonnées**. Le formatage utilise Intl en interne ; les modèles de pluriels sont ergonomiques.

**Pourquoi c’est important :** Les textes UI complexes (liens, parties en gras, composants en ligne) sont plus faciles à gérer lorsque la bibliothèque intègre proprement les nœuds React.

### 5) Performance et comportement de chargement

- **react-intl / react-i18next** : Vous gérez généralement la **division des catalogues** et le **chargement paresseux** manuellement (espaces de noms/importations dynamiques). Efficace mais demande de la rigueur.
- **Intlayer** : Effectue un **tree-shaking** des dictionnaires inutilisés et prend en charge le **chargement paresseux par dictionnaire/par langue** prêt à l'emploi.

**Pourquoi c'est important :** Des bundles plus petits et moins de chaînes inutilisées améliorent les performances au démarrage et lors de la navigation.

Le graphique ci-dessous estime le poids du contenu pour une application théorique de 1 à 10 pages traduite en 1 à 10 langues, avec environ 30 Ko de texte par page. Charger le contenu dynamiquement par locale supprime l'axe des langues, scoper le contenu par composant ou par route supprime l'axe des pages, et seule la combinaison des deux garde un poids stable.

![Fuite de contenu théorique selon l'architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

#### Résultats du benchmark sur React (TanStack Start / Vite)

Chiffres issus de [Benchmark Bloom](https://github.com/intlayer-org/benchmark-bloom), qui mesure des implémentations React standard sur TanStack Start :

<I18nBenchmark framework="tanstack" vertical/>

| Library            | Strategy | Lib size (gz) | Page JS avg (gz) | Locale leak | Page leak | Component avg (gz) | E2E reactivity | Hydration |
| ------------------ | -------- | ------------: | ---------------: | ----------: | --------: | -----------------: | -------------: | --------: |
| **base** (no i18n) | -        |        0.0 KB |         111.0 KB |        0.0% |      0.0% |             0.7 KB |         8.1 ms |   21.6 ms |
| `react-i18next`    | dynamic  |       18.4 KB |         136.4 KB |       23.1% |     89.8% |            24.8 KB |       123.1 ms |   32.9 ms |
| **`intlayer`**     | dynamic  |    **5.0 KB** |     **118.6 KB** |    **0.0%** |  **0.0%** |         **6.3 KB** |     **3.6 ms** |   14.1 ms |

<ClickToOpenIframe
  src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md"
  width="100%"
  height="600px"
  style="border:none;"
/>

> Tableau complet dans le [rapport de benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md) et la [vue d'ensemble des benchmarks i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md).

- [rapport de benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)
- [vue d'ensemble des benchmarks i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)

### 6) DX, outils & maintenance

- **react-intl / react-i18next** : Large écosystème communautaire ; pour les flux éditoriaux, vous adoptez généralement des plateformes de localisation externes.
- **Intlayer** : Propose un **éditeur visuel gratuit** et un **CMS optionnel** (conservez le contenu dans Git ou externalisez-le). Offre également une **extension VSCode** pour la rédaction de contenu et une **traduction assistée par IA** utilisant vos propres clés de fournisseur.

**Pourquoi c’est important :** Les outils intégrés raccourcissent la boucle entre les développeurs et les auteurs de contenu - moins de code de liaison, moins de dépendances externes.

## Quand choisir lequel ?

- **Choisissez react-intl** si vous souhaitez un formatage de messages **priorisant ICU** avec une API simple et conforme aux standards, et que votre équipe est à l’aise pour maintenir manuellement les catalogues et les vérifications de sécurité.
- **Choisissez react-i18next** si vous avez besoin de **l’écosystème étendu d’i18next** (détecteurs, backends, plugin ICU, intégrations) et acceptez plus de configuration pour gagner en flexibilité.
- **Choisissez Intlayer** si vous valorisez le **contenu scoped par composant**, le **TypeScript strict**, les **garanties à la compilation**, le **tree-shaking**, et les outils éditoriaux **tout-en-un** - particulièrement pour les applications React **grandes et modulaires**.

## Interopérabilité avec `react-intl` et `react-i18next`

`intlayer` peut également vous aider à gérer vos namespaces `react-intl` et `react-i18next`.

En utilisant `intlayer`, vous pouvez déclarer votre contenu au format de votre bibliothèque i18n préférée, et intlayer générera vos namespaces à l'emplacement de votre choix (exemple : `/messages/{{locale}}/{{namespace}}.json`).

## Pour aller plus loin & benchmarks

- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18next_vs_intlayer-i18next.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-intl_vs_intlayer.md)
- [Optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [le compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

Rapports de benchmark :

- [Vue d'ensemble des benchmarks i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/vue.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/solid.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/svelte.md)

## Étoiles GitHub

Les étoiles GitHub sont un indicateur fort de la popularité d’un projet, de la confiance de la communauté et de sa pertinence à long terme. Bien qu’elles ne mesurent pas directement la qualité technique, elles reflètent combien de développeurs trouvent le projet utile, suivent son évolution et sont susceptibles de l’adopter. Pour estimer la valeur d’un projet, les étoiles aident à comparer la traction entre différentes alternatives et fournissent des informations sur la croissance de l’écosystème.

[![Graphique de l’historique des étoiles](https://api.star-history.com/chart?repos=formatjs/formatjs%2Ci18next/react-i18next%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#formatjs/formatjs&i18next/react-i18next&aymericzip/intlayer)

## Activité des commits

Les étoiles mesurent la popularité. Les commits mesurent le travail investi dans un projet. Au moment de l'écriture, Intlayer compte environ 7 500 commits, plus que la plupart des bibliothèques comparées ici, et environ 5 fois plus que `next-intl` ou `next-i18next`.

<GithubCommits repositories="formatjs/formatjs,i18next/react-i18next,aymericzip/intlayer" />

> Intlayer est un monorepo : ce total inclut chaque package de framework, la CLI et la documentation. Lisez les commits comme un signal d'activité, pas de qualité.

## Téléchargements npm

<NpmDownloads packages="react-i18next,react-intl,react-intlayer" period="last-6-months" />

Le nombre de téléchargements récompense les solutions les plus anciennes, pas les meilleures. Une bibliothèque publiée il y a des années est toujours installée par chaque projet qui l'a choisie à l'époque, par chaque exécution de CI et par chaque package qui en dépend. Ce chiffre mesure l'inertie plus qu'un choix réfléchi.

Les assistants IA amplifient cet effet. `next-intl`, `i18next` et `vue-i18n` sont omniprésents dans le code sur lequel ils ont été entraînés : ils les proposent donc par défaut, sans faire l'effort de comparer les alternatives. Chaque suggestion ajoute des téléchargements, qui alimentent la suggestion suivante. Comparez sur le benchmark plutôt que sur le nombre de téléchargements.

## Conclusion

Les trois bibliothèques permettent de localiser React efficacement. Ce qui fait la différence, c’est la quantité d’**infrastructure** que vous devez construire pour atteindre une configuration **sûre et évolutive** :

- Avec **Intlayer**, le **contenu modulaire**, la **typage strict en TS**, la **sécurité à la compilation**, les **bundles optimisés par tree-shaking** et les **outils éditoriaux** sont des standards - pas des corvées.
- Si votre équipe valorise la **maintenabilité et la rapidité** dans des applications React multi-langues et pilotées par composants, Intlayer offre aujourd’hui le flux de travail développeur et contenu le **plus complet**.

Consultez la [doc « Pourquoi Intlayer ? »](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md) pour plus de détails.

- [Pourquoi Intlayer ? Avantages face aux autres bibliothèques i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md)
