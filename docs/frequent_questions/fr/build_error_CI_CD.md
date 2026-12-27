---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: "Corriger les erreurs de build Intlayer en CI/CD"
description: "Corrigez les erreurs de rendu des Server Components qui n'arrivent qu'en CI/CD, en vous assurant que les dictionnaires Intlayer sont construits pendant le build."
keywords:
  - build
  - erreur
  - ci
  - cd
  - pipeline
  - intlayer
  - dictionnaires
  - next.js
  - prébuild
  - automatisation
slugs:
  - frequent-questions
  - build-error-ci-cd
author: aymericzip
---

# Erreur lors du build en CI/CD

Si vous obtenez une erreur comme celle-ci sur Next.js :

```text
Error: An error occurred in the Server Components render. The specific message is omitted in production builds to avoid leaking sensitive details. A digest property is included on this error instance which may provide additional details about the nature of the error
```

Voici quelques solutions :

## 1. Dictionnaires manquants

Assurez-vous que les dictionnaires sont construits lors de l'étape de build.

Il est fréquent que le build fonctionne localement mais pas en CI/CD. La raison est qu'en local, le répertoire `.intlayer` est présent, mais en CI/CD, il ne l'est pas car il est exclu du build.

Vous pouvez corriger cela en ajoutant un script de prébuild dans le `package.json` de votre projet.

```json5 fileName=package.json
{
  // ...
  "scripts": {
    "prebuild": "npx intlayer dictionaries build", // S'exécutera avant le build
    "build": "next build",
  },
}
```

> Avec la fonction `withIntlayer`, ou le plugin bundler équivalent pour votre framework, les dictionnaires sont déjà construits avant le build : le script prebuild est inutile.

## 2. Variables d'environnement manquantes au moment du build / de l'exécution

Dans un conteneur, ou une plateforme à déploiement automatique, il est recommandé d'exclure le fichier `.env` du build.

```text fileName=".gitignore or .dockerignore"
# Variables d'environnement
.env
**/.env
.env.*
**/.env.*
```

Si vos variables d'environnement ne sont pas disponibles au moment du build, une erreur sera levée.

```ts
import { Metadata } from "next";

export const generateMetadata = async ({ params }): Promise<Metadata> => ({
  metadataBase: new URL(process.env.NEXT_PUBLIC_URL),
});
```

Cela n'est probablement pas lié à Intlayer. Vérifiez donc vos variables d'environnement au moment du build sur votre plateforme CI/CD.
