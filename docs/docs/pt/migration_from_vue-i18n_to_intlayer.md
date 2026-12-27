---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrar do vue-i18n para o Intlayer"
description: "Migre um app Vue ou Nuxt do vue-i18n para o Intlayer passo a passo, começando pelo adaptador @intlayer/vue-i18n para não quebrar nada."
keywords:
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
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Ler os arquivos de mensagens com uma regra de conteúdo em vez do plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrando de vue-i18n para Intlayer

## Por que migrar de vue-i18n para Intlayer?

<AccordionGroup>
<Accordion header="Tamanho do pacote (Bundle size)">

Carregue só o conteúdo que cada página usa, não arquivos JSON inteiros. A biblioteca nativa `vue-intlayer` pesa **5,3 KiB** com gzip, contra 27,3 KiB do `vue-i18n` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/vue.md)).

![Tamanho da biblioteca (gzip): 5,3 KiB para vue-intlayer, 27,3 KiB para vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

Automatize as traduções em seu pipeline de CI/CD usando o LLM de sua preferência pelo custo do seu provedor de IA. O Intlayer também oferece um **compilador** para automatizar a extração de conteúdo, bem como um[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md) para auxiliar com **tradução em segundo plano**.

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

Existem duas estratégias complementares para migrar do `vue-i18n` para o Intlayer:

1. **Adaptador de compatibilidade (recomendado para apps existentes)**: instale o `@intlayer/vue-i18n` (para componentes Vue). Ele expõe **exatamente a mesma API** do `vue-i18n`, mas delega todo o trabalho de tradução ao Intlayer. Suas chamadas `$t`, `useI18n()` e `<i18n-t>` continuam; só mudam o caminho de import e a inicialização.

2. **Migração completa**: substitua gradualmente as APIs do `vue-i18n` pelos hooks nativos do Intlayer (`useIntlayer`) e coloque o conteúdo em arquivos `.content.ts` ao lado dos componentes.

Este guia cobre primeiro a **Estratégia 1** (adaptador de compatibilidade) e, em seguida, detalha a migração completa opcional.

## Índice

<TOC/>

## Migração Rápida

As etapas a seguir são o mínimo necessário para executar seu aplicativo `vue-i18n` existente no Intlayer, sem alterar o código de nenhum componente.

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

Ele detecta `vue-i18n` e conecta o Intlayer por trás, sem alterar seus componentes:

- instala o Intlayer e o adaptador `@intlayer/vue-i18n`
- move `vue-i18n` para as `devDependencies`, já que o adaptador ocupa o lugar dela no bundle
- cria o `intlayer.config.ts` com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) apontando para os seus arquivos de mensagens existentes
- adiciona `vueI18nVitePlugin` ao `vite.config.ts`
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
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> Mantenha o `vue-i18n` instalado: o adaptador o declara como peer dependency e usa seus tipos (`devDependencies` basta).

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** associa um locale ao caminho do seu arquivo JSON, a partir da raiz do projeto. O Intlayer observa esses arquivos em desenvolvimento. A opção `format: 'vue-i18n'` garante que os placeholders sejam interpretados corretamente para `vue-i18n`.

</Step>
<Step number={4} title="Adicione os plugins do Intlayer ao seu bundler">

Envolva a configuração do seu bundler com o plugin de compatibilidade. Ele compõe o plugin principal do Intlayer, observa o conteúdo e **injeta um alias de módulo** que redireciona no build os seus `import … from 'vue-i18n'` para `@intlayer/vue-i18n`. Nenhuma mudança no código-fonte.

**Para Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> O `vueI18nVitePlugin()` envolve o plugin `intlayer()` do `vite-intlayer` e adiciona o alias `vue-i18n`. O plugin `intlayer()` simples compila os dicionários, mas **não** adiciona o alias: nesse caso, renomeie os imports você mesmo (passo 5).

**Para Nuxt:**

