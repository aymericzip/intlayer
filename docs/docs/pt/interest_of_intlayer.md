---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "Por que o Intlayer? Vantagens sobre outras bibliotecas i18n"
description: Descubra os benefícios e vantagens de usar o Intlayer em seus projetos. Entenda por que o Intlayer se destaca entre outros frameworks.
keywords:
  - Benefícios
  - Vantagens
  - Intlayer
  - Framework
  - Comparação
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "Adicionada a seção Por que o Intlayer em vez de alternativas"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Lançamento do Compilador"
  - version: 5.8.0
    date: 2025-08-19
    changes: "Tabela comparativa atualizada"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicialização do histórico"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# Por que você deve considerar o Intlayer?

<iframe title="Tudo sobre i18n: o guia completo de internacionalização web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## O que é o Intlayer?

**Intlayer** é uma biblioteca de internacionalização projetada especificamente para desenvolvedores JavaScript. Ela permite a declaração de seu conteúdo em qualquer parte do seu código. Converte declarações de conteúdo multilíngue em dicionários estruturados para integrar facilmente no seu código. Utilizando TypeScript, o **Intlayer** torna o seu desenvolvimento mais forte e mais eficiente.

## Por que o Intlayer em vez de alternativas?

Em comparação com `next-intl` ou `i18next`, o Intlayer traz estas otimizações embutidas:

<AccordionGroup>
<Accordion header="Tamanho do bundle">

Uma página carrega apenas o conteúdo que usa, não arquivos JSON inteiros. Isso **reduz o bundle e as páginas em até 50%**.

![JavaScript baixado por página com 13 setups i18n para Next.js, em static e scoped dynamic: de 145.2 KB com next-intlayer a 281.4 KB com tolgee, contra 144.3 KB sem i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="Manutenibilidade">

O conteúdo é isolado por funcionalidade, o que **facilita a manutenção** de apps grandes: duplique ou apague uma pasta sem revisar todo o conteúdo. O Intlayer também é **totalmente tipado**, o que mantém o conteúdo correto.

</Accordion>
<Accordion header="Agente de IA">

O conteúdo colocalizado **reduz o contexto** que um Large Language Model (LLM) precisa. Os agentes de IA ainda contam com uma **CLI** que encontra traduções ausentes, um **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)**, um **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)** e **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)

</Accordion>
<Accordion header="Recursos">

Recursos que outras soluções i18n não têm: [suporte a Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/markdown.md), [busca de conteúdo externo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/function_fetching.md), [carregamento de conteúdo de arquivos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/file.md), [atualização de conteúdo ao vivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/live.md), [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) e mais.

- [suporte a Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/markdown.md)
- [carregamento de conteúdo externo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/function_fetching.md)
- [carregamento de conteúdo a partir de arquivos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/file.md)
- [atualização de conteúdo em tempo real](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/live.md)
- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Automatização">

Traduza no seu pipeline de CI/CD com o LLM que quiser, pelo preço do seu provedor de IA. Um **compilador** extrai o conteúdo automaticamente, e o [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md) ajuda a **traduzir em segundo plano**.

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Accordion>
<Accordion header="Desempenho">

Ligar arquivos JSON grandes aos componentes pode prejudicar o desempenho e a reatividade. O Intlayer otimiza o carregamento do conteúdo no build.

</Accordion>
<Accordion header="Colaboração com perfis não técnicos">

Um **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)** self-hosted e o **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)** permitem que tradutores, redatores e colegas gerenciem o conteúdo em **tempo real**. O conteúdo fica local, remoto ou ambos.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Accordion>
<Accordion header="Design cross-framework">

Usa vários frameworks (React, React Native, Vue, Angular, Svelte etc.)? O Intlayer oferece **uma sintaxe e implementação únicas nos principais frameworks frontend**, e você pode compartilhar declarações de conteúdo entre design system, apps e backend.

</Accordion>
</AccordionGroup>

## Por que o Intlayer foi criado?

O Intlayer resolve um problema comum a bibliotecas i18n como `next-intl`, `react-i18next`, `react-intl`, `next-i18next` e `vue-i18n`: elas gerenciam o conteúdo em um único lugar central. Por exemplo:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Ou aqui utilizando namespaces:

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Essa arquitetura atrasa o desenvolvimento e torna a codebase mais difícil de manter:

