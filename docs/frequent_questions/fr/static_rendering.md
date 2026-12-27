---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Rendu statique vs dynamique avec i18n dans Next.js
description: "Pourquoi les helpers next-intl rendent dynamiques les routes i18n de Next.js, et comment garder vos pages localisées en rendu statique."
keywords:
  - statique
  - dynamique
  - rendu
  - i18n
  - next.js
  - next-intl
  - intlayer
  - framework
  - middleware
  - configuration
slugs:
  - frequent-questions
  - static-rendering
author: aymericzip
---

# Rendu statique vs dynamique avec i18n dans Next.js

## Le problème avec **next-intl**

- **Que se passe-t-il ?**
  Lorsque vous utilisez `useTranslations`, `getTranslations` ou tout autre helper next-intl _à l'intérieur d'un composant serveur_ dans une application routée i18n (`/en/…`, `/fr/…`), Next.js marque toute la route comme **dynamique**. ([Next Intl][1])

- **Pourquoi ?**
  next-intl recherche la locale actuelle à partir d'un en-tête disponible uniquement dans la requête (`x-next-intl-locale`) via `headers()`. Comme `headers()` est une **API dynamique**, tout composant qui l'utilise perd l'optimisation statique. ([Next Intl][1], [Next.js][2])

- **Solution officielle (boilerplate)**
  1. Exporter `generateStaticParams` avec toutes les locales supportées.
  2. Appeler `setRequestLocale(locale)` dans **chaque** layout/page _avant_ d'appeler `useTranslations`. ([Next Intl][1])
     Cela supprime la dépendance à l'en-tête, mais vous avez du code supplémentaire à maintenir.

## Comment **intlayer** contourne le problème

**Choix de conception**

1. **Paramètre de route uniquement** – La locale provient du segment d'URL `[locale]` que Next.js transmet déjà à chaque page.
2. **Bundles à la compilation** – Les traductions sont importées comme des modules ES classiques, elles sont donc optimisées par élimination des codes morts (tree-shaken) et intégrées lors de la compilation.
3. **Pas d’API dynamiques** – `useIntlayer()` lit depuis le contexte React, pas depuis `headers()` ou `cookies()`.
4. **Peu de configuration** – Une fois vos pages sous `app/[locale]/`, ajoutez `export { generateStaticParams } from "next-intlayer";` pour que Next.js pré-rende un fichier HTML par locale.

[1]: https://next-intl.dev/docs/routing/setup#static-rendering
[2]: https://nextjs.org/docs/app/api-reference/functions/headers
