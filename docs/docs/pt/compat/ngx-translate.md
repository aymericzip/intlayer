---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrar do NGX-Translate para Intlayer"
description: "Aprenda como migrar sua aplicação Angular do ngx-translate para Intlayer usando o adaptador de compatibilidade."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renomeado para `ngxTranslate()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrar de NGX-Translate para Intlayer

O adaptador de compatibilidade leva sua aplicação Angular do `ngx-translate` para o Intlayer sem reescrever seus templates.

## O que fazer

Comece executando:

```bash
npx intlayer init --interactive
```

Isso cria o `intlayer.config.ts`. Em seguida, crie o alias de `@ngx-translate/core` para `@intlayer/ngx-translate` com `ngxTranslate()` de `@intlayer/ngx-translate/plugin` (Vite, Analog) ou com `@intlayer/ngx-translate/esbuild` (Angular CLI). Substitua `TranslateModule.forRoot()` por `provideTranslateService()`: o adaptador não tem `TranslateModule`.

### Angular CLI

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ...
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

### Vite (Analog)

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

### `provideTranslateService()`

```diff fileName="src/app/app.config.ts"
- import { type ApplicationConfig, importProvidersFrom } from "@angular/core";
- import { TranslateModule } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";
+ import type { ApplicationConfig } from "@angular/core";
+ import { provideTranslateService } from "@ngx-translate/core";

  export const appConfig: ApplicationConfig = {
    providers: [
-     importProvidersFrom(
-       TranslateModule.forRoot({
-         lang: "en",
-         fallbackLang: "en",
-         loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
-       })
-     ),
+     provideTranslateService({ lang: "en", fallbackLang: "en" }),
    ],
  };
```

## O que faz por trás dos bastidores

`ngx-translate` uses `TranslateService` (`instant`, `get`, `stream`) alongside the `{{ 'KEY' | translate:params }}` pipe and the `[translate]` directive.

Por trás dos bastidores:

- **Services:** `TranslateService` encapsula `getIntlayer` e um observable de locale, com os mesmos métodos.
- **Pipes & Directives:** Reescritos para ler os dicionários do Intlayer.
- **Loaders:** O Intlayer compila seus dicionários no momento do build (ou os carrega com imports dinâmicos), então você não precisa de nenhum loader HTTP: remova a opção `loader` e o `TranslateHttpLoader`. Um loader que você mantiver continua sendo executado, e suas traduções têm precedência sobre os dicionários.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

Para uma configuração passo a passo, leia o [guia de migração do ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_ngx-translate_to_intlayer.md).

## Perguntas Frequentes

<FAQ>

<Question title="Posso manter meus arquivos `i18n/*.json` do ngx-translate com o Intlayer?">

Sim. Declare uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) com `format: "i18next"`, que corresponde aos placeholders `{{name}}` do ngx-translate. Com um arquivo aninhado por locale, adicione `splitKeys: true` para que cada chave de nível superior vire um dicionário.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale }) => `./src/assets/i18n/${locale}.json`,
    splitKeys: true,
  },
],
```

</Question>

<Question title="`TranslateService.use()` ainda troca o idioma?">

Sim. `use('fr')` define o locale do Intlayer e emite `onLangChange`, então pipes, diretivas e conteúdo de `useIntlayer` compartilham um único idioma ativo. Serviços criados com `provideChildTranslateService()` delegam `use()` ao pai, o que se adequa a rotas com lazy loading.

</Question>

<Question title="Por que o pipe translate exibe a chave em vez do texto?">

Nenhuma tradução foi encontrada no idioma atual nem nos idiomas de fallback. Com o Intlayer, o primeiro segmento de uma chave nomeia o dicionário, então `'home.title' | translate` precisa de um dicionário `home` com um campo `title`. Um `missingTranslationHandler` personalizado recebe essas chaves, o que ajuda a listar as lacunas durante a migração.

</Question>

</FAQ>
