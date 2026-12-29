---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | Mettez à jour le contenu de votre app en production sans rebuild
description: Mettez à jour le contenu d'une application en cours d'exécution, en production aussi, depuis Intlayer Studio ou l'éditeur visuel, sans la reconstruire ni la redéployer.
keywords:
  - Synchronisation en direct
  - Live Content
  - Studio
  - Éditeur Visuel
  - Internationalisation
  - Documentation
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "TanStack Start, React Router, Nuxt, SvelteKit et SolidStart rendent le nouveau contenu côté serveur, route `/_intlayer/health`, option `--snapshot`, `intlayer live` s'arrête avec votre application. Renommage de la configuration `liveSync` en `liveContent`. Mode proxy (`intlayer live 3000:4143`), routes live sous `/_intlayer`, `liveSyncURL` optionnel (origine uniquement), pages mises à jour sans rechargement dans tous les modes d'import, plus aucune écriture dans `.intlayer`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Déplacé depuis la documentation du CMS Intlayer vers sa propre page"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Ajout de la documentation sur la synchronisation en direct"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Remplacement du champ `hotReload` par `liveSync`"
author: aymericzip
---

# Intlayer Live Content

Live Content met à jour le contenu d'une application en cours d'exécution, en production aussi, sans rebuild ni redéploiement : les changements faits dans [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md) ou dans l'éditeur visuel lui parviennent. Les pages ouvertes se mettent à jour sans rechargement, et votre serveur rend le nouveau contenu.

Votre application garde le contenu de son build. `intlayer live` tourne à côté, garde les changements de Studio en mémoire et ne sert que les dictionnaires modifiés depuis le build. Il n'écrit jamais dans `.intlayer`, donc il fonctionne dans des conteneurs en lecture seule.

## Table des matières

<TOC/>

## Activer Live Content

<Steps>
<Step number={1} title="Activez-le dans votre configuration">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Clé d'accès de votre projet, pour recevoir les changements de Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Refaites un build de votre application après ce changement : chaque dictionnaire porte une révision que Live Content compare. Live Content fonctionne avec tous les `importMode`.

Les routes live sont toujours sous `/_intlayer`. Sans `liveContent.url`, les pages les cherchent sur l'origine de votre application : le mode proxy ci-dessous les y sert, ce qui fonctionne sur n'importe quel domaine sans changement de CORS ni de CSP.

</Step>
<Step number={2} title="Démarrez votre application derrière intlayer live">

`intlayer live 3000:4143` écoute sur le port `3000`, démarre votre application sur le port `4143`, lui transmet chaque requête et sert les routes live sous `/_intlayer`. Votre application reçoit son port dans la variable d'environnement `PORT`.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite ne lit pas `PORT` : donnez-lui le second port avec `--port`. Avec `--strictPort`, Vite s'arrête au lieu de passer à un autre port lorsque celui-ci est pris.

  </Tab>
  <Tab label="Serveur Node" value="node">

Pour un serveur construit par TanStack Start, React Router, Nuxt, SvelteKit, SolidStart ou Astro qui lit `PORT` :

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

L'application tourne sur un appareil, pas derrière un proxy : lancez `intlayer live` seul et faites pointer `liveContent.url` vers l'IP de votre ordinateur.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 10.0.2.2 sur l'émulateur Android
},
```

  </Tab>
</Tabs>

Sans ports, `intlayer live` tourne seul et ne sert pas votre application. Définissez `liveContent.url` sur son origine, sans chemin : `intlayer live` écoute sur le port de cette URL (`4000` si elle n'en a pas).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

`intlayer live` s'arrête au démarrage lorsqu'une `liveContent.url` locale ne pointe pas vers le port qu'il écoute, comme `http://localhost:4000` avec `intlayer live 3000:4143`. Derrière un reverse proxy, où l'URL publique a un autre port, définissez `liveContent.port` sur le port que `intlayer live` écoute.

</Step>
<Step number={3} title="Modifiez un dictionnaire dans Studio">

Ouvrez votre application et enregistrez un changement dans Studio : les composants qui affichent ce dictionnaire se mettent à jour en quelques secondes.

</Step>
</Steps>

## Deux façons de lancer intlayer live

|                               | Derrière `intlayer live` (proxy)              | Sur son propre port                                                                      |
| ----------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Commande                      | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                                      |
| `liveContent.url`             | Non défini                                    | Origine publique de `intlayer live`                                                      |
| Ports publics                 | Un                                            | Deux : votre application et `intlayer live`                                              |
| `connect-src` de votre CSP    | Aucun changement                              | Doit autoriser `liveContent.url`                                                         |
| Si `intlayer live` est arrêté | Votre site l'est aussi                        | Votre site garde le dernier contenu reçu                                                 |
| À choisir quand               | Vous démarrez le serveur de votre application | Votre application est statique sur un CDN, sur un appareil, ou déjà derrière votre proxy |

