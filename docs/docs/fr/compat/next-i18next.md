---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/next-i18next : adaptateur de compatibilité pour next-i18next"
description: "Conservez votre code next-i18next et servez-le avec Intlayer : installez @intlayer/next-i18next, redirigez les imports et découvrez ce que l'adaptateur change en coulisses."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Documenter la détection de langue de `getT` sur Next.js 14 et 15, et les callers de build de `getT`, `useT` et `<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-i18next : adaptateur de compatibilité pour next-i18next

Pour un tutoriel complet et détaillé étape par étape, veuillez consulter notre [Guide de migration next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-i18next_to_intlayer.md).

- [Guide de migration next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-i18next_to_intlayer.md)

L'adaptateur couvre le Pages Router comme l'App Router, et votre code `next-i18next` reste tel quel.

## À faire

Pour commencer, exécutez :

```bash
npx intlayer init --interactive
```

Cela crée le fichier de configuration Intlayer requis. Pour intégrer Intlayer en arrière-plan, mettez à jour votre `next.config.ts` :

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {}; // Pages Router: { i18n }

export default withIntlayer(nextConfig);
```

## Ce qu'il fait sous le capot

Le `createNextI18nPlugin` compose le comportement natif de Next.js aux côtés du plugin core `next-intlayer`, en injectant tous les aliases Webpack/Turbopack requis pour `next-i18next`, `react-i18next`, et `i18next`.

- **`serverSideTranslations` et `appWithTranslation` :** `appWithTranslation` enveloppe votre `App` dans `IntlayerProvider`. `serverSideTranslations` ne charge aucun JSON dans les props de la page, les dictionnaires étant compilés au build : il renvoie seulement la forme `_nextI18Next` attendue par vos pages.
- **Client hooks :** Délègue immédiatement à `@intlayer/react-i18next` en conservant toutes les fonctionnalités de formatage, pluriels et espaces de noms imbriqués.
- **`getT` (App Router) :** la langue vient de l'option `lng`, puis du root param `localeParamName`, du header `headerName`, du cookie `cookieName`, de la locale que résout `next-intlayer` (header `x-intlayer-locale`, cookie de locale, `Accept-Language`) et enfin de `fallbackLng`. Le plugin n'active les root params que là où Next.js fournit `next/root-params` : Next.js 16, ou Next.js 15 avec `experimental.rootParams` / `cacheComponents`. Sur Next.js 14, et sur 15 sans ce flag, `getT` n'importe jamais ce module, et le build ne demande aucun contournement : passez `lng`, ou laissez le proxy définir le header de locale.
- **Optimisation du build :** le build connaît `getT`, `useT` et `<Trans>` de `next-i18next/server` et `next-i18next/client`, et conserve puis élague leurs dictionnaires comme pour `useIntlayer`.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)
