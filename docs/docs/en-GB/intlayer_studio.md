---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Intlayer Studio | Translations, databases and analytics"
description: "Manage translations and databases, and track project analytics in Intlayer Studio."
keywords:
  - Intlayer Studio
  - CMS
  - Visual Editor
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
    changes: "Move Live Sync section to its own page (live-sync.md), keep a short intro + link here. Add Self-Hosting section"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Add live sync documentation"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Replace `hotReload` field with `liveSync`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initialise history"
author: aymericzip
---

# Intlayer Studio

<iframe title="Visual Editor + Studio for Your Web App: Intlayer Explained" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Edit translations in the multilingual CMS, manage database records and track site traffic in [Intlayer Studio](https://studio.intlayer.org).

![Intlayer Studio Interface](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp)

## Table of Contents

<TOC/>

## Find your way in Studio

| Guide                                                                                                   | Covers                                                             |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [Navigation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/navigation.md)     | Which URL to open for each task                                    |
| [Access keys](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/access_keys.md)   | Create, refresh and delete a client ID and client secret           |
| [Members and roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/members.md) | Invite your team, choose roles, limit access                       |
| [Projects](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/projects.md)         | Configuration, environments, Git repository, AI settings, deletion |
| [Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/content.md)           | Dictionaries, translations, visual editor, tags, images            |
| [Organization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/organization.md) | Plan, invoices, AI credits, SSO, deletion                          |
| [Account](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/account.md)           | Password, 2FA, passkeys, account deletion                          |

<StudioView page="overview" />

## Control Studio with an AI agent

You can ask an AI agent to do your Studio work instead of clicking through the pages. Dictionaries, tags, feature flags, A/B tests and database records can all be managed in two ways:

- **From Studio**: open the AI assistant in the top bar. It shows each change first, and applies it once you approve.
- **From your code editor**: connect the [Intlayer MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md) to Claude Code, Cursor, VS Code or another MCP client. Your coding agent can also create projects, environments and access keys, and read your analytics.

Both are limited to your own permissions. Managing members, changing plan and deleting a project or an organization stay in the dashboard. The MCP server prepares A/B tests as drafts: start them from Studio. The AI assistant can add database records, but not edit or delete them.

<StudioView page="assistant" />

## Understanding remote dictionaries

Intlayer distinguishes between 'local' and 'remote' dictionaries.

- A 'local' dictionary is declared in your Intlayer project, like the content file of a button or your navigation bar. Externalising it makes no sense, as this content rarely changes.

- A 'remote' dictionary is managed through Intlayer Studio. It lets your team edit content directly on your website, and also aims at A/B testing and automatic SEO optimisation.

## Visual editor vs Studio

The [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md) editor manages local dictionaries in a visual editor. Each change is written to your codebase, so the application is rebuilt and the page reloads with the new content.

- [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)

In contrast, Intlayer Studio manages remote dictionaries in a visual editor. Changes do **not** touch your codebase, and with [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/live-sync.md) enabled, the website displays them automatically.

## Integrating

For installation details, see the relevant section below:

### Integrating with Next.js

For integration with Next.js, refer to the [setup guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_15.md).

- [Next.js 15 i18n - Complete guide to translate your app](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_15.md)

### Integrating with Create React App

For integration with Create React App, refer to the [setup guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_create_react_app.md).

- [Create React App i18n: Complete Translation Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_create_react_app.md)

### Integrating with Vite + React

For integration with Vite + React, refer to the [setup guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+react.md).

- [Vite + React i18n - Complete guide to translate your app](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+react.md)

## Install the editor and analytics packages

Studio needs two packages in your application to work fully:

- **`@intlayer/editor`** lets Studio open your application in its visual editor, so you edit the content directly on your pages.
- **`@intlayer/analytics`** records which content and which variant your visitors see. It feeds the audience reports and the A/B tests of Studio.

Both are optional dependencies of the framework packages (`react-intlayer`, `vue-intlayer`…), so they are often already installed. Install them explicitly if your package manager skips optional dependencies (`npm install --omit=optional`, for example):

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

Then set `editor.enabled` to `true` in your configuration, as shown below. Analytics starts on its own once the package is installed and `auth.clientId` is set.

- [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/analytics.md)
- [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/ab_testing.md)

## Configuration

Run the following command to login to Intlayer Studio:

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

This opens your default browser to authenticate and get the Client ID and Client Secret needed to use Intlayer services.

In your Intlayer configuration file, you can customise Studio settings:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  auth: {
    /**
     * Required
     *
     * The URL of the application.
     * This is the URL targeted by the visual editor.
     */
    applicationURL: process.env.INTLAYER_APPLICATION_URL,

    /**
     * Required
     *
     * Client ID and client secret are required to enable the editor.
     * They identify the user who is editing the content.
     * They can be obtained by creating a new client in Intlayer Studio - Projects (https://studio.intlayer.org/projects).
     * clientId: process.env.INTLAYER_CLIENT_ID,
     * clientSecret: process.env.INTLAYER_CLIENT_SECRET,
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    /**
     * Required to edit your application from Studio
     *
     * Lets the Studio visual editor interact with your application.
     * Default: `false`.
     */
    enabled: true,
  },
  studio: {
    /**
     * Optional
     *
     * In the case you are self-hosting Intlayer Studio, you can set the URL of Studio.
     *
     * The URL of Intlayer Studio.
     * By default, it is set to https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL,

    /**
     * Optional
     *
     * In the case you are self-hosting Intlayer Studio, you can set the URL of the backend.
     *
     * The URL of the backend.
     * By default, it is set to https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
};

export default config;
```

> If you don't have a client ID and client secret, you can obtain them by creating a new client in [Intlayer Studio - Projects](https://studio.intlayer.org/projects).

<StudioView page="projects#access-keys" highlight="create" />

> To see all available parameters, refer to the [configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md).

- [configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)

## Using Studio

### Push your configuration

To configure Intlayer Studio, you can use the [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md) commands.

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

> If you use environment variables in your `intlayer.config.ts` configuration file, you can specify the desired environment using the `--env` argument:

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

This command uploads your configuration to Intlayer Studio.

### Push a dictionary

To turn your local dictionaries into remote ones, use the [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md) commands.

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

> If you use environment variables in your `intlayer.config.ts` configuration file, you can specify the desired environment using the `--env` argument:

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

This command uploads your initial content dictionaries so they can be fetched asynchronously and edited on the Intlayer platform.

### Edit the dictionary

You can then view and manage your dictionary in [Intlayer Studio](https://studio.intlayer.org/dictionary).

<StudioView page="dictionary" />

## Programmatic access with the `@intlayer/api` SDK

The [`@intlayer/api`](https://www.npmjs.com/package/@intlayer/api) package is a typed SDK that lets you use Studio as a **headless content database**: fetch projects and dictionaries, and push or update them from your application, scripts or CI pipeline.

It handles authentication: with your `clientId` and `clientSecret` in your Intlayer configuration or environment, it gets and refreshes an OAuth2 access token and signs every request.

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

### How it works: authenticator + endpoints

The SDK has **two separate imports**, to keep your bundle small:

1. `createIntlayerCMS` creates a lightweight **authenticator**. It holds the credentials and the access token, and knows nothing about any domain.
2. `dictionaryEndpoint`, `projectEndpoint`, … are per-domain **endpoint binders**, each imported from its own subpath (`@intlayer/api/dictionary`, `@intlayer/api/project`, …). Pass the authenticator to the one you need.

Your bundle therefore includes only the domains you use: importing `dictionaryEndpoint` never pulls in the project, AI or any other client.

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

// The configuration is optional: when omitted, the credentials are read from
// `@intlayer/config/built`, which resolves the INTLAYER_CLIENT_ID and
// INTLAYER_CLIENT_SECRET environment variables.
export const cmsAuthenticator = createIntlayerCMS();
```

> [!WARNING]
> Studio credentials (`clientId` / `clientSecret`) grant **write access** to your content. Only ever create the authenticator on the **server side** (server actions, route handlers, scripts, CI). Never import it into client-side code or expose your credentials to the browser.

If you prefer not to rely on the build-time configuration, pass the credentials explicitly:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

export const cmsAuthenticator = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    // Optional, for self-hosted backends:
    // backendURL: process.env.INTLAYER_BACKEND_URL,
  },
});
```

> Get your credentials by creating a new access key in [Intlayer Studio - Projects](https://studio.intlayer.org/projects).

### Fetch projects

```typescript fileName="projects.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { projectEndpoint } from "@intlayer/api/project";

const cmsAuthenticator = createIntlayerCMS();

// List the projects accessible with your credentials
const { data: projects } =
  await projectEndpoint(cmsAuthenticator).getProjects();

// Read aggregated localisation insights of the selected project
const { data: insights } =
  await projectEndpoint(cmsAuthenticator).getProjectInsights();
```

### Fetch dictionaries

```typescript fileName="read-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// List every remote dictionary of the project
const { data: dictionaries } =
  await dictionaryEndpoint(cmsAuthenticator).getDictionaries();

// Or get a single dictionary by key
const { data: dictionary } = await dictionaryEndpoint(
  cmsAuthenticator
).getDictionary("my-first-dictionary-key");
```

### Push and update dictionaries

Use Studio as a database to write content back:

```typescript fileName="write-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Create a new dictionary
await dictionaryEndpoint(cmsAuthenticator).addDictionary({
  key: "my-first-dictionary-key",
  content: { title: "Hello world" },
});

// Upsert a batch of dictionaries (create or update them in one call)
await dictionaryEndpoint(cmsAuthenticator).pushDictionaries([
  { key: "home", content: { title: "Home" } },
  { key: "about", content: { title: "About" } },
]);

// Update an existing dictionary
await dictionaryEndpoint(cmsAuthenticator).updateDictionary({
  id: "<dictionary-id>",
  key: "home",
  content: { title: "Updated title" },
});
```

> Tip: reuse the bound endpoint to avoid repeating yourself:
>
> ```typescript codeFormat="typescript"
> const dictionary = dictionaryEndpoint(cmsAuthenticator);
> await dictionary.pushDictionaries([myDictionary]);
> const { data } = await dictionary.getDictionaries();
> ```

### Extracting a single method

Every endpoint method is already authenticated and standalone, so you can extract one and pass it around, for example as an injected dependency:

```typescript fileName="push.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const dictionary = dictionaryEndpoint(createIntlayerCMS());

// Already authenticated, refreshes the token automatically on each call
export const pushDictionaries = dictionary.pushDictionaries;

// Usage
await pushDictionaries([{ key: "home", content: { title: "Home" } }]);
```

## Live Content

Live Content applies Studio content changes at runtime, with no rebuild or redeploy. Once enabled, a Live Content server refreshes the dictionaries your application reads.

See the [Live Content documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/live-sync.md) for configuration, starting the server, the local development workflow and constraints.

- [Live Content documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/live-sync.md)

## Self-Hosting

Intlayer can run entirely on your own infrastructure. This command prepares the Docker Compose stack (dashboard, API, database and object storage), with email sent through your Resend key or SMTP relay:

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

See the [Self-Hosting Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md) for setup, environment variables, upgrades and backup/restore.

- [Self-Hosting Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md)

## Debug

If you encounter any issues with Studio, check the following:

- The application is running.

- The [`auth`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md#auth-configuration) configuration is set correctly in your Intlayer configuration file.
  - Required fields:
    - `auth.applicationURL` matches the URL of your application.
    - The Studio URL (`studio.url`), if you self-host Studio.

- Ensure that the project configuration was pushed to Intlayer Studio.

- The `@intlayer/editor` package is installed in your application and `editor.enabled` is `true`.

- The visual editor displays your website in an iframe. The Content Security Policy (CSP) of your website must allow the Studio URL in `frame-ancestors` (`https://studio.intlayer.org` by default). Check the editor console for errors.

## Frequently Asked Questions

<FAQ>

<Question title="What is the difference between Intlayer Studio and the visual editor?">

The [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md) edits local dictionaries and writes changes back to your codebase: the app is rebuilt and the change goes through your usual review and deployment. Studio edits remote dictionaries: your codebase is untouched and, with Live Content enabled, the running site picks the change up without a deployment. Teams often use both: the editor for developer-owned content, Studio for content that marketing changes weekly.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)

</Question>
<Question title="How much does i18n add to my bundle size?">

Much less than a namespace based setup, because a page never downloads a catalogue it does not render. Server rendered markup resolves its content on the server, and the build time compiler replaces `useIntlayer` calls with the exact dictionary entries a component uses, so unused keys and unused languages are dropped. [Dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/index.md) split the rest per locale. Measured against the usual alternatives, Intlayer reduces bundle and page size by up to 50%. See [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md) and the [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md).

- [Dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/index.md)
- [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md)

</Question>
<Question title="Can I migrate from `i18next`, `next-intl` or `react-i18next` without rewriting my components?">

Yes, in two ways. Migrate the content progressively with the [i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_i18next_to_intlayer.md) or the [next-intl migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_next-intl_to_intlayer.md). Or keep your current API: the [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md) expose the same API as `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` and `Lingui`, served by Intlayer dictionaries, so imports change and component code does not.

- [i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_i18next_to_intlayer.md)
- [next-intl migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_next-intl_to_intlayer.md)
- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md)

</Question>
<Question title="Can I keep my existing JSON translation files?">

Yes. The [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-json.md) keeps your `/messages/{locale}/{namespace}.json` files as the source of truth and generates Intlayer dictionaries from them, in both directions. A [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-po.md) does the same for gettext catalogues, and [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md) let you split content by language instead of grouping locales in one file.

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md)

</Question>
<Question title="Do I have to move my content key by key?">

No. Run `npx intlayer extract` and Intlayer reads your source files, pulls the user facing strings out and writes a `.content` file next to each one, so you review a diff instead of copying strings into a catalogue one at a time. See the [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/extract.md).

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/extract.md)

For a fully automated pipeline, the [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md) does the same at build time on JSX, TSX, Vue and Svelte source, generating the dictionaries on every change so there are no keys to maintain by hand. It works by static analysis, so strings that only exist at runtime stay out of reach, and it needs a few annotations to tell user facing text apart from application logic.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md)

</Question>
<Question title="What editor and AI agent tooling is available?">

Five pieces, all optional:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)**: jump from a `useIntlayer` key to the content file that declares it, extract content from a component, and run build, fill, test, push and pull from the command palette or a dedicated Intlayer tab.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)**: the same awareness in any editor that speaks LSP, with go to definition, find all references, hover previews of a translated value, autocompletion of keys and fields, and a warning when a key is not declared anywhere. It also resolves `i18next`, `react-i18next`, `next-intl` and `use-intl` calls, which helps while you migrate.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)**: exposes the Intlayer documentation and CLI to Cursor, VS Code, Claude Desktop, Claude Code and ChatGPT, so an assistant answers from current docs instead of guessing, and can run commands such as `intlayer fill` itself.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)**: focused skills such as `intlayer-config`, `intlayer-cli` and `intlayer-content`, plus one per framework, that teach an agent your routing setup and the content node types.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/eslint.md)**: `no-raw-text` flags hardcoded strings, with further rules for static dictionary keys and unused content.

</Question>
<Question title="Which content should be moved to Studio?">

Content that changes often and does not belong to a release: landing page copy, pricing wording, announcements, anything a marketing team owns. Content that is part of the interface, such as button labels and form errors, is better left as local dictionaries, where it is reviewed with the code that uses it.

</Question>
<Question title="What happens if Studio is unreachable?">

The application falls back to the local declaration of the dictionary, so a network failure or an outage degrades to the content shipped with your build rather than to an empty page. This is why keeping a local declaration for every remote dictionary matters.

</Question>
<Question title="Can I self host Studio?">

Yes. Studio can run on your own infrastructure, which is the usual answer when content must not leave your network. See [self hosting Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md).

- [self hosting Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md)

</Question>
<Question title="Do content editors need a developer to publish a change?">

No, that is the point of remote dictionaries: an editor changes the text in Studio and, with [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/live.md) enabled, the running site reflects it without waiting for a build.

- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/live.md)

</Question>
<Question title="Can I automate Studio instead of using the interface?">

Yes. The `@intlayer/api` SDK exposes the same endpoints as the interface, so you can fetch projects, read dictionaries and push updates from a script or a pipeline. The section above shows the authenticator and the endpoints.

</Question>
<Question title="Does Studio support A/B testing translations?">

Yes. Remote dictionaries support [content variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md), and [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/analytics.md) reports how each variant is exposed, so a wording change can be measured rather than argued about.

- [content variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md)
- [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/analytics.md)

</Question>
<Question title="Is Studio free?">

The Intlayer library, CLI, compiler and visual editor are free and open source under the Apache 2.0 licence. Hosted Intlayer Studio is an optional paid service, and it can be [self hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md) instead.

- [self hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md)

</Question>

</FAQ>
