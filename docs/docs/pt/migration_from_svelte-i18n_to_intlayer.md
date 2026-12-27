---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrar do svelte-i18n para o Intlayer"
description: "Migre uma aplicação Svelte ou SvelteKit do svelte-i18n para o Intlayer passo a passo. Mantenha os stores $_, $date e $number funcionando com o compat adapter @intlayer/svelte-i18n."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Ler os arquivos de mensagens com uma regra de conteúdo em vez do plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrar do svelte-i18n para o Intlayer

## Por que migrar do svelte-i18n para o Intlayer?

<AccordionGroup>
<Accordion header="Tamanho do bundle">

O Intlayer envia apenas os dicionários que cada página usa, não arquivos de locale inteiros. A biblioteca nativa `svelte-intlayer` pesa **3,8 KiB** com gzip, contra 16,6 KiB do `svelte-i18n`. No mesmo app de 10 páginas em 10 idiomas, uma página baixa **42,7 KB** de JavaScript em vez de 55,9 KB com carregamento dinâmico com escopo, e 62,2 KB em vez de 106,3 KB com carregamento estático ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/svelte.md)). Esses números medem o `svelte-intlayer` nativo, não o adaptador de compatibilidade.

![Tamanho da biblioteca medido no Svelte, com gzip: 3,8 KiB para svelte-intlayer, 16,6 KiB para svelte-i18n, 1,8 KiB para paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Manutenibilidade">

Os dicionários são **tipados**: com `useIntlayer`, uma chave ou um campo errado é um erro de TypeScript. Os ids de `$_` continuam sendo strings simples. O conteúdo pode ficar junto dos componentes que o usam.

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

1. **Compat adapter (recomendado para aplicações existentes)**: instale `@intlayer/svelte-i18n`. Ele expõe a mesma API de `svelte-i18n` (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) e serve as mensagens a partir dos dicionários do Intlayer. ICU MessageFormat funciona como antes.
2. **Migração completa**: substitua gradualmente os stores do svelte-i18n por `useIntlayer` de `svelte-intlayer` e arquivos `.content.ts` ao lado dos seus componentes.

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

Ele detecta `svelte-i18n` e conecta o Intlayer por trás, sem alterar seus componentes:

- instala o Intlayer e o adaptador `@intlayer/svelte-i18n`
- move `svelte-i18n` para as `devDependencies`, já que o adaptador ocupa o lugar dela no bundle
- cria o `intlayer.config.ts` com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) apontando para os seus arquivos de mensagens existentes
- adiciona `svelteI18n()` ao `vite.config.ts`
- mantém intactos suas rotas, providers e layouts

Com `--interactive`, você também pode adicionar ferramentas opcionais: tradução com IA, workflows do GitHub Actions, skills para agentes, servidor MCP, extensão do VS Code e Studio.

> Agentes de IA e jobs de CI não conseguem responder a prompts: execute `npx intlayer init` sem `--interactive`.

O comando pula o que já está configurado, então você pode executá-lo novamente sem risco. Veja a [referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md) para todas as opções e subcomandos.

- [Referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md)

Se você executou o `init`, os passos 2 a 4 já estão feitos: revise os arquivos gerados e continue com o passo 5. Na regra de conteúdo, defina `format: "icu"`: atualmente o `init` grava `i18next`, que exibe `{name}` como texto simples.

</Step>
<Step number={2} title="Instalar os pacotes do Intlayer">

Instale os pacotes do Intlayer e o adaptador de compatibilidade:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> Mantenha o `svelte-i18n` instalado (`devDependencies` basta): os imports de `svelte-i18n` inalterados obtêm dele os tipos TypeScript.

</Step>
<Step number={3} title="Configurar o Intlayer">

Aponte uma regra de conteúdo para os seus arquivos de tradução existentes. Com um arquivo por namespace (`src/locales/en/home.json`), cada arquivo vira um dicionário:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` é resolvido para o campo `title` do dicionário `home`. Se você usa um único arquivo por locale (`src/locales/en.json`) com namespaces aninhados, use `content: ({ locale }) => \`./src/locales/${locale}.json\``: cada chave de primeiro nível torna-se um dicionário.

</Step>
<Step number={4} title="Adicionar o plugin Vite">

`svelteI18n()` executa o build do Intlayer e cria um alias de `svelte-i18n` para `@intlayer/svelte-i18n`, sem alterações nos seus arquivos fonte.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> Para SvelteKit, adicione `svelteI18n()` depois de `sveltekit()` no mesmo array `plugins`.

</Step>
<Step number={5} title="Simplificar a configuração i18n">

Mantenha `init()`, mas remova `register()` e `addMessages()`: as mensagens vêm dos dicionários do Intlayer.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

Os seus componentes continuam funcionando sem alterações:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

Definir `$locale = 'fr'` muda o idioma tanto dos stores do svelte-i18n quanto do `useIntlayer`.

## Migração completa

<Steps>
<Step number={6} title="Renomeação explícita dos imports (opcional)" isOptional={true}>

O plugin Vite já cuida dos aliases. Para tornar a dependência explícita:

| Antes                                        | Depois                                                 |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="Mover o conteúdo para arquivos .content.ts" isOptional={true}>

Novos componentes podem usar conteúdo nativo do Intlayer, ao lado das chamadas do svelte-i18n existentes:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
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

| Arquivo / padrão                        | Por que não é mais necessário                                 |
| --------------------------------------- | ------------------------------------------------------------- |
| Chamadas `register()` / `addMessages()` | Os dicionários são compilados e carregados pelo Intlayer.     |
| `waitLocale()` antes da renderização    | As mensagens ficam disponíveis assim que a locale é definida. |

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

<Question title="Ainda posso carregar algumas mensagens em tempo de execução com o register() do svelte-i18n?">

Sim. O adaptador mantém `register()`, `addMessages()` e `waitLocale()` para catálogos que ficam fora do Intlayer, como mensagens buscadas da sua própria API. As mensagens que vêm dos arquivos da sua regra de conteúdo não precisam de nenhum deles, então remova os loaders que importavam esses arquivos.

</Question>

<Question title="Como passar de um único arquivo en.json para conteúdo por componente no Svelte?">

Comece com ``content: ({ locale }) => `./src/locales/${locale}.json` ``, para que cada chave de primeiro nível vire um dicionário e as chamadas `$_` continuem iguais. Depois mova uma chave por vez para um arquivo `.content.ts` ao lado do componente, leia-a com `useIntlayer` de `svelte-intlayer` e exclua a chave de todos os arquivos JSON.

</Question>

</FAQ>

## Go Further

- [Compat adapter do svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/svelte-i18n.md)
- [Regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md)
- [Intlayer com Vite e Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+svelte.md)
- [Intlayer com SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_svelte_kit.md)
- [Editor visual do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
