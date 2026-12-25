---
createdAt: 2026-07-08
updatedAt: 2026-12-24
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
    date: 2026-12-20
    changes: "Renommage de la configuration `liveSync` en `liveContent`. Mode proxy (`intlayer live 3000:4143`), routes live sous `/_intlayer`, `liveSyncURL` optionnel (origine uniquement), pages mises à jour sans rechargement dans tous les modes d'import, plus aucune écriture dans `.intlayer`"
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

## Comment le contenu se met à jour

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Les navigateurs** gardent un flux d'événements ouvert tant qu'un composant affiche du contenu. Lorsqu'un dictionnaire affiché change, ils chargent ce dictionnaire dans la locale affichée uniquement, puis re-rendent les composants qui le lisent.
- **Votre serveur** vérifie l'état au plus une fois par seconde pendant le rendu, et sert le contenu précédent entre-temps. Lorsqu'il est démarré par `intlayer live`, il reçoit les changements au fil de l'eau.
- **React Native** vérifie l'état toutes les 10 secondes lorsque l'application est au premier plan.

Chaque framework rend le changement de la façon suivante :

| Framework                                                 | Rendu serveur                                                                                              | Navigateur                                                                |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Next.js                                                   | Rend le nouveau contenu et l'envoie avec le HTML. Les pages ouvertes rafraîchissent les Server Components. | Hydrate avec le contenu envoyé par le serveur, puis suit les changements. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Les composants rendent le contenu du build.                                                                | Hydratent avec le contenu du build, puis affichent le nouveau contenu.    |
| Applications Vite monopages                               | Aucun.                                                                                                     | Affiche le nouveau contenu.                                               |
| Pages Astro, loaders, routes d'API (`getIntlayer`)        | Lit le nouveau contenu.                                                                                    | Les îlots suivent leur framework ci-dessus.                               |
| React Native                                              | Aucun.                                                                                                     | Affiche le nouveau contenu.                                               |

Les [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/feature_flags.md) utilisent la même connexion. Sans Live Content, `intlayer build` intègre les valeurs des flags et les expériences de Studio quand une clé d'accès est configurée.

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
</Steps>

## Notes et contraintes

- Une page Next.js rendue au build (statique) garde le contenu de son build dans les Server Components : rendez-la dynamique pour afficher les changements. Les composants client se mettent à jour sur toutes les pages.
- Avec une `liveContent.url` sur une autre origine que votre site, seules les pages des domaines de `auth.applicationURL` et les pages locales peuvent lire les routes live. Les autres origines reçoivent un `403`.
- Une `liveContent.url` sur une autre origine que votre site doit être autorisée dans le `connect-src` de votre politique de sécurité (CSP).
- Si `intlayer live` est injoignable, les pages ouvertes gardent le dernier contenu reçu et se reconnectent d'elles-mêmes.
- Les routes `/_intlayer` sont publiques et en lecture seule. Le contenu et les flags ne changent que dans Studio, avec un compte ou une clé d'accès autorisés à écrire. `clientSecret` n'atteint jamais le navigateur.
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

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Éditeur Visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)
- [Guide d'auto-hébergement](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)
