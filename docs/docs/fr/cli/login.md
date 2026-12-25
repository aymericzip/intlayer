---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login : s'authentifier auprès de Studio"
description: Apprenez à utiliser la commande login de l'Intlayer CLI pour vous authentifier auprès d’Intlayer Studio et obtenir des identifiants d'accès.
keywords:
  - CLI
  - Connexion
  - Authentification
  - Studio
  - Intlayer
  - Identifiants
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Commande `login` de l'Intlayer CLI

## Description

La commande `login` authentifie la CLI auprès d’Intlayer Studio. Elle ouvre votre navigateur par défaut, où vous générez un jeton de session de 2 h ou choisissez une clé d’accès (Client ID et Client Secret).

## Utilisation

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

ou

```bash
intlayer login [options]
```

## Options

### `--studio-url <url>`

Spécifie l'URL d’Intlayer Studio auquel se connecter pour l'authentification.

- **Type**: `string`
- **Par défaut**: la valeur configurée dans `studio.url` ou `https://studio.intlayer.org`
- **Exemple**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### Options de configuration

Vous pouvez également utiliser les options de configuration courantes :

- `--env-file <path>` : Chemin vers le fichier d'environnement
- `-e, --env <env>` : Environnement d'exécution
- `--base-dir <dir>` : Répertoire de base du projet
- `--verbose` : Activer la sortie détaillée (par défaut : true)
- `--prefix <prefix>` : Préfixe pour les logs

## Fonctionnement

1. **Démarrage du serveur local** : la commande lance un serveur HTTP local sur un port aléatoire pour recevoir les identifiants depuis Studio
2. **Ouverture du navigateur** : La commande ouvre automatiquement votre navigateur par défaut à l'URL de connexion de Studio
3. **Authentification** : Connectez-vous avec votre compte Intlayer, choisissez votre organisation et votre projet, puis un jeton de session de 2 h ou une clé d’accès
4. **Réception des identifiants** : Le serveur local reçoit votre choix depuis Studio. Le jeton de session est enregistré dans `.intlayer/tmp/cli-session.json` jusqu’à son expiration
5. **Instructions** : Avec une clé d’accès, le terminal et la page du navigateur indiquent ce qu’il faut ajouter à votre projet

## Sortie

Avec un jeton de session, la commande affiche sa date d’expiration. Avec une clé d’accès, elle affiche :

1. **Les identifiants reçus** (Client ID et Client Secret)
2. **Instructions pour le fichier `.env`** :

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Instructions pour le fichier de configuration Intlayer** :

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
```

## Conserver la clé d'accès en sécurité

Une **clé d'accès** est une paire `clientId` / `clientSecret` que chaque commande authentifiée (`push`, `pull`, `fill`, `configuration push`, `live`, …) utilise pour s'authentifier. Vous la créez ou la choisissez pendant `intlayer login`.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` est une credential côté serveur.** Elle accorde un accès API complet avec portée projet, lecture et écriture de vos dictionnaires, votre projet et votre organisation. Conservez-la dans `.env` (ignorée par git) ou votre stockage secret CI, et ne l'insérez jamais en dur dans le fichier de configuration.

Intlayer force cela plutôt que de simplement le documenter :

- `clientSecret` est **supprimée de la configuration que votre bundler inline**, elle ne peut donc pas atteindre un bundle navigateur quel que soit l'intégration de framework que vous utilisez. Elle n'est lue que côté serveur, au runtime, depuis l'environnement.
- `clientId` est différente : c'est la **clé publique** du projet, sûre à déployer, et utilisée par [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md#configuration) pour obtenir un token à courte durée de vie, réservé à l'ingestion.

Commenter `clientId` suffit pour désactiver tout comportement authentifié (récupération de dictionnaire distant, accès Studio, analytics) même quand les variables d'environnement sont toujours définies.

Pour les pipelines CI, préférez le drapeau `--ci`, qui injecte les credentials pour la durée d'une seule exécution au lieu de les persister.

## Configuration manuelle

Si le navigateur ne s'ouvre pas automatiquement, vous pouvez visiter manuellement l'URL affichée dans le terminal.

## Exemples

### Connexion avec une URL Studio personnalisée

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### Connexion avec un fichier d'environnement spécifique

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### Connexion en mode verbeux

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## Dépannage

### Le navigateur ne s'ouvre pas

Si le navigateur ne s'ouvre pas automatiquement, copiez l'URL affichée dans le terminal et ouvrez-la manuellement dans votre navigateur.

### Problèmes de connexion

Si vous rencontrez des problèmes de connexion, vérifiez :

1. Que l'URL de Studio est correcte
2. Que votre connexion internet fonctionne correctement
3. Qu'aucun pare-feu ne bloque la connexion

### Identifiants non reçus

Si les identifiants ne sont pas reçus :

1. Assurez-vous d'avoir complété le processus d'authentification dans le navigateur
2. Vérifiez que le port local n'est pas bloqué
3. Réessayez la commande

## Étapes suivantes

Après avoir terminé la connexion :

1. Ajoutez les identifiants à votre fichier `.env`
2. Configurez votre fichier `intlayer.config.*` avec les identifiants
3. Utilisez les commandes CLI pour gérer vos dictionnaires :
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md)

## Voir aussi

- [Documentation CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Configuration d'Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