1. **Para qualquer novo componente criado, você deve:**
   - Criar o novo recurso/namespace na pasta `locales`
   - Lembrar de importar o novo namespace na sua página
   - Traduzir seu conteúdo (frequentemente feito de forma manual por cópia/cola de provedores de IA)

2. **Para qualquer mudança feita em seus componentes, você deve:**
   - Procurar o recurso/namespace correspondente (longe do componente)
   - Traduzir seu conteúdo
   - Garantir que seu conteúdo esteja atualizado para todos os idiomas
   - Verificar se o seu namespace não inclui chaves/valores não utilizados
   - Garantir que a estrutura dos seus arquivos JSON seja a mesma para todos os idiomas

Projetos profissionais costumam adicionar uma plataforma de localização para gerenciar as traduções, o que fica caro conforme o projeto cresce.

O Intlayer isola o conteúdo por componente e o mantém ao lado dele, como costumamos fazer com CSS (`styled-components`), tipos, documentação (`storybook`) ou testes unitários (`jest`).

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

Esta abordagem permite-lhe:

1. **Aumentar a velocidade de desenvolvimento**
   - Os arquivos `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` podem ser criados utilizando uma extensão do VSCode
   - Ferramentas de autocompletar de IA no seu IDE (como GitHub Copilot) podem ajudá-lo a declarar seus conteúdos, reduzindo cópias/colas

2. **Limpar a sua base de código**
   - Reduzir a complexidade
   - Aumentar a manutenibilidade

3. **Duplicar os seus componentes e seus conteúdos correspondentes com mais facilidade (Exemplo: componentes de login/registro, etc.)**
   - Limitando o risco de impactar o conteúdo de outros componentes
   - Copiando e colando seus conteúdos de uma aplicação para outra sem dependências externas

4. **Evitar poluir a sua base de código com chaves/valores não utilizados para componentes não utilizados**
   - Se você não usar um componente, o Intlayer não importará o conteúdo relacionado
   - Se excluir um componente, lembrará mais facilmente de remover o conteúdo relacionado, pois ele estará presente na mesma pasta

5. **Reduzir o custo de raciocínio para os agentes de IA ao declararem os seus conteúdos multilíngues**
   - O agente de IA não terá que escanear toda a sua base de código para saber onde implementar seu conteúdo
   - As traduções podem ser facilmente feitas por ferramentas de autocompletar de IA no seu IDE (como GitHub Copilot)

6. **Otimizar o desempenho de carregamento**
   - Se um componente for carregado de forma diferida (lazy-loaded), seu conteúdo relacionado será carregado ao mesmo tempo

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## Recursos adicionais do Intlayer

