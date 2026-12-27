---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next : adaptateur de compatibilité pour react-i18next"
description: "Conservez votre code react-i18next et servez-le avec Intlayer : installez @intlayer/react-i18next, redirigez les imports et découvrez ce que l'adaptateur change en coulisses."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Renommage du plugin en `reactI18next()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/react-i18next : adaptateur de compatibilité pour react-i18next

Pour un tutoriel complet et détaillé étape par étape, consultez notre [Guide de Migration react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_react-i18next_to_intlayer.md).

- [Guide de Migration react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_react-i18next_to_intlayer.md)

L'adaptateur de compatibilité d'Intlayer vous permet de migrer depuis `react-i18next` sans aucune modification de vos importations de code source.

## Ce qu'il faut faire

Pour initialiser le projet, exécutez :

```bash
npx intlayer init --interactive
```

Lors de l'initialisation, Intlayer installera `@intlayer/react-i18next` et créera `intlayer.config.ts`. Dans votre bundler (comme Vite), appliquez le plugin Intlayer :

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

Avec Astro, utilisez l'intégration de `astro-intlayer/compat`. Elle remplace `intlayer()` et le plugin Vite, et vos imports `react-i18next` restent tels quels :

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## Fonctionnement interne

Le `reactI18next()` encapsule le plugin `vite-intlayer` principal et injecte des alias de résolution pour `react-i18next` et `i18next`, les redirigeant vers `@intlayer/react-i18next` et `@intlayer/i18next`.

- **`useTranslation` et `withTranslation` :** réécrits sur les hooks natifs d'Intlayer, avec l'autocomplétion TypeScript de vos clés de dictionnaire. Ils prennent en charge les namespaces (ex. `t('namespace:key')`) et le `fallbackNS` défini sur l'instance i18next enregistrée avec `initReactI18next`. Les clés des namespaces déclarés dans `CustomTypeOptions['fallbackNS']` d'i18next passent aussi la vérification de types. Les valeurs interpolées ne sont pas échappées en HTML, puisque React échappe le texte rendu.
- **Plurals & Context:** Gère la pluralisation basée sur des suffixes d'i18next (`key_one`, `key_other`) en utilisant `Intl.PluralRules` natif et les suffixes de contexte (`key_male`).
- **Composant `<Trans>` :** réimplémenté pour prendre en charge la prop `components`, les formes objet et tableau, et les balises numérotées `<1>...</1>` mappées directement sur vos nœuds React, balises imbriquées comprises (`<1>a <1>b</1></1>`). Sans `defaults`, les enfants servent de message par défaut, et de clé en l'absence de `i18nKey`. Les valeurs passées dans `values` sont rendues comme du texte : le balisage d'une valeur ne devient jamais un élément, comme avec react-i18next.
- **Instance `i18n` :** résout les clés directement depuis Intlayer sans télécharger de gros fichiers JSON, d'où des bundles nettement plus petits. La langue de l'instance enregistrée avec `initReactI18next` ou passée à `I18nextProvider` pilote les composants : `init({ lng })` et `i18n.changeLanguage()` changent la locale, et la locale du provider Intlayer (routage, stockage) reste synchronisée avec elle.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## Questions fréquentes

<FAQ>

<Question title="Puis-je garder `initReactI18next` et `I18nextProvider` avec Intlayer ?">

Oui. La langue de l'instance enregistrée avec `initReactI18next`, ou passée à `I18nextProvider`, pilote vos composants, et `i18n.changeLanguage()` change la locale. Le provider Intlayer reste synchronisé avec elle. Supprimez l'option `resources` et ses imports JSON : l'adaptateur les ignore et lit les dictionnaires compilés.

</Question>

<Question title="Pourquoi ma valeur traduite n'est-elle pas échappée en HTML avec `useTranslation` ?">

`useTranslation` et `<Trans>` n'échappent pas les valeurs interpolées, car React échappe déjà le texte qu'il rend : échapper deux fois afficherait des entités comme `&amp;` à l'écran. Les valeurs passées à `<Trans>` via `values` sont aussi rendues comme du texte, le markup contenu dans une valeur fournie par un utilisateur ne devient donc jamais un élément.

</Question>

<Question title="Ai-je besoin d'un alias Vite personnalisé pour `react-i18next` et `i18next` ?">

Non. `reactI18next()` de `@intlayer/react-i18next/plugin` ajoute les deux alias et exécute le build Intlayer, vos imports restent donc tels quels. TypeScript ne suit pas un alias de bundler : importez depuis `@intlayer/react-i18next` là où vous voulez que les clés soient vérifiées par rapport à vos dictionnaires.

</Question>

</FAQ>
