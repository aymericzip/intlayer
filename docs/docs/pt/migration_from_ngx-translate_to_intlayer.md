---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrar do ngx-translate para o Intlayer"
description: "Migre uma aplicação Angular do ngx-translate para o Intlayer passo a passo. Mantenha o pipe translate, a diretiva translate e o TranslateService funcionando com o compat adapter @intlayer/ngx-translate."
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
    changes: "Ler os arquivos de mensagens com uma regra de conteúdo em vez do plugin `syncJSON` / `syncPO`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Substituição do builder esbuild personalizado pelos builders do angular-intlayer"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrar do ngx-translate para o Intlayer

## Por que migrar do ngx-translate para o Intlayer?

<AccordionGroup>
<Accordion header="Sem loader HTTP">

O ngx-translate busca os arquivos de locale em runtime através do `TranslateHttpLoader`, o que atrasa a primeira renderização. O Intlayer compila os dicionários no build, então as traduções ficam disponíveis imediatamente.

</Accordion>
<Accordion header="Manutenibilidade">

Com `useIntlayer`, as chaves são **tipadas** de acordo com os seus dicionários: uma chave inválida falha no build. O pipe e o serviço do compat adapter aceitam chaves string simples. O conteúdo pode ficar ao lado dos componentes que o usam.

</Accordion>
<Accordion header="Agente de IA">

O conteúdo co-localizado **reduz o contexto necessário** para os LLMs. O Intlayer inclui uma **CLI** para testar traduções em falta, um **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)**, um **[servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)** e **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)**.

</Accordion>
<Accordion header="Automação">

Traduza as mensagens em falta no seu pipeline de CI/CD com o LLM da sua escolha, ou em segundo plano com [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md).

</Accordion>
<Accordion header="Escalar com não desenvolvedores">

O Intlayer oferece um **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)** self-hosted e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)** para que tradutores e redatores editem o conteúdo em tempo real.

</Accordion>
</AccordionGroup>

> Para entender de onde vêm essas bibliotecas, leia [a história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md).

## Estratégias de migração

1. **Compat adapter (recomendado para aplicações existentes)**: instale `@intlayer/ngx-translate`. Ele expõe a mesma API de `@ngx-translate/core` (`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`) e serve as mensagens a partir dos dicionários do Intlayer. Os seus templates permanecem inalterados.
2. **Migração completa**: substitua gradualmente as chamadas do ngx-translate por `useIntlayer` de `angular-intlayer` e arquivos `.content.ts` ao lado dos seus componentes.

## Índice

<TOC/>

## Migração rápida

<Steps>
<Step number={1} title="Configuração rápida com `intlayer init`">

Execute o comando `init` na raiz do seu projeto:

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

Ele detecta `@ngx-translate/core` e conecta o Intlayer por trás, sem alterar seus componentes:

- instala o Intlayer e o adaptador `@intlayer/ngx-translate`
- move `@ngx-translate/core` para as `devDependencies`, já que o adaptador ocupa o lugar dela no bundle
- cria o `intlayer.config.ts` com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) apontando para os seus arquivos de mensagens existentes
- aponta os targets `build`, `serve` e `test` do `angular.json` para os builders do Intlayer, com o plugin do ngx-translate
- mantém intactos suas rotas, providers e layouts

Com `--interactive`, você também pode adicionar ferramentas opcionais: tradução com IA, workflows do GitHub Actions, skills para agentes, servidor MCP, extensão do VS Code e Studio.

> Agentes de IA e jobs de CI não conseguem responder a prompts: execute `npx intlayer init` sem `--interactive`.

O comando pula o que já está configurado, então você pode executá-lo novamente sem risco.

- [Referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md)

Se você executou o `init`, os passos 2 a 4 já estão feitos: revise os arquivos gerados e continue com o passo 5.

</Step>
<Step number={2} title="Instalar os pacotes do Intlayer">

Instale os pacotes do Intlayer e o adaptador de compatibilidade:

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

> Mantenha o `@ngx-translate/core` instalado: ele fornece os tipos TypeScript. O `@ngx-translate/http-loader` pode ser removido.

</Step>
<Step number={3} title="Configurar o Intlayer">

Aponte uma regra de conteúdo para os seus arquivos de tradução existentes. Com um arquivo por namespace (`src/i18n/en/home.json`), cada arquivo vira um dicionário:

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

