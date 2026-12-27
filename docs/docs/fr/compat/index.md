---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Adaptateurs de compatibilité Intlayer pour vos bibliothèques i18n"
description: "Migrez votre solution i18n existante vers Intlayer sans friction en utilisant des adaptateurs de compatibilité."
keywords:
  - compat
  - migration
  - internationalization
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Adaptateurs Intlayer Compat

Intlayer fournit des **adaptateurs de compatibilité** pour les bibliothèques i18n les plus populaires : vous migrez une grande application sans la réécrire.

Ces packages d'adaptateurs exposent la **même API publique exacte** que vos bibliothèques i18n existantes, mais délèguent tout le travail de traduction à Intlayer lors de l'exécution.

## Fonctionnement

Lorsque vous utilisez un adaptateur de compatibilité, vous n'avez pas besoin de réécrire les imports de votre application ou de modifier la façon dont vous utilisez vos hooks et composants de traduction. À la place, les plugins bundler d'Intlayer aliasent automatiquement vos imports existants vers les packages de compatibilité Intlayer.

Par exemple, un développeur remplace `import { useTranslation } from 'react-i18next'` par `import { useTranslation } from '@intlayer/react-i18next'` (fait automatiquement via le plugin bundler), et l'application continue de fonctionner avec les traductions servies par les dictionnaires Intlayer. Les clés sont aussi typées d'après vos dictionnaires Intlayer quand vous importez depuis le package `@intlayer/*` : TypeScript ne suit pas l'alias du bundler.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## Adaptateurs de compatibilité disponibles

Choisissez votre librairie existante ci-dessous pour voir comment migrer sans friction :

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/lingui.md)

Les guides pas à pas sont listés dans la [vue d'ensemble de la migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration.md).

## Questions fréquentes

<FAQ>

<Question title="Les adaptateurs de compatibilité Intlayer ne fonctionnent-ils qu'avec Vite ?">

Non. `next-intl` et `next-i18next` fournissent un plugin Next.js, `@nuxtjs/i18n` est remplacé par un module Nuxt, et `ngx-translate` dispose d'un plugin esbuild pour l'Angular CLI en plus de son plugin Vite. Ailleurs, vous pouvez renommer les imports vers le package `@intlayer/*` et ajouter le plugin Intlayer de votre bundler, comme décrit dans les [guides de migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration.md). Avec Astro, `astro-intlayer/compat` exporte une intégration par adaptateur.

</Question>

<Question title="Quelle est la différence entre un adaptateur de compatibilité et une migration complète vers Intlayer ?">

Un adaptateur de compatibilité conserve vos appels actuels, comme `t()` ou `<FormattedMessage>`, et les sert depuis les dictionnaires Intlayer. Une migration complète remplace ces appels par `useIntlayer` et déplace le contenu dans des fichiers `.content.ts` à côté de vos composants. Vous pouvez commencer par l'adaptateur et convertir un composant à la fois.

</Question>

<Question title="Dois-je convertir mes fichiers de traduction JSON pour utiliser un adaptateur de compatibilité ?">

Non. Une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) indique à Intlayer vos fichiers de messages existants et déclare leur `format` : `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` ou `po`. Intlayer les compile en dictionnaires au build, vos traducteurs peuvent donc continuer à travailler dans les mêmes fichiers.

</Question>

</FAQ>
