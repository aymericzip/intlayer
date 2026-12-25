---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/i18next : adaptateur de compatibilité pour i18next"
description: "Conservez votre code i18next et servez-le avec Intlayer : installez @intlayer/i18next, redirigez les imports et découvrez ce que l'adaptateur change en coulisses."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Ajout de la configuration Astro"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/i18next : adaptateur de compatibilité pour i18next

Pour un tutoriel détaillé étape par étape, veuillez consulter notre guide complet de [migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md).

- [migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next` reproduit le comportement d'exécution principal d'`i18next` : vos applications vanilla et vos modules internes gardent la même syntaxe.

## Que faire

Pour commencer, initialisez Intlayer dans votre projet :

```bash
npx intlayer init --interactive
```

Si vous utilisez Vite, incluez le plugin Intlayer pour router les imports vers `@intlayer/i18next` :

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` ajoute déjà le plugin Vite d'Intlayer et détecte `@intlayer/i18next` dès son installation : n'ajoutez pas `i18nextVitePlugin()`. L'alias garde les imports `i18next` de votre code :

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## Ce qu'il fait sous le capot

Le `i18nextVitePlugin` redirige les imports `i18next` vers `@intlayer/i18next`, évitant ainsi le gonflement du bundle causé par l'inclusion de fichiers JSON.

- **Configuration d'instance :** `createInstance` analyse correctement et applique les fallbacks de namespace tout en tirant parti du pipeline de compilation d'Intlayer pour la récupération des dictionnaires.
- **Interpolation :** Support natif des remplacements `{{name}}` et imbrication `$t(key)` récursive.
- **Contexte & Pluriels :** Identifie et résout les formats de suffixe comme `key_male` et `key_one`/`key_other` en évaluant par rapport à `Intl.PluralRules` standard.
- **Retour d'objets :** Le mode `returnObjects: true` extrait de manière sécurisée les arbres des dictionnaires Intlayer.
- **Typage :** les clés et les types de retour de `getFixedT` viennent de vos dictionnaires Intlayer. Les clés des namespaces déclarés dans `CustomTypeOptions['fallbackNS']` d'i18next passent aussi la vérification de types.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)
