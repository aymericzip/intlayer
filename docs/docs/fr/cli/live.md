---
createdAt: 2024-08-11
updatedAt: 2026-12-25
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

Live Content applique les modifications de contenu de Studio à votre application à l’exécution, sans rebuild ni redéploiement. Les mises à jour sont transmises à un serveur Live Content qui actualise les dictionnaires lus par l’application. Voir [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` s’exécute devant votre application (`npx intlayer live 3000:4143 --with 'next start'`) ou sur son propre port (`npx intlayer live --with 'next start'`). Voir les [schémas des deux configurations](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md) et [comment vérifier que cela fonctionne](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md).

## Arguments :

- **`[ports]`** : Port public et port de votre application, par exemple `3000:4143`. `intlayer live` sert votre application et les routes live sur le premier port. Voir [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md).

- **`--with`** : Commande qui démarre votre application. `intlayer live` s’arrête quand elle s’arrête, avec le même code de sortie.

  > Exemple : `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`** : Fichier conservant le contenu Studio entre deux exécutions. Il est servi au démarrage tant que Studio est injoignable, et ignoré s’il est plus ancien que le build.

  > Exemple : `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Options de configuration :**

- **`--base-dir`** : Spécifie le répertoire de base pour le projet. Pour récupérer la configuration intlayer, la commande recherchera le fichier `intlayer.config.{ts,js,json,cjs,mjs}` dans le répertoire de base.

- **`--no-cache`** : Désactive le cache.

  > Exemple : `npx intlayer live --no-cache`

- **`--ci`** : Exécute la commande dans chaque projet Intlayer du monorepo (ou uniquement le projet courant si lancée depuis son répertoire). Des identifiants par projet peuvent être injectés via `INTLAYER_PROJECT_CREDENTIALS`, un objet JSON associant chaque chemin de projet à `{ "clientId", "clientSecret" }`.

  > Exemple : `npx intlayer live --ci`

**Options de journalisation :**

- **`--verbose`** : Active la journalisation détaillée pour le débogage. (activé par défaut via la CLI)
