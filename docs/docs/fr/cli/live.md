---
createdAt: 2024-08-11
updatedAt: 2026-12-20
priority: 5
title: "intlayer live : synchroniser le contenu de Studio"
description: "Utilisez Live Content d'Intlayer pour appliquer les modifications faites dans Studio à votre application en cours, sans rebuild ni redéploiement."
keywords:
  - Live Content
  - Studio
  - Runtime
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Commandes Live Content

Live Content permet à votre application de refléter les modifications de contenu Studio en temps réel. Aucune reconstruction ou redéploiement n'est nécessaire. Lorsqu'il est activé, les mises à jour sont transmises à un serveur Live Content qui actualise les dictionnaires que votre application lit. Voir [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md) pour plus de détails.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live start --with 'next dev --turbopack'"
}
```

## Arguments :

**Options de configuration :**

- **`--base-dir`** : Spécifie le répertoire de base pour le projet. Pour récupérer la configuration intlayer, la commande recherchera le fichier `intlayer.config.{ts,js,json,cjs,mjs}` dans le répertoire de base.

- **`--no-cache`** : Désactive le cache.

  > Exemple : `npx intlayer dictionary push --env-file .env.production.local`

- **`--ci`** : Exécute la commande dans chaque projet Intlayer du monorepo (ou uniquement le projet courant si lancée depuis son répertoire). Des identifiants par projet peuvent être injectés via `INTLAYER_PROJECT_CREDENTIALS`, un objet JSON associant chaque chemin de projet à `{ "clientId", "clientSecret" }`.

  > Exemple : `npx intlayer live --ci`

**Options de journalisation :**

- **`--verbose`** : Active la journalisation détaillée pour le débogage. (activé par défaut via la CLI)