> `'home.title' | translate` é resolvido para o campo `title` do dicionário `home`. Se você usa um único arquivo por locale (`src/assets/i18n/en.json`) com chaves aninhadas, use ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` e `splitKeys: true`: cada chave de primeiro nível torna-se um dicionário.

</Step>
<Step number={4} title="Configurar o plugin do ngx-translate">

O plugin executa o build do Intlayer e resolve `@ngx-translate/core` para `@intlayer/ngx-translate`, sem alterações nos seus arquivos fonte.

<Tabs>

<Tab label="Builders do Intlayer" value="intlayer-builders">

No `angular.json`, aponte os targets `build`, `serve` e `test` para os builders do Intlayer e carregue o plugin do ngx-translate pela opção `plugins`:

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

<Tab label="Builder esbuild personalizado" value="custom-esbuild">

Já usa um builder esbuild personalizado (`@angular-builders/custom-esbuild`, Nx)? Mantenha-o e adicione o plugin aos plugins esbuild dele:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

Depois, liste esse arquivo no target `build` do `angular.json`:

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

O builder `angular-intlayer:unit-test` lê os plugins do target `build`, e o `ng test --watch=false` encerra assim que os testes terminam.

</Tab>

<Tab label="Vite (Analog)" value="vite">

Adicione o plugin do Vite ao lado de `analog()` no `vite.config.ts`:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

Ele aceita as mesmas opções do plugin `intlayer()` do `vite-intlayer`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="Remover o loader HTTP">

Mantenha `provideTranslateService()`, mas remova a opção `loader`: as mensagens vêm dos dicionários do Intlayer.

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

> `TranslateHttpLoader` e `@ngx-translate/http-loader` podem ser removidos.

</Step>
</Steps>

Os seus templates e services continuam funcionando sem alterações:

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

## Migração completa

<Steps>
<Step number={6} title="Renomeação explícita dos imports (opcional)" isOptional={true}>

O plugin esbuild já cuida dos aliases. Para tornar a dependência explícita:

| Antes                                                           | Depois                                                              |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="Mover o conteúdo para arquivos .content.ts" isOptional={true}>

Novos componentes podem usar conteúdo nativo do Intlayer, ao lado das chamadas do ngx-translate existentes. Registre `provideIntlayer()` de `angular-intlayer` ao lado de `provideTranslateService()` em `app.config.ts` e depois:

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
<Step number={8} title="Ativar a tradução com IA" isOptional={true}>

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

As traduções preenchidas são escritas de volta nos seus arquivos JSON. Consulte a [documentação da CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md) para configurar a IA.

</Step>
</Steps>

## O que você pode excluir após a migração

| Arquivo / padrão                                       | Por que não é mais necessário                             |
| ------------------------------------------------------ | --------------------------------------------------------- |
| `TranslateHttpLoader` / loaders personalizados         | Os dicionários são compilados e carregados pelo Intlayer. |
| `@ngx-translate/http-loader`                           | Nenhum download de arquivos de tradução em runtime.       |
| `provideHttpClient()` (se usado apenas para traduções) | Mesmo motivo.                                             |

## Configurar o TypeScript

Inclua os tipos gerados no seu `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Configuração do Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Perguntas Frequentes

<FAQ>

<Question title="Por que meu app Angular ainda mostra traduções antigas após migrar do ngx-translate?">

Procure um `loader` que tenha ficado em `provideTranslateService()`. Um loader mantido continua sendo executado, e as traduções dele têm precedência sobre os dicionários do Intlayer. Remova a opção `loader` e o `TranslateHttpLoader`, para que os arquivos lidos pela sua regra de conteúdo se tornem a única fonte.

</Question>

<Question title="Preciso trocar meu builder do Angular para migrar do ngx-translate?">

Com os builders padrão do `@angular/build`, sim: troque para os builders do `angular-intlayer` e passe `@intlayer/ngx-translate/esbuild` em `plugins`. Um builder esbuild personalizado pode continuar, você apenas adiciona o plugin a ele. Analog e outras configurações com Vite usam `ngxTranslate()`.

</Question>

</FAQ>

## Go Further

- [Compat adapter do ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/ngx-translate.md)
- [Regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md)
- [Intlayer com Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_angular_21.md)
- [Editor visual do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
