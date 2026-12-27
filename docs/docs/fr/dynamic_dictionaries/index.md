---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "Dictionnaires dynamiques : collections et variantes"
description: Vue d'ensemble des fonctionnalités de dictionnaires dynamiques d'Intlayer, collections et variantes, pour créer du contenu i18n flexible et piloté à l'exécution.
keywords:
  - Dictionnaires dynamiques
  - Collections
  - Variantes
  - Intlayer
  - Internationalisation
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "Ajout de l'optimisation du build et du comportement de chargement"
  - version: 9.1.0
    date: 2026-06-26
    changes: "Fusion des enregistrements dynamiques dans les variantes, `variant` accepte désormais une chaîne ou un objet"
  - version: 9.0.0
    date: 2026-06-12
    changes: "Sortie de la fonctionnalité des dictionnaires dynamiques"
author: aymericzip
---

# Dictionnaires dynamiques

Deux champs de métadonnées de premier niveau permettent à une clé de contenir plus d'un dictionnaire statique. Déclarez-les dans le fichier de contenu, sans fonction enveloppe.

| Fonctionnalité                                                                                                   | Champ de métadonnées                    | Sélecteur dans `useIntlayer`                    |
| ---------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------- |
| [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/collections.md) | `item: N`                               | `{ item: N }`                                   |
| [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md)      | `variant: "name"` _ou_ `variant: { … }` | `{ variant: "name" }` _ou_ `{ variant: { … } }` |

Les deux se combinent avec l'argument de locale et permettent le chargement différé via `importMode`.

## Quand utiliser quoi

- **Collections**: liste ordonnée d'éléments gérés dans des fichiers séparés (entrées de FAQ, articles de blog, produits).
- **Variantes**: alternatives de contenu nommées ou structurées :
  - une variante **chaîne** pour les tests A/B, les bannières saisonnières ou les feature flags ;
  - une variante **objet** pour les enregistrements de Studio, le contenu propre à un utilisateur ou tout contenu adressé par un ensemble de champs (les anciens « enregistrements dynamiques »).

> L'ancien champ `meta`, pour le contenu indexé par enregistrement, fait désormais partie de `variant` : passez un **objet** à `variant`.

## Désambiguïsation du sélecteur

Une clé peut déclarer les deux (par ex. une collection dont chaque élément a une variante). Ordre de résolution :

```
variant → item
```

Ainsi `{ variant: "promo" }` sur une clé variante × item renvoie tous les éléments promo sous forme de tableau, et ajouter `{ item: 2 }` réduit le résultat à une seule entrée.

## Questions fréquentes

<FAQ>

<Question title="Plusieurs fichiers de contenu peuvent-ils partager la même clé de dictionnaire ?">

Oui. Les fichiers simples ayant la même `key` sont fusionnés en un seul dictionnaire, et `priority` décide quelle valeur l'emporte en cas de conflit. Ajouter `item` ou `variant` garde au contraire les fichiers séparés : `item` construit une liste que vous lisez en entier ou une entrée à la fois, et `variant` fournit des alternatives dont une seule est sélectionnée.

</Question>

<Question title="Comment charger du contenu traduit par ID de base de données en React ou Next.js ?">

Les deux champs conviennent. Utilisez `item: "<record id>"` quand les enregistrements forment une liste, comme des produits ou des articles, et lisez-en un avec `useIntlayer("products", { item: id })`. Utilisez un `variant` objet quand plusieurs champs identifient une entrée, comme `{ id, userId }`. Un ID inconnu renvoie `null`. Consultez les [collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/collections.md).

</Question>

</FAQ>
