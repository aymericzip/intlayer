---
createdAt: 2026-07-08
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Analytics : exposition du contenu et tests A/B"
description: Découvrez comment @intlayer/analytics suit les vues de pages/locales et l'exposition du contenu, et comment l'utiliser pour exécuter des tests A/B sur votre contenu Intlayer.
keywords:
  - Analytique
  - Tests A/B
  - Audience
  - Internationalisation
  - Documentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "Utilisateurs connectés et leurs attributs avec `identify()`, filtres par langue, identité et attribut dans Studio, visites de l'équipe exclues des rapports, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` remplace `useConversion()` et `useExperiment()` : les expériences viennent des flags, les objectifs sont attribués automatiquement. Les exports Analytics passent par le point d'entrée `/analytics` (ex. `react-intlayer/analytics`) et sont retirés de la racine du package"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Activer les analytics par défaut dès que `@intlayer/analytics` est installé"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, package @intlayer/analytics, suivi au niveau du provider/node, tests A/B, dashboard"
author: aymericzip
---

# Documentation Analytique Intlayer

`@intlayer/analytics` est un package compagnon optionnel qui vous indique **quel contenu est réellement affiché** à vos visiteurs (quelle page, dans quelle locale, et quel élément de contenu traduit spécifique) afin que vous puissiez comprendre votre audience et exécuter des **tests A/B sur le contenu**.

## Table des matières

<TOC/>

## Ce qu'il suit

`@intlayer/analytics` regroupe trois types d'événements anonymes en lots :

| Événement          | Capturé où                                           | Ce qu'il vous indique                                                                                                                       |
| ------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | Niveau Provider (`IntlayerProvider`)                 | Quelle page et locale une session a consulté, lors du chargement initial, du changement de route ou du changement de locale.                |
| `content_exposure` | Niveau Nœud (`useIntlayer` / plugins d'interpréteur) | Quelle clé de dictionnaire / chemin de clé a été réellement résolu et affiché, et, si faisant partie d'une expérience, quelle **variante**. |
| `conversion`       | Partout où vous appelez `track()`                    | Un objectif atteint (inscription, clic, achat…), aussi compté pour le bras de chaque expérience en cours.                                   |

Les événements sont collectés en mémoire et envoyés sous forme d'une **seule requête groupée (batch) environ toutes les 20 secondes**, jamais à chaque frappe au clavier ou rendu, donc l'analytique n'impacte jamais le temps de premier rendu. Un objectif `track()` fait exception : il est envoyé immédiatement.

## Comment cela propulse les tests A/B sur le contenu

Les [expériences](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/ab_testing.md) décident quelle valeur d'un flag, et donc quelle [variante](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md) de votre contenu, reçoit chaque visiteur. Analytics boucle la boucle sans code en plus :

1. Chaque page vue enregistre le bras de chaque expérience à laquelle le visiteur participe.
2. Chaque visiteur qui atteint un objectif `track()` compte une seule fois pour ces bras, quelle que soit la page.
3. La page de l'expérience, dans le dashboard, compare les bras et vous dit quand l'un d'eux gagne.

- [Tests A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/ab_testing.md)

## Pourquoi utiliser Intlayer Analytics plutôt que Google Analytics ?

Google Analytics compte le trafic. Intlayer Analytics vous indique aussi quel contenu et quelle traduction chaque visiteur a vus, dans la plateforme où vous éditez ce contenu.

<AccordionGroup>
<Accordion header="Légèreté">

Le client pèse **environ 4 KB gzippé**, se charge en lazy depuis votre propre bundle et envoie **une seule requête groupée toutes les ~20 secondes**. Google Analytics charge `gtag.js` depuis un domaine tiers : environ 150 KB compressés, soit 450 KB de JavaScript à parser (mesuré en décembre 2026).

</Accordion>
<Accordion header="Plateforme all-in-one">

Contenu, traductions, variantes, A/B tests, conversions et analytics sont réunis dans **un seul dashboard et une seule API**. Google Analytics ne propose plus d'A/B tests depuis l'arrêt de Google Optimize en septembre 2023 : il faut un second outil, et le code qui relie les deux.

</Accordion>
<Accordion header="Pensé pour les apps multilingues">

Intlayer enregistre **la locale réellement servie par votre app**, alors que la dimension Langue de Google Analytics reflète le réglage du navigateur. Locale et pays sont deux rapports distincts, car les francophones ne vivent pas tous en France. Chaque exposition indique la clé de dictionnaire, la locale et la variante affichées : vous voyez quelle traduction performe.

</Accordion>
<Accordion header="Confidentialité">

**Aucun cookie**, là où Google Analytics dépose des cookies `_ga` valables deux ans. L'ID de session est propre à chaque onglet et rotatif ; le backend n'en stocke que le hash SHA-256 et jamais l'adresse IP. Les statistiques journalières ne gardent que le pays, tandis que la vue live garde aussi la ville et des coordonnées arrondies à environ 1 km, pendant une heure. Rien n'est partagé avec Google, et vous pouvez [auto-héberger](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md) le backend pour garder les données sur votre propre infrastructure. Les rollouts de flags et les expériences ajoutent un seul cookie anonyme, `INTLAYER_VISITOR`, qui garde chaque visiteur dans le même bras. L'option [`crossDomain`](#visites-entre-sous-domaines), désactivée par défaut, ajoute le cookie `INTLAYER_SESSION`.

</Accordion>
<Accordion header="Plug and play">

Pas de balise script, pas de tag manager, pas de code d'événement. Installez `@intlayer/analytics` : le provider Intlayer que vous montez déjà enregistre les pages vues, les changements de locale et les expositions de contenu, avec vos configurations `auth` et `studio` existantes.

</Accordion>
<Accordion header="Historique long terme">

Les totaux journaliers des pages vues, expositions de contenu et conversions **n'expirent jamais** : vous pouvez comparer d'une année sur l'autre. Les utilisateurs actifs couvrent les 400 derniers jours. Sur les propriétés Google Analytics 4 standard, les données au niveau des événements utilisées dans les explorations sont conservées 14 mois au maximum.

</Accordion>
<Accordion header="Agents IA">

Avec une clé d'accès, le [serveur MCP d'Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md) donne à votre agent IA à la fois les analytics et les dictionnaires. Il peut repérer la locale qui sous-performe, réécrire sa traduction ou son call to action, puis lire les résultats de l'A/B test.

