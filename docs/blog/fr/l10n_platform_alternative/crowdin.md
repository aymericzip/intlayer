---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Alternative open source à Crowdin pour les apps JavaScript"
description: "Vous cherchez une alternative moins chère à Crowdin ? Intlayer est open source, auto-hébergeable gratuitement et traduit avec vos propres clés IA."
keywords:
  - alternative crowdin
  - alternatives à crowdin
  - alternative open source crowdin
  - prix crowdin
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Version initiale
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Une alternative open source à Crowdin pour les apps JavaScript

Crowdin est un TMS (translation management system) mature. Il lit presque tous les formats de fichiers, réunit une large communauté de traducteurs et reste gratuit pour les projets open source publics. Si vous localisez une app mobile, un backend PHP et un centre d'aide au même endroit, il est difficile à remplacer.

Cette page traite un cas plus précis : une app JavaScript ou TypeScript dont la plupart des traductions sont désormais produites par un modèle d'IA, puis relues par les développeurs. Dans ce cas, un TMS hébergé ajoute une étape de synchronisation, une facture au mot et une deuxième copie de votre contenu à côté du code.

## Table des matières

<TOC/>

## Réponse courte

Gardez Crowdin si :

- vous traduisez aussi du contenu hors JavaScript : XML Android, strings iOS, PHP, documents Office ;
- des traducteurs bénévoles ou d'agence travaillent chaque jour dans l'éditeur de Crowdin ;
- votre projet est public et open source, et le plan Free le couvre.

Regardez Intlayer si :

- votre app tourne sur React, Next.js, Vue, Nuxt, Svelte, Angular, Solid ou un autre framework JavaScript ;
- l'IA fait l'essentiel de la traduction, et vous préférez payer le fournisseur du modèle plutôt qu'une plateforme au mot ;
- vous devez vous auto-héberger, ou voulez un contenu typé et relu dans la codebase.

## Combien coûte Crowdin

Crowdin facture en hosted words : les mots de vos fichiers source multipliés par le nombre de langues cibles. Un fichier de 500 mots dans un projet à 10 langues cibles consomme 5 000 hosted words.

Plans affichés sur la page de tarifs de Crowdin le 10 décembre 2026 :

| Plan     | Prix (facturation annuelle) | Hosted words                             |
| :------- | :-------------------------- | :--------------------------------------- |
| Free     | 0 $                         | 40 000, un projet privé, projets publics |
| Pro      | à partir de 75 $/mois       | 80 000                                   |
| Team     | à partir de 450 $/mois      | 500 000                                  |
| Business | sur devis                   | sur mesure                               |

Une app de 8 000 mots source en 10 langues remplit déjà le plan Pro, et chaque nouvelle locale ajoute à nouveau toute la source.

## Crowdin et les bibliothèques i18n

Crowdin finance une bonne partie de l'écosystème i18n JavaScript :

- `next-intl` affichait Crowdin comme partenaire dans son README jusqu'à la version 4.15 ;
- le README de Lingui porte un logo partenaire Crowdin, et son deuxième committer le plus actif est engineering lead chez Crowdin ;
- Crowdin sponsorise le mainteneur de `vue-i18n` sur GitHub.

Crowdin n'a pas racheté ces projets, et ils restent sous licence MIT. Ce financement les maintient en vie, et il oriente aussi leur roadmap. Crowdin gagne de l'argent sur les mots stockés et traités sur sa plateforme : une bibliothèque qui traduirait votre app gratuitement, dans votre repo, avec votre propre modèle, ferait concurrence à son produit principal.

Intlayer ne vend rien au mot. La commande `fill` appelle le modèle avec votre propre clé, et le CMS auto-hébergé est le même code que la version cloud, sans limite.

## Ce qu'Intlayer fait autrement

<iframe title="Visual Editor + CMS pour votre app web : Intlayer expliqué" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer est né comme bibliothèque i18n, puis un CMS s'est construit autour. Les éléments qui remplacent un TMS :

- Chaque composant déclare son contenu dans un fichier `.content.ts` ou JSON placé à côté de lui. Les types sont générés à partir de ce contenu : une locale manquante fait échouer le build, et il n'y a aucun projet distant à synchroniser.
- `npx intlayer fill` traduit les champs nouveaux ou modifiés avec votre propre clé OpenAI, Anthropic, Mistral ou Gemini, ou avec un modèle local via Ollama ou LM Studio. Vous payez directement le fournisseur.
- Le CMS et le visual editor sont livrés en images Docker, soit un conteneur tout-en-un, soit une stack Compose. Tout est sous Apache-2.0 + Commons Clause, sans limite de sièges, de mots ou de projets.
- Dans le visual editor, vous cliquez sur un texte de votre app en cours d'exécution et vous le modifiez. Le changement est réécrit dans le bon fichier de contenu et passe par votre relecture habituelle.
- En CI, `intlayer test` liste les traductions manquantes, et `intlayer scan` audite une page déployée : `hreflang`, liens canoniques, `<html lang>`, et quantité de contenu d'autres locales embarquée dans le JavaScript.
- Les adaptateurs de compatibilité conservent les API de `next-intl`, `vue-i18n`, Lingui, `react-i18next` et `react-intl`, et vos fichiers JSON ou PO restent où ils sont.

