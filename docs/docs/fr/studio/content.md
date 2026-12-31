---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "Gérer le contenu dans Intlayer Studio : dictionnaires et traductions"
description: "Créez, modifiez, traduisez, fusionnez et supprimez des dictionnaires dans Intlayer Studio, éditez le contenu sur votre site et organisez-le avec des tags."
keywords:
  - Dictionnaires
  - Traductions
  - Gestion de contenu
  - Éditeur visuel
  - Tags
  - Collections
  - Variantes
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Gérer le contenu dans Intlayer Studio

Le contenu est rangé dans des dictionnaires. Modifiez-les depuis une liste, traduisez-les côte à côte ou éditez-les directement sur votre site.

| Page                                                  | Elle sert à                                             |
| ----------------------------------------------------- | ------------------------------------------------------- |
| [/](https://studio.intlayer.org)                      | Voir l'avancement des traductions et ce qui manque      |
| [/dictionary](https://studio.intlayer.org/dictionary) | Trouver, créer, modifier et supprimer des dictionnaires |
| [/translate](https://studio.intlayer.org/translate)   | Traduire plusieurs dictionnaires sur une même page      |
| [/editor](https://studio.intlayer.org/editor)         | Modifier le contenu sur votre site en cours d'exécution |

Ces quatre pages utilisent l'environnement sélectionné dans la barre supérieure. Vérifiez-le avant de modifier quoi que ce soit.

> Les membres d'un projet peuvent créer et modifier des dictionnaires, mais seuls les admins peuvent les supprimer. Les relecteurs modifient les traductions, pas la langue source. Voir [Membres et rôles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/members.md#roles-de-projet).

## Table des matières

<TOC/>

## Ajouter des dictionnaires

- **Depuis votre code** : lancez [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/push.md).
- **Depuis Studio** : ouvrez [/dictionary](https://studio.intlayer.org/dictionary), cliquez sur **Créer** et saisissez une clé. Votre application lit le dictionnaire avec cette clé.

<StudioView page="dictionary" highlight="create" />

## Réordonner les colonnes d'une liste

Faites glisser l'en-tête d'une colonne vers la gauche ou la droite, ou une ligne du menu **Colonnes** quand la liste en a un. Au clavier, placez le focus sur l'en-tête et appuyez sur `Alt + Shift + ←` ou `→`. Votre navigateur retient l'ordre de chaque liste.

## Importer et exporter une liste

Cliquez sur **Exporter en JSON** dans la barre d'outils d'une liste pour télécharger ses éléments. Choisissez ce que contient le fichier :

| Choix                            | Éléments exportés                                                                                  |
| -------------------------------- | -------------------------------------------------------------------------------------------------- |
| **Toutes les données**           | Tous les éléments, sur toutes les pages de la liste                                                |
| **Filtres de la page**           | Les éléments qui correspondent à la recherche et aux filtres. Affiché quand l'un d'eux est utilisé |
| **Sélection**                    | Les lignes cochées. Affiché quand au moins une ligne est cochée                                    |
| **Limiter le nombre d'éléments** | Au maximum le nombre saisi                                                                         |

**Importer un JSON** lit un fichier exporté depuis la même page. Vérifiez le nombre d'éléments, puis cliquez sur **Importer**. Un élément existant est mis à jour, les autres sont ajoutés, et rien n'est supprimé. À la fin, la fenêtre liste les éléments qui n'ont pas pu être importés.

| Liste                                 | Un élément est mis à jour s'il a le même             | Droit requis pour importer                 |
| ------------------------------------- | ---------------------------------------------------- | ------------------------------------------ |
| Dictionnaires, collections, variantes | ID, ou les mêmes clé, item et variante               | Modifier le contenu, sans limite de langue |
| Tags                                  | Clé                                                  | Modifier les tags                          |
| Glossaire                             | Terme. Les termes de la configuration sont conservés | Modifier le glossaire                      |
| Funnels                               | Nom                                                  | Modifier les analytics                     |
| Enregistrements d'une table           | ID                                                   | Modifier les enregistrements               |

Les tables, les assets, les feature flags et les expériences s'exportent, mais ne s'importent pas. L'export des assets contient leurs informations, pas les fichiers image.

## Modifier un dictionnaire

Cliquez sur un dictionnaire dans [la liste](https://studio.intlayer.org/dictionary), ou ouvrez `/dictionary/<dictionary-key>`. La page comporte ces onglets :

- **Contenu** : les champs et leurs traductions.
- **Détails** : titre, description, tags, emplacement et type.
- **Métadonnées** : des données supplémentaires, comme un slug ou une date.

Modifiez les champs, puis cliquez sur **Enregistrer les modifications**. Survolez le bouton pour relire chaque changement avant d'enregistrer. **Annuler les modifications** revient à la version enregistrée.

Votre site affiche le nouveau contenu au prochain build, ou immédiatement avec [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md).

## Traduire le contenu

- **Un dictionnaire** : dans l'onglet **Contenu**, filtrez sur **Manquants**, puis saisissez les traductions ou utilisez les boutons IA pour remplir une ligne ou une colonne. Relisez les valeurs générées par l'IA avant d'enregistrer.
- **Plusieurs dictionnaires** : ouvrez [/translate](https://studio.intlayer.org/translate), modifiez, puis cliquez sur **Tout enregistrer**.
- **Automatiquement** : activez l'[auto-fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/projects.md#configurer-l'ia-et-l'auto-fill). Le bouton **État de la traduction** apparaît alors dans la barre supérieure et affiche les tâches en cours.

La traduction par IA consomme les [crédits IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/organization.md#suivre-les-credits-ia-et-le-stockage) de votre organisation, sauf si le projet a sa propre clé IA.

<StudioView page="translate" />

## Définir le glossaire

Ouvrez [/glossary](https://studio.intlayer.org/glossary) pour choisir comment l'IA traduit vos noms de produits et vos termes clés. La page est masquée dans la barre latérale tant que vous n'avez pas coché **Glossaire** dans **Sections visibles**.

Cliquez sur **Ajouter un terme**, puis saisissez sa traduction dans chaque langue. Cochez **Ne pas traduire** pour un terme à garder tel quel, comme un nom de marque. **Sens** aide l'IA quand un mot a plusieurs sens.

| Source            | Où le modifier                                                                                                                                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Studio**        | Sur cette page                                                                                                                                                                                                   |
| **Configuration** | Dans [`ai.glossary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#configuration-ai) de `intlayer.config.ts`, puis lancez `npx intlayer config push`. Lecture seule dans Studio |

Si les deux déclarent le même terme, la configuration l'emporte.

- Les **admins** ajoutent, modifient et suppriment des termes.
- Les **membres** ajoutent et modifient des termes. Un membre limité à certaines langues a les droits d'un relecteur sur celles-ci.
- Les **relecteurs** modifient les traductions de leurs langues, sauf la langue source. Ils peuvent aussi ajouter un terme pour ces langues.

> Les termes ajoutés dans Studio s'appliquent aux traductions faites par Intlayer : l'auto-fill, et `intlayer fill` avec votre compte Intlayer. Si vous lancez `fill` avec `@intlayer/ai` et votre propre clé, seul le glossaire de votre configuration s'applique.

Un nouveau terme ne modifie pas les traductions existantes.

## Modifier le contenu sur votre site

Ouvrez [/editor](https://studio.intlayer.org/editor). Studio affiche votre application : faites un appui long sur un texte, ou `Ctrl`/`⌘` + clic, pour modifier son dictionnaire.

La page a besoin de l'URL de l'application dans la [configuration du projet](https://studio.intlayer.org/projects#configuration), et du package `@intlayer/editor` dans votre application. Voir le [guide d'installation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md#installer-les-packages-de-l'editeur-et-d'analytics).

<StudioView page="editor" />

## Supprimer des dictionnaires

- **Un seul** : ouvrez-le et cliquez sur **Supprimer le dictionnaire**, puis maintenez le bouton pour confirmer.
- **Plusieurs** : cochez-les dans [la liste](https://studio.intlayer.org/dictionary), cliquez sur **Supprimer**, puis maintenez le bouton pour confirmer.

Supprimer un dictionnaire dans Studio ne supprime pas le fichier `.content` de votre code.

## Fusionner les doublons

Si deux dictionnaires partagent la même clé, un bouton **Fusionner** apparaît au-dessus de [la liste](https://studio.intlayer.org/dictionary). Choisissez celui à conserver : ses valeurs l'emportent et l'autre est supprimé.

## Organiser avec des tags, des collections et des variantes

| Page                                                  | Elle sert à                                                                                                                                                                |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | Regrouper des dictionnaires et donner des instructions à l'IA, comme un ton                                                                                                |
| [/collection](https://studio.intlayer.org/collection) | Gérer des listes d'éléments partageant une même clé. Voir [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | Gérer plusieurs versions d'un même contenu. Voir [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md)               |

Ces pages peuvent être masquées dans la barre latérale. Voir [Afficher une section masquée](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/navigation.md#afficher-une-section-masquee).

## Téléverser des images

Ouvrez [/assets](https://studio.intlayer.org/assets), cliquez sur **Téléverser une image**, puis sur **Copier l'URL** pour utiliser l'image dans votre contenu.

Utilisez la barre de recherche pour trouver une image par son nom, et **Mode d'affichage** pour passer d'une grille à une liste.

### Afficher une image différente selon la langue

Dans un projet multilingue, **Langues** s'ouvre après chaque téléversement. Pour une image existante, cliquez sur l'icône **Langues** de sa carte. Cliquez sur **Ajouter une image** à côté d'une langue pour définir son image.

Cliquez sur **Voir en grand** sur une image pour parcourir ses versions : d'abord l'image par défaut, puis chaque langue, que vous pouvez remplacer ou retirer à cet endroit.

L'URL que vous utilisez dans votre contenu ne change pas. L'image est choisie dans cet ordre :

1. Le paramètre de recherche `locale` : `https://…/image.png?locale=fr`
2. Le cookie `INTLAYER_LOCALE` du visiteur
3. L'image par défaut

`fr-CA` utilise l'image de `fr` si elle n'en a pas. Si l'URL était déjà utilisée avant que vous ajoutiez une langue, les caches peuvent servir l'ancienne image pendant une heure au maximum.

> Un navigateur n'envoie le cookie qu'au domaine pour lequel il a été défini. Si votre site et l'API Intlayer sont sur des domaines différents (toujours le cas avec la version hébergée), ajoutez `?locale=` à l'URL.

## Questions fréquentes

<FAQ>

<Question title="Pourquoi mon dictionnaire n'est-il pas dans la liste ?">

Vérifiez le projet et l'environnement dans la barre supérieure, puis les filtres de la liste. Si le dictionnaire n'existe que dans votre code, commencez par le push.

</Question>
<Question title="Pourquoi ne puis-je pas modifier ou enregistrer un dictionnaire ?">

Créer et modifier des dictionnaires demande le rôle **Admin** ou **Membre** sur le projet. Les relecteurs ne peuvent modifier que les traductions, pas la langue source, et un membre limité à certaines langues ne modifie que celles-ci. Certains champs sont aussi en lecture seule parce qu'ils viennent de votre code.

</Question>
<Question title="Dois-je utiliser un dictionnaire ou une table de base de données ?">

Utilisez des dictionnaires pour les textes de votre interface, et des [tables](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_database.md#dictionnaire-ou-table-?) pour vos données, comme des produits ou des articles.

</Question>

</FAQ>

## Liens utiles

- [Où tout trouver dans Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/navigation.md)
- [Configuration d'Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/feature_flags.md)