</Accordion>
</AccordionGroup>

## Installation

`@intlayer/analytics` est une **dépendance optionnelle** de chaque package de framework (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …) : la plupart des projets l'ont donc déjà. Installez-la explicitement si votre configuration ignore les dépendances optionnelles (`npm install --no-optional`, les installations avec `NODE_ENV=production` de certains gestionnaires de packages, …) :

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

Installer le package active l'analytique, une fois `auth.clientId` défini : `analytics.enabled` vaut `true` par défaut, et `@intlayer/config` le résout à `false` dès que le package est introuvable dans votre projet. Si vous ne l'installez pas, chaque point d'intégration se résout en une opération vide (no-op), voir [Zéro coût quand non installé](#zero-cout-quand-non-installe) ci-dessous.

## Configuration

L'analytique ne nécessite aucune configuration pour démarrer : elle est **activée par défaut** et **réutilise les blocs de configuration `auth` et `studio` existants** pour son endpoint et sa clé de projet.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Seuls les domaines du projet peuvent envoyer des événements
    clientId: "your-client-id", // Aussi utilisé comme clé de projet analytique
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Également utilisé comme endpoint d'ingestion d'analytique
  },
};

export default config;
```

- `auth.backendURL`: l'URL de base vers laquelle les événements analytiques sont envoyés (`POST {backendURL}/api/public/events`).
- `auth.clientId` : la clé de projet **publique**. Elle identifie le projet quand le SDK demande un token d'ingestion, et sert d'**interrupteur d'activation** : l'analytique reste complètement désactivée (et éliminée par tree-shaking, voir ci-dessous) tant que `clientId` n'est pas configuré.
- `auth.clientSecret` : **jamais utilisé par l'analytique, et jamais envoyé au navigateur.** C'est un identifiant réservé au serveur.

La clé d'accès n'a besoin d'aucun droit particulier pour envoyer des événements. Le droit `analytics:read` couvre uniquement la lecture des rapports, par exemple depuis le serveur MCP.

`auth.applicationURL` est requis, et envoyé au projet avec `npx intlayer config push`. Seuls les événements envoyés depuis son domaine et ses sous-domaines, ou depuis [les autres domaines du projet](#sites-sur-plusieurs-domaines), sont enregistrés. Avec `https://example.com`, `www.example.com` et `fr.example.com` sont acceptés. Les événements venant de `localhost`, des déploiements de preview sur un autre domaine et des requêtes sans en-tête `Origin`, comme celles des applications natives, sont ignorés. Si l'application est sur un autre domaine en staging, créez un [environnement](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/projects.md#use-environments) et envoyez son URL avec `npx intlayer config push --env staging`. Ses événements sont alors acceptés, et comptent dans les mêmes rapports.

