---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "Outils de localisation logicielle pour les apps JavaScript (2027)"
description: "Les outils de localisation dont une app JavaScript a besoin : bibliothèque i18n, extraction des strings, traduction IA ou automatique, TMS ou CMS, checks CI et audits SEO."
keywords:
  - logiciel de localisation
  - outils de localisation
  - outils de localisation logicielle
  - plateforme de localisation
  - localisation d'application
  - outils i18n
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Outils de localisation logicielle : la stack d'une app JavaScript

« Logiciel de localisation » recouvre des choses très différentes : une bibliothèque React, une commande qui extrait les strings, une plateforme de traduction, une API de traduction automatique, un check en CI. Les listes d'outils de localisation les mélangent souvent, ce qui les rend difficiles à comparer.

Ce guide découpe le travail en six couches, cite les outils courants pour chacune, et présente trois stacks qui fonctionnent pour une app JavaScript. Il ne couvre pas le mobile natif, les jeux ni les documents, où l'outillage est différent.

## Table des matières

<TOC/>

## Les six couches

| Couche               | Rôle                                                           | Outils courants                                                               |
| :------------------- | :------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| 1. Bibliothèque i18n | Afficher le bon texte, les pluriels, les dates et les nombres  | `react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui, Intlayer      |
| 2. Extraction        | Sortir les strings en dur des composants                       | `i18next-cli`, `formatjs extract`, `lingui extract`, `intlayer extract`       |
| 3. Traduction        | Produire les autres locales                                    | Traducteurs, DeepL, Google Traduction, LLM (OpenAI, Anthropic, Mistral)       |
| 4. Gestion           | Permettre de modifier et relire les traductions                | TMS (Crowdin, Lokalise, Phrase, Tolgee, Weblate, Locize), CMS, éditeur visuel |
| 5. Contrôles qualité | Repérer les traductions manquantes ou cassées avant la release | Types, tests de clés manquantes, pseudo-locales, validation ICU               |
| 6. Livraison et SEO  | Servir la bonne locale aux utilisateurs et aux crawlers        | Routage par locale, `hreflang`, sitemaps localisés, audits du bundle          |

La couche 4 attire le plus d'attention, puisque c'est celle qui a des équipes commerciales derrière elle. D'après mon expérience, les bugs en production viennent des couches 1, 5 et 6.

## 1. La bibliothèque i18n

La bibliothèque décide où vit le contenu et quelle part en arrive dans le navigateur. Dans le [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md), la plupart des bibliothèques embarquaient le contenu de toutes les autres pages (environ 90 % du contenu traduit dans le bundle) tant que les namespaces n'étaient pas découpés à la main. Choisissez-la sur ce critère, pas sur le nombre de téléchargements. Le [guide React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_react_i18n_library.md) détaille ce choix.

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)
- [Guide React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_react_i18n_library.md)

## 2. L'extraction

<iframe title="Tout sur l'i18n : le guide complet de l'internationalisation web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Les extracteurs travaillent à trois niveaux. Les extracteurs de clés (`formatjs extract`, `i18next-cli extract`) récupèrent les clés que vous avez déjà entourées d'une fonction et les écrivent dans un catalogue. Les extracteurs de messages (`lingui extract`) utilisent le texte source comme clé : vous entourez le texte d'une macro au lieu d'inventer une clé. Les réécrivains de code trouvent eux-mêmes le texte en dur : `i18next-cli localize` l'entoure de `t()` et connecte le projet à Locize, et le compilateur Intlayer le déplace dans des fichiers de contenu à côté de chaque composant, dans votre repo.

- [Compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)
- [Compilateur ou i18n déclarative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)

## 3. La traduction

Trois sources, souvent combinées :

- Les traducteurs humains, en interne ou via une agence, sont les plus adaptés aux textes marketing et juridiques, et aussi l'option la plus lente et la plus chère.
- La traduction automatique (DeepL, Google Traduction) est rapide et bon marché, mais elle travaille phrase par phrase et ne sait rien de votre produit.
- Les grands modèles de langage acceptent du contexte : le composant, le ton, les termes à conserver. C'est pourquoi beaucoup d'équipes commencent désormais la traduction de l'UI par un brouillon généré par un LLM.

L'endroit où se fait l'appel au modèle compte pour la facture. Dans un TMS, la traduction IA est facturée aux conditions de la plateforme. Depuis votre propre CLI, vous payez directement le fournisseur du modèle.

## 4. La gestion

C'est la couche que l'on appelle « plateforme de localisation ». Deux modèles :

- Un TMS garde une copie de chaque string et la synchronise avec le repo. Adapté quand des traducteurs ou des agences font l'essentiel du travail. Voir [ce que fait un système de gestion des traductions](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/translation_management_system.md).
- Le repo reste la source de vérité, avec un éditeur visuel ou un CMS par-dessus pour les personnes qui n'écrivent pas de code. Adapté quand les développeurs et l'IA font l'essentiel du travail.

- [ce que fait un système de gestion des traductions](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/translation_management_system.md)

## 5. Les contrôles qualité

Les bugs de traduction arrivent en production parce que personne ne les vérifie. Quatre contrôles en attrapent la plupart :

- Des types sur les clés, pour que `t("checkout.totl")` fasse échouer le build.
- Un test de traductions manquantes en CI, pour qu'une locale ne parte pas à moitié traduite.
- La validation des placeholders et des pluriels, pour que `{count}` ne devienne pas `{compte}`.
- Une pseudo-locale, pour repérer les strings en dur et les mises en page qui cassent avec un texte plus long.

- [Détecter les traductions manquantes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/detecting_missing_translations.md)
- [Tester les traductions](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_testing_strategies.md)

## 6. La livraison et le SEO

Une page traduite que les moteurs de recherche ne trouvent pas, ou qui embarque neuf autres langues dans son JavaScript, n'est qu'à moitié terminée. Vérifiez la locale dans l'URL, `<html lang>`, des alternates `hreflang` qui se référencent mutuellement, un sitemap localisé, et la quantité de contenu des autres locales qui finit dans le bundle. Le [scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) fait ces vérifications sur n'importe quelle URL publique, et `npx intlayer scan` les lance depuis la CI.

- [Scanner SEO i18n](https://intlayer.org/i18n-seo-scanner)
- [Commande scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/scan.md)
- [Guide hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/hreflang_guide_multilingual_seo.md)

## Trois stacks qui fonctionnent

<Tabs defaultTab="classic">
  <Tab label="Centrée sur le TMS" value="classic">

Pour un produit avec des traducteurs ou des agences, et plusieurs plateformes.

- Bibliothèque : `react-i18next`, `next-intl` ou `vue-i18n`
- Extraction : l'extracteur de la bibliothèque
- Traduction : des traducteurs dans le TMS, la traduction automatique comme brouillon
- Gestion : Crowdin, Lokalise ou Phrase, synchronisés via leur intégration GitHub
- Contrôles : un script de clés manquantes en CI

Cette stack a fait ses preuves et est bien documentée. Vous payez au mot ou au siège, et le repo et la plateforme peuvent diverger entre deux synchros.

  </Tab>
  <Tab label="Centrée sur le repo" value="repo">

Pour une app JavaScript où les développeurs possèdent les textes et où l'IA écrit le premier jet.

- Bibliothèque et extraction : Intlayer, avec le compilateur ou des fichiers `.content.ts`
- Traduction : `intlayer fill` avec votre propre clé IA ou un modèle local
- Gestion : les pull requests, plus l'éditeur visuel ou le CMS auto-hébergé
- Contrôles : types générés, `intlayer test` et `intlayer scan` en CI

Vous avez une seule source de vérité et pas de facture au mot, mais la stack se limite aux frameworks JavaScript et n'a pas de mémoire de traduction.

  </Tab>
  <Tab label="Hybride" value="hybrid">

Pour une équipe qui a déjà une bibliothèque et un TMS utilisé par le marketing.

- Bibliothèque : gardez l'actuelle, via un adaptateur de compatibilité Intlayer ou le plugin de synchro JSON
- Traduction : `intlayer fill` pour l'app, le TMS pour les pages marketing
- Gestion : le TMS pour les traducteurs, l'éditeur visuel pour les développeurs
- Contrôles : `intlayer test` en CI

Elle réduit la facture au mot sur les strings de l'app sans réécriture.

- [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)
- [Règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md)

  </Tab>

</Tabs>

## Foire aux questions

<FAQ>

<Question title="Qu'est-ce qu'un logiciel de localisation ?">

Un logiciel qui adapte un produit à d'autres langues et régions. Pour une app, cela veut dire une bibliothèque i18n dans le code, plus des outils pour extraire, traduire, relire, tester et livrer le texte. Un système de gestion des traductions est l'un de ces outils, pas toute la stack.

</Question>

<Question title="Existe-t-il un logiciel de localisation gratuit ?">

Oui. Les bibliothèques i18n sont open source. Pour la gestion des traductions, Weblate et Intlayer sont gratuits en auto-hébergement, et la CLI d'Intlayer traduit avec votre propre clé IA. Les TMS hébergés proposent en général une petite offre gratuite.

</Question>

<Question title="L'IA peut-elle remplacer les outils de localisation ?">

L'IA remplace l'essentiel de l'étape de traduction, pas le reste. Il vous faut toujours une bibliothèque pour afficher le texte, des contrôles pour attraper ce que le modèle a raté, et un moyen pour que des personnes relisent et corrigent.

</Question>

</FAQ>

## Pour aller plus loin

- [Qu'est-ce qu'un système de gestion des traductions](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/translation_management_system.md)
- [Comment traduire votre application en plusieurs langues](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_translate_an_app.md)
- [Alternative à Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/crowdin.md)
- [Alternative à Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/Lokalise.md)
- [Alternative à Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/phrase.md)
- [Benchmark des bibliothèques i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)
