---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentation du package angular-intlayer
description: Intégration spécifique à Angular pour Intlayer, fournissant des providers et des services pour les applications Angular.
keywords:
  - angular-intlayer
  - angular
  - internationalisation
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents. Ajout de l'utilitaire usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentation unifiée pour toutes les exportations"
author: aymericzip
---

# Package angular-intlayer

Le package `angular-intlayer` fournit les outils nécessaires pour intégrer Intlayer dans des applications Angular. Il inclut des providers et des services pour gérer du contenu multilingue.

## Installation

```bash
npm install angular-intlayer
```

## Exportations

Import :

```tsx
import "angular-intlayer";
```

### Configuration

| Fonction          | Description                                                    |
| ----------------- | -------------------------------------------------------------- |
| `provideIntlayer` | Fonction pour fournir Intlayer dans votre application Angular. |

### Hooks

| Hook                   | Description                                                                                                                         | Documentation associée                                                                                                |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | Basé sur `useDictionary`, mais injecte une version optimisée du dictionnaire issue de la déclaration générée.                       | -                                                                                                                     |
| `useDictionary`        | Traite les objets qui ressemblent à des dictionnaires (clé, contenu). Il gère les traductions `t()`, les énumérations, etc.         | -                                                                                                                     |
| `useDictionaryAsync`   | Identique à `useDictionary`, mais gère les dictionnaires asynchrones.                                                               | -                                                                                                                     |
| `useDictionaryDynamic` | Identique à `useDictionary`, mais gère les dictionnaires dynamiques.                                                                | -                                                                                                                     |
| `useLocale`            | Retourne la locale actuelle et une fonction pour la définir.                                                                        | -                                                                                                                     |
| `usePathname`          | Retourne le chemin actuel sous forme de `Signal<string>` avec le segment de locale supprimé. Réactif à `popstate` via `DestroyRef`. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | Retourne l'objet Intl pour la locale courante (`angular-intlayer/format`).                                                          | -                                                                                                                     |
| `useLoadDynamic`       | Hook pour charger des dictionnaires dynamiques.                                                                                     | -                                                                                                                     |

### HTML et Markdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| Fonction                            | Description                                                                                                         | Documentation associée                                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML`                    | Retourne une fonction qui rend un nœud `html()` ou `md()` pour `[innerHTML]`. Toute autre valeur revient en string. | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | Enregistre les composants des balises personnalisées des nœuds `html()`.                                            | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | Enregistre les composants des balises personnalisées des nœuds `md()`.                                              | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/angular-intlayer/useTrustedHTML.md) |

### Composants

| Composant                                   | Description                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------------ |
| `IntlayerNodeComponent` (`<intlayer-node>`) | Affiche un nœud de contenu ; les nœuds `html()` et `md()` sont rendus en HTML. |