Utilisez un projet par application : les rapports d'un projet décrivent alors une seule audience, et ses flags et clés d'accès ne concernent que cette application. Les projets peuvent [partager des dictionnaires](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md#projectids-string), donc plusieurs applications peuvent utiliser le même contenu.

Si la clé d'accès est refusée, le SDK écrit une erreur dans la console du navigateur. Soit la clé n'existe pas (vérifiez `auth.clientId`), soit la page n'est pas sur un [domaine du projet](#sites-sur-plusieurs-domaines).

Si vous auto-hébergez (self-host) Intlayer, l'analytique pointe automatiquement vers votre propre instance puisqu'elle partage `auth.backendURL`.

### Désactiver l'analytique

Le bloc optionnel `analytics` permet d'ajuster, ou de désactiver, la collecte :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // Par défaut : true, exclut toute l'intégration du bundle
    flushInterval: 20_000, // Millisecondes entre deux envois groupés
    sampleRate: 1, // Fraction des sessions enregistrées, de 0 (aucune) à 1 (toutes)
  },
};

export default config;
```

Désinstaller `@intlayer/analytics` produit le même effet que `enabled: false`. Consultez la [référence de configuration](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#configuration-des-analytics-(analytics-configuration)>) pour la liste complète des champs.

- [référence de configuration](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#configuration-des-analytics-(analytics-configuration)>)

## Utilisation

### Suivi automatique au niveau du provider

Aucune modification de code n'est requise. Une fois que `@intlayer/analytics` est installé et que `auth.clientId` est configuré, `IntlayerProvider` effectue automatiquement les actions suivantes :

- initialise le client d'analytique au montage (mount),
- enregistre un `page_view` au chargement initial,
- enregistre un `page_view` à chaque changement de route ou de locale,
- démarre la boucle de flush d'environ 20s et vide tous les événements restants au démontage / fermeture d'onglet (via `fetch(..., { keepalive: true })`, avec un repli vers `navigator.sendBeacon`).

Le point d'entrée diffère selon le framework, mais dans tous les cas c'est celui que vous utilisez déjà pour configurer Intlayer, il n'y a donc rien de plus à ajouter :

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` monte le provider d'analytique en interne.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer` réexporte le `IntlayerProvider` de React, donc l'analytique est câblée de la même manière.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    Le plugin `intlayer` enregistre les hooks d'analytique sur le cycle de vie du composant racine.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Avec Nuxt, `nuxt-intlayer` installe le plugin pour vous : il n'y a rien à faire.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` démarre l'analytique depuis le composant qui configure Intlayer.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Garde la locale synchronisée lors de la navigation entre locales
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` monte le provider d'analytique en interne.

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider` monte le provider d'analytique de façon paresseuse (lazy), afin que ce chunk reste hors du chemin critique.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()` inclut déjà `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > N'utilisez `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) seul que si vous gérez les providers individuellement.

  </Tab>
