---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Comece com o Intlayer: i18n para qualquer framework"
description: "Traduza uma aplicação Next.js, React, Vue, Svelte, Angular, Astro ou um backend Node.js com o Intlayer. Veja como é o código e abra o guia do seu framework."
keywords:
  - Introdução
  - Começar
  - Intlayer
  - Aplicação
  - Pacotes
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Comece com o Intlayer: i18n para qualquer framework

O Intlayer é uma biblioteca de internacionalização (i18n) open source para aplicações JavaScript e TypeScript. Você declara o texto de um componente em um arquivo ao lado dele, em todos os idiomas, e o lê com um único hook.

## Exemplo de utilização

![Uma pasta Home que contém o componente Home.tsx e seu arquivo de conteúdo home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

Declare o texto do componente:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      pt: "Olá Mundo",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "pt": "Olá Mundo"
      }
    }
  }
}
```

Depois leia-o com `useIntlayer`:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

No build, o Intlayer compila os arquivos de conteúdo em dicionários tipados, então seu editor autocompleta cada campo. Os detalhes estão em [como o Intlayer funciona](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/how_works_intlayer.md).

## Escolha seu framework

Cada guia vai da instalação até uma aplicação multilíngue funcionando.

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_tanstack+solid.md)

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_astro_lit.md)

### Outros setups de front-end

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_storybook.md)

### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_elysia.md)

## Por que o Intlayer em vez das alternativas?

Com um catálogo JSON central, uma página costuma baixar texto de outras páginas e de outros idiomas. O Intlayer compila o conteúdo por componente: uma página recebe o texto dos componentes que usa, e os [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md) o limitam ao idioma atual. Você também pode mover ou excluir a pasta de uma feature com o seu texto, e um agente de IA encontra os dois no mesmo lugar.

![Tamanho da biblioteca no Next.js, em gzip: 5,2 KiB para next-intlayer, 12,2 para lingui, 13,2 para next-intl e 21,3 para next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

Veja o [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md) para os outros frameworks, e [por que o Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/interest_of_intlayer.md) para uma comparação recurso por recurso.

## Principais características

| Você quer                                                             | Use                                                                                                                                                                                           |
| :-------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deixar os tradutores editarem o texto direto na aplicação             | [Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)                                                                                      |
| Mudar conteúdo sem um novo deploy                                     | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)                                                                                           |
| Traduzir o conteúdo que falta com o LLM da sua escolha                | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md)                                                                                              |
| Encontrar traduções ausentes, localmente ou no CI                     | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/testing.md)                                                                                               |
| Extrair o texto de componentes existentes                             | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) |
| Manter a API do `i18next`, `next-intl` ou `vue-i18n`                  | [Adaptadores compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)                                                                                           |
| Ir até o arquivo de conteúdo e pré-visualizar as traduções no seu IDE | [Extensão do VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)        |
| Dar ao seu agente de IA a documentação e os comandos                  | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)             |
| Detectar texto hardcoded                                              | [Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/eslint.md)                                                                                                      |
| Definir os locales e o routing, procurar um comando                   | [Configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)             |

| Editor visual                                                                                                                                                                                                     | `npx intlayer fill`                                                                                                                                                      |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Editor visual: um texto selecionado na aplicação, com seus valores em inglês, francês e espanhol em um painel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![O comando npx intlayer fill traduzindo um título para inglês, francês e espanhol](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## Tipos de conteúdo

Um campo de um [arquivo de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md) pode conter mais do que uma tradução:

- [Começar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md)
- [Tradução](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/translation.md)
- [Plural](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/plurial.md)
- [Seleção (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/select.md)
- [Enumeração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/enumeration.md)
- [Condição](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/condition.md)
- [Gênero](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/gender.md)
- [Inserção](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/insertion.md)
- [Incorporação de Ficheiros](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/file.md)
- [Aninhamento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/html.md)
- [Busca por Função](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/function_fetching.md)
- [Validação com schemas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/schema.md)

## Contribuição e Feedback

Encontrou um erro ou falta um guia? Abra uma issue ou um pull request no [GitHub](https://github.com/aymericzip/intlayer).

## Perguntas Frequentes

<FAQ>

<Question title="Quanto a i18n adiciona ao tamanho do bundle?">

No Next.js, a biblioteca pesa 5,2 KB em gzip, contra 13,2 KB do `next-intl` e 21,3 KB do `next-i18next` ([benchmark do Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md)). O resto é o seu texto: carregue um idioma por vez com os [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md) e remova os campos não usados com a opção `purge` ([otimização do bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md)).

</Question>
<Question title="Posso migrar do i18next, next-intl ou react-i18next sem reescrever meus componentes?">

Sim. Os [adaptadores compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md) expõem a mesma API que `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` e `Lingui`, mas leem os dicionários do Intlayer. Seus componentes ficam como estão. Para passar ao `useIntlayer` aos poucos, siga os [guias de migração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration.md).

</Question>
<Question title="Posso manter meus arquivos de tradução JSON existentes?">

Sim. Aponte uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) para seus arquivos JSON ou gettext PO, e o Intlayer os lê e escreve no próprio lugar. Na v9, use os plugins [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md) e [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-po.md). Os arquivos `.content` também podem ser separados [por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md).

</Question>
<Question title="Preciso mover meu conteúdo chave por chave?">

Não. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md) extrai o texto dos seus componentes e escreve um arquivo `.content` ao lado de cada um. O [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) faz o mesmo a cada build. O texto que só existe em runtime, como mensagens de uma API, ainda precisa ser declarado.

</Question>
<Question title="Quais são as diferentes soluções disponíveis para internacionalizar um app JavaScript?">

| Abordagem               | Bibliotecas                                                             | Contrapartida                                                                                                                 |
| :---------------------- | :---------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| Catálogos em runtime    | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | Maduras, mas sem tipagem por padrão e carregadas por namespace inteiro                                                        |
| Mensagens compiladas    | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | Bundles mais leves e alguma tipagem, mas os catálogos continuam centralizados. O `next-intl` precisa da sua etapa de extração |
| Conteúdo por componente | `Intlayer`                                                              | Tipagem, tree shaking e ferramentas de edição usam os mesmos arquivos de conteúdo                                             |

Veja [por que o Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/interest_of_intlayer.md) para a comparação detalhada.

</Question>
<Question title="Como traduzo minha aplicação automaticamente com IA?">

Execute [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md). O comando traduz o conteúdo que falta com seu próprio provedor de IA e sua chave de API. No [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/CI_CD.md), adicione `--git-diff` para traduzir só o que mudou na branch.

</Question>
<Question title="Como encontro traduções ausentes?">

Execute `npx intlayer test`. O comando falha quando um idioma está incompleto, então seu CI pode bloquear o merge. Veja [testar seu conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/testing.md).

</Question>
<Question title="Preciso colocar o locale na URL?">

Não. `routing.mode` aceita `"prefix-no-default"` (o padrão: `/about` e `/fr/about`), `"prefix-all"`, `"no-prefix"` e `"search-params"`. Cada idioma também pode ter [seu próprio domínio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/custom_domains.md). Em todos os casos, `getMultilingualUrls` gera os links `hreflang`. Veja a [configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md).

</Question>
<Question title="Como tradutores e editores de conteúdo podem trabalhar sem tocar no código?">

No [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md), eles clicam em um texto da aplicação em execução, e a mudança é gravada nos seus arquivos de conteúdo. No [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md), o conteúdo é gerenciado fora do código, e o [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md) atualiza a aplicação sem deploy.

</Question>
<Question title="O Intlayer é gratuito e de código aberto?">

Sim, sob a licença Apache 2.0, projetos comerciais incluídos. Isso cobre a biblioteca, a CLI, o compilador e o editor visual. A versão hospedada do Intlayer Studio é um serviço pago opcional, e você pode [hospedá-la por conta própria](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md).

</Question>

</FAQ>
