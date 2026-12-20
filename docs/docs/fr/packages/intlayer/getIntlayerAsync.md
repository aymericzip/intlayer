---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: Documentation de la fonction getIntlayerAsync | intlayer
description: "Utilisez getIntlayerAsync pour charger et lire le contenu d'un dictionnaire pour une seule locale, sans embarquer les autres langues."
keywords:
  - getIntlayerAsync
  - dictionary
  - dynamic import
  - metadata
  - bundle optimization
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - JavaScript
  - TypeScript
slugs:
  - doc
  - packages
  - intlayer
  - getIntlayerAsync
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Déprécié : utilisez await getIntlayer à la place"
  - version: 9.5.12
    date: 2026-09-28
    changes: "Sans locale, attend la locale de la requête (headers et cookies Next.js)"
  - version: 9.4.0
    date: 2026-08-23
    changes: "Documentation initiale"
author: aymericzip
---

# Documentation : Fonction `getIntlayerAsync` dans `intlayer`

> **Déprécié depuis la v9.11.** [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/getIntlayer.md#attendre-le-contenu) peut désormais être attendu avec `await` et charge une seule locale de la même manière. Remplacez `await getIntlayerAsync("app", locale)` par `await getIntlayer("app", locale)`. `getIntlayerAsync` continue de fonctionner.

## Description

La fonction `getIntlayerAsync` sélectionne un dictionnaire par sa clé et résout son contenu pour une locale donnée, **en chargeant cette locale seule**.

C'est l'équivalent asynchrone de [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/getIntlayer.md), destiné aux endroits où un dictionnaire est lu en dehors du rendu, constructeurs de `head` / métadonnées de route, loaders, fonctions serveur.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/getIntlayer.md)

Où `getIntlayer` récupère le dictionnaire fusionné contenant chaque locale, les [plugins de build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) (`@intlayer/babel`, `@intlayer/swc`) réécrivent cet appel en `getDictionaryAsync(loaderMap, key, locale)`, le pointant vers les chunks par locale dans `.intlayer/dynamic_dictionaries/`. Le bundle ne porte donc que la locale réellement demandée.

- [plugins de build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)

Sans ces plugins, une build non optimisée, l'appel se résout à travers le registre de dictionnaire synchrone à la place : le même contenu, sans la division par locale.

**Fonctionnalités clés :**

- Mêmes clés typées, sélecteurs et contenu retourné que `getIntlayer`
- Charge uniquement le chunk de la locale demandée dans les builds optimisées
- Les appels concurrents pour le même chunk partagent un seul chargement
- Sûr à utiliser dans les constructeurs de métadonnées `async`, loaders et fonctions serveur

## Signature de fonction

```typescript
getIntlayerAsync(
  key: DictionaryKeys,                        // Requis
  localeOrSelector?: LocalesValues | DictionarySelector, // Optionnel
  plugins?: Plugins[]                         // Optionnel
): Promise<DeepTransformContent<...>>
```

## Paramètres

- `key: DictionaryKeys`
  - **Description**: La clé du dictionnaire à lire, telle que déclarée dans vos fichiers de contenu.
  - **Type**: `DictionaryKeys`, une union de chaque clé de dictionnaire déclarée.
  - **Requis**: Oui

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **Description**: La locale pour interpréter le contenu avec, ou un objet sélecteur pour les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md).
    - `'fr'`: une locale
    - `{ item: 2 }`: un élément de [collection](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/collections.md) (omettez `item` pour obtenir chaque élément en tant que tableau)
    - `{ variant: 'black-friday' }`: une [variante](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md) nommée (omettez pour celle par `default`)
    - `{ variant: { id: 'prod_abc', userId: '123' } }`: une variante structurée
    - N'importe quel sélecteur peut porter une locale: `{ item: 2, locale: 'fr' }`
  - **Type**: `LocalesValues | DictionarySelector`
  - **Requis** : Non (optionnel). Si elle est omise, elle est résolue comme pour [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/getIntlayer.md) (locale de la requête, puis locale stockée, puis `defaultLocale`). Étant asynchrone, elle peut aussi attendre la locale de la requête lorsqu'elle n'est lisible que de façon asynchrone : dans les Server Components Next.js, `generateMetadata` et les route handlers, elle lit les `headers()` et `cookies()` de la requête, comme `getLocale()` de `next-intlayer/server`. Cette lecture fait passer la route en rendu dynamique, elle n'a donc lieu que si `IntlayerProvider` n'a pas déjà fourni la locale.

- `plugins: Plugins[]`
  - **Description**: Des transformateurs de nœuds personnalisés remplaçant les plugins d'interpréteur de base. Utilisation avancée uniquement.
  - **Type**: `Plugins[]`
  - **Requis**: Non (optionnel)

### Retours

- **Type**: `Promise<Content>`, une promise qui se résout avec le contenu interprété du dictionnaire, typé à partir de votre déclaration.

## Exemple d'utilisation

### Utilisation de base

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayerAsync } from "intlayer";

const { title } = await getIntlayerAsync("app", "fr"); // "Bonjour"
```

## `getIntlayer` vs `getIntlayerAsync`

|                    | [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/getIntlayer.md) | `getIntlayerAsync`                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Returns            | Le contenu                                                                                                      | Une promesse du contenu                                    |
| Dictionary loaded  | Le dictionnaire fusionné (toutes les locales)                                                                   | Le chunk de la locale demandée uniquement                  |
| Best suited for    | Rendu, chemins de code synchrone                                                                                | Métadonnées, loaders, fonctions serveur                    |
| Requires a plugin? | Non                                                                                                             | Non, la division par locale nécessite les plugins de build |

Les deux acceptent les mêmes arguments et renvoient le même contenu : passer de l'une à l'autre ne change que **quand** et **combien** est chargé.

## Fonctions Associées

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/getIntlayer.md)
- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/getDictionaryAsync.md)
- [`getLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/getLocale.md)

## TypeScript

```typescript
function getIntlayerAsync<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): Promise<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;
```