</Tabs>

### Suivi automatique au niveau des nœuds

Chaque fois que `useIntlayer` résout un élément de contenu pour l'affichage, l'interpréteur signale un événement `content_exposure` pour ce(tte) `dictionaryKey` + chemin de clé + locale exacte, là encore, aucune modification de code n'est requise. Chaque nœud est compté une fois par page vue : une liste qui se re-rend 50 fois envoie un seul événement, pas 50.

### Suivre les objectifs

Appelez `track()` là où un visiteur atteint un objectif : une inscription, un clic sur un call to action, un achat. `useTracker()` a la même signature dans chacun de ces packages de framework :

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

Passez une valeur pour la sommer par objectif, comme un chiffre d'affaires : `track("purchase", { value: 49 })`.

Chaque objectif apparaît dans la section **Signaux** de la page Analytics. Si le visiteur participe à une [expérience](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/ab_testing.md), l'objectif est aussi compté pour le bras qu'il a reçu : rien à passer.

- [Tests A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/ab_testing.md)

### Utilisateurs connectés

`identify()` indique à Intlayer quel utilisateur visite votre app, avec le JWT que votre app lui donne déjà. Un utilisateur compte alors une seule fois par jour, même sur plusieurs appareils. Vous pouvez aussi décrire l'utilisateur, pour comparer des groupes dans les rapports.

Déclarez qui signe les tokens, puis lancez `npx intlayer config push`. Passez cette étape si vous avez déjà défini `database.auth.jwt` pour [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_database.md) : les analytics utilisent les mêmes émetteurs par défaut.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

Appelez `identify()` quand un utilisateur se connecte, et `identify(null)` quand il se déconnecte :

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // Votre librairie d'authentification

  const token: string = getToken(); // Le JWT de l'utilisateur

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // Optionnel : ce que vous savez de l'utilisateur
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()` renvoie `identify` dans le package de chaque framework. Appelez-le à nouveau quand votre librairie d'authentification renouvelle le token, comme le fait l'effet ci-dessus. Avec un token expiré, les événements suivants sont comptés sans utilisateur.

- Le serveur Intlayer vérifie la signature du token. Un token refusé ne bloque rien : la visite est comptée comme anonyme.
- `session` accepte tout attribut connu de votre app, comme `plan` ou `company_size`. Aucun n'est obligatoire : omettez ceux que vous n'avez pas, même pour certains utilisateurs seulement.
- 20 attributs au maximum sont gardés, 2 KB au total. Un nom commence par une lettre et contient des lettres, des chiffres, `_` ou `-`. Les valeurs sont du texte, des nombres ou des booléens. Noms et valeurs ont 64 caractères au maximum. Les autres sont ignorés.
- Le serveur transforme `age` en tranche, comme `25-34`, et ne garde pas l'âge exact.
- Un `company_size` donné en nombre devient aussi une tranche, comme `11-50`. Donnez `country` sous forme de code ISO, comme `FR` : Studio affiche le nom du pays.
- Les attributs apparaissent dans l'audience, sous **Utilisateurs connectés**, dans la section **Comparer** des [funnels](#funnels) et dans les [filtres](#filtrer-les-visiteurs).
- Ils ne s'appliquent qu'aux nouvelles visites. Les statistiques passées ne changent pas.

> N'envoyez jamais un attribut qui identifie une personne, comme un email ou un nom. L'âge et le genre sont des données personnelles : informez vos visiteurs que vous les collectez.

### Votre équipe

Les visites des membres de votre projet ont le profil `team`, que les rapports excluent sauf si vous le sélectionnez. Elles sont aussi exclues des résultats des expériences. Une visite appartient à l'équipe dans l'un de ces cas :

- **Même appareil que Studio** : un membre a ouvert Studio avec le même réseau et le même navigateur au cours des 30 derniers jours.
- **Même email** : le JWT donné à `identify()` contient l'email d'un membre, avec le claim `email_verified` à `true`.

Un membre qui visite votre site depuis un réseau où il n'a jamais ouvert Studio est compté comme visiteur. À l'inverse, un visiteur qui partage le réseau et la version exacte du navigateur d'un membre, par exemple dans le même bureau, est pris pour l'équipe. Activez `deviceSignature` pour les distinguer :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // Par défaut: false
  },
};

export default config;
```

