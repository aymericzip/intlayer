---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrar do @nuxtjs/i18n para o Intlayer"
description: "Migre um app Nuxt do @nuxtjs/i18n para o Intlayer passo a passo, começando pelo adaptador @intlayer/nuxtjs-i18n para não quebrar nada."
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - migração
  - internacionalização
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Ler os arquivos de mensagens com uma regra de conteúdo em vez do plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrando de @nuxtjs/i18n para Intlayer

## Por que migrar de @nuxtjs/i18n para Intlayer?

<AccordionGroup>
<Accordion header="Tamanho do pacote (Bundle size)">

Carregue só o conteúdo que cada página usa, não arquivos JSON inteiros. Intlayer ajuda você a **reduzir o tamanho do pacote e da página em até 50%**.

</Accordion>
<Accordion header="Manutenibilidade">

O conteúdo com escopo **facilita a manutenção** em apps grandes: duplique ou exclua a pasta de uma funcionalidade sem revisar toda a sua codebase de conteúdo. O Intlayer também é **totalmente tipado**, para manter seu conteúdo correto.

O Intlayer também tem o **desenvolvimento mais ativo** do ecossistema i18n: correções rápidas, novos adaptadores de framework com frequência e uma API principal refinada com feedback de produção.

</Accordion>
<Accordion header="Agentes de IA">

Conteúdo co-localizado **reduz o contexto** de que os LLMs precisam. Uma **CLI** para testar traduções ausentes, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)** e **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)** também melhoram a experiência do desenvolvedor com agentes de IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)

</Accordion>
<Accordion header="Automação">

Automatize as traduções em seu pipeline de CI/CD usando o LLM de sua preferência pelo custo do seu provedor de IA. O Intlayer também oferece um **compilador** para automatizar a extração de conteúdo, bem como um [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md) para auxiliar com **tradução em segundo plano**.

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Accordion>
<Accordion header="Desempenho">

Conectar enormes arquivos JSON aos componentes pode levar a problemas de desempenho e reatividade. O Intlayer otimiza o carregamento do conteúdo no momento do build (build time).

</Accordion>
<Accordion header="Escalabilidade com não desenvolvedores">

Um **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) auto-hospedado** e o **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)** permitem que tradutores, redatores e colegas gerenciem o conteúdo multilíngue em **tempo real**. O conteúdo pode ser armazenado localmente, remotamente ou ambos.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## Estratégias de Migração

Há duas estratégias complementares para migrar do `@nuxtjs/i18n` (que usa o `vue-i18n` por baixo) para o Intlayer:

1. **Adaptador de compatibilidade (recomendado para apps existentes)**: instale o `@intlayer/nuxtjs-i18n`, que inclui o `@intlayer/vue-i18n` e o `nuxt-intlayer`. Ele expõe a **mesma API** do `@nuxtjs/i18n`, mas traduz com o Intlayer. Suas chamadas `$t`, `useI18n()` e o roteamento do Nuxt continuam iguais; só muda o módulo.

2. **Migração completa**: substitua gradualmente as APIs do `@nuxtjs/i18n` pelos hooks nativos do Intlayer (`useIntlayer`) e coloque o conteúdo em arquivos `.content.ts` ao lado dos componentes.

Este guia cobre primeiro a **Estratégia 1** (adaptador de compatibilidade) e, em seguida, detalha a migração completa opcional.

## Índice

<TOC/>

## Migração Rápida

As etapas a seguir são o mínimo necessário para executar seu aplicativo Nuxt existente no Intlayer, sem alterar o código de nenhum componente.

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

Ele detecta `@nuxtjs/i18n` e conecta o Intlayer por trás, sem alterar seus componentes:

- instala o Intlayer e o adaptador `@intlayer/nuxtjs-i18n`
- move `@nuxtjs/i18n` para as `devDependencies`, já que o adaptador ocupa o lugar dela no bundle
- cria o `intlayer.config.ts` com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) apontando para os seus arquivos de mensagens existentes
- adiciona o módulo `@intlayer/nuxtjs-i18n` ao `nuxt.config.ts`
- mantém intactos suas rotas, providers e layouts

Com `--interactive`, você também pode adicionar ferramentas opcionais: tradução com IA, workflows do GitHub Actions, skills para agentes, servidor MCP, extensão do VS Code e Studio.

> Agentes de IA e jobs de CI não conseguem responder a prompts: execute `npx intlayer init` sem `--interactive`.

O comando pula o que já está configurado, então você pode executá-lo novamente sem risco. Veja a [referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md) para todas as opções e subcomandos.

- [Referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md)

Se você executou o `init`, os passos 2 a 4 já estão feitos: revise os arquivos gerados para concluir a migração rápida.

</Step>
<Step number={2} title="Instalar os pacotes do Intlayer">

Instale o pacote principal do Intlayer e o adaptador de compatibilidade:

```bash packageManager="npm"
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> O `@intlayer/nuxtjs-i18n` inclui o `nuxt-intlayer` e o `@intlayer/vue-i18n`. O `@nuxtjs/i18n` pode continuar instalado (`devDependencies`) depois de removido da configuração do Nuxt.

</Step>
<Step number={3} title="Configure o Intlayer">

O comando `intlayer init` cria um arquivo inicial `intlayer.config.ts`. Atualize-o para corresponder aos seus locales existentes e aponte uma regra de conteúdo para os seus arquivos de mensagens:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Adicione todos os seus locales existentes aqui
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // Corresponde à sintaxe de espaço reservado do vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** associa um locale ao caminho do seu arquivo JSON, a partir da raiz do projeto. O Intlayer observa esses arquivos em desenvolvimento. A opção `format: 'vue-i18n'` garante que os placeholders sejam interpretados corretamente para `vue-i18n`.

</Step>
<Step number={4} title="Atualize a Configuração do Nuxt">

Substitua o módulo `@nuxtjs/i18n` por `@intlayer/nuxtjs-i18n` no seu `nuxt.config.ts`. Ele instala o `nuxt-intlayer`, fornece `$t` e `<NuxtLinkLocale>`, auto-importa `useI18n()`, `useLocalePath()` e os demais composables, e cria o alias `#i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // Substitui o "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **Nenhuma configuração i18n para manter.** Os dicionários são compilados no **build**. Os locales, o locale padrão e o roteamento vêm do `intlayer.config.ts` (`routing.mode` substitui `strategy`); uma chave `i18n` remanescente é ignorada.

