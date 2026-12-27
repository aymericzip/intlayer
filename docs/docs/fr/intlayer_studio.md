---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Intlayer Studio | Traductions, bases de données et analytique"
description: "Gérez vos traductions et vos bases de données et consultez les statistiques de vos projets dans Intlayer Studio."
keywords:
  - Intlayer Studio
  - CMS
  - Éditeur Visuel
  - Internationalisation
  - Documentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - studio
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
history:
  - version: 9.0.0
    date: 2026-07-08
    changes: "Déplacement de la section « Synchronisation en direct » vers sa propre page (live-sync.md), conservation d'une courte introduction avec lien ici. Ajout de la section Auto-hébergement : bootstrap Docker Compose, inventaire des services, configuration SDK, fonctionnalités optionnelles et notes de mise à niveau"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Ajout de la documentation sur la synchronisation en direct"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Remplacement du champ `hotReload` par `liveSync`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Intlayer Studio

<iframe title="Éditeur Visuel + Studio pour votre application Web : Intlayer expliqué" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Modifiez vos traductions dans le CMS multilingue d’[Intlayer Studio](https://studio.intlayer.org), gérez les données de vos tables et suivez la fréquentation de votre site.

![Interface d’Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp)

## Table of Contents

<TOC/>

## S'orienter dans Studio

| Guide                                                                                                | Contenu                                                            |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [Navigation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/navigation.md)     | Quelle URL ouvrir pour chaque tâche                                |
| [Clés d'accès](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/access_keys.md)  | Créer, renouveler et supprimer un client ID et un client secret    |
| [Membres et rôles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/members.md)  | Inviter votre équipe, choisir les rôles, limiter l'accès           |
| [Projets](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/projects.md)          | Configuration, environnements, dépôt Git, réglages IA, suppression |
| [Contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/content.md)           | Dictionnaires, traductions, éditeur visuel, tags, images           |
| [Organisation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/organization.md) | Forfait, factures, crédits IA, SSO, suppression                    |
| [Compte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/account.md)            | Mot de passe, 2FA, passkeys, suppression du compte                 |

<StudioView page="overview" />

## Piloter Studio avec un agent IA

Vous pouvez confier votre travail dans Studio à un agent IA au lieu de passer de page en page. Dictionnaires, tags, feature flags, A/B tests et données de vos tables se gèrent de deux façons :

- **Depuis Studio** : ouvrez l'assistant IA dans la barre du haut. Il affiche d'abord chaque modification, puis l'applique une fois que vous l'approuvez.
- **Depuis votre éditeur de code** : connectez le [serveur MCP d'Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md) à Claude Code, Cursor, VS Code ou un autre client MCP. Votre agent de code peut aussi créer des projets, des environnements et des clés d'accès, et lire vos analytics.

Les deux sont limités à vos propres permissions. La gestion des membres, le changement de forfait et la suppression d'un projet ou d'une organisation restent dans le dashboard. Le serveur MCP prépare les A/B tests en brouillon : lancez-les depuis Studio. L'assistant IA peut ajouter des données dans vos tables, mais pas les modifier ni les supprimer.

<StudioView page="assistant" />

## Comprendre les dictionnaires distants

Intlayer fait une distinction entre les dictionnaires « locaux » et « distants ».

- Un dictionnaire « local » est un dictionnaire déclaré dans votre projet Intlayer. Par exemple, le fichier de déclaration d’un bouton ou votre barre de navigation. Externaliser votre contenu n’a pas de sens dans ce cas, car ce contenu n’est pas censé changer fréquemment.

- Un dictionnaire « distant » est un dictionnaire géré via Intlayer Studio. Cela peut être utile pour permettre à votre équipe de gérer directement votre contenu sur votre site web, et vise également à utiliser des fonctionnalités de tests A/B et d’optimisation automatique SEO.

## Éditeur visuel vs Studio

L’éditeur [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) est un outil qui vous permet de gérer votre contenu dans un éditeur visuel pour les dictionnaires locaux. Une fois qu’une modification est effectuée, le contenu sera remplacé dans la base de code. Cela signifie que l’application sera reconstruite et que la page sera rechargée pour afficher le nouveau contenu.

- [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)

En revanche, Intlayer Studio gère les dictionnaires distants dans un éditeur visuel. Les modifications ne touchent **pas** votre base de code et, avec [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md) activé, le site web les affiche automatiquement.

## Intégration

Pour plus de détails sur la façon d’installer le package, consultez la section correspondante ci-dessous :

### Intégration avec Next.js

Pour l’intégration avec Next.js, référez-vous au [guide d’installation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_15.md).

- [Next.js 15 i18n - Guide complet pour traduire votre application](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_15.md)

### Intégration avec Create React App

Pour l’intégration avec Create React App, référez-vous au [guide d’installation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_create_react_app.md).

- [i18n Create React App : guide complet de traduction](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_create_react_app.md)

### Intégration avec Vite + React

Pour l’intégration avec Vite + React, référez-vous au [guide d’installation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md).

- [Vite + React i18n - Guide complet pour traduire votre application](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md)

## Installer les packages de l'éditeur et d'analytics

Pour fonctionner pleinement, Studio a besoin de deux packages dans votre application :

- **`@intlayer/editor`** permet à Studio d'ouvrir votre application dans son éditeur visuel, pour modifier le contenu directement sur vos pages.
- **`@intlayer/analytics`** enregistre quels contenus et quelles variantes vos visiteurs voient. Il alimente les rapports d'audience et les tests A/B de Studio.

Les deux sont des dépendances optionnelles des packages de framework (`react-intlayer`, `vue-intlayer`…), ils sont donc souvent déjà installés. Installez-les explicitement si votre gestionnaire de paquets ignore les dépendances optionnelles (`npm install --omit=optional`, par exemple) :

```bash packageManager="npm"
npm install @intlayer/editor @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/editor @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/editor @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/editor @intlayer/analytics
```

Passez ensuite `editor.enabled` à `true` dans votre configuration, comme montré ci-dessous. Le suivi analytics démarre de lui-même dès que le package est installé et que `auth.clientId` est défini.

- [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md)
- [Tests A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/ab_testing.md)

## Configuration

Exécutez la commande suivante pour vous connecter à Intlayer Studio :

```bash packageManager="npm"
npx intlayer login
```

```bash packageManager="yarn"
yarn intlayer login
```

```bash packageManager="pnpm"
pnpm intlayer login
```

```bash packageManager="bun"
bun x intlayer login
```

Cela ouvrira votre navigateur par défaut pour compléter le processus d'authentification et recevoir les identifiants nécessaires (Client ID et Client Secret) pour utiliser les services Intlayer.

Dans votre fichier de configuration Intlayer, vous pouvez personnaliser les paramètres de Studio :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... autres paramètres de configuration
  auth: {
    /**
     * Obligatoire
     *
     * L'URL de l'application.
     * C'est l'URL ciblée par l'éditeur visuel.
     */
    applicationURL: process.env.INTLAYER_APPLICATION_URL,

    /**
     * Obligatoire
     *
     * L'ID client et le secret client sont nécessaires pour activer l'éditeur.
     * Ils permettent d'identifier l'utilisateur qui édite le contenu.
     * Ils peuvent être obtenus en créant un nouveau client dans Intlayer Studio - Projets (https://studio.intlayer.org/projects).
     * clientId: process.env.INTLAYER_CLIENT_ID,
     * clientSecret: process.env.INTLAYER_CLIENT_SECRET,
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    /**
     * Obligatoire pour modifier votre application depuis Studio
     *
     * Permet à l'éditeur visuel de Studio d'interagir avec votre application.
     * Par défaut : `false`.
     */
    enabled: true,
  },
  studio: {
    /**
     * Optionnel
     *
     * Dans le cas où vous hébergez vous-même Intlayer Studio, vous pouvez définir l'URL de Studio.
     *
     * L'URL d’Intlayer Studio.
     * Par défaut, elle est définie sur https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL,

    /**
     * Optionnel
     *
     * Dans le cas où vous hébergez vous-même Intlayer Studio, vous pouvez définir l'URL du backend.
     *
     * L'URL du backend.
     * Par défaut, elle est définie sur https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
};

export default config;
```

> Si vous ne disposez pas d'un ID client et d'un secret client, vous pouvez les obtenir en créant un nouveau client dans [Intlayer Studio - Projets](https://studio.intlayer.org/projects).

<StudioView page="projects#access-keys" highlight="create" />

> Pour voir tous les paramètres disponibles, référez-vous à la [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

## Utilisation de Studio

### Poussez votre configuration

Pour configurer Intlayer Studio, vous pouvez utiliser les commandes du [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md).

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="bun"
bun x intlayer config push
```

> Si vous utilisez des variables d'environnement dans votre fichier de configuration `intlayer.config.ts`, vous pouvez spécifier l'environnement souhaité en utilisant l'argument `--env` :

```bash packageManager="npm"
npx intlayer config push --env production
```

```bash packageManager="yarn"
yarn intlayer config push --env production
```

```bash packageManager="pnpm"
pnpm intlayer config push --env production
```

```bash packageManager="bun"
bun x intlayer config push --env production
```

Cette commande téléverse votre configuration vers Intlayer Studio.

### Pousser un dictionnaire

Pour transformer vos dictionnaires de locale en un dictionnaire distant, vous pouvez utiliser les commandes du [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md).

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key
```

> Si vous utilisez des variables d'environnement dans votre fichier de configuration `intlayer.config.ts`, vous pouvez spécifier l'environnement souhaité en utilisant l'argument `--env` :

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key --env production
```

Cette commande télécharge vos dictionnaires de contenu initiaux, les rendant disponibles pour une récupération et une édition asynchrones via la plateforme Intlayer.

### Modifier le dictionnaire

Vous pourrez alors voir et gérer votre dictionnaire dans [Intlayer Studio](https://studio.intlayer.org/dictionary).

<StudioView page="dictionary" />

## Accès programmatique avec le SDK `@intlayer/api`

Au-delà de la CLI et de l'éditeur visuel, Intlayer fournit un SDK typé dans le package [`@intlayer/api`](https://www.npmjs.com/package/@intlayer/api). Il vous permet d'utiliser Studio comme une **base de données de contenu headless** : vous pouvez récupérer des projets, récupérer des dictionnaires, et les pousser ou les mettre à jour directement depuis votre propre application, vos scripts ou votre pipeline CI.

Le SDK gère l'authentification pour vous. Tant que votre `clientId` et votre `clientSecret` sont disponibles (dans votre configuration Intlayer ou votre environnement), il obtient et rafraîchit automatiquement un token d'accès OAuth2 et signe chaque requête.

### Installation

```bash packageManager="npm"
npm install @intlayer/api
```

```bash packageManager="yarn"
yarn add @intlayer/api
```

```bash packageManager="pnpm"
pnpm add @intlayer/api
```

```bash packageManager="bun"
bun add @intlayer/api
```

### Fonctionnement : authenticator + endpoints

Le SDK est divisé en **deux imports distincts** à dessein, pour maintenir la taille de votre bundle réduite :

1. `createIntlayerCMS`: crée un **authenticator** léger. Il ne transporte que les credentials et le token d'accès géré ; il ne connaît rien sur aucun domaine spécifique.
2. `dictionaryEndpoint`, `projectEndpoint`, …, des **endpoint binders** par domaine, chacun importé depuis son propre chemin (`@intlayer/api/dictionary`, `@intlayer/api/project`, …). Vous passez l'authenticator à l'endpoint dont vous avez besoin.

Parce que chaque endpoint est importé séparément, votre bundle inclut uniquement les domaines que vous utilisez réellement, importer `dictionaryEndpoint` ne tire jamais le client du projet, de l'IA ou d'un autre domaine.

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

// La configuration est optionnelle : lorsqu'elle est omise, les credentials sont lus depuis
// `@intlayer/config/built`, qui résout les variables d'environnement INTLAYER_CLIENT_ID et
// INTLAYER_CLIENT_SECRET.
export const cmsAuthenticator = createIntlayerCMS();
```

> [!WARNING]
> Les credentials de Studio (`clientId` / `clientSecret`) accordent un **accès en écriture** à votre contenu. Ne créez l'authenticator que du **côté serveur** (server actions, route handlers, scripts, CI). Ne l'importez jamais dans du code côté client ni n'exposez vos credentials au navigateur.

Si vous préférez ne pas vous fier à la configuration au moment de la construction, passez les credentials explicitement :

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

export const cmsAuthenticator = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    // Optionnel, pour les backends auto-hébergés :
    // backendURL: process.env.INTLAYER_BACKEND_URL,
  },
});
```

> Obtenez vos credentials en créant une nouvelle clé d'accès dans [Intlayer Studio - Projets](https://studio.intlayer.org/projects).

### Récupérer les projets

```typescript fileName="projects.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { projectEndpoint } from "@intlayer/api/project";

const cmsAuthenticator = createIntlayerCMS();

// Lister les projets accessibles avec vos credentials
const { data: projects } =
  await projectEndpoint(cmsAuthenticator).getProjects();

// Lire les insights de localisation agrégés du projet sélectionné
const { data: insights } =
  await projectEndpoint(cmsAuthenticator).getProjectInsights();
```

### Récupérer les dictionnaires

```typescript fileName="read-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Lister tous les dictionnaires distants du projet
const { data: dictionaries } =
  await dictionaryEndpoint(cmsAuthenticator).getDictionaries();

// Ou récupérer un seul dictionnaire par sa clé
const { data: dictionary } = await dictionaryEndpoint(
  cmsAuthenticator
).getDictionary("my-first-dictionary-key");
```

### Pousser et mettre à jour des dictionnaires

Utilisez Studio comme une base de données pour écrire du contenu :

```typescript fileName="write-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Créer un nouveau dictionnaire
await dictionaryEndpoint(cmsAuthenticator).addDictionary({
  key: "my-first-dictionary-key",
  content: { title: "Hello world" },
});

// Upsert un lot de dictionnaires (les créer ou les mettre à jour en un seul appel)
await dictionaryEndpoint(cmsAuthenticator).pushDictionaries([
  { key: "home", content: { title: "Home" } },
  { key: "about", content: { title: "About" } },
]);

// Mettre à jour un dictionnaire existant
await dictionaryEndpoint(cmsAuthenticator).updateDictionary({
  id: "<dictionary-id>",
  key: "home",
  content: { title: "Updated title" },
});
```

> Astuce : réutilisez l'endpoint lié pour éviter de vous répéter :
>
> ```typescript codeFormat="typescript"
> const dictionary = dictionaryEndpoint(cmsAuthenticator);
> await dictionary.pushDictionaries([myDictionary]);
> const { data } = await dictionary.getDictionaries();
> ```

### Extraire une méthode unique

Chaque méthode d'endpoint est déjà authentifiée et autonome (elle gère son propre token), vous pouvez donc en extraire une et la transmettre, par exemple pour l'injecter comme dépendance :

```typescript fileName="push.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const dictionary = dictionaryEndpoint(createIntlayerCMS());

// Déjà authentifiée, rafraîchit automatiquement le token à chaque appel
export const pushDictionaries = dictionary.pushDictionaries;

// Utilisation
await pushDictionaries([{ key: "home", content: { title: "Home" } }]);
```

## Live Content

Live Content permet à votre application de refléter les changements de contenu Studio à l'exécution, aucune reconstruction ou redéploiement requis. Lorsqu'elle est activée, les mises à jour sont diffusées vers un serveur Live Content qui actualise les dictionnaires que votre application lit.

Pour le guide de configuration complet (configuration, démarrage du serveur Live Content, le flux de travail de développement local et les contraintes), consultez la [documentation Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md).

- [documentation Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md)

## Auto-hébergement

Intlayer peut s'exécuter entièrement sur votre propre infrastructure. Cette commande prépare la stack Docker Compose (dashboard, API, base de données et stockage d'objets), les emails passant par votre clé Resend ou un relais SMTP :

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Pour le guide de configuration complet, la référence des variables d'environnement, les instructions de mise à jour et les procédures de sauvegarde/restauration, consultez le [Guide d'auto-hébergement](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md).

- [Guide d'auto-hébergement](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

## Débogage

Si vous rencontrez des problèmes avec Studio, vérifiez les points suivants :

- L'application est en cours d'exécution.

- La configuration [`auth`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#auth-configuration) est correctement définie dans votre fichier de configuration Intlayer.
  - Champs requis :
    - `auth.applicationURL` correspond à l'URL de votre application.
    - L'URL de Studio (`studio.url`), si vous auto-hébergez Studio.

- Assurez-vous que la configuration du projet a été poussée vers Intlayer Studio.

- Le package `@intlayer/editor` est installé dans votre application et `editor.enabled` vaut `true`.

- L'éditeur visuel utilise un iframe pour afficher votre site web. Assurez-vous que la politique de sécurité du contenu (Content Security Policy, CSP) de votre site autorise l'URL de Studio en tant que `frame-ancestors` ('https://studio.intlayer.org' par défaut). Vérifiez la console de l'éditeur pour toute erreur.

## Questions fréquentes

<FAQ>

<Question title="Quelle est la différence entre Intlayer Studio et l'éditeur visuel ?">

L'[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) modifie les dictionnaires locaux et écrit les changements dans votre base de code : l'application est reconstruite et le changement passe par votre relecture et votre déploiement habituels. Studio modifie les dictionnaires distants : votre base de code n'est pas touchée et, avec Live Content activé, le site en cours d'exécution prend le changement en compte sans déploiement. Les équipes utilisent souvent les deux : l'éditeur pour le contenu des développeurs, Studio pour le contenu que le marketing modifie chaque semaine.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)

</Question>
<Question title="Quel poids l'i18n ajoute-t-elle à la taille de mon bundle ?">

Bien moins qu'une configuration basée sur des espaces de noms, car une page ne télécharge jamais un catalogue qu'elle n'affiche pas. Le balisage rendu côté serveur résout son contenu sur le serveur, et le compilateur au moment du build remplace les appels `useIntlayer` par les entrées de dictionnaire exactes qu'un composant utilise, si bien que les clés inutilisées et les langues inutilisées sont éliminées. Les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md) répartissent le reste par locale. Mesuré face aux alternatives habituelles, Intlayer réduit la taille du bundle et des pages jusqu'à 50 %. Voir l'[optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) et le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md).

- [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md)
- [optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)

</Question>
<Question title="Puis-je migrer depuis `i18next`, `next-intl` ou `react-i18next` sans réécrire mes composants ?">

Oui, et il existe deux voies. Vous pouvez migrer le contenu progressivement avec le [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md) ou le [guide de migration next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-intl_to_intlayer.md). Ou vous pouvez conserver entièrement votre API actuelle : les [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md) exposent exactement la même API que `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` et `Lingui`, mais servie par des dictionnaires Intlayer : seuls les imports changent, pas le code des composants.

- [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md)
- [guide de migration next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-intl_to_intlayer.md)
- [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)

</Question>
<Question title="Puis-je conserver mes fichiers de traduction JSON existants ?">

Oui. Le [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) conserve vos fichiers `/messages/{locale}/{namespace}.json` comme source de vérité et génère les dictionnaires Intlayer à partir d'eux, dans les deux sens. Un [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md) fait de même pour les catalogues gettext, et les [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md) permettent de séparer le contenu par langue au lieu de regrouper les locales dans un seul fichier.

- [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)
- [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md)
- [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md)

</Question>
<Question title="Dois-je déplacer mon contenu clé par clé ?">

Non. Lancez `npx intlayer extract` et Intlayer lit vos fichiers source, en extrait les chaînes destinées aux utilisateurs et écrit un fichier `.content` à côté de chacun, de sorte que vous relisez un diff plutôt que de copier des chaînes dans un catalogue une par une. Voir la [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md).

- [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)

Pour un pipeline entièrement automatisé, le [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) fait la même chose au moment du build sur du code source JSX, TSX, Vue et Svelte, en générant les dictionnaires à chaque changement, de sorte qu'il n'y a aucune clé à maintenir à la main. Il fonctionne par analyse statique : les chaînes qui n'existent qu'à l'exécution restent hors de portée, et il a besoin de quelques annotations pour distinguer le texte destiné aux utilisateurs de la logique applicative.

- [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

</Question>
<Question title="Quels outils d'éditeur et d'agent IA sont disponibles ?">

Cinq éléments, tous optionnels :

- **[Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)** : passez d'une clé `useIntlayer` au fichier de contenu qui la déclare, extrayez du contenu depuis un composant, et lancez build, fill, test, push et pull depuis la palette de commandes ou un onglet Intlayer dédié.
- **[Serveur LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)** : la même connaissance dans tout éditeur qui parle LSP, avec aller à la définition, rechercher toutes les références, aperçus au survol d'une valeur traduite, autocomplétion des clés et des champs, et un avertissement lorsqu'une clé n'est déclarée nulle part. Il résout aussi les appels `i18next`, `react-i18next`, `next-intl` et `use-intl`, ce qui aide pendant la migration.
- **[Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** : expose la documentation et la CLI d'Intlayer à Cursor, VS Code, Claude Desktop, Claude Code et ChatGPT, afin qu'un assistant réponde à partir de la documentation actuelle au lieu de deviner, et puisse exécuter lui-même des commandes telles que `intlayer fill`.
- **[Compétences d'agent](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)** : des compétences ciblées telles que `intlayer-config`, `intlayer-cli` et `intlayer-content`, plus une par framework, qui apprennent à un agent votre configuration de routage et les types de nœuds de contenu.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/eslint.md)** : `no-raw-text` signale les chaînes codées en dur, avec d'autres règles pour les clés de dictionnaire statiques et le contenu inutilisé.

</Question>
<Question title="Quel contenu faut-il déplacer vers Studio ?">

Le contenu qui change souvent et n'appartient pas à une version : le texte des pages d'accueil, la formulation des tarifs, les annonces, tout ce qu'une équipe marketing possède. Le contenu qui fait partie de l'interface, comme les libellés de boutons et les erreurs de formulaire, est mieux laissé en dictionnaires locaux, où il est relu avec le code qui l'utilise.

</Question>
<Question title="Que se passe-t-il si Studio est injoignable ?">

L'application se replie sur la déclaration locale du dictionnaire, si bien qu'une défaillance réseau ou une panne se dégrade vers le contenu livré avec votre build plutôt que vers une page vide. C'est pourquoi il importe de conserver une déclaration locale pour chaque dictionnaire distant.

</Question>
<Question title="Puis-je auto-héberger Studio ?">

Oui. Studio peut tourner sur votre propre infrastructure, ce qui est la réponse habituelle lorsque le contenu ne doit pas quitter votre réseau. Voir [auto-héberger Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md).

- [auto-héberger Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

</Question>
<Question title="Les éditeurs de contenu ont-ils besoin d'un développeur pour publier un changement ?">

Non, c'est tout l'intérêt des dictionnaires distants : un éditeur modifie le texte dans Studio et, avec [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/live.md) activé, le site en cours d'exécution le reflète sans attendre un build.

- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/live.md)

</Question>
<Question title="Puis-je automatiser Studio au lieu d'utiliser l'interface ?">

Oui. Le SDK `@intlayer/api` expose les mêmes endpoints que l'interface, vous pouvez donc récupérer des projets, lire des dictionnaires et pousser des mises à jour depuis un script ou un pipeline. La section ci-dessus montre l'authentificateur et les endpoints.

</Question>
<Question title="Studio prend-il en charge les tests A/B de traductions ?">

Oui. Les dictionnaires distants prennent en charge les [variantes de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md), et les [analyses](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md) indiquent comment chaque variante est exposée, si bien qu'un changement de formulation peut être mesuré plutôt que débattu.

- [variantes de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md)
- [analyses](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md)

</Question>
<Question title="Studio est-il gratuit ?">

La bibliothèque Intlayer, la CLI, le compilateur et l'éditeur visuel sont gratuits et open source sous licence Apache 2.0. Studio hébergé est un service payant optionnel, et il peut être [auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md) à la place.

- [auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

</Question>

</FAQ>
