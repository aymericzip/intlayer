---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "Qu'est-ce qu'un système de gestion des traductions (TMS) ? Guide 2027"
description: "Ce que fait un système de gestion des traductions, comment les TMS facturent, lesquels sont open source, et quand une équipe dev qui traduit avec l'IA peut s'en passer."
keywords:
  - système de gestion des traductions
  - TMS
  - qu'est-ce qu'un TMS
  - système de gestion des traductions open source
  - logiciel de gestion des traductions
  - TMS gratuit
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# Qu'est-ce qu'un système de gestion des traductions, et en avez-vous encore besoin ?

Un système de gestion des traductions (TMS, pour translation management system) est un logiciel qui stocke le texte d'un produit dans toutes les langues, l'envoie à des traducteurs ou à la traduction automatique, et renvoie les fichiers traduits au produit. Il se place entre le code, où les strings sont utilisées, et les personnes qui les traduisent.

Pendant vingt ans, cette couche intermédiaire était nécessaire : les traducteurs ne pouvaient pas travailler dans un dépôt Git, et la traduction était assez lente et chère pour justifier un workflow. Les grands modèles de langage ont depuis rendu la traduction rapide et bon marché, ce qui retire une bonne partie de la raison d'être de ce workflow. Ci-dessous : ce que fait un TMS aujourd'hui, comment il est facturé, lesquels sont open source, et quand une équipe de développement peut s'en passer.

## Table des matières

<TOC/>

## Ce que fait un TMS

La plupart des TMS couvrent les mêmes tâches :

- Synchro avec le code : une CLI ou une intégration Git pousse les strings sources vers la plateforme et récupère les traductions sous forme de fichiers ou de pull requests.
- Un éditeur pour les traducteurs : une string à la fois, avec la source, des commentaires, des captures d'écran ou un aperçu en direct de la page.
- Mémoire de traduction et glossaire : les phrases déjà traduites sont réutilisées, et les termes validés sont imposés.
- Traduction automatique et IA : un premier jet issu de DeepL, de Google ou d'un grand modèle de langage.
- Workflow : attribuer des langues, relire, valider, suivre l'avancement par locale.
- Contrôles qualité : placeholders manquants, limites de longueur, termes incohérents.
- Livraison : des fichiers dans le repo, ou des mises à jour over-the-air via un CDN pour les apps mobiles.

## Comment les TMS facturent

Trois compteurs, souvent combinés :

| Compteur        | Ce qui est compté                                                        | Exemple                                                           |
| :-------------- | :----------------------------------------------------------------------- | :---------------------------------------------------------------- |
| Hosted words    | Mots sources multipliés par les langues cibles, tant qu'ils sont stockés | Crowdin : 500 mots en 10 langues consomment 5 000 hosted words    |
| Processed words | Chaque mot créé ou modifié, par une personne, un import ou l'IA          | Lokalise : une passe d'IA sur un texte modifié est recomptée      |
| Sièges          | Les personnes qui ont accès, parfois selon leur rôle                     | Sièges développeur, traducteur et relecteur à des prix différents |

En plus de la plateforme, certains éditeurs vendent de la traduction humaine au mot. Phrase affiche de la traduction professionnelle à partir de 0,06 US$ par mot.

Pour comparer les prix, projetez-les sur votre propre croissance : les hosted words augmentent à chaque nouvelle locale, les processed words à chaque modification (y compris par l'IA), et les sièges avec l'équipe.

## Le paysage des TMS

Prix relevés sur la page de prix de chaque éditeur le 10 décembre 2026.

| TMS      | Licence                                    | Auto-hébergement         | Base de facturation                               |
| :------- | :----------------------------------------- | :----------------------- | :------------------------------------------------ |
| Crowdin  | Propriétaire                               | Non                      | Hosted words, Pro dès 75 $/mois (annuel)          |
| Lokalise | Propriétaire                               | Non                      | Processed words, dès 149 $/mois                   |
| Phrase   | Propriétaire                               | Non                      | Offres plateforme, plus traduction au mot         |
| Locize   | Propriétaire, conçu par l'équipe i18next   | Non                      | Mots et langues, offre gratuite puis dès 7 $/mois |
| Tolgee   | Open core : Apache-2.0 plus une licence EE | Oui                      | Cloud dès 59 €/mois (annuel), clé de licence EE   |
| Weblate  | GPL-3.0                                    | Oui                      | Auto-hébergé gratuit, hébergement payant          |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause)  | Oui, sans limite d'usage | Auto-hébergé gratuit, offres cloud                |

