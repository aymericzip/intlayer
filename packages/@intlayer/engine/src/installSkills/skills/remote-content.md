---
name: intlayer-remote-content
description: Connects a project to Intlayer Studio, pushes and pulls its dictionaries, sets up the visual editor and reads or writes content with the `@intlayer/api` SDK. Use when the user asks to "use Intlayer Studio", "connect the CMS", "let the team edit the content", "push / pull dictionaries", "fetch remote translations", "set up the visual editor", or uses `auth.clientId`, `editor`, `location` or `createIntlayerCMS`.
metadata:
  author: Intlayer
  url: https://intlayer.org
  license: MIT
  mcp-server: "@intlayer/mcp"
  category: productivity
  tags: [i18n]
  documentation: https://intlayer.org/doc
  support: contact@intlayer.org
---

# Intlayer Studio and remote content

[Intlayer Studio](https://studio.intlayer.org) lets a team edit the dictionaries of a project without touching the code. It also holds databases, feature flags, A/B tests and analytics, which have their own skills.

## 1. Connect the project

`npx intlayer init studio` (or `npx intlayer login`) opens the browser to create an access key: leave this step to the user. Then reference the key:

```ts fileName="intlayer.config.ts"
auth: {
  applicationURL: process.env.INTLAYER_APPLICATION_URL, // URL of the app, opened by the visual editor
  clientId: process.env.INTLAYER_CLIENT_ID,
  clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  // backendURL: self-hosted instance only
},
```

- `clientSecret` can write content: keep it in `.env`, on the server. Never commit it or expose it to the browser.
- Use one key per use (`local`, `ci`, `production`). A key limited to some locales cannot push dictionaries.

Then send the configuration (locales, flags, tables), and again after each change:

```bash
npx intlayer config push
```

## 2. Choose where each dictionary lives

Set `location` in a content file, or `dictionary.location` in the configuration for all of them:

| `location`           | Behavior                                                                                       |
| -------------------- | ---------------------------------------------------------------------------------------------- |
| `"hybrid"` (default) | In the code and in Studio. Push sends local changes, pull writes the Studio ones into the file |
| `"local"`            | In the code only, never pushed                                                                 |
| `"remote"`           | In Studio only. After the first push, the `.content` file is ignored                           |

## 3. Push and pull

```bash
npx intlayer dictionary push -d home-page # all dictionaries without -d
npx intlayer dictionary pull -d home-page
```

- **Pull overwrites local content.** Check `git status` first, and review the diff after.
- After pushing `remote` dictionaries, push offers to delete their local files. Without a terminal, pass `-k` to keep them. Use `-r` (delete) only when the user asks for it.
- `--git-diff` pushes only the dictionaries changed since `origin/main`.

Studio edits reach the deployed app with the next `intlayer build` that has the access key, or without a rebuild through [Live Content](https://intlayer.org/doc/concept/live-sync.md). Studio can also commit them to the connected repository.

## Visual editor

| Editor | Edits                                  | Setup                                                                                                    |
| ------ | -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Studio | Content in Studio, on the running site | `@intlayer/editor` in the app and `editor.enabled: true`                                                 |
| Local  | The `.content` files of the code       | `npx intlayer init editor`, then `npx intlayer editor start` next to the app, on `http://localhost:8000` |

```ts fileName="intlayer.config.ts"
editor: {
  enabled: true, // default false
},
```

If the page does not load in the editor:

- `auth.applicationURL` must be the exact URL of the running app.
- The editor shows the site in an iframe: the CSP of the site must allow the URL of the editor in `frame-ancestors` (`http://localhost:8000` or `https://studio.intlayer.org`).
- With the editor enabled, content read as a string needs `.value`: `alt={content.alt.value}`.

## Read and write content from code

`@intlayer/api` signs in with the access key. Server only: server actions, route handlers, scripts, CI.

```ts fileName="scripts/content.ts"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const dictionary = dictionaryEndpoint(createIntlayerCMS());

const { data: home } = await dictionary.getDictionary("home");
await dictionary.pushDictionaries([
  { key: "about", content: { title: "About" } }, // created or updated
]);
```

To display content in components, keep using `useIntlayer`: do not fetch dictionaries by hand.

## References

- [Studio](https://intlayer.org/doc/concept/studio.md)
- [Access keys](https://intlayer.org/doc/concept/studio/access-keys.md)
- [Visual editor](https://intlayer.org/doc/concept/editor.md)
- [Push](https://intlayer.org/doc/concept/cli/push.md)
- [Pull](https://intlayer.org/doc/concept/cli/pull.md)
- [Live Content](https://intlayer.org/doc/concept/live-sync.md)
