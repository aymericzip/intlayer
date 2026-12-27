---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: La meilleure solution i18n pour Next.js en 2027 - Rapport de Benchmark
description: Comparez les bibliothèques d'internationalisation (i18n) pour Next.js comme next-intl, next-i18next et Intlayer. Rapport de performance détaillé sur la taille du bundle, les fuites et la réactivité.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - performance
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Mise à jour des résultats du benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Mise à jour des résultats du benchmark"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Mise à jour des résultats du benchmark"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Ajout du comparatif des étoiles GitHub"
  - version: 8.7.5
    date: 2026-01-06
    changes: "Initialisation du benchmark"
---

# Bibliothèques i18n Next.js - Rapport de Benchmark 2027

J'ai construit la même application Next.js (10 pages, 10 langues) avec chaque bibliothèque i18n, puis mesuré ce que le navigateur télécharge.

## Table des Matières

<Toc/>

## Benchmark Interactif

<I18nBenchmark framework="nextjs" vertical/>

## Référence des résultats :

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Voir les données complètes du benchmark](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 décembre 2026)
- [Voir le dépôt complet du benchmark](https://github.com/intlayer-org/benchmark-i18n)

## Introduction

Les bibliothèques d'internationalisation ont un impact lourd sur votre application. Le risque principal est de charger du contenu pour chaque page et chaque langue alors que l'utilisateur ne visite qu'une seule page.

Par exemple, pour les cas les plus critiques, une fois internationalisée, votre page peut finir par être près de 2 fois plus volumineuse.

Un autre impact des bibliothèques i18n est le ralentissement du développement. Transformer des composants en contenu multilingue à travers plusieurs langues prend du temps.

Parce que le problème est complexe, de nombreuses solutions existent: certaines axées sur la DX (expérience développeur), d'autres sur la performance ou la scalabilité, etc. Intlayer tente d'optimiser l'ensemble de ces dimensions.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## TL;DR

- **Pages les plus légères** : `next-intlayer` et `next-translate` ajoutent 1 à 2 Ko à l'application sans i18n.
- **La plus tendance** : `next-intl`. Elle est lourde (~2,6× la taille de `next-intlayer`) et complexe à optimiser pour une grande application.
- **Populaire, avec beaucoup de plugins** : `next-i18next`. La bibliothèque est lourde elle aussi (~4,1× `next-intlayer`).
- **À éviter** : `gt-next` et `lingo.dev`, pour de graves problèmes de performance, un vendor lock-in et des bugs qui cassent le build.

![JavaScript téléchargé par page avec 13 setups i18n pour Next.js, en static et en scoped dynamic : de 145,2 Ko avec next-intlayer à 281,4 Ko avec tolgee, contre 144,3 Ko sans i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Testez votre application

Le [scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuit vérifie ces problèmes sur vos propres pages.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Le problème

Il existe deux manières majeures de limiter l'impact d'une application multilingue sur votre bundle :

- Diviser votre JSON (ou contenu) par fichiers / variables / namespaces afin que le bundler puisse "tree-shaker" le contenu inutilisé pour une page donnée
- Charger dynamiquement le contenu de votre page uniquement dans la langue de l'utilisateur

Limitations techniques pour ces approches :

**Chargement dynamique**

Next.js ne traite pas `locale` comme une constante au build, même avec `[locale]/page.tsx` et `generateStaticParams`. Webpack et Turbopack peuvent donc mettre toutes les langues dans chaque page. Le principal moyen de limiter cela est un import dynamique (p. ex. `import(`./locales/${locale}.json`)`).

Next.js émet alors un fichier JS par langue, que le navigateur récupère avec une requête HTTP supplémentaire.

> `Tolgee` (`fetch()` sur des fichiers JSON dans `/public`) et `next-translate` (`getStaticProps`) coûtent aussi une requête de plus.

**Découpage du contenu (Splitting)**

Avec `t('my-object.my-key')`, la bibliothèque a en général besoin du JSON entier pour trouver la clé, et le contenu inutilisé part avec.

Pour atténuer cela, certaines bibliothèques vous demandent de déclarer par page quels namespaces charger - ex: `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international`.

En revanche, `Paraglide` ajoute une étape supplémentaire avant le build pour transformer le JSON en symboles plats comme `const en_my_var = () => 'ma valeur'`. En théorie, cela permet au tree-shaking de supprimer le contenu inutilisé sur la page. Comme nous le verrons, cette méthode présente tout de même des compromis.

Enfin, `Intlayer` applique une optimisation au moment du build afin que `useIntlayer('ma-cle')` soit remplacé directement par le contenu correspondant.

## Méthodologie

Pour ce benchmark, nous avons comparé les bibliothèques suivantes :

- `Base App` (Pas de bibliothèque i18n)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

Ce sont les versions que j'ai évaluées. Le rapport de décembre en a mesuré de plus récentes.

L'application tourne sur Next.js `16.5.0` avec l'App Router.

J'ai construit une application multilingue avec **10 pages** et **10 langues**.

J'ai comparé **quatre stratégies de chargement** :

| Stratégie                | Sans namespaces (global)                          | Avec namespaces (scoped)                                             |
| :----------------------- | :------------------------------------------------ | :------------------------------------------------------------------- |
| **Chargement statique**  | **Static** : Tout en mémoire au démarrage.        | **Scoped static** : Divisé par namespace ; tout chargé au démarrage. |
| **Chargement dynamique** | **Dynamic** : Chargement à la demande par locale. | **Scoped dynamic** : Chargement granulaire par namespace et locale.  |

![Fuite de contenu théorique pour 10 pages en 10 langues : 30 Ko quand le contenu est scopé et dynamique, 300 Ko avec un seul des deux, 3000 Ko sans aucun](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## Résumé des stratégies

- **Static** : Simple ; pas de latence réseau après le chargement initial. Inconvénient : taille de bundle importante.
- **Dynamic** : Réduit le poids initial (lazy-loading). Idéal lorsque vous avez de nombreuses locales.
- **Scoped static** : Organise bien le code (séparation logique) sans requêtes réseau supplémentaires complexes.
- **Scoped dynamic** : Meilleure approche pour le _code splitting_ et la performance. Minimise la mémoire en ne chargeant que ce dont la vue actuelle et la locale active ont besoin.

### Ce que j'ai mesuré :

Chaque page a été ouverte dans un vrai navigateur, et les tailles sont en gzip.

- **Taille de la bibliothèque d'internationalisation** : Après bundling, tree-shaking et minification, la taille de la bibliothèque i18n est la taille des providers (ex: `NextIntlClientProvider`) + le code des hooks (ex: `useTranslations`) dans un composant vide. Cela n'inclut pas le chargement des fichiers de traduction.
- **JavaScript par page** : Pour chaque route du benchmark, quelle quantité de script le navigateur récupère pour cette visite, moyennée sur l'ensemble des pages de la suite (et sur l'ensemble des locales lorsque le rapport les regroupe).
- **Fuite depuis d'autres locales** : C'est le contenu de la même page mais dans une autre langue qui serait chargé par erreur dans la page auditée. Ce contenu est inutile et devrait être évité (ex: contenu de la page `/fr/about` dans le bundle de la page `/en/about`).
- **Fuite depuis d'autres routes** : La même idée pour les **autres écrans** de l'application : si leur texte accompagne le chargement alors que vous n'avez ouvert qu'une seule page (ex: contenu de la page `/en/about` dans le bundle de la page `/en/contact`). Un score élevé suggère un mauvais découpage ou des bundles trop larges.
- **Taille moyenne de bundle par composant** : Les éléments d'interface communs sont mesurés **un par un** au lieu de se cacher derrière un gros chiffre global de l'application. Cela montre si l'internationalisation gonfle silencieusement les composants quotidiens. Par exemple, si votre composant re-rend, il chargera toutes ces données depuis la mémoire.
- **Réactivité du changement de langue** : Je change la langue en utilisant le propre contrôle de l'application et je mesure le temps nécessaire jusqu'à ce que la page ait clairement basculé - ce qu'un visiteur remarquerait, et non une micro-étape de laboratoire.
- **Travail de rendu après un changement de langue** : Un suivi plus précis : quel effort l'interface a fourni pour se redessiner dans la nouvelle langue une fois le basculement lancé. Utile lorsque le ressenti utilisateur et le coût du framework divergent.
- **Temps de chargement initial de la page** : De la navigation jusqu'à ce que le navigateur considère la page comme entièrement chargée pour les scénarios testés.
- **Temps d'hydratation** : Lorsque l'application le permet, combien de temps le client passe à transformer le HTML serveur en quelque chose sur lequel on peut réellement cliquer. Un tiret dans les tableaux signifie que cette implémentation n'a pas fourni de valeur d'hydratation fiable dans ce benchmark.

## Étoiles GitHub

Les étoiles GitHub sont un indicateur fort de la popularité d'un projet, de la confiance de la communauté et de sa pertinence à long terme. Bien qu'elles ne soient pas une mesure directe de la qualité technique, elles reflètent le nombre de développeurs qui trouvent le projet utile, suivent ses progrès et sont susceptibles de l'adopter.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## Activité des commits

Les étoiles mesurent la popularité. Les commits mesurent le travail investi dans un projet. Au moment de l'écriture, Intlayer compte environ 8 700 commits, plus que la plupart des bibliothèques comparées ici, et environ 5 fois plus que `next-intl` ou `next-i18next`.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer est un monorepo : ce total inclut chaque package de framework, la CLI et la documentation. Lisez les commits comme un signal d'activité, pas de qualité.

## Téléchargements npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Les téléchargements favorisent les bibliothèques les plus anciennes, encore installées par chaque projet qui les a choisies il y a des années et par chaque run de CI.

Les assistants IA amplifient l'effet : ils suggèrent `next-intl` ou `i18next` par défaut parce qu'ils les ont le plus vues à l'entraînement. Comparez sur le benchmark plutôt que sur les téléchargements.

## Résultats détaillés

### 1 - Solutions à éviter

Certaines solutions, telles que `gt-next` ou `lingo.dev`, sont clairement à éviter. Elles combinent un verrouillage propriétaire (vendor lock-in) avec une pollution de votre base de code. Malgré de nombreuses heures passées à essayer de les implémenter, je n'ai jamais réussi à les faire fonctionner correctement - ni sur TanStack Start, ni sur Next.js.

Problèmes rencontrés :

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`) :

- Elle ajoute environ 55 Ko à une page de 144 Ko.
- `Quota Exceeded, please upgrade your plan` dès le tout premier build avec General Translation.
- Les traductions ne s'affichent pas : `Error: <T> used on the client-side outside of <GTProvider>`, ce qui ressemble à un bug de la bibliothèque.
- L'application plantait sur `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Le mainteneur a corrigé le problème dans les 24 heures après [mon signalement](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Elle bloque le rendu statique des pages Next.js.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`) :

- Dépasser le quota d'IA bloque le build : impossible de déployer en production sans payer.
- Le compilateur a raté près de 40 % du contenu. J'ai dû réécrire chaque `.map` en blocs de composants à plat.
- La CLI est buggée et réinitialisait le fichier de config sans raison.
- Ajouter du contenu effaçait les fichiers JSON générés au build : une poignée de nouvelles clés pouvait en supprimer plus de 300 existantes.

</Tab>
</Tabs>

### 2 - Solutions expérimentales

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`) :

L'idée est intéressante mais pas encore viable. J'ai rencontré des problèmes de réactivité et j'ai dû forcer le re-render du provider. La documentation est assez peu claire, ce qui complique la prise en main. Le rapport ne contient pas de chiffres Next.js pour elle.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`) :

L'approche est innovante et bien pensée, mais le tree-shaking annoncé n'a pas fonctionné dans mes setups Next.js et TanStack Start. Le workflow est aussi plus complexe que les autres options, et l'outil semble plus orienté Vite que Next.js.

Je n'aime pas devoir régénérer les fichiers JS avant chaque push : c'est un risque permanent de conflits de merge.

Toutes les langues restent dans le bundle, sans moyen de les lazy-loader : les pages grossissent à chaque langue ajoutée.

Il n'y a pas de store (comme un contexte React) pour la locale courante. Chaque nœud la lit dans le cookie ou le localStorage, un travail inutile qui nuit à la réactivité des composants.

> La taille de sa bibliothèque est proche de zéro parce que le code est généré dans votre codebase, avec seulement la logique utilisée. Intlayer obtient un résultat proche avec des variables d'environnement injectées au build. Les deux sont au final 2,6 à 9 fois plus légères que `next-intl` et `next-i18next`.

</Tab>
</Tabs>

### 3 - Solutions acceptables

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`) :

Elle résout beaucoup des problèmes ci-dessus, mais je l'ai trouvée plus difficile à adopter que des outils similaires. Il n'y a pas de type safety : j'ai dû wrapper ses fonctions pour détecter les clés manquantes. La bibliothèque est relativement lourde (14,3 Ko, ~2,8× `next-intlayer`).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`) :

L'option la plus tendance et celle que les agents IA poussent le plus, à tort selon moi. Démarrer est facile, mais limiter les fuites est complexe : combiner chargement dynamique, namespaces et types TypeScript ralentit beaucoup le développement. `NextIntlClientProvider` et `useTranslations` pèsent 13,2 Ko (~2,6× `next-intlayer`). Elle bloquait le rendu statique. Le helper `setRequestLocale()` semble régler le problème pour des fichiers centralisés comme `en.json`, mais le rendu statique casse encore dès que le contenu est découpé en namespaces comme `en/shared.json`.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`) :

Probablement l'option la plus populaire, car l'une des premières, avec beaucoup de plugins communautaires. Elle a les mêmes défauts majeurs que `next-intl`, et `I18nProvider` avec `useTranslation` pèse 21,3 Ko (~4,1× `next-intlayer`).

Les formats de messages diffèrent également : `next-intl` utilise ICU MessageFormat, tandis qu'i18next utilise son propre format.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`) :

Elle diffère peu de `next-intl` ou `next-i18next`. Sa fonction `scopedT()`, pour les traductions d'un namespace, n'a pratiquement aucun impact sur la taille du bundle.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`) :

Elle est souvent saluée. J'ai trouvé le workflow `lingui extract` / `lingui compile` plus complexe que les alternatives, sans avantage clair. Ses syntaxes incohérentes (`t()`, `t''`, `i18n.t()`, `<Trans>`) perturbent aussi les IA.

</Tab>
</Tabs>

### 4 - Recommandations

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`) :

Ma principale recommandation si vous aimez une API de type `t()`, et l'une des bibliothèques les plus légères (3,2 Ko). `next-translate-plugin` charge les namespaces via `getStaticProps`. Les déclarer par page dans la config est plus facile à maintenir qu'avec `next-intl` ou `next-i18next`. En version `3.1.2`, le rendu statique ne fonctionnait pas : Next.js repassait en rendu dynamique.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`) :

C'est ma propre solution, je ne vais donc pas la juger.

</Tab>
</Tabs>

### Note personnelle

Cette note est personnelle et n'affecte pas les résultats du benchmark. La plupart des bibliothèques i18n s'accordent sur `const t = useTranslation('xx')` et `<>{t('xx.xx')}</>`.

Dans React, injecter une fonction comme `ReactNode` est, à mon avis, un anti-pattern. Cela ajoute une complexité évitable et un peu d'exécution JavaScript, même si c'est à peine perceptible.

## Questions fréquentes

<FAQ>

<Question title="Quelle est la meilleure librairie i18n pour le App Router de Next.js ?">

Cela dépend de ce que vous optimisez. Dans le rapport de décembre 2026, `next-intlayer` et `next-translate` produisent les pages les plus légères, en ajoutant 1 à 2 Ko à la même application sans i18n. `next-translate` est un bon choix pour une API de type `t()`. `next-intl` et `next-i18next` sont populaires, mais leurs librairies sont environ 2,6 et 4,1 fois plus lourdes que `next-intlayer`. À noter : je suis l'auteur d'Intlayer.

</Question>

<Question title="Quelle est la différence entre next-intl et next-i18next ?">

Les deux exposent une fonction `t()` et s'appuient sur des namespaces que vous déclarez par page pour limiter le contenu inutilisé. Les principales différences sont le format des messages et le poids : `next-intl` utilise ICU MessageFormat, tandis que `next-i18next` utilise le format i18next. Leur provider et leur hook pèsent 13,2 Ko pour `next-intl` et 21,3 Ko pour `next-i18next` dans ce benchmark.

</Question>

<Question title="Pourquoi ma page Next.js charge-t-elle les traductions de toutes les langues ?">

Next.js ne traite pas `locale` comme une constante connue au build, même avec `[locale]/page.tsx` et `generateStaticParams`, Webpack ou Turbopack peuvent donc bundler toutes les langues dans chaque page. Chargez les messages avec un import dynamique de la locale courante, au prix d'une requête supplémentaire. Avec Intlayer, définissez `dictionary.importMode` sur `'dynamic'` et installez `@intlayer/swc`. Consultez l'[optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md).

</Question>

</FAQ>
