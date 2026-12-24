---
createdAt: 2026-04-20
updatedAt: 2026-12-23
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

## TL;DR

- **Pages les plus légères** : `next-intlayer` et `next-translate` ajoutent 1 à 2 Ko à l'application sans i18n.
- **La plus tendance** : `next-intl`. Elle est lourde (~2,6× la taille de `next-intlayer`) et complexe à optimiser pour une grande application.
- **Populaire, avec beaucoup de plugins** : `next-i18next`. La bibliothèque est lourde elle aussi (~4,1× `next-intlayer`).
- **À éviter** : `gt-next` et `lingo.dev`, pour de graves problèmes de performance, un vendor lock-in et des bugs qui cassent le build.

![JavaScript téléchargé par page avec 13 setups i18n pour Next.js, en static et en scoped dynamic : de 145,2 Ko avec next-intlayer à 281,4 Ko avec tolgee, contre 144,3 Ko sans i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Table des Matières

<Toc/>

## Benchmark interactif

<I18nBenchmark framework="nextjs" vertical/>

Chiffres du rapport du 5 décembre 2026 : [données complètes](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [code source](https://github.com/intlayer-org/benchmark-i18n).

## Pourquoi l'i18n alourdit les pages

Une page n'a besoin que de son propre texte, dans la langue du visiteur. Deux autres types de texte se retrouvent souvent dans son bundle :

- **Les autres langues** : le contenu de `/fr/about` quand vous ouvrez `/en/about`.
- **Les autres pages** : le contenu de `/en/contact` quand vous ouvrez `/en/about`.

Dans le pire des cas, la page devient presque 2× plus lourde. L'ampleur de la fuite dépend de la stratégie de chargement :

| Stratégie          | Contenu téléchargé                   | Compromis                                                |
| :----------------- | :----------------------------------- | :------------------------------------------------------- |
| **Static**         | Toutes les pages, toutes les langues | Simple, aucune requête en plus, bundle le plus lourd     |
| **Dynamic**        | Toutes les pages, langue courante    | Une requête en plus, adapté à un grand nombre de langues |
| **Scoped static**  | Page courante, toutes les langues    | Contenu découpé par namespace, aucune requête en plus    |
| **Scoped dynamic** | Page courante, langue courante       | Téléchargement le plus léger, une requête en plus        |

![Fuite de contenu théorique pour 10 pages en 10 langues : 30 Ko quand le contenu est scopé et dynamique, 300 Ko avec un seul des deux, 3000 Ko sans aucun](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Découper par langue

Next.js ne traite pas `locale` comme une constante au build, même avec `[locale]/page.tsx` et `generateStaticParams`. Webpack et Turbopack peuvent donc mettre toutes les langues dans chaque page. Un import dynamique l'évite :

```ts
const messages = await import(`./locales/${locale}.json`);
```

Next.js émet alors un fichier JS par langue, que le navigateur récupère avec une requête HTTP supplémentaire. `Tolgee` (`fetch()` sur des fichiers JSON dans `/public`) et `next-translate` (`getStaticProps`) coûtent aussi une requête de plus.

### Découper par page

Avec `t('my-object.my-key')`, la bibliothèque a en général besoin du JSON entier pour trouver la clé, et le contenu inutilisé part avec. Les bibliothèques ont trois réponses :

| Approche                                                                                               | Bibliothèques                                                                 |
| :----------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| Vous déclarez les namespaces que chaque page charge                                                    | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Chaque clé devient une fonction avant le build, le bundler peut donc retirer celles qui ne servent pas | `Paraglide`                                                                   |
| Le build remplace `useIntlayer('my-key')` par son contenu                                              | `Intlayer`                                                                    |

## Avis sur les bibliothèques

Ce sont mes opinions après avoir intégré chaque bibliothèque, dans la version indiquée en titre. Les tailles viennent du dernier rapport.

### Solutions à éviter

Les deux combinent vendor lock-in et pollution de votre codebase. Après de nombreuses heures, je n'ai jamais réussi à les faire fonctionner sur Next.js ou TanStack Start.

#### gt-next (11.1.24)

- Elle ajoute environ 55 Ko à une page de 144 Ko.
- `Quota Exceeded, please upgrade your plan` dès le tout premier build.
- Les traductions ne s'affichent pas : `Error: <T> used on the client-side outside of <GTProvider>`, ce qui ressemble à un bug de la bibliothèque.
- L'application plantait sur `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Le mainteneur a corrigé le problème dans les 24 heures après [mon signalement](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Elle bloque le rendu statique des pages Next.js.

#### @lingo.dev/compiler (0.4.12)

- Dépasser le quota d'IA bloque le build : impossible de déployer en production sans payer.
- Le compilateur a raté près de 40 % du contenu. J'ai dû réécrire chaque `.map` en blocs de composants à plat.
- La CLI est buggée et réinitialisait le fichier de config sans raison.
- Ajouter du contenu effaçait les fichiers JSON générés au build : une poignée de nouvelles clés pouvait en supprimer plus de 300 existantes.

### Solutions expérimentales

#### wuchale (0.26.6)

L'idée est intéressante mais pas encore viable. J'ai rencontré des problèmes de réactivité et j'ai dû forcer le re-render du provider. La documentation est assez peu claire, ce qui complique la prise en main.

#### @inlang/paraglide-js (2.15.1)

L'approche est innovante et bien pensée, mais le tree-shaking annoncé n'a pas fonctionné dans mes setups Next.js et TanStack Start. Le workflow est aussi plus complexe que les autres options, et l'outil semble plus orienté Vite que Next.js.

- Toutes les langues restent dans le bundle, sans moyen de les lazy-loader : les pages grossissent à chaque langue ajoutée.
- Il n'y a pas de store (comme un contexte React) pour la locale courante. Chaque nœud la lit dans le cookie ou le localStorage, un travail inutile qui nuit à la réactivité des composants.
- Je n'aime pas devoir régénérer les fichiers JS avant chaque push : c'est un risque permanent de conflits de merge.

La taille de sa bibliothèque est proche de zéro parce que le code est généré dans votre codebase, avec seulement la logique utilisée. Intlayer obtient un résultat proche avec des variables d'environnement injectées au build. Les deux sont au final 2,6 à 9 fois plus légères que `next-intl` et `next-i18next`. Voir [Intlayer est-il plus léger que Paraglide ?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/is_intlayer_lighter_than_paraglide.md)

### Solutions acceptables

#### @tolgee/react (7.2.0)

Elle résout beaucoup des problèmes ci-dessus, mais je l'ai trouvée plus difficile à adopter que des outils similaires. Il n'y a pas de type safety : j'ai dû wrapper ses fonctions pour détecter les clés manquantes. La bibliothèque est relativement lourde (14,3 Ko, ~2,8× `next-intlayer`).

#### next-intl (4.14.2)

L'option la plus tendance et celle que les agents IA poussent le plus, à tort selon moi. Démarrer est facile, mais limiter les fuites est complexe : combiner chargement dynamique, namespaces et types TypeScript ralentit beaucoup le développement. `NextIntlClientProvider` et `useTranslations` pèsent 13,2 Ko (~2,6× `next-intlayer`).

Elle bloquait le rendu statique. Le helper `setRequestLocale()` semble régler le problème pour des fichiers centralisés comme `en.json`, mais le rendu statique casse encore dès que le contenu est découpé en namespaces comme `en/shared.json`.

#### next-i18next (16.3.0)

Probablement l'option la plus populaire, car l'une des premières, avec beaucoup de plugins communautaires. Elle a les mêmes défauts majeurs que `next-intl`, et `I18nProvider` avec `useTranslation` pèse 21,3 Ko (~4,1× `next-intlayer`). Elle utilise son propre format de message, alors que `next-intl` utilise ICU MessageFormat.

#### next-international (1.3.1)

Elle diffère peu de `next-intl` ou `next-i18next`. Sa fonction `scopedT()`, pour les traductions d'un namespace, n'a pratiquement aucun impact sur la taille du bundle.

#### @lingui/core (6.6.0)

Elle est souvent saluée. J'ai trouvé le workflow `lingui extract` / `lingui compile` plus complexe que les alternatives, sans avantage clair. Ses syntaxes incohérentes (`t()`, `t''`, `i18n.t()`, `<Trans>`) perturbent aussi les IA.

### Recommandations

#### next-translate (3.2.0)

Ma principale recommandation si vous aimez une API de type `t()`, et l'une des bibliothèques les plus légères (3,2 Ko). `next-translate-plugin` charge les namespaces via `getStaticProps`. Les déclarer par page dans la config est plus facile à maintenir qu'avec `next-intl` ou `next-i18next`.

En version `3.1.2`, le rendu statique ne fonctionnait pas : Next.js repassait en rendu dynamique.

#### next-intlayer (9.5.10)

C'est ma propre solution, je ne vais donc pas la juger.

### Note personnelle sur t()

La plupart des bibliothèques i18n s'accordent sur `const t = useTranslation('xx')` et `<>{t('xx.xx')}</>`. Dans React, injecter une fonction comme `ReactNode` est, à mon avis, un anti-pattern. Cela ajoute une complexité évitable et un peu d'exécution JavaScript, même si c'est à peine perceptible.

## Popularité et activité

### Stars GitHub

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Commits

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer est un monorepo : son total inclut les packages de tous les frameworks, la CLI et la doc.

### Téléchargements npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Les téléchargements favorisent les bibliothèques les plus anciennes, encore installées par chaque projet qui les a choisies il y a des années et par chaque run de CI. Les assistants IA amplifient l'effet : ils suggèrent `next-intl` ou `i18next` par défaut parce qu'ils les ont le plus vues à l'entraînement. Comparez sur le benchmark plutôt que sur les téléchargements.

## Méthodologie

L'application tourne sur Next.js `16.5.0` avec l'App Router. Chaque page a été ouverte dans un vrai navigateur, et les tailles sont en gzip. La taille de la bibliothèque est le coût du provider et des hooks dans un composant vide, avant toute traduction.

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

`wuchale` est évaluée plus haut mais n'a pas de chiffres Next.js dans le rapport. Un temps d'hydratation manquant signifie que la bibliothèque n'a pas donné de valeur fiable.

## Tester votre application

Le [scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuit vérifie ces problèmes sur vos propres pages.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

Autres benchmarks : [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/svelte.md). Pour savoir d'où viennent ces bibliothèques, lisez [l'histoire de l'i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md).
