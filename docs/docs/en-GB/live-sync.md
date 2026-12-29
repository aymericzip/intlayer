---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | Update your app's content in production without a rebuild
description: Update the content of a running application, in production too, from Intlayer Studio or the visual editor, without rebuilding or redeploying it.
keywords:
  - Live Content
  - Live Sync
  - Studio
  - Visual Editor
  - Internationalization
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
    changes: "TanStack Start, React Router, Nuxt, SvelteKit and SolidStart render the new content on the server, `/_intlayer/health` route, `--snapshot` option, `intlayer live` stops with your app. Rename the `liveSync` configuration to `liveContent`. Proxy mode (`intlayer live 3000:4143`), live routes under `/_intlayer`, `liveSyncURL` optional (origin only), pages update without a reload in every import mode, nothing written to `.intlayer`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Extracted from the Intlayer CMS documentation into its own page"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Add live sync documentation"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Replace `hotReload` field by `liveSync`"
author: aymericzip
---

# Intlayer Live Content

Live Content updates the content of a running app, in production too, with no rebuild or redeploy: changes made in [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md) or the visual editor reach it. Open pages update without a reload, and your server renders the new content.

Your app keeps the content of its build. `intlayer live` runs next to it, keeps Studio changes in memory and serves only the dictionaries that changed since the build. It never writes to `.intlayer`, so it runs in read-only containers.

## Table of Contents

<TOC/>

## Enabling Live Content

<Steps>
<Step number={1} title="Enable it in your configuration">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Access key of your project, to receive Studio changes
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Build your app after this change: each dictionary carries a revision Live Content compares with. Live Content works with every `importMode`.

The live routes are always under `/_intlayer`. Without `liveContent.url`, pages look for them on the origin of your app: the proxy mode below serves them there, so it works on any domain with no CORS or CSP change.

</Step>
<Step number={2} title="Start your app behind intlayer live">

`intlayer live 3000:4143` listens on port `3000`, starts your app on port `4143`, forwards it every request and serves the live routes under `/_intlayer`. Your app receives its port in the `PORT` environment variable.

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

Vite does not read `PORT`: give it the second port with `--port`. With `--strictPort`, Vite stops instead of moving to another port when this one is taken.

  </Tab>
  <Tab label="Node server" value="node">

For a server built by TanStack Start, React Router, Nuxt, SvelteKit, SolidStart or Astro that reads `PORT`:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

The app runs on a device, not behind a proxy: start `intlayer live` alone and point `liveContent.url` to the IP of your computer.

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
  url: "http://192.168.1.20:4000", // 10.0.2.2 on the Android emulator
},
```

  </Tab>
</Tabs>

Without ports, `intlayer live` runs alone and does not serve your app. Set `liveContent.url` to its origin, without path: `intlayer live` listens on the port of this URL (`4000` when it has none).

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

`intlayer live` stops at startup when a local `liveContent.url` does not point to the port it listens on, such as `http://localhost:4000` with `intlayer live 3000:4143`. Behind a reverse proxy, where the public URL has another port, set `liveContent.port` to the port `intlayer live` listens on.

</Step>
<Step number={3} title="Edit a dictionary in Studio">

Open your app and save a change in Studio: the components that display this dictionary update within seconds.

</Step>
</Steps>

## Two ways to run intlayer live

|                            | Behind `intlayer live` (proxy)                | On its own port                                                            |
| -------------------------- | --------------------------------------------- | -------------------------------------------------------------------------- |
| Command                    | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                        |
| `liveContent.url`          | Not set                                       | Public origin of `intlayer live`                                           |
| Public ports               | One                                           | Two: your app and `intlayer live`                                          |
| `connect-src` of your CSP  | No change                                     | Must allow `liveContent.url`                                               |
| If `intlayer live` is down | Your site is down too                         | Your site keeps the content it last received                               |
| Choose it when             | You start the server of your app              | Your app is static on a CDN, on a device, or already behind your own proxy |

### Behind intlayer live

![Proxy mode: the browser only talks to intlayer live, which forwards its requests to your web server and receives the changes from Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` connects to Studio with your access key and receives each change.
2. It forwards every request to your web server, except those under `/_intlayer`.
3. The browser gets the pages and the changes from the same origin.

### On its own port

![Own port: the browser gets the pages from your web server and the changes from intlayer live, which listens on another port](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` connects to Studio with your access key and receives each change.
2. Your web server reads the changed content from `intlayer live` to render the pages.
3. The browser gets the pages from your site, and the changes from `liveContent.url`.

## How content updates

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Browsers** keep one event stream open while a component displays content. When a dictionary they display changes, they load this dictionary in the displayed locale only, then re-render the components that read it.
- **Your server** keeps the changed dictionaries in memory: rendering a page never sends a request. Started by `intlayer live` (`--with`), it starts with the current content and receives the changes as they happen. Started on its own, it checks the state at most once per second while it renders, and serves the previous content meanwhile.
- **React Native** checks the state every 10 seconds while the app is in the foreground.

Each framework renders the change the following way:

| Framework                                                 | Server rendering                                                                          | Browser                                                              |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Next.js                                                   | Renders the new content and sends it with the HTML. Open pages refresh Server Components. | Hydrates with the content the server sent, then follows the changes. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Renders the new content and sends it with the HTML.                                       | Hydrates with the content the server sent, then follows the changes. |
| Other servers (Angular, Preact, Lit, Solid 2, Vue SSR)    | Components render the content of the build.                                               | Hydrate with the content of the build, then show the new content.    |
| Vite single-page apps                                     | None.                                                                                     | Shows the new content.                                               |
| Astro pages, loaders, API routes (`getIntlayer`)          | Reads the new content.                                                                    | Islands follow their framework above.                                |
| React Native                                              | None.                                                                                     | Shows the new content.                                               |

SvelteKit needs a hook to send the content with the HTML. Without it, components render the content of the build on the server:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` is your existing hook, if you have one
export const handle = sequence(handleLiveContent, handleLocale);
```

After a change, open Next.js pages refresh their Server Components at a random moment within 3 seconds, so that they do not all reach your server at once.

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/feature_flags.md) use the same connection. Without Live Content, `intlayer build` includes the flag values and experiments of Studio when an access key is configured.