| Recurso                                                                                                                         | Descrição                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Suporte Cross-Framework**<br><br>Funciona com os principais frameworks e bibliotecas, incluindo Next.js, React, Vite, Vue.js, Nuxt, Preact, Express e mais.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **Gerenciamento de Conteúdo via JavaScript**<br><br>Defina e gerencie seu conteúdo com a flexibilidade do JavaScript. <br><br> - [Declaração de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                    |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Compilador**<br><br>Extrai o conteúdo dos componentes e gera os arquivos de dicionário.<br><br> - [Compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **Arquivo de Declaração de Conteúdo por Idioma**<br><br>Declare o conteúdo uma vez, antes da geração automática, para desenvolver mais rápido.<br><br> - [Arquivo de Declaração de Conteúdo por Idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md)                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Ambiente Seguro para Tipos (Type-Safe)**<br><br>O TypeScript pega erros no conteúdo e no código, e sua IDE autocompleta.<br><br> - [Configuração do TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Configuração Simplificada**<br><br>Comece com configuração mínima. Internacionalização, roteamento, IA, build e gestão de conteúdo são ajustáveis. <br><br> - [Explorar integração com Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Recuperação de Conteúdo Simplificada**<br><br>Um único hook retorna todo o conteúdo, sem chamar `t` para cada string.<br><br> - [Integração com React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Implementação Consistente de Componentes de Servidor**<br><br>Componentes cliente e server components do Next.js usam o mesmo código, sem repassar uma função `t`. <br><br> - [Componentes de Servidor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Base de Código Organizada**<br><br>1 componente = 1 dicionário na mesma pasta: as traduções são fáceis de achar e manter. <br><br> - [Como o Intlayer funciona](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Roteamento Aprimorado**<br><br>Suporte completo a roteamento, inclusive estruturas complexas, para Next.js, React, Vite, Vue.js etc.<br><br> - [Explorar integração com Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Suporte a Markdown**<br><br>Importe arquivos locais e Markdown remoto para páginas multilíngues como políticas de privacidade ou documentação, e leia os metadados Markdown no código.<br><br> - [Arquivos de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/file.md)                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Editor Visual & Intlayer Studio Gratuitos**<br><br>Redatores usam um editor visual gratuito e o Intlayer Studio, sem plataforma de localização. Sincronize o conteúdo com Git ou leve-o em parte ou totalmente para o Intlayer Studio.<br><br> - [Editor do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Conteúdo com Otimização Tree-shaking**<br><br>Carrega o conteúdo por componente e deixa o não utilizado fora do bundle. Suporta lazy loading. <br><br> - [Otimização do build de aplicação](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Renderização Estática**<br><br>Não bloqueia o Renderização Estática. <br><br> - [Integração com Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **Tradução Inteligente baseada em IA**<br><br>Traduza seu site para 231 idiomas com um clique, usando seu provedor de IA e sua chave de API. <br><br> - [Integração com CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md) <br> - [Preenchimento Automático](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/autoFill.md)                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **Integração do Servidor MCP**<br><br>Um servidor MCP (Model Context Protocol) para gerenciar conteúdo e fluxos i18n pela IDE. <br><br> - [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **Extensão VSCode**<br><br>Gerencie conteúdo e traduções, construa dicionários, traduza e mais. <br><br> - [Extensão VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Interoperabilidade**<br><br>Funciona com react-i18next, next-i18next, next-intl e react-intl. <br><br> - [Intlayer e react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/intlayer_with_react-intl.md) <br> - [Intlayer e next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/intlayer_with_next-intl.md) <br> - [Intlayer e next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/intlayer_with_next-i18next.md) <br> - [Adaptadores de compatibilidade do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md) |
| Testar Traduções Ausentes (CLI/CI)                                                                                              | ✅ CLI: npx intlayer content test (auditoria compatível com CI)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

## Comparação do Intlayer com outras soluções

| Recurso                                           | `intlayer`                                                                                                                                | `react-i18next`                                                                                                           | `react-intl` (FormatJS)                                                                                                                               | `lingui`                                                            | `next-intl`                                                            | `next-i18next`                                                                                                            | `vue-i18n`                                                         |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Traduções Próximas aos Componentes**            | ✅ Sim, conteúdo co-localizado com cada componente                                                                                        | ❌ Não                                                                                                                    | ❌ No                                                                                                                                                 | ❌ Não                                                              | ❌ Não                                                                 | ❌ Não                                                                                                                    | ✅ Sim - usando `Single File Components` (SFCs)                    |
| **Integração com TypeScript**                     | ✅ Avançada, tipos estritos autogerados                                                                                                   | ⚠️ Básica; configuração adicional para maior segurança                                                                    | ✅ Boa, mas menos estrita                                                                                                                             | ⚠️ Tipagem, necessita configuração                                  | ✅ Boa                                                                 | ⚠️ Básica                                                                                                                 | ✅ Boa (tipos disponíveis; segurança das chaves precisa de ajuste) |
| **Detecção de Tradução Ausente**                  | ✅ Erro TypeScript destacado e erro/aviso no build-time                                                                                   | ⚠️ Principalmente strings de fallback em tempo de execução (runtime)                                                      | ⚠️ Strings de fallback                                                                                                                                | ⚠️ Requer configuração adicional                                    | ⚠️ Fallback em runtime                                                 | ⚠️ Fallback em runtime                                                                                                    | ⚠️ Fallback/avisos em runtime (configurável)                       |
| **Conteúdo Rico (JSX/Markdown/componentes)**      | ✅ Suporte direto                                                                                                                         | ⚠️ Limitado / apenas interpolação                                                                                         | ⚠️ Sintaxe ICU, não é JSX real                                                                                                                        | ⚠️ Limitado                                                         | ❌ Não projetado para nós ricos                                        | ⚠️ Limitado                                                                                                               | ⚠️ Limitado (componentes via `<i18n-t>`, Markdown via plugins)     |
| **Tradução com base em IA**                       | ✅ Sim, suporta múltiplos provedores de IA. Utilizável com chaves de API próprias. Considera o contexto da aplicação e escopo do conteúdo | ❌ Não                                                                                                                    | ❌ Não                                                                                                                                                | ❌ Não                                                              | ❌ Não                                                                 | ❌ Não                                                                                                                    | ❌ Não                                                             |
| **Editor Visual**                                 | ✅ Sim, editor visual local + Intlayer Studio opcional; pode externalizar conteúdo da base de código; incorporável                        | ❌ Não / disponível via plataformas de localização externas                                                               | ❌ Não / disponível via plataformas de localização externas                                                                                           | ❌ Não / disponível via plataformas de localização externas         | ❌ Não / disponível via plataformas de localização externas            | ❌ Não / disponível via plataformas de localização externas                                                               | ❌ Não / disponível via plataformas de localização externas        |
| **Roteamento Localizado**                         | ✅ Sim, suporta caminhos localizados por padrão (funciona com Next.js & Vite)                                                             | ⚠️ Não integrado, requer plugins (ex. `next-i18next`) ou config de roteador personalizada                                 | ❌ Não, apenas formatação de mensagens, roteamento manual                                                                                             | ⚠️ Não integrado, requer plugins ou config manual                   | ✅ Integrado, App Router suporta segmento `[locale]`                   | ✅ Integrado                                                                                                              | ❌ Não fornecido (Nuxt i18n fornece)                               |
| **Geração Dinâmica de Rotas**                     | ✅ Sim                                                                                                                                    | ⚠️ Plugin/ecossistema ou configuração manual                                                                              | ❌ Não fornecido                                                                                                                                      | ⚠️ Plugin/manual                                                    | ✅ Sim                                                                 | ✅ Sim                                                                                                                    | ❌ Não fornecido (Nuxt i18n fornece)                               |
| **Pluralização**                                  | ✅ `plural()` (CLDR), `enu()`                                                                                                             | ✅ Configurável (plugins como i18next-icu)                                                                                | ✅ (ICU)                                                                                                                                              | ✅ (ICU/messageformat)                                              | ✅ Boa                                                                 | ✅ Boa                                                                                                                    | ✅ Regras de pluralização integradas                               |
| **Formatação (dates, numbers, currencies)**       | ✅ Formatadores otimizados (Intl sob o capô)                                                                                              | ⚠️ Via plugins ou uso customizado de Intl                                                                                 | ✅ Formatadores ICU                                                                                                                                   | ✅ Helpers de ICU/CLI                                               | ✅ Boa (helpers do Intl)                                               | ✅ Boa (helpers do Intl)                                                                                                  | ✅ Formatadores de data/número integrados (Intl)                   |
| **Formato do Conteúdo**                           | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                                | ⚠️ .json                                                                                                                  | ✅ .json, .js                                                                                                                                         | ⚠️ .po, .json                                                       | ✅ .json, .js, .ts                                                     | ⚠️ .json                                                                                                                  | ✅ .json, .js                                                      |
| **Suporte a ICU**                                 | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                         | ⚠️ Via plugin (i18next-icu)                                                                                               | ✅ Sim                                                                                                                                                | ✅ Sim                                                              | ✅ Sim                                                                 | ⚠️ Via plugin (`i18next-icu`)                                                                                             | ⚠️ Via formatador/compilador customizado                           |
| **SEO Helpers (hreflang, sitemap)**               | ✅ Ferramentas integradas: helpers para sitemap, robots.txt, metadata                                                                     | ⚠️ Plugins da comunidade/manual                                                                                           | ❌ Não é o núcleo                                                                                                                                     | ❌ Não é o núcleo                                                   | ✅ Boa                                                                 | ✅ Boa                                                                                                                    | ❌ Não é o núcleo (Nuxt i18n fornece helpers)                      |
| **Ecossistema / Comunidade**                      | ⚠️ Menor mas em rápido crescimento e reativo                                                                                              | ✅ Maior e maduro                                                                                                         | ✅ Grande                                                                                                                                             | ⚠️ Menor                                                            | ✅ Médio, focado em Next.js                                            | ✅ Médio, focado em Next.js                                                                                               | ✅ Grande no ecossistema Vue                                       |
| **Server-side Rendering & Server Components**     | ✅ Sim, otimizado para SSR / React Server Components                                                                                      | ⚠️ Suportado ao nível de página mas precisa passar t-funções na árvore de componentes para componentes de servidor filhos | ⚠️ Suportado ao nível de página com configuração adicional, mas precisa passar t-funções na árvore de componentes para componentes de servidor filhos | ✅ Suportado, configuração requerida                                | ✅ `useTranslations` / `getTranslations` (Server Components)           | ⚠️ Suportado ao nível de página mas precisa passar t-funções na árvore de componentes para componentes de servidor filhos | ✅ SSR via Nuxt/Vue SSR (sem RSC)                                  |
| **Tree-shaking (carregar apenas conteúdo usado)** | ✅ Sim, por componente em build-time via plugins Babel/SWC                                                                                | ⚠️ Geralmente carrega tudo (pode ser melhorado com namespaces/divisão de código)                                          | ⚠️ Geralmente carrega tudo                                                                                                                            | ❌ Não é padrão                                                     | ⚠️ Parcial                                                             | ⚠️ Parcial                                                                                                                | ⚠️ Parcial (com divisão de código/configuração manual)             |
| **Carregamento diferido (Lazy loading)**          | ✅ Sim, por idioma / por dicionário                                                                                                       | ✅ Sim (ex. backends/namespaces sob demanda)                                                                              | ✅ Sim (split dos bundles de locale)                                                                                                                  | ✅ Sim (importações dinâmicas de catálogo)                          | ✅ Sim (por rota/por idioma), necessita gerenciamento de namespaces    | ✅ Sim (por rota/por idioma), necessita gerenciamento de namespaces                                                       | ✅ Sim (mensagens de idioma assíncronas)                           |
| **Purgar conteúdo não utilizado**                 | ✅ Sim, por dicionário no build-time                                                                                                      | ❌ Não, apenas via segmentação manual de namespaces                                                                       | ❌ Não, todas as mensagens declaradas são incluídas                                                                                                   | ✅ Sim, chaves não utilizadas são detectadas e descartadas na build | ❌ Não, pode ser gerenciado de forma manual com controle de namespaces | ❌ Não, pode ser gerenciado de forma manual com controle de namespaces                                                    | ❌ Não, apenas possível via carregamento diferido manual           |
| **Gerenciamento de Grandes Projetos**             | ✅ Encoraja modularidade, ideal para design-system                                                                                        | ⚠️ Requer boa disciplina de arquivos                                                                                      | ⚠️ Catálogos centrais podem se tornar grandes                                                                                                         | ⚠️ Pode se tornar complexo                                          | ✅ Modular com configuração                                            | ✅ Modular com configuração                                                                                               | ✅ Modular com configuração de Vue Router/Nuxt i18n                |

## Estrelas no GitHub

As estrelas do GitHub indicam popularidade, confiança da comunidade e relevância de longo prazo. Não medem a qualidade técnica, mas mostram quantos desenvolvedores acham um projeto útil, o acompanham e podem adotá-lo, o que ajuda a comparar tração e crescimento do ecossistema.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## Atividade de commits

As estrelas mostram popularidade. Os commits mostram quanto trabalho é investido num projeto. No momento em que este texto foi escrito, o Intlayer soma cerca de 7.500 commits, mais do que a maioria das bibliotecas comparadas aqui e cerca de 5 vezes mais do que `next-intl` ou `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> O Intlayer é um monorepo, então o total inclui cada pacote de framework, a CLI e a documentação. Leia os commits como um sinal de atividade, não de qualidade.

## Downloads no npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

Os downloads favorecem as soluções mais antigas: uma biblioteca lançada há anos continua sendo instalada por todo projeto que a escolheu na época, a cada execução de CI e por todo package que depende dela. O número mede inércia mais do que uma escolha nova.

Assistentes de IA amplificam isso. `next-intl`, `i18next` e `vue-i18n` dominam o código de treinamento deles, então são sugeridos por padrão sem comparar alternativas, e cada sugestão alimenta a próxima. Compare no benchmark, não pelos downloads.

## Interoperabilidade

O `intlayer` também pode gerenciar seus namespaces de `react-intl`, `react-i18next`, `next-intl`, `next-i18next` e `vue-i18n`: declare o conteúdo no formato da sua biblioteca e o Intlayer gera os namespaces onde você quiser (ex.: `/messages/{{locale}}/{{namespace}}.json`).

Para manter a API da biblioteca atual, use os **compat adapters**: packages com a mesma API de `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` e outros, alimentados por dicionários Intlayer. Você migra aos poucos, sem reescrever o código. Veja a [documentação dos compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md).

- [documentação dos adaptadores de compatibilidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)

## Perguntas Frequentes

<FAQ>

<Question title="Quais são as diferentes soluções disponíveis para internacionalizar um aplicativo JavaScript?">

Três gerações coexistem no ecossistema:

- **Bibliotecas de catálogo em tempo de execução**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`, `svelte-i18n`. Namespaces JSON carregados em runtime. Maduras, agnósticas de framework, não tipadas e enviadas por inteiro para a página.
- **Bibliotecas de mensagens em tempo de compilação**: `Lingui`, `Paraglide`, e `next-intl` ou `react-intl` com etapa de extração. Melhor comportamento de bundle e tipagem parcial, ainda mantendo catálogos centralizados.
- **Bibliotecas com camada de conteúdo (Content layer)**: `Intlayer`. O conteúdo é declarado e compilado por componente, de modo que tipagem, tree-shaking, ferramentas de edição e tradução por IA se originam das mesmas declarações.

</Question>
<Question title="Quanto a i18n adiciona ao tamanho do bundle?">

Muito menos que uma configuração baseada em namespaces: uma página nunca baixa um catálogo que não renderiza. O markup renderizado no servidor resolve o conteúdo no servidor, e o compilador substitui no build as chamadas a `useIntlayer` pelas entradas exatas que o componente usa, descartando chaves e idiomas não usados. Os [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md) dividem o resto por locale. Em comparação com as alternativas usuais, o bundle e as páginas diminuem até 50%. Veja a [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md) e o [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md).

- [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md)
- [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md)

</Question>
<Question title="Posso migrar do i18next, next-intl ou react-i18next sem reescrever meus componentes?">

Sim, de duas formas. Migre o conteúdo aos poucos com o [guia de migração do i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md) ou o [guia de migração do next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-intl_to_intlayer.md). Ou mantenha sua API atual: os [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md) reproduzem a de `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` e `Lingui`, alimentados por dicionários Intlayer. Mudam os imports, não o código dos componentes.

- [guia de migração do i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md)
- [guia de migração do next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-intl_to_intlayer.md)
- [adaptadores de compatibilidade (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)

</Question>
<Question title="Posso manter meus arquivos de tradução JSON existentes?">

Sim. Aponte para eles com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md), por exemplo `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. Seus arquivos continuam sendo a fonte de verdade e as traduções são gravadas neles. Catálogos gettext `.po` funcionam do mesmo jeito, e os [arquivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md) permitem separar o conteúdo por idioma em vez de agrupar os locales em um arquivo. O [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md) e o [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-po.md) ainda funcionam na v10, mas estão obsoletos e serão removidos em uma versão futura.

- [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md)
- [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-po.md)
- [arquivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md)

</Question>
<Question title="Preciso mover meu conteúdo chave por chave?">

Não. `npx intlayer extract` leva as strings visíveis ao usuário dos arquivos fonte para um arquivo `.content` ao lado de cada um: você revisa um diff em vez de copiar strings à mão. Veja o [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md)

Para automatizar por completo, o [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) faz o mesmo no build em JSX, TSX, Vue e Svelte, regenerando os dicionários a cada mudança, sem chaves para manter. Ele usa análise estática, então strings que só existem em runtime ficam fora de alcance, e precisa de algumas anotações para distinguir texto visível de lógica da aplicação.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)

</Question>
<Question title="Quais ferramentas de editor e agentes de IA estão disponíveis?">

Cinco ferramentas, todas opcionais:

- **[Extensão VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)**: navegue de uma chave `useIntlayer` diretamente para o arquivo de conteúdo que a declara, extraia conteúdo de um componente e execute build, fill, test, push e pull pela paleta de comandos ou pela aba dedicada do Intlayer.
- **[Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)**: a mesma inteligência em qualquer editor compatível com LSP, com ir para definição, localizar referências, pré-visualizações de valores traduzidos ao passar o mouse, autocompletar e alertas para chaves não declaradas. Também resolve chamadas de `i18next`, `react-i18next`, `next-intl` e `use-intl`, facilitando a migração.
- **[Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)**: expõe a documentação e a CLI do Intlayer para Cursor, VS Code, Claude Desktop, Claude Code e ChatGPT, permitindo que os assistentes respondam com base na documentação atualizada e executem comandos como `intlayer fill`.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)**: habilidades focadas como `intlayer-config`, `intlayer-cli` e `intlayer-content`, além de uma por framework, ensinando ao agente suas regras de roteamento e tipos de nós.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/eslint.md)**: a regra `no-raw-text` identifica strings hardcoded, com regras adicionais para chaves estáticas e conteúdo não utilizado.

</Question>
<Question title="Como o Intlayer se diferencia do next-intl?">

`next-intl` é uma camada de mensagens para Next.js: arquivos JSON por locale, lidos com `useTranslations`. O Intlayer é uma camada de conteúdo: as declarações ficam ao lado do componente, são tipadas a partir da própria declaração e compiladas por componente, então uma página só entrega o que renderiza. Ele também cobre o que o `next-intl` deixa com você: tradução por IA, editor visual, Intlayer Studio e verificação de traduções ausentes na CI. Para manter a API do `next-intl`, use o [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md).

- [adaptador de compatibilidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)

</Question>
<Question title="Como o Intlayer se diferencia do i18next e react-i18next?">

O `i18next` resolve chaves de texto em namespaces em runtime: uma chave renomeada ou digitada errado falha em silêncio, e cada namespace que a página toca é baixado por inteiro. O Intlayer resolve o conteúdo no build contra tipos gerados: uma chave errada é um erro de compilação, e só as entradas renderizadas chegam ao bundle. O `i18next` tem mais plugins e um histórico mais longo; o Intlayer tem tipagem, tamanho de bundle e ferramentas de edição e automação. Veja o [guia de migração do i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md) ou o [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md).

- [guia de migração do i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md)
- [adaptador de compatibilidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)

</Question>
<Question title="O Intlayer é mais rápido ou mais leve do que as alternativas?">

Em tamanho de bundle e de página, sim: até 50% menor que configurações com namespaces. O [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md) publica o método e os números por framework, incluindo [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/vue.md) e [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/svelte.md), para você reproduzi-los.

- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/vue.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/svelte.md)

</Question>
<Question title="Vale a pena migrar uma aplicação existente?">

Depende do que incomoda hoje. Com bundle grande, traduções ausentes que passam despercebidas ou tradutores que dependem de um desenvolvedor, a migração compensa. Com catálogos pequenos e estáveis, o ganho é menor. Não é preciso reescrever: os [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md) mantêm sua API, e as [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) mantêm seus arquivos JSON como fonte de verdade enquanto as duas camadas convivem (o [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md) está obsoleto na v10).

- [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md)
- [adaptadores de compatibilidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md)

</Question>
<Question title="O que o Intlayer oferece que outras bibliotecas de i18n não oferecem?">

[Conteúdo em Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/markdown.md), [conteúdo obtido de fonte externa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md), carregamento de arquivos locais, [atualizações de conteúdo ao vivo (live sync)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/live.md), um [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md), um [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md), um [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) que extrai conteúdo de componentes existentes, [variantes de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/variants.md) para testes A/B, [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md) de exposição de conteúdo, um [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md) e [skills para agentes de IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md).

- [Conteúdo em Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/markdown.md)
- [conteúdo obtido de fonte externa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md)
- [atualizações de conteúdo ao vivo (live sync)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/live.md)
- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
- [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)
- [variantes de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/variants.md)
- [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md)
- [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)
- [skills para agentes de IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)

</Question>
<Question title="Posso usar o Intlayer apenas como gerenciador de traduções e manter minha biblioteca atual?">

Sim. O Intlayer pode gerar seus namespaces no formato e local esperados pela sua biblioteca atual, por exemplo `/messages/{locale}/{namespace}.json`, garantindo tradução por IA, editor visual e verificações no CI enquanto o código da sua aplicação continua consumindo a biblioteca de i18n legada.

</Question>
<Question title="O Intlayer é gratuito e de código aberto?">

Sim, sob a licença Apache 2.0, uso comercial incluído. O Studio hospedado é um serviço opcional pago que também pode ser [auto hospedado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md).

- [auto hospedado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)

</Question>

</FAQ>