Le SDK compare alors aussi la taille de l'écran, le nombre de cœurs du processeur, la plateforme, les points tactiles, le fuseau horaire et les langues de l'appareil. Le rapport compte aussi les tailles d'écran des visiteurs, et distingue les iPad des Mac.

> Lire ces caractéristiques est une forme de fingerprinting, qui exige le consentement du visiteur dans l'Union européenne. Le SDK ne les lit pas tant que l'option `isCookieEnabled` du provider Intlayer vaut `false`. Cette option vaut `true` par défaut : si votre site a une bannière de consentement, passez `false` jusqu'à ce que le visiteur accepte.

## Sites sur plusieurs domaines

Une app peut servir ses langues depuis des sous-domaines (`fr.example.com`) ou d'autres domaines (`example.cn`). Utilisez partout la même clé d'accès : les visites comptent alors dans les mêmes rapports.

- Les **sous-domaines** de `auth.applicationURL` sont toujours acceptés.
- Les **domaines des locales**, définis dans [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#configuration-du-routage-(routing-configuration)>), sont acceptés aussi.
- **Tout autre domaine**, comme un miroir de votre site, va dans `auth.applicationURL`, qui accepte une liste. Studio et l'éditeur visuel ouvrent la première URL par défaut. Passez à une autre depuis la barre supérieure.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

Lancez `npx intlayer config push` après avoir changé ces domaines : le backend les lit depuis le projet. Chaque domaine accepte aussi ses sous-domaines. Les visites de tout autre domaine sont refusées, même avec votre clé d'accès.

Pour lire les visites d'un seul domaine, [filtrez les rapports](#filtrer-les-visiteurs) par domaine. Le domaine n'est enregistré que pour les nouvelles visites.

## Visites entre sous-domaines

Par défaut, un visiteur qui passe de `example.com` à `app.example.com` commence une nouvelle visite. Activez `crossDomain` dans la configuration de chaque application pour garder le même identifiant de visite :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // Par défaut: false
  },
};

