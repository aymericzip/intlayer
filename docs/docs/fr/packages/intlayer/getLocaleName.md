---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentation de la fonction getLocaleName | intlayer
description: "Utilisez getLocaleName pour obtenir le nom d'une locale dans une autre langue, par exemple « French » ou « Français », pour un sélecteur de langue."
keywords:
  - getLocaleName
  - traduction
  - Intlayer
  - intlayer
  - Internationalisation
  - Documentation
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "Le nom commence toujours par une majuscule pour que le serveur et le navigateur affichent le même texte"
  - version: 7.5.0
    date: 2025-12-18
    changes: "Ajout de polyfills pour React Native et les environnements plus anciens"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Documentation : Fonction `getLocaleName` dans `intlayer`

## Description

La fonction `getLocaleName` renvoie le nom d'une locale (`displayLocale`) écrit dans la langue de `targetLocale`. Sans `targetLocale`, le nom est écrit dans la langue de `displayLocale`.

## Paramètres

- `displayLocale: Locales`
  - **Description** : La locale dont vous voulez le nom.
  - **Type** : Enum ou chaîne de caractères représentant des locales valides.

- `targetLocale?: Locales`
  - **Description** : La locale dans la langue de laquelle le nom est écrit.
  - **Type** : Optionnel. Enum ou chaîne de caractères représentant des locales valides.

## Retour

- **Type** : `string`
- **Description** : Le nom de `displayLocale` écrit dans la langue de `targetLocale`, ou dans sa propre langue si `targetLocale` n'est pas fourni. Elle renvoie `"Unknown locale"` uniquement si le moteur ne renvoie aucun nom.

## Exemple d'utilisation

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Résultat : "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Résultat : "Anglais"
getLocaleName(Locales.ENGLISH, Locales.SPANISH); // Résultat : "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Résultat : "English"

getLocaleName(Locales.FRENCH); // Résultat : "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Résultat : "Français"
getLocaleName(Locales.FRENCH, Locales.SPANISH); // Résultat : "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Résultat : "French"

getLocaleName(Locales.CHINESE); // Résultat : "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Résultat : "Chinois"
getLocaleName(Locales.CHINESE, Locales.SPANISH); // Résultat : "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Résultat : "Chinese"

getLocaleName("unknown-locale"); // Résultat : "unknown-locale" (Bun, Safari), "Unknown (LOCALE)" (Node.js, Chrome)
```

## Cas particuliers

- **Pas de `targetLocale` fourni :**
  - La fonction retourne par défaut le nom propre du `displayLocale`.
- **Casse :**
  - Le nom commence toujours par une majuscule (`"Русский"`, `"Español"`), selon les règles de casse de la locale dans laquelle il est écrit. Les moteurs JavaScript divergent sur ce point : V8 (Node.js, Chrome) renvoie `"русский"` alors que JavaScriptCore (Bun, Safari) renvoie `"Русский"`. Un serveur et un navigateur sur des moteurs différents afficheraient un texte différent et provoqueraient une erreur d'hydratation.
- **Traductions manquantes :**
  - Les noms proviennent des données `Intl.DisplayNames` du moteur. Quand il n'a pas de nom pour un code, il renvoie le code tel quel.

## Polyfills pour React Native et les environnements plus anciens

La fonction `getLocaleName` dépend de l'API `Intl.DisplayNames`, qui n'est pas disponible dans React Native ou les environnements JavaScript plus anciens. Si vous utilisez `getLocaleName` dans ces environnements, vous devez ajouter des polyfills.

Importez les polyfills tôt dans votre application, idéalement dans votre fichier d'entrée (par exemple, `index.js`, `App.tsx`, ou `main.tsx`) :

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

Pour plus de détails, consultez la [documentation des polyfills FormatJS](https://formatjs.io/docs/polyfills/intl-displaynames/).