Plusieurs éditeurs de TMS financent aussi des bibliothèques i18n. Le README d'i18next présente Locize comme le service officiel de ses créateurs. Crowdin a sponsorisé `next-intl`, Lingui et `vue-i18n`. Paraglide a rejoint General Translation en novembre 2026. Une bibliothèque financée par une plateforme facturée au mot a peu de raisons de rendre la traduction gratuite dans votre repo.

## Les TMS open source

Si vous devez être propriétaire de la plateforme, regardez ces trois-là :

- Weblate est entièrement open source sous GPL et lit la plupart des formats de fichiers. C'est l'équivalent open source le plus proche d'un TMS hébergé classique, mémoire de traduction comprise.
- Tolgee est open core. L'essentiel du code est sous Apache-2.0, mais les binaires officiels incluent des modules enterprise sous une licence distincte, débloqués par une clé.
- Intlayer est sous MIT (Studio: Apache 2.0 + Commons Clause) de bout en bout : bibliothèque, CLI, éditeur visuel, backend du CMS et dashboard. En mode auto-hébergé, le backend n'a aucune limite de sièges, de mots ni de projets, et l'IA tourne sur votre propre fournisseur. Il ne vise que les frameworks JavaScript, et n'a pas de mémoire de traduction.

- [Guide de self-hosting d'Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

## Avez-vous encore besoin d'un TMS ?

<iframe title="Tout sur l'i18n : le guide complet de l'internationalisation web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Un TMS suppose un catalogue central par locale, modifié en dehors du code par des personnes qui n'utilisent pas Git. Quand c'est le cas, c'est le bon outil.

Vous en avez probablement besoin si :

- des traducteurs ou des agences font l'essentiel du travail, et ont besoin de mémoire de traduction et de glossaires ;
- le produit couvre plusieurs plateformes : web, iOS et Android natifs, e-mails backend, documents ;
- une validation juridique ou de marque doit approuver chaque string avant la release.

Vous pouvez probablement vous en passer si :

- les développeurs écrivent les textes et relisent les traductions dans les pull requests ;
- un modèle d'IA produit le premier jet de chaque locale ;
- l'app est construite avec un seul framework JavaScript.

Dans ce second cas, les tâches du TMS passent dans le repo. Le contenu vit à côté du composant, la CLI remplit les locales manquantes avec votre propre clé IA, la CI échoue sur une traduction manquante, et un éditeur visuel ou un CMS couvre les personnes qui n'écrivent pas de code. C'est autour de ce fonctionnement qu'est construit le [TMS d'Intlayer](https://intlayer.org/tms).

- [TMS d'Intlayer](https://intlayer.org/tms)
- [Automatiser les traductions en CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_in_ci_cd_pipelines.md)
- [i18n par composant ou centralisée](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md)

## Foire aux questions

<FAQ>

<Question title="Quelle différence entre un TMS et un outil de TAO ?">

Un outil de TAO (traduction assistée par ordinateur, ou CAT tool) est l'éditeur dans lequel travaille le traducteur, avec mémoire de traduction et suggestions de termes. Un TMS gère tout le flux autour : projets, fichiers, personnes, échéances et livraison. La plupart des TMS modernes intègrent un éditeur de TAO.

</Question>

<Question title="Quelle différence entre un TMS et un CMS ?">

Un CMS gère du contenu : pages, articles, données produit, en général d'abord dans une seule langue. Un TMS gère la traduction d'un contenu qui vit ailleurs. Les CMS headless avec localisation intégrée, comme le CMS d'Intlayer, brouillent la frontière pour le contenu d'une app.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Question>

<Question title="Existe-t-il un système de gestion des traductions gratuit ?">

Weblate et Intlayer sont gratuits en auto-hébergement, sans limite d'usage. La version auto-hébergée de Tolgee est gratuite pour la partie Apache-2.0. Crowdin est gratuit pour les projets open source publics, et plusieurs TMS hébergés proposent une petite offre gratuite.

</Question>

<Question title="Quel TMS choisir quand on est développeur ?">

Cela dépend de qui traduit. Si ce sont des traducteurs, prenez le TMS qui a la meilleure intégration Git pour votre stack et un compteur adapté à votre rythme de release. Si ce sont les développeurs et l'IA, une bibliothèque avec la traduction IA dans la CLI supprime complètement l'étape de synchro. Les [pages d'alternatives](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/crowdin.md) comparent les principales options.

- [pages d'alternatives](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## Pour aller plus loin

- [Alternative à Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/crowdin.md)
- [Alternative à Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/Lokalise.md)
- [Alternative à Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/phrase.md)
- [Outils de localisation logicielle pour les apps JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/software_localization_tools.md)
- [Qu'est-ce que l'internationalisation](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/what_is_internationalization.md)
