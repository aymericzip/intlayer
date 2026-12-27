---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrate from ngx-translate to Intlayer"
description: "Migrate an Angular app from ngx-translate to Intlayer step by step. Keep the translate pipe, the translate directive and TranslateService working with the @intlayer/ngx-translate compat adapter."
keywords:
  - ngx-translate
  - "@ngx-translate/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - Angular
slugs:
  - doc
  - migration
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Read the message files with a content rule instead of the `syncJSON` / `syncPO` plugin"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Replace the custom esbuild builder with the angular-intlayer builders"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrating from ngx-translate to Intlayer

## Why migrate from ngx-translate to Intlayer?

<AccordionGroup>
<Accordion header="No HTTP loader">

ngx-translate fetches locale files at runtime through `TranslateHttpLoader`, which delays the first render. Intlayer compiles dictionaries at build time, so translations are available immediately.

</Accordion>
<Accordion header="Maintainability">

With `useIntlayer`, keys are **typed** against your dictionaries: an invalid key fails at build time. The compat pipe and service take plain string keys. Content can be co-located with the components that use it.

</Accordion>
<Accordion header="AI Agent">

Co-located content **reduces the context needed** by LLMs. Intlayer ships a **CLI** to test for missing translations, an **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)**, an **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)** and **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)**.

</Accordion>
<Accordion header="Automation">

Translate missing messages in your CI/CD pipeline with the LLM of your choice, or in the background with [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md).

</Accordion>
<Accordion header="Scaling with non-dev">

Intlayer provides a self-hosted **[visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)** and **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)** so translators and copywriters can edit content in real time.

</Accordion>
</AccordionGroup>

> To understand where these libraries come from, read [the history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md).

## Migration strategies

1. **Compat adapter (recommended for existing apps)**: Install `@intlayer/ngx-translate`. It exposes the same API as `@ngx-translate/core` (`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`) and serves messages from Intlayer dictionaries. Your templates stay unchanged.
2. **Full migration**: Gradually replace ngx-translate calls with `useIntlayer` from `angular-intlayer` and `.content.ts` files co-located with your components.

## Table of Contents

<TOC/>

## Quick migration

<Steps>
<Step number={1} title="Quick Setup with `intlayer init`">

Run the `init` command at the root of your project:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

It detects `@ngx-translate/core` and plugs Intlayer in behind it, without changing your components:

- installs Intlayer and the `@intlayer/ngx-translate` adapter
- moves `@ngx-translate/core` to `devDependencies`, as the adapter takes its place in the bundle
- creates `intlayer.config.ts` with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) pointing at your existing message files
- points the `build`, `serve` and `test` targets of `angular.json` to the Intlayer builders, with the ngx-translate plugin
- leaves your routes, providers and layouts untouched

With `--interactive`, you can also add optional tools: AI translation, GitHub Actions workflows, agent skills, MCP server, VS Code extension and Studio.

> AI agents and CI jobs cannot answer prompts: run `npx intlayer init` without `--interactive`.

The command skips what is already set up, so it is safe to run again.

- [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md)

If you ran `init`, steps 2 to 4 are done: review the generated files, then continue with step 5.

</Step>
<Step number={2} title="Install Intlayer Packages">

Install the Intlayer packages and the compat adapter:

```bash packageManager="npm"
npm install intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="bun"
bun add intlayer angular-intlayer @intlayer/ngx-translate
```

> Keep `@ngx-translate/core` installed: it provides the TypeScript types. `@ngx-translate/http-loader` can be removed.

</Step>
<Step number={3} title="Configure Intlayer">

Point a content rule at your existing translation files. With one file per namespace (`src/i18n/en/home.json`), each file becomes a dictionary:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // matches ngx-translate placeholder syntax: {{name}}
      format: "i18next",
      // ./src/i18n/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/i18n/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `'home.title' | translate` resolves to the `title` field of the `home` dictionary. If you use a single file per locale (`src/assets/i18n/en.json`) with nested keys, use ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` and `splitKeys: true` instead: each top-level key becomes a dictionary.

</Step>
<Step number={4} title="Set up the ngx-translate plugin">

The plugin runs the Intlayer build and resolves `@ngx-translate/core` to `@intlayer/ngx-translate`, so no source file changes are needed.

<Tabs>

<Tab label="Intlayer builders" value="intlayer-builders">

