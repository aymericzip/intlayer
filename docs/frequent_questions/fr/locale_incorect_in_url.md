---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Locale incorrect récupérée depuis l'URL
description: "Corrigez une mauvaise locale lue dans l'URL avec Next.js, comme « about » au lieu de « en », en utilisant la structure de dossier [locale] attendue par Intlayer."
keywords:
  - locale
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - configuration
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# Locale incorrect récupérée depuis l'URL

## Description du problème

Lorsque vous essayez d'accéder au paramètre locale depuis l'URL, vous pouvez rencontrer un problème où la valeur de la locale est incorrecte :

```js
const { locale } = await params;
console.log(locale); // retourne "about" au lieu de la locale attendue
```

## Solution

### 1. Vérifier la structure des fichiers

Assurez-vous que le chemin de votre routeur d'application Next.js suit cette structure :

```bash
src/app/[locale]/about/page.tsx
```

### 2. Vérifier la configuration du middleware

Le problème survient souvent lorsque le middleware est absent ou non déclenché. Le fichier middleware doit se trouver à l'emplacement suivant :

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

Dans le mode par défaut `prefix-no-default`, ce middleware réécrit les routes sans préfixe. Par exemple, il réécrit `/about` en `/en/about` en interne.

### 3. Modèles d'URL selon la configuration

#### Configuration par défaut (`routing.mode: 'prefix-no-default'`)

- Anglais : `/about`
- Français : `/fr/about`
- Espagnol : `/es/about`

#### Avec `routing.mode: 'prefix-all'`

- Anglais : `/en/about`
- Français : `/fr/about`
- Espagnol : `/es/about`

#### Avec `routing.mode: 'no-prefix'`

- Anglais : `/about`
- Français : `/about`
- Espagnol : `/about`

Pour plus de détails sur ces options de configuration, consultez la [Documentation de Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).