Se você usa `@nuxtjs/i18n`, substitua-o por [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/nuxtjs-i18n.md), que inclui o `nuxt-intlayer`:

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // Substitui o "@nuxtjs/i18n"
});
```

> **Nenhuma mensagem de locale para carregar.** O Intlayer compila todos os dicionários no **build**. Em um app Vue, mantenha `createI18n()` e `app.use(i18n)`: eles registram `$t`, `<i18n-t>` e `v-t`.

</Step>

</Steps>

Isso é tudo para a migração rápida. Seu aplicativo agora está rodando no Intlayer, mantendo todas as suas importações e a API do `vue-i18n` intactas.

> **Chaves de tradução tipadas.** Depois que os dicionários são compilados, importe `useI18n` de `@intlayer/vue-i18n` (veja o passo 5) e passe a opção `namespace` para tipá-lo a partir do seu conteúdo: sua IDE autocompleta as chaves e caminhos inválidos são erros de TypeScript no build. Os imports de `vue-i18n` inalterados mantêm os tipos da biblioteca original. Nenhuma outra configuração é necessária.
>
> ```ts
> // 'about' é uma chave de dicionário registrada
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ autocompletar
> t("does.not.exist"); // ✗ erro do TypeScript
> ```

## Migração Completa

As etapas a seguir são opcionais e podem ser feitas gradativamente. Elas desbloqueiam o conjunto completo das funcionalidades do Intlayer: editor visual, Intlayer Studio, arquivos de conteúdo tipados, automação de tradução por IA e muito mais.

<Steps>
<Step number={5} title="Renomeie Explícitamente as Importações (Opcional)" isOptional={true}>

O `vueI18nVitePlugin()` já cria o alias `vue-i18n` → `@intlayer/vue-i18n` no bundler. Para deixar a dependência explícita no código-fonte, renomeie os imports:

| Antes                                   | Depois                                            |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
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

Com o adaptador de compatibilidade no lugar, veja qual boilerplate do `vue-i18n` remover e qual manter:

| Arquivo / Padrão                           | O que fazer                                                                                                                                                        |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Opção `messages` do `createI18n()`         | Remova: os dicionários são compilados no build e `messages` é só um fallback. Mantenha a chamada `createI18n()`.                                                   |
| Registro do plugin Vue (`app.use(i18n)`)   | Mantenha com o adaptador: ele registra `$t`, `<i18n-t>` e `v-t`. Após a migração completa para `useIntlayer`, substitua por `app.use(intlayer)` do `vue-intlayer`. |
| Pacotes de idiomas JSON (`locales/*.json`) | Os bundles JSON só são necessários enquanto uma regra de conteúdo os lê. Depois de migrar para arquivos `.content.ts`, você pode excluir a pasta JSON.             |

Além disso, o Intlayer **descobre todos os arquivos `.content.ts` e `.content.json`** da sua codebase (em qualquer lugar do projeto, exceto `node_modules` e as saídas de build). Coloque `my-component.content.ts` ao lado de `MyComponent.vue` e ele é detectado no build: sem configuração, import, registro ou índice central.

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

## Configuração do Git

Adicione o diretório gerado pelo Intlayer ao seu `.gitignore`:

```plaintext fileName=".gitignore"
# Ignora arquivos gerados pelo Intlayer
.intlayer
```

## Perguntas Frequentes

<FAQ>

<Question title="Preciso mudar para a Composition API para migrar do vue-i18n?">

Não. O `createI18n()` do adaptador aceita `legacy: true` e registra `$t`, `$tc`, `$te`, `$d`, `$n` e `$i18n` para componentes da Options API. Você pode manter esse estilo durante a migração e mover os componentes para `useI18n()` ou `useIntlayer` quando for refatorá-los.

</Question>

<Question title="Posso migrar um app Vue do vue-i18n para useIntlayer um componente por vez?">

Sim. Com o adaptador, `app.use(i18n)` também instala o Intlayer, então componentes que usam `$t` e componentes que chamam `useIntlayer` de `vue-intlayer` rodam lado a lado. Mova uma chave de primeiro nível do seu JSON por vez para um arquivo `.content.ts` e exclua-a do JSON para que uma única fonte a declare.

</Question>

<Question title="Por que as alterações na opção messages do createI18n são ignoradas após a migração?">

`messages` é apenas um fallback depois que o adaptador está instalado: o conteúdo vem dos dicionários compilados a partir dos seus arquivos. Edite o arquivo de mensagens para o qual sua regra de conteúdo aponta e depois remova a opção `messages` e seus imports de JSON, que de outra forma ficariam no bundle.

</Question>

</FAQ>

## Explore Além

- [Editor Visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
- [Extensão do VS Code para o Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)
- [CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
- [Intlayer com Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+vue.md)
- [Intlayer com Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nuxt.md)