- [guide d'auto-hébergement](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [commande scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/scan.md)
- [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)

## Côte à côte

|                     | Crowdin                                               | Intlayer                                     |
| :------------------ | :---------------------------------------------------- | :------------------------------------------- |
| Licence             | Plateforme propriétaire, CLI et SDK open source       | MIT (Studio: Apache 2.0 + Commons Clause)    |
| Hébergement         | Cloud Crowdin                                         | Auto-hébergé gratuitement, ou cloud Intlayer |
| Facturation         | Hosted words, selon le plan                           | Gratuit en auto-hébergé, facture du modèle   |
| Traduction IA       | Intégrée, selon les plans Crowdin                     | Votre propre clé ou un modèle local          |
| Source de vérité    | Projet Crowdin, synchronisé avec le repo              | Le repo, et en option le CMS                 |
| Typage              | Dépend de votre bibliothèque i18n                     | Généré à partir du contenu                   |
| Édition en contexte | Oui                                                   | Oui, réécrit les fichiers de contenu         |
| Formats de fichiers | Des dizaines : JSON, XLIFF, PO, Android, iOS, Office… | JSON, PO, `.content.ts`, Markdown            |
| Plateformes         | Toutes                                                | Frameworks JavaScript uniquement             |
| Traducteurs humains | Marketplace de prestataires et communauté             | Vos propres relecteurs                       |
| Audit i18n et SEO   | Non                                                   | `intlayer scan`, extension Chrome            |

## Les limites d'Intlayer

- Il ne couvre que les frameworks JavaScript. Pas de support pour PHP, Ruby, Python, Java, .NET, iOS natif ou Android natif. React Native et Expo sont supportés.
- Pas de mémoire de traduction, de gestionnaire de glossaire ni de marketplace de prestataires. La terminologie et le ton se définissent dans le prompt `applicationContext` de la configuration IA.
- L'auto-hébergement ne coûte rien en licence, mais les sauvegardes, les mises à jour, le serveur mail et la facture du modèle sont à votre charge.
- L'écosystème est plus petit. Crowdin a des années d'intégrations avec des outils de design, des centres d'aide et des agences de traduction.

## Quitter Crowdin

<Steps>
<Step number={1} title="Téléchargez vos traductions une dernière fois">

Lancez `crowdin download` pour que votre repo contienne la dernière version de chaque locale.

</Step>
<Step number={2} title="Gardez votre bibliothèque actuelle">

Installez l'adaptateur de compatibilité de votre bibliothèque, ou le plugin de synchronisation JSON ou PO. Les composants et les fichiers de messages restent tels quels.

- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)
- [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md)

</Step>
<Step number={3} title="Traduisez depuis votre machine, puis depuis la CI">

Ajoutez un fournisseur d'IA dans `intlayer.config.ts`, lancez `npx intlayer fill` et relisez le diff. Lancez ensuite la même commande en CI sur chaque pull request.

- [guide CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md)

</Step>
<Step number={4} title="Donnez un éditeur aux non-développeurs, s'ils en ont besoin">

Lancez le visual editor pour le contenu géré par les développeurs, ou auto-hébergez le CMS pour le contenu géré par une équipe marketing.

</Step>
</Steps>

<iframe title="Comment automatiser vos traductions JSON next-intl avec Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Foire aux questions

<FAQ>

<Question title="Crowdin est-il open source ?">

Non. La plateforme est propriétaire. Sa CLI et plusieurs SDK sont open source sur GitHub, et les projets open source publics peuvent utiliser la plateforme gratuitement.

</Question>

<Question title="Existe-t-il une alternative gratuite à Crowdin ?">

Pour les apps JavaScript, Intlayer auto-hébergé est gratuit et sans limite d'usage : vous ne payez que votre fournisseur d'IA. Pour tous les formats de fichiers, Weblate est un TMS entièrement open source sous GPL, plus proche du fonctionnement de Crowdin. Tolgee est open core : l'essentiel du code est sous Apache-2.0, et les fonctionnalités entreprise demandent une clé de licence.

</Question>

<Question title="Existe-t-il une alternative moins chère à Crowdin qui utilise l'IA plutôt que des traducteurs humains ?">

Oui. Avec Intlayer, l'appel à l'IA part directement de votre machine ou de votre CI vers votre fournisseur : une traduction coûte ce que le modèle facture pour les tokens, sans marge au mot.

</Question>

<Question title="Crowdin ou Lokalise ?">

Les deux sont des TMS hébergés facturés au mot, avec un compteur différent. Crowdin compte les hosted words, c'est-à-dire les mots stockés multipliés par les langues cibles. Lokalise compte les processed words, chaque mot créé ou modifié, y compris par l'IA ou la traduction automatique. Un contenu stable favorise le modèle de Lokalise ; des mises à jour fréquentes favorisent celui de Crowdin. Voir l'[alternative à Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/Lokalise.md).

- [alternative à Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="Puis-je garder next-intl, Lingui ou vue-i18n ?">

Oui. Les adaptateurs de compatibilité conservent leur API : vous pouvez adopter la CLI, l'éditeur et le CMS d'abord, et migrer les composants plus tard si vous le souhaitez.

</Question>

</FAQ>

## Pour aller plus loin

- [Alternative à Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/phrase.md)
- [Alternative à Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/Lokalise.md)
- [Automatiser les traductions en CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Meilleure bibliothèque i18n pour React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_react_i18n_library.md)