### Derrière intlayer live

![Mode proxy : le navigateur ne parle qu'à intlayer live, qui transmet ses requêtes à votre serveur web et reçoit les changements de Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` se connecte à Studio avec votre clé d'accès et reçoit chaque changement.
2. Il transmet chaque requête à votre serveur web, sauf celles sous `/_intlayer`.
3. Le navigateur reçoit les pages et les changements depuis la même origine.

### Sur son propre port

![Port séparé : le navigateur reçoit les pages de votre serveur web et les changements d'intlayer live, qui écoute sur un autre port](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` se connecte à Studio avec votre clé d'accès et reçoit chaque changement.
2. Votre serveur web lit le contenu modifié depuis `intlayer live` pour rendre les pages.
3. Le navigateur reçoit les pages depuis votre site, et les changements depuis `liveContent.url`.

## Comment le contenu se met à jour

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Les navigateurs** gardent un flux d'événements ouvert tant qu'un composant affiche du contenu. Lorsqu'un dictionnaire affiché change, ils chargent ce dictionnaire dans la locale affichée uniquement, puis re-rendent les composants qui le lisent.
- **Votre serveur** garde les dictionnaires modifiés en mémoire : le rendu d'une page n'envoie jamais de requête. Démarré par `intlayer live` (`--with`), il démarre avec le contenu actuel et reçoit les changements au fil de l'eau. Démarré seul, il vérifie l'état au plus une fois par seconde pendant le rendu, et sert le contenu précédent entre-temps.
- **React Native** vérifie l'état toutes les 10 secondes lorsque l'application est au premier plan.

Chaque framework rend le changement de la façon suivante :

| Framework                                                 | Rendu serveur                                                                                              | Navigateur                                                                |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Next.js                                                   | Rend le nouveau contenu et l'envoie avec le HTML. Les pages ouvertes rafraîchissent les Server Components. | Hydrate avec le contenu envoyé par le serveur, puis suit les changements. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Rend le nouveau contenu et l'envoie avec le HTML.                                                          | Hydrate avec le contenu envoyé par le serveur, puis suit les changements. |
| Autres serveurs (Angular, Preact, Lit, Solid 2, Vue SSR)  | Les composants rendent le contenu du build.                                                                | Hydratent avec le contenu du build, puis affichent le nouveau contenu.    |
| Applications Vite monopages                               | Aucun.                                                                                                     | Affiche le nouveau contenu.                                               |
| Pages Astro, loaders, routes d'API (`getIntlayer`)        | Lit le nouveau contenu.                                                                                    | Les îlots suivent leur framework ci-dessus.                               |
| React Native                                              | Aucun.                                                                                                     | Affiche le nouveau contenu.                                               |

SvelteKit a besoin d'un hook pour envoyer le contenu avec le HTML. Sans lui, les composants rendent le contenu du build côté serveur :

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` est votre hook existant, si vous en avez un
export const handle = sequence(handleLiveContent, handleLocale);
```

Après un changement, les pages Next.js ouvertes rafraîchissent leurs Server Components à un moment aléatoire dans les 3 secondes, pour ne pas toutes solliciter votre serveur en même temps.

Les [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/feature_flags.md) utilisent la même connexion. Sans Live Content, `intlayer build` intègre les valeurs des flags et les expériences de Studio quand une clé d'accès est configurée.

## Avec Intlayer Database

`intlayer live` sert aussi [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_database.md) :

- Les lectures que les navigateurs font sur les tables `publicRead` sont gardées en mémoire jusqu'à ce qu'une de leurs tables change, pendant 60 secondes au plus. Si `intlayer live` ne répond pas, le navigateur interroge le backend d'Intlayer.
- Avec `database.exposeFunctions: true`, le navigateur peut appeler les [fonctions `query` et `mutation`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_database.md#executer-votre-propre-code-sur-le-serveur) de vos fichiers `.db`. Elles s'exécutent dans `intlayer live`, avec ses variables d'environnement et vos fichiers `.env`.

## Déployer Live Content

<Steps>
<Step number={1} title="Exposez un seul port">

En mode proxy, votre application et les routes live partagent le port public (`3000` ci-dessus). Avec Docker, publiez uniquement ce port. Derrière un domaine, redirigez tout le site vers lui : aucun sous-domaine ni route supplémentaire n'est nécessaire.

</Step>
<Step number={2} title="Gardez le flux d'événements sans buffer">

`intlayer live` répond à `/_intlayer/events` avec `X-Accel-Buffering: no`, ce que nginx respecte. Pour un autre reverse proxy ou load balancer, désactivez le buffering des réponses pour ce chemin et autorisez les connexions qui restent ouvertes.

</Step>
<Step number={3} title="Laissez-le joindre le backend Intlayer">

`intlayer live` garde une connexion HTTPS ouverte vers `studio.backendURL` (`https://back.intlayer.org` par défaut) pour recevoir les changements de Studio. Autorisez cette connexion sortante.

</Step>
<Step number={4} title="Redémarrer sans Studio" isOptional={true}>

Au démarrage, `intlayer live` charge les changements faits dans Studio depuis le build, puis démarre votre application. Il attend 3 secondes au maximum : si Studio ne répond pas à temps, votre application démarre avec le contenu de son build et se met à jour dès que Studio répond.

Pour démarrer plutôt avec le dernier contenu reçu, donnez-lui un fichier sur un volume qui survit aux redémarrages :

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

Un fichier plus ancien que le build est ignoré.

</Step>
</Steps>

## Vérifier que tout fonctionne

### Avec l'extension navigateur

L'[extension Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/chrome_extension.md) teste chaque lien des schémas ci-dessus sur votre site déployé. Poussez d'abord votre configuration avec `npx intlayer config push`, pour que Studio sache que le projet utilise Live Content.

1. Ouvrez votre site, puis l'extension, et cliquez sur **Test du serveur live**.
2. Connectez-vous à Studio, puis cliquez sur **Tester le serveur live** sur la ligne **Contenu live**.

Studio envoie un test à `intlayer live`, et l'extension vérifie que votre page peut le lire :

| Lien                                 | Quand il échoue                                                                                                                                                 |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Studio vers `intlayer live`          | Vérifiez que `intlayer live` tourne, que sa clé d'accès appartient à ce projet et cet environnement, et qu'il peut joindre `studio.backendURL`.                 |
| `intlayer live` et votre serveur web | Proxy : votre application doit écouter sur le second port. Port séparé : simple avertissement, car un site statique n'a pas de serveur qui lit les changements. |
| `intlayer live` vers le navigateur   | Vérifiez `liveContent.url`, le `connect-src` de votre CSP, `auth.applicationURL`, et qu'aucun reverse proxy ne met `/_intlayer/events` en buffer.               |

### Avec une requête

`/_intlayer/health` renvoie l'état de `intlayer live`. En mode proxy, appelez-le sur votre site. Sur son propre port, appelez-le sur `liveContent.url` :

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode` : `proxy`, ou `standalone` sur son propre port.
- `isStudioConnected` : indique si la connexion à Studio est ouverte.
- `lastCheckId` : dernier test envoyé par Studio.
- `isApplicationReachable` : indique si votre application répond sur son port. `null` sur son propre port.
- `isReadByServer` : indique si un serveur a lu les routes live depuis le démarrage de `intlayer live`.

## Notes et contraintes

- Une page rendue au build (statique) est servie avec le contenu de son build. Ses composants affichent les changements dans le navigateur, sauf les Server Components de Next.js : rendez la page dynamique pour les mettre à jour.
- `intlayer live` s'arrête quand l'application démarrée par `--with` s'arrête, avec le même code de sortie : votre conteneur ou gestionnaire de processus redémarre les deux.
- Avec une `liveContent.url` sur une autre origine que votre site, seules les pages des domaines de `auth.applicationURL` et les pages locales peuvent lire les routes live. Les autres origines reçoivent un `403`.
- Une `liveContent.url` sur une autre origine que votre site doit être autorisée dans le `connect-src` de votre politique de sécurité (CSP).
- Si `intlayer live` est injoignable, les pages ouvertes gardent le dernier contenu reçu et se reconnectent d'elles-mêmes.
- Les routes `/_intlayer` sont publiques et en lecture seule. Seule exception : les fonctions de vos fichiers `.db`, quand `database.exposeFunctions` est activé. Le contenu et les flags ne changent que dans Studio, avec un compte ou une clé d'accès autorisés à écrire. `clientSecret` n'atteint jamais le navigateur.
- Les visiteurs peuvent lire tous les flags et dictionnaires servis. N'y mettez jamais de secret, et vérifiez les permissions sur votre serveur, pas avec un flag.

## FAQ

<FAQ>

<Question title="intlayer live écrit-il dans le dossier .intlayer ?">

Non. Il lit `.intlayer` au démarrage et garde les changements de Studio en mémoire. Votre conteneur peut le monter en lecture seule.

</Question>
<Question title="Live Content ralentit-il mes pages ?">

Non. Les composants n'attendent jamais Live Content : tant qu'un dictionnaire modifié n'est pas chargé, ils affichent le contenu précédent. Seuls les dictionnaires modifiés depuis le build sont chargés. Un build sans `liveContent` retire le code de Live Content du bundle.

</Question>
<Question title="Ai-je besoin de importMode: 'fetch' ?">

Non. Tous les modes d'import suivent les changements de Studio.

</Question>

</FAQ>

## Liens utiles

- [Extension navigateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Éditeur Visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)
- [Guide d'auto-hébergement](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)