## With Intlayer Database

`intlayer live` also serves [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_database.md):

- The reads that browsers make on `publicRead` tables are kept in memory until one of their tables changes, for 60 seconds at most. If `intlayer live` does not answer, the browser asks the Intlayer backend.
- With `database.exposeFunctions: true`, the browser can call the [`query` and `mutation` functions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_database.md#run-your-own-code-on-the-server) of your `.db` files. They run in `intlayer live`, with its environment variables and your `.env` files.

## Deploying Live Content

<Steps>
<Step number={1} title="Expose one port">

In proxy mode, your app and the live routes share the public port (`3000` above). With Docker, publish this port only. Behind a domain, forward the whole site to it: no subdomain or extra route is needed.

</Step>
<Step number={2} title="Keep the event stream unbuffered">

`intlayer live` answers `/_intlayer/events` with `X-Accel-Buffering: no`, which nginx follows. For another reverse proxy or load balancer, turn response buffering off for this path, and allow connections that stay open.

</Step>
<Step number={3} title="Let it reach the Intlayer backend">

`intlayer live` keeps an HTTPS connection open to `studio.backendURL` (`https://back.intlayer.org` by default) to receive Studio changes. Allow this outbound connection.

</Step>
<Step number={4} title="Restart without Studio" isOptional={true}>

At startup, `intlayer live` loads the changes made in Studio since the build, then starts your app. It waits 3 seconds at most: if Studio does not answer in time, your app starts with the content of its build and updates once Studio answers.

To start with the last content received instead, give it a file on a volume that survives restarts:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

A file older than the build is ignored.

</Step>
</Steps>

## Checking that it works

### With the browser extension

The [Intlayer extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/chrome_extension.md#test-the-intlayer-features-of-your-site) tests each link of the schemas above on your deployed site. Push your configuration first with `npx intlayer config push`, so that Studio knows the project uses Live Content.

1. Open your site, then the extension, and click **Test Intlayer features**.
2. Sign in to Studio, then click **Test live server** on the **Live content** line.

Studio sends a test to `intlayer live`, and the extension checks that your page can read it:

| Link                                | When it fails                                                                                                                            |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Studio to `intlayer live`           | Check that `intlayer live` runs, that its access key belongs to this project and environment, and that it can reach `studio.backendURL`. |
| `intlayer live` and your web server | Proxy: your app must listen on the second port. Own port: a warning only, since a static site has no server reading the changes.         |
| `intlayer live` to the browser      | Check `liveContent.url`, the `connect-src` of your CSP, `auth.applicationURL`, and that no reverse proxy buffers `/_intlayer/events`.    |

### With a request

`/_intlayer/health` answers the state of `intlayer live`. In proxy mode, call it on your site. On its own port, call it on `liveContent.url`:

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

- `mode`: `proxy`, or `standalone` on its own port.
- `isStudioConnected`: whether the connection to Studio is open.
- `lastCheckId`: last test sent by Studio.
- `isApplicationReachable`: whether your app answers on its port. `null` on its own port.
- `isReadByServer`: whether a server read the live routes since `intlayer live` started.

## Notes and constraints

- A page rendered at build time (static) is served with the content of its build. Its components show the changes in the browser, except Next.js Server Components: make the page dynamic to update them.
- `intlayer live` stops when the app started by `--with` stops, with the same exit code: your container or process manager restarts both.
- With a `liveContent.url` on another origin than your site, only pages of the domains of `auth.applicationURL`, and local pages, can read the live routes. Other origins get a `403`.
- A `liveContent.url` on another origin than your site must be allowed in the `connect-src` of your security policy (CSP).
- If `intlayer live` cannot be reached, open pages keep the content they last received and reconnect on their own.
- The `/_intlayer` routes are public and read-only. The functions of your `.db` files are the exception when `database.exposeFunctions` is on. Content and flags only change in Studio, with an account or access key allowed to write. `clientSecret` never reaches the browser.
- Visitors can read every flag and dictionary served. Never put a secret in them, and check permissions on your server, not with a flag.

## FAQ

<FAQ>

<Question title="Does intlayer live write to the .intlayer folder?">

No. It reads `.intlayer` at startup and keeps Studio changes in memory. Your container can mount it read-only.

</Question>
<Question title="Does Live Content make my pages slower?">

No. Components never wait for Live Content: until a changed dictionary loads, they show the previous content. Only the dictionaries that changed since the build are loaded. A build without `liveContent` drops the Live Content code from the bundle.

</Question>
<Question title="Do I need importMode: 'fetch'?">

No. Every import mode follows Studio changes.

</Question>

</FAQ>

## Useful links

- [Browser extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Configuration Reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)
- [Self-Hosting Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md)