export default config;
```

Le SDK stocke l'identifiant de visite dans le cookie `INTLAYER_SESSION`, sur le domaine le plus large que le navigateur accepte : il n'y a donc aucun domaine à renseigner. Le cookie est supprimé après 30 minutes sans page vue ni objectif. Les onglets ouverts sur le site comptent alors pour une seule visite.

- Des domaines différents (`example.com` et `example.app`) gardent des visites séparées.
- Les rapports et les funnels lisent toujours un seul projet à la fois.

> Ce cookie peut exiger le consentement du visiteur, notamment dans l'Union européenne. Le SDK ne l'écrit pas, et le supprime, tant que l'option `isCookieEnabled` du provider Intlayer vaut `false`.

## Confidentialité & performance

- **Anonyme par conception** : les sessions sont identifiées par un ID rotatif ; le backend ne stocke jamais qu'un **hash SHA-256** de cet ID, jamais l'ID brut, jamais une adresse IP.
- **Utilisateurs connectés** : avec [`identify()`](#utilisateurs-connectes), les données deviennent pseudonymes. Le backend stocke un hash à clé de l'ID utilisateur, différent dans chaque projet, et les attributs de `session`. Il ne stocke jamais le token ni l'email. Mentionnez-le dans votre politique de confidentialité.
- **Appareils de l'équipe** : seuls les appareils des membres qui ouvrent Studio sont stockés, sous forme de hashs à clé, pendant 30 jours. Le hash d'un visiteur est comparé à ceux-ci, puis supprimé.
- **Expériences** : l'id `INTLAYER_VISITOR` n'est envoyé qu'avec les expositions et les objectifs d'expérience, pour que chaque visiteur compte une seule fois.
- **Visites** : pour calculer les [funnels](#funnels), les pages et les objectifs de chaque session sont conservés dans l'ordre pendant 91 jours, avec l'ID de session hashé, la locale et le code pays.
- **Localisation** : les statistiques journalières et les visites ne gardent qu'un code pays. La vue live garde aussi la ville et des coordonnées arrondies à environ 1 km, pendant une heure. Les deux viennent des en-têtes de géolocalisation du CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). Si ces en-têtes n'ont pas de coordonnées, le backend cherche l'IP dans une base locale, puis l'oublie (`GEOIP_DISABLED=true` désactive cette recherche en self-hosting).
- **Appareils** : les statistiques journalières gardent le type d'appareil, le système d'exploitation et le navigateur, sans leurs versions. Le backend les lit dans l'en-tête `User-Agent`, qu'il ne stocke pas. La taille d'écran n'est ajoutée qu'avec `deviceSignature`.
- **Les URL excluent les paramètres de recherche** par défaut, les chaînes de requête (query strings) ne sont donc jamais capturées.
- **Échantillonnage (sampling)** : `sampleRate` n'enregistre qu'une fraction des sessions sur les applications à fort trafic. Les objectifs et les expositions d'expérience sont toujours enregistrés. Avec une valeur inférieure à `1`, un funnel qui mélange pages et objectifs ne voit pas les visites écartées.
- **Envoi en lots (batched)** : une requête environ toutes les 20 secondes (`flushInterval`), ou plus tôt dès que 500 événements sont en attente. Seul un objectif `track()` part immédiatement.

### Zéro coût quand non installé

Sans `@intlayer/analytics` installé, avec `analytics.enabled: false` ou sans `auth.clientId`, l'intégration est retirée de votre bundle au build : pas de code en plus, pas de requête, pas d'erreur.

Les sessions dans l'éditeur visuel Intlayer ne sont jamais comptées.

## Vérifier que tout fonctionne

Les nouveaux événements mettent un moment à apparaître dans Studio. Pour tester l'installation sans attendre, utilisez l'une de ces méthodes :

- **Depuis Studio** : tant que la page **Analytics** n'a pas encore de données, elle affiche un bouton qui teste l'installation.
- **Depuis votre site** : ouvrez l'[extension Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/chrome_extension.md#tester-les-fonctionnalites-intlayer-de-votre-site), cliquez sur **Tester les fonctionnalités Intlayer**, connectez-vous, puis cliquez sur **Vérifier l'analytique**.

Aucune des deux ne nécessite de route dans votre application. Le serveur Intlayer visite votre `auth.applicationURL` comme un visiteur et regarde ce que le SDK envoie. Il vérifie que :

1. Le SDK est dans la page : `@intlayer/analytics` est installé et `auth.clientId` était défini au moment du build.
2. La clé d'accès existe et appartient à votre projet.
3. La page est sur un [domaine du projet](#sites-sur-plusieurs-domaines).

La visite n'est pas comptée dans vos statistiques. Le site doit être public : `localhost` ne peut pas être testé.

## Tableau de bord : Page Analytique

Une fois que votre projet a collecté des événements, la page **Analytics** dans [Intlayer Studio](https://studio.intlayer.org/analytics) (visible dans la barre latérale une fois qu'un projet est sélectionné) affiche :

- **Utilisateurs actifs** : visiteurs uniques sur la fenêtre sélectionnée, d'une vue live et la dernière heure jusqu'à 3 ans, ou depuis le début. Les fenêtres de plus de 30 jours apparaissent quand l'historique est suffisant.
- **Utilisateurs aujourd'hui** et **utilisateurs au cours des 7 derniers jours**.
- **Pages vues** sur la fenêtre sélectionnée.
- Un **graphique d'évolution** des visiteurs uniques quotidiens.
- Des onglets de répartition par **Locales**, **Emplacement (Location)** et **Pages**, classant votre audience par locale, par pays et par page.
- **Appareils** : les visiteurs par type d'appareil (ordinateur, mobile, tablette, télévision), système d'exploitation, navigateur et taille d'écran. La taille d'écran nécessite `deviceSignature`. Seules les nouvelles visites sont comptées.
- **Signaux** : un graphique par objectif envoyé avec `track()`, par jour, avec les expériences qui l'ont compté.
- **Funnels** : la part des visites qui passent d'une étape à la suivante, par locale et par pays.

Par défaut, tous les visiteurs sont comptés sauf [votre équipe](#votre-equipe).

<StudioView page="analytics" />

### Filtrer les visiteurs

L'audience, les signaux et les funnels partagent un même filtre : ce que vous sélectionnez dans l'un s'applique aux deux autres, et Studio le retient pour chaque projet. Choisissez les visiteurs à compter :

- **Langue** : les langues de votre projet. Un funnel garde les visites dont la première étape est dans l'une d'elles.
- **Domaine** : affiché dès que votre application est visitée sur plusieurs domaines. Comme l'identité, ce filtre couvre les 90 derniers jours au maximum.
- **Identité** : tous les visiteurs, les [utilisateurs connectés](#utilisateurs-connectes) ou les visiteurs anonymes.
- **Mon équipe** : [votre équipe](#votre-equipe) est exclue par défaut. Incluez-la avec les autres visiteurs, ou affichez uniquement votre équipe.
- **Attributs** : une section pour chaque attribut envoyé à `identify()` par votre app au cours des 90 derniers jours, avec ses 50 valeurs les plus fréquentes. **Non renseigné** sélectionne les utilisateurs connectés sans cet attribut. `age` et `company_size` se filtrent entre un minimum et un maximum.

Plusieurs valeurs d'un même attribut s'additionnent. Plusieurs attributs restreignent la sélection : `plan: pro` et `region: Brittany` gardent les utilisateurs qui correspondent aux deux.

La langue seule garde toutes les périodes, mais le parcours des utilisateurs couvre alors au plus les 90 derniers jours. Un rapport filtré par identité ou attribut est calculé à partir des visites, conservées 91 jours :

- Les périodes de plus de 90 jours ne sont pas disponibles.
- `/fr/pricing` compte comme `/pricing`, et une page rechargée plusieurs fois de suite compte une fois : les pages vues peuvent donc être moins nombreuses que sans filtre.
- Les signaux n'affichent pas les expériences qui les ont comptés.

### Funnels

Un funnel est une liste ordonnée d'étapes, comme page d'accueil, tarifs, inscription, achat. Ouvrez la [section Funnels](https://studio.intlayer.org/analytics#funnels), qui affiche tous vos funnels dans une grille. Cliquez sur **Créer** pour en ajouter un.

- Recherchez un funnel par son nom, ou par une page ou un objectif de ses étapes. Dans les filtres, **Signaux** et **Pages** gardent les funnels qui utilisent les éléments sélectionnés.
- Glissez une carte par sa poignée pour arranger la grille, ou placez le focus sur la poignée et appuyez sur les flèches du clavier. L'ordre est enregistré dans votre navigateur.
- Cliquez sur **Agrandir** sur une carte pour voir les détails, ou passez à la liste pour afficher chaque funnel en pleine largeur.

Un funnel ouvert bascule entre **Résultats** et **Modifier**. Changez son nom dans **Modifier**. Un funnel sans nom prend celui de sa première et de sa dernière étape, comme `/pricing → signup`.

Dans **Modifier**, construisez les étapes :

- Glissez une page ou un objectif entre deux étapes pour l'insérer, ou cliquez dessus pour l'ajouter à la fin.
- Déposez-le sur une étape pour accepter l'un ou l'autre. C'est utile pour les chemins traduits, comme `/pricing` ou `/tarifs`.
- Glissez une étape pour la déplacer, ou placez le focus sur sa poignée et utilisez les flèches haut et bas.
- Saisissez un chemin avec `*` dans le champ de recherche pour cibler plusieurs pages, comme `/blog/*`.

**Résultats** dessine le funnel : il se rétrécit à mesure que des visites sont perdues. Sous chaque étape, lisez combien de visites ont été perdues, où elles sont allées ensuite et le temps médian jusqu'à l'étape suivante. Dépliez **Comparer** pour classer chaque locale, pays ou attribut de vos [utilisateurs connectés](#utilisateurs-connectes), et voir les étapes où l'un d'eux est nettement sous les autres.

Comment les visites sont comptées :

- Une visite correspond à un onglet du navigateur. Les visiteurs peuvent ouvrir d'autres pages entre deux étapes.
- Les préfixes de locale sont ignorés : `/fr/pricing` compte comme `/pricing`.
- Les périodes sont de 7, 30 ou 90 jours. Les visites antérieures à la sortie des funnels ne sont pas incluses.

Les membres du projet peuvent enregistrer des funnels. Les reviewers peuvent en construire un et l'explorer, mais pas l'enregistrer.

### Supprimer les données

Les admins du projet peuvent supprimer les données collectées dans [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone), par exemple pour retirer les visites d'une période de test :

- **Supprimer les données d’audience** : pages vues, visiteurs, localisations et navigation. Les funnels repartent de zéro.
- **Supprimer les données des signaux** : les objectifs envoyés avec `track()`.
- **Supprimer les données d’exposition du contenu** : le nombre d'affichages de chaque contenu.
- **Supprimer les résultats de toutes les expériences** : participants et conversions des tests A/B.
- **Supprimer toutes les données analytiques** : tout ce qui précède.

La suppression couvre tous les environnements du projet et elle est irréversible. Vos funnels enregistrés, vos expériences et votre contenu sont conservés, et les nouvelles visites continuent d'être enregistrées.

## Questions fréquentes

<FAQ>

<Question title="Pourquoi Intlayer Analytics n'affiche-t-il aucune donnée en localhost ?">

Les événements ne sont enregistrés que s'ils proviennent du domaine de `auth.applicationURL`, de l'un de ses sous-domaines ou d'[un autre domaine du projet](#sites-sur-plusieurs-domaines). Intlayer ignore les événements venant de `localhost`, des déploiements de preview sur un autre domaine, ainsi que les requêtes sans en-tête `Origin`. Pour un domaine de staging, créez un environnement et poussez son URL avec `npx intlayer config push --env staging`. Pour vérifier un site public, utilisez le test d'installation dans Studio ou dans l'extension navigateur Intlayer.

</Question>

<Question title="Comment voir quelles langues utilisent les visiteurs de mon application React ou Next.js ?">

Installez `@intlayer/analytics`, définissez `auth.clientId` et gardez votre `IntlayerProvider` monté. Chaque page vue enregistre la locale servie par votre application, au premier chargement, au changement de route et au changement de langue. Ouvrez la page Analytics dans Intlayer Studio, puis l'onglet **Locales** pour classer votre audience par langue. **Location** est un onglet distinct, vous pouvez donc comparer la langue servie avec le pays du visiteur.

</Question>

<Question title="Puis-je suivre les traductions affichées aux utilisateurs sans ajouter de code d'événement ?">

Oui. Quand `useIntlayer` résout du contenu à afficher, l'interpréteur envoie un événement `content_exposure` avec la clé du dictionnaire, le chemin de la clé et la locale. Il ajoute la variante quand le contenu fait partie d'une expérimentation. Chaque nœud compte une seule fois par page vue, les re-renders ne gonflent donc pas les chiffres. Vous n'écrivez des appels `track()` que pour des objectifs comme une inscription ou un achat.

</Question>

</FAQ>

## Liens utiles

- [Dictionnaires dynamiques - Collections et variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md)
- [Intlayer Studio - SDK Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Éditeur Visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)
- [Guide d'auto-hébergement (Self-Hosting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)
