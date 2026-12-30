---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "Alternative open source à Lokalise pour les apps JavaScript"
description: "Lokalise facture désormais au mot traité, IA comprise. Intlayer est une alternative open source pour les apps JS : auto-hébergée, vos propres clés IA, contenu typé."
keywords:
  - alternative à lokalise
  - concurrents de lokalise
  - prix lokalise
  - alternative open source à lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Version initiale
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Une alternative open source à Lokalise pour les apps JavaScript

Lokalise s'est fait un nom comme le système de gestion des traductions (TMS) que les développeurs utilisaient sans râler : un éditeur propre, une API solide, un plugin Figma, des mises à jour over-the-air pour les apps mobiles. Pour une équipe produit qui livre du web, de l'iOS et de l'Android à partir d'un seul jeu de clés, il fait toujours bien le travail.

Lokalise facture désormais au mot traité, et la traduction par IA est comptée dedans. Si l'IA produit l'essentiel de vos traductions, vous payez le tarif au mot de votre offre pour un travail qui coûte bien moins cher chez le fournisseur du modèle.

## Table des matières

<TOC/>

## Réponse courte

Gardez Lokalise si :

- vous livrez des apps iOS et Android natives et comptez sur les mises à jour de strings over-the-air ;
- les designers travaillent les textes dans Figma avant que les développeurs écrivent le code ;
- vous voulez une plateforme hébergée, sans infrastructure à gérer.

Regardez Intlayer si :

- votre produit est une app web construite sur React, Next.js, Vue, Nuxt, Svelte, Angular ou un autre framework JavaScript ;
- l'IA fait l'essentiel de la traduction et c'est le quota de mots traités que vous payez ;
- vous voulez un contenu typé dans la codebase, ou vous devez héberger vous-même.

## Comment Lokalise facture aujourd'hui

Les offres Lokalise reposent sur les mots traités, pas sur les clés ni sur les sièges. D'après son centre d'aide, un mot est compté dès qu'une opération crée ou met à jour du contenu dans la langue de base ou une langue cible, que ce soit à la main, par import, par IA ou par traduction automatique. Une clé supprimée puis réimportée est comptée à nouveau.

Offres affichées sur la page de prix de Lokalise le 10 décembre 2026 :

| Offre      | Prix         |
| :--------- | :----------- |
| Explorer   | 149 $/mois   |
| Growth     | 379 $/mois   |
| Advanced   | 1 049 $/mois |
| Enterprise | sur demande  |

Pour une équipe qui traduit d'abord avec l'IA, chaque modification de la source qui relance une passe d'IA recompte les mots, et le prix de la traduction IA suit l'offre plutôt que le coût réel du modèle.

## La même boucle avec Intlayer

<iframe title="Visual Editor + CMS pour votre app web : Intlayer expliqué" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer garde la boucle dans votre repo et votre CI :

- Chaque composant a un fichier `.content.ts` ou JSON avec toutes les locales. Les types sont générés : `tsc` repère une clé manquante et le build repère une locale manquante.
- `npx intlayer fill` n'envoie que les champs nouveaux ou modifiés à votre fournisseur (OpenAI, Anthropic, Mistral, Gemini) ou à un modèle local via Ollama ou LM Studio. Un fichier journal garde la trace de ce qui est déjà traduit, donc un texte inchangé n'est jamais envoyé deux fois.
- Les non-développeurs modifient le texte dans l'éditeur visuel, qui tourne par-dessus votre app et réécrit les changements dans les fichiers de contenu. Le CMS gère le contenu qui doit changer sans déploiement.
- Vous pouvez utiliser le cloud Intlayer, ou héberger vous-même le CMS et l'éditeur avec Docker. La version auto-hébergée est sous Apache-2.0 + Commons Clause, sans limite de sièges, de mots ni de projets.
- `intlayer scan` audite une page déployée : `hreflang`, liens canoniques, `<html lang>` et contenu d'autres locales qui fuit dans le bundle JavaScript, ce qu'un TMS ne vérifie pas.

- [commande fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md)
- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [guide de self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)
- [commande scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/scan.md)

## Côte à côte

|                   | Lokalise                                  | Intlayer                                     |
| :---------------- | :---------------------------------------- | :------------------------------------------- |
| Licence           | Propriétaire                              | MIT (Studio: Apache 2.0 + Commons Clause)    |
| Hébergement       | Cloud Lokalise                            | Auto-hébergé gratuitement, ou cloud Intlayer |
| Facturation       | Mots traités, selon l'offre               | Gratuit en auto-hébergé, facture du modèle   |
| Traduction IA     | Intégrée, comptée en mots traités         | Votre propre clé ou un modèle local          |
| Source de vérité  | Projet Lokalise, synchronisé avec le repo | Le repo, et le CMS en option                 |
| Typage            | Dépend de votre bibliothèque i18n         | Généré à partir du contenu                   |
| Outils de design  | Plugin Figma                              | Aucun                                        |
| Mobile            | SDK iOS et Android, over-the-air          | React Native et Expo uniquement              |
| Plateformes       | Toutes                                    | Frameworks JavaScript uniquement             |
| Audit i18n et SEO | Non                                       | `intlayer scan`, extension Chrome            |

## Les limites d'Intlayer

- Il ne couvre que les frameworks JavaScript : pas d'iOS ni d'Android natif, pas de PHP, Ruby, Python, Java ni .NET.
- Il n'y a pas d'intégration avec les outils de design : un texte écrit dans Figma doit être reporté à la main.
- Il n'y a ni mémoire de traduction ni gestionnaire de glossaire. La terminologie et le ton se mettent dans le prompt `applicationContext`.
- L'auto-hébergement demande du temps d'exploitation. Si vous ne voulez rien opérer, prenez la version cloud ou restez sur un TMS hébergé.

## Foire aux questions

<FAQ>

<Question title="Bibliothèque i18n open source ou TMS : que choisir pour une équipe menée par les développeurs ?">

Pour une équipe où les développeurs écrivent et relisent les textes, une bibliothèque avec la traduction IA dans la CLI l'emporte en général : une seule source de vérité, pas de synchro, et des types sur chaque clé. Un TMS se justifie quand des non-développeurs traduisent l'essentiel du contenu, ou quand le produit couvre des plateformes que la bibliothèque ne gère pas.

</Question>

<Question title="Quels sont les principaux concurrents de Lokalise ?">

TMS hébergés : Crowdin, Phrase, Transifex, Smartling. Open source : Weblate sous GPL, et Tolgee, qui est open core. Pour les apps JavaScript qui traduisent avec l'IA, Intlayer remplace le TMS par une bibliothèque, une CLI et un CMS auto-hébergeable.

</Question>

<Question title="Quelle plateforme de traduction pour une startup sans équipe ops ?">

Une plateforme hébergée. Avec Intlayer, c'est la version cloud, ou la CLI seule : `fill` et `test` tournent dans votre CI existante sans serveur. L'auto-hébergement est gratuit, mais les sauvegardes et les mises à jour sont alors pour vous.

</Question>

<Question title="Peut-on quitter Lokalise sans réécrire ses composants ?">

Oui. Téléchargez vos fichiers depuis Lokalise, puis utilisez l'adaptateur de compatibilité de votre bibliothèque (`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui) ou le plugin de synchro JSON. Vos composants gardent leur API actuelle.

- [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)

</Question>

</FAQ>

## Pour aller plus loin

- [Alternative à Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/crowdin.md)
- [Alternative à Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/phrase.md)
- [Automatiser les traductions en CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_in_ci_cd_pipelines.md)
- [Détecter les traductions manquantes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/detecting_missing_translations.md)