In `angular.json`, point the `build`, `serve` and `test` targets to the Intlayer builders, and load the ngx-translate plugin through the `plugins` option:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

</Tab>

<Tab label="Custom esbuild builder" value="custom-esbuild">

Already using a custom esbuild builder (`@angular-builders/custom-esbuild`, Nx)? Keep it and add the plugin to its esbuild plugins:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

Then list that file in the `build` target of `angular.json`:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "@angular-builders/custom-esbuild:application",
        "options": {
+         "plugins": ["./esbuild.plugins.ts"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "@angular-builders/custom-esbuild:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

The `angular-intlayer:unit-test` builder reads the plugins of the `build` target, and `ng test --watch=false` exits once the tests are done.

</Tab>

<Tab label="Vite (Analog)" value="vite">

Add the Vite plugin next to `analog()` in `vite.config.ts`:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

It accepts the same options as the `intlayer()` plugin of `vite-intlayer`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="Remove the HTTP loader">

Keep `provideTranslateService()`, but drop the `loader` option: messages come from Intlayer dictionaries.

```diff fileName="src/app/app.config.ts"
  import type { ApplicationConfig } from "@angular/core";
  import { provideTranslateService } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";

  export const appConfig: ApplicationConfig = {
    providers: [
      provideTranslateService({
        lang: "en",
        fallbackLang: "en",
-       loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
      }),
    ],
  };
```

> `TranslateHttpLoader` and `@ngx-translate/http-loader` can be removed.

</Step>
</Steps>

Your templates and services keep working unchanged:

```html fileName="src/app/app.html"
<h1>{{ 'home.title' | translate }}</h1>
<p [translate]="'home.greeting'" [translateParams]="{ name: 'Ada' }"></p>
<h2 translate>home.serviceSection</h2>
```

```typescript fileName="src/app/app.ts"
import { Component, inject } from "@angular/core";
import {
  TranslateDirective,
  TranslatePipe,
  TranslateService,
} from "@ngx-translate/core";

@Component({
  selector: "app-root",
  imports: [TranslateDirective, TranslatePipe],
  templateUrl: "./app.html",
})
export class App {
  private readonly translate = inject(TranslateService);

  readonly message = this.translate.instant("home.title");

  switchTo = (lang: string) => this.translate.use(lang);
}
```

## Complete migration

<Steps>
<Step number={6} title="Explicit import renaming (optional)" isOptional={true}>

The esbuild plugin already handles aliasing. To make the dependency explicit:

| Before                                                          | After                                                               |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="Move content to .content.ts files" isOptional={true}>

New components can use native Intlayer content, side by side with existing ngx-translate calls. Register `provideIntlayer()` from `angular-intlayer` next to `provideTranslateService()` in `app.config.ts`, then:

```typescript fileName="src/app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```typescript fileName="src/app/home.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  template: `<h1>{{ content().title }}</h1>`,
})
export class HomeComponent {
  content = useIntlayer("home");
}
```

</Step>
<Step number={8} title="Enable AI-powered translation" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Filled translations are written back to your JSON files. See the [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md) for AI configuration.

</Step>
</Steps>

## What you can delete after migration

| File / pattern                                        | Why it's no longer needed                         |
| ----------------------------------------------------- | ------------------------------------------------- |
| `TranslateHttpLoader` / custom loaders                | Dictionaries are compiled and loaded by Intlayer. |
| `@ngx-translate/http-loader`                          | No runtime fetch of translation files.            |
| `provideHttpClient()` (if only used for translations) | Same reason.                                      |

## Configure TypeScript

Include the generated types in your `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git Configuration

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Frequently Asked Questions

<FAQ>

<Question title="Why does my Angular app still show old translations after migrating from ngx-translate?">

Look for a `loader` left in `provideTranslateService()`. A loader you keep still runs, and its translations take precedence over the Intlayer dictionaries. Remove the `loader` option and `TranslateHttpLoader`, so the files read by your content rule become the single source.

</Question>

<Question title="Do I have to change my Angular builder to migrate from ngx-translate?">

With the standard `@angular/build` builders, yes: switch to the `angular-intlayer` builders and pass `@intlayer/ngx-translate/esbuild` in `plugins`. A custom esbuild builder can stay, you only add the plugin to it. Analog and other Vite setups use `ngxTranslate()` instead.

</Question>

</FAQ>

## Go Further

- [ngx-translate compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/ngx-translate.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md)
- [Intlayer with Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_angular_21.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
