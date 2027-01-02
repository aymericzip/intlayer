---
name: intlayer-live-content
description: Updates the content and feature flags of a running app from Intlayer Studio with Live Content (`intlayer live`), without a rebuild or redeploy. Use when the user asks to "update content without redeploying", "sync Studio changes in real time", "set up live sync", "deploy intlayer live", "debug Studio changes that do not show", or uses `liveContent`, `intlayer live` or `/_intlayer`.
metadata:
  author: Intlayer
  url: https://intlayer.org
  license: MIT
  category: productivity
  tags: [live-content, live-sync, cms, feature-flags, deployment]
  documentation: https://intlayer.org/doc/concept/live-sync
  support: contact@intlayer.org
---

# Intlayer Live Content

`intlayer live` runs next to the app, receives the changes made in Studio and serves the dictionaries and flags that changed since the build. It never writes to `.intlayer`. Every `importMode` works.

## 1. Enable it

```ts fileName="intlayer.config.ts"
auth: {
  clientId: process.env.INTLAYER_CLIENT_ID,
  clientSecret: process.env.INTLAYER_CLIENT_SECRET, // server only
},
liveContent: {
  enabled: true,
},
```

Rebuild the app after this change, and run `npx intlayer config push` so that Studio knows the project uses Live Content. The access key comes from Studio: ask the user for it, and never commit it.

## 2. Pick a mode

|                            | Proxy (default choice)                        | Own port                                                |
| -------------------------- | --------------------------------------------- | ------------------------------------------------------- |
| Use it when                | You start the server of the app               | Static site on a CDN, mobile app, or existing proxy     |
| Command                    | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`, or `intlayer live` |
| `liveContent.url`          | Leave it unset                                | Public origin of `intlayer live`, without path          |
| CSP                        | No change                                     | Allow `liveContent.url` in `connect-src`                |
| If `intlayer live` is down | The site is down too                          | The site keeps the content it last received             |

In `3000:4143`, `3000` is the public port and `4143` the port of the app, passed to it as `PORT`.

```json5 fileName="package.json"
{
  "scripts": {
    // Next.js
    "start": "npx intlayer live 3000:4143 --with 'next start'",
    // Node server reading PORT (TanStack Start, Nuxt, SvelteKit, Astro…)
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
    // Vite ignores PORT: pass the second port
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
  },
}
```

Keep only the `start` script of your framework.

On its own port, `intlayer live` listens on the port of `liveContent.url` (`4000` without one). Behind a reverse proxy where the public port differs, set `liveContent.port`. React Native always uses this mode, with the IP of the computer: `url: "http://192.168.1.20:4000"`.

**SvelteKit** needs a hook to render the new content on the server:

```ts fileName="src/hooks.server.ts"
import { handleLiveContent } from "svelte-intlayer/kit";

export const handle = handleLiveContent; // or sequence(handleLiveContent, yourHook)
```

## 3. Deploy

- **Proxy**: publish the public port only, and forward the whole site to it.
- Turn response buffering off for `/_intlayer/events` and allow long connections. nginx follows the header already sent.
- Allow the outbound HTTPS connection to `auth.backendURL` (`https://back.intlayer.org` by default).
- Provide `INTLAYER_CLIENT_ID` and `INTLAYER_CLIENT_SECRET` at runtime, not only at build time.
- Optional: `--snapshot /data/live.json`, on a persistent volume, starts with the last content received when Studio cannot be reached.
- `intlayer live` stops with the app it started, with the same exit code: let the container or process manager restart both.

## 4. Check it

```bash
curl https://example.com/_intlayer/health
```

On its own port, call it on `liveContent.url`.

| Symptom                                 | Check                                                                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `isStudioConnected: false`              | The access key, its project and environment, and access to `auth.backendURL`                                 |
| `isApplicationReachable: false`         | The app must listen on the second port                                                                       |
| Healthy, but the browser is not updated | `liveContent.url`, CSP `connect-src`, `auth.applicationURL` (other origins get a `403`), and proxy buffering |
| Stops at startup                        | A local `liveContent.url` points to another port than the one listened on. In proxy mode, remove it          |
| A Next.js static page stays the same    | Server Components of a static page keep the content of the build: make the page dynamic                      |

## Rules

- Visitors can read every flag and dictionary served: never put a secret in them, and check permissions on the server.
- With `database.exposeFunctions: true`, any visitor can call the functions of the `.db` files: check the session in each handler.
- Without Live Content, Studio flag values and experiments are included by the next `intlayer build` that has an access key.

## References

- [Live Content](https://intlayer.org/doc/concept/live-sync.md)
- [Live Content command](https://intlayer.org/doc/concept/cli/live.md)
- [Studio](https://intlayer.org/doc/concept/studio.md)
- [Feature flags](https://intlayer.org/doc/concept/feature-flags.md)
- [Configuration](https://intlayer.org/doc/concept/configuration.md)