</Step>

</Steps>

Isso é tudo para a migração rápida. Seu aplicativo Nuxt agora roda no Intlayer, mantendo cada `$t` e `useI18n()` intactos.

## Migração Completa

As etapas a seguir são opcionais e podem ser feitas gradativamente. Elas desbloqueiam o conjunto completo das funcionalidades do Intlayer: editor visual, Intlayer Studio, arquivos de conteúdo tipados, automação de tradução por IA e muito mais.

<Steps>
<Step number={5} title="Renomeie explicitamente os imports (opcional)" isOptional={true}>

O módulo cria o alias `#i18n` e auto-importa `useI18n()`, mas **não** cria um alias para `vue-i18n`. Se o seu código importa de `vue-i18n`, renomeie esses imports:

| Antes                                | Depois                                         |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

Essas são **substituições diretas** (drop-in), nenhuma alteração de assinaturas de chamadas, argumentos ou tipos de retorno é necessária.

</Step>
<Step number={6} title="Habilite a Automação de Tradução por IA" isOptional={true}>

Com o Intlayer configurado, você pode usar a CLI para preencher traduções ausentes automaticamente:

```bash packageManager="npm"
# Testar traduções ausentes (adicionar ao CI)
npx intlayer test

# Preencher traduções ausentes usando IA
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

Adicione a configuração de IA ao seu `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> Verifique a [Documentação da CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md) para explorar todas as opções disponíveis.

- [Documentação da CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)

</Step>

</Steps>

## O que pode ser excluído pós-migração

Com o adaptador de compatibilidade no lugar, o seguinte boilerplate pode ser excluído:

| Arquivo / Padrão                           | Por que não é mais necessário                                                                                                                          |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Configurações `i18n` no `nuxt.config.ts`   | O módulo as ignora: os locales, o locale padrão e o roteamento vêm do `intlayer.config.ts`.                                                            |
| `@nuxtjs/i18n` no `package.json`           | Substituído por `@intlayer/nuxtjs-i18n`. É apenas uma peer dependency opcional, por causa dos tipos.                                                   |
| Pacotes de idiomas JSON (`locales/*.json`) | Os bundles JSON só são necessários enquanto uma regra de conteúdo os lê. Depois de migrar para arquivos `.content.ts`, você pode excluir a pasta JSON. |

Além disso, o Intlayer **descobre todos os arquivos `.content.ts` e `.content.json`** da sua codebase (por padrão, em qualquer lugar do projeto, exceto `node_modules` e saídas de build). Coloque `my-component.content.ts` ao lado de `MyComponent.vue` e ele é detectado no build: sem configuração, import, registro ou índice central.

## Configuração do TypeScript

O Intlayer usa aumento de módulo (module augmentation) para fornecer IntelliSense completo no TypeScript (autocompletar) para as chaves de tradução. Certifique-se de que o seu arquivo `tsconfig.json` inclua os tipos gerados automaticamente:

```json5 fileName="tsconfig.json"
{
  // ... Suas configurações existentes de TypeScript
  "include": [
    // ... Suas configurações existentes de TypeScript
    ".intlayer/**/*.ts", // Inclui os tipos gerados automaticamente
  ],
}
```

O módulo do Nuxt já os adiciona ao tsconfig gerado pelo Nuxt.

## Configuração do Git

Adicione o diretório gerado pelo Intlayer ao seu `.gitignore`:

```plaintext fileName=".gitignore"
# Ignora arquivos gerados pelo Intlayer
.intlayer
```

## Perguntas Frequentes

<FAQ>

<Question title="Como converter a opção strategy do @nuxtjs/i18n para o Intlayer?">

Defina `routing.mode` em `intlayer.config.ts`: `prefix_except_default` vira `'prefix-no-default'` (o padrão), `prefix` vira `'prefix-all'` e `no_prefix` vira `'no-prefix'`. Não há equivalente de `prefix_and_default`, então planeje redirecionamentos se você depende dele.

</Question>

<Question title="Os visitantes mantêm a preferência de idioma depois de sair do @nuxtjs/i18n?">

Não por padrão. O `@nuxtjs/i18n` normalmente a armazena no cookie `i18n_redirected`, e o Intlayer lê `INTLAYER_LOCALE`. Para respeitar os cookies existentes, informe o nome do seu na configuração: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. Use o seu próprio nome se tinha alterado `cookieKey`.

</Question>

<Question title="Preciso alterar meus imports de #i18n e vue-i18n no Nuxt?">

Os imports de `#i18n` continuam funcionando: o módulo cria o alias deles e faz auto-import de `useI18n()`, `useLocalePath()` e `useSwitchLocalePath()`. Ele não cria alias para `vue-i18n`, então renomeie qualquer import direto de `vue-i18n` para `@intlayer/vue-i18n`.

</Question>

</FAQ>

## Explore Além

- [Editor Visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
- [Extensão do VS Code para o Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)
- [CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
- [Intlayer com Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nuxt.md)
- [Intlayer com Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+vue.md)
