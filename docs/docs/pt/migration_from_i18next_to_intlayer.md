---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrar do i18next para o Intlayer"
description: "Migre um app JavaScript ou TypeScript do i18next para o Intlayer passo a passo, começando pelo adaptador @intlayer/i18next para não quebrar nada."
keywords:
  - i18next
  - intlayer
  - migração
  - internacionalização
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Ler os arquivos de mensagens com uma regra de conteúdo em vez do plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrando de i18next para Intlayer

## Por que migrar de i18next para Intlayer?

<AccordionGroup>
<Accordion header="Tamanho do pacote (Bundle size)">

Carregue apenas o conteúdo que cada página precisa, não arquivos JSON inteiros. Intlayer ajuda você a **reduzir o tamanho do pacote e da página em até 50%**.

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

Existem duas estratégias complementares para migrar do `i18next` para o Intlayer:

1. **Adaptador de Compatibilidade (Recomendado para apps existentes)**: Instale `@intlayer/i18next`. Este pacote expõe **exatamente a mesma API** do `i18next`, mas delega todo o trabalho de tradução, por baixo dos panos, ao Intlayer. Mantenha suas chamadas existentes de `i18next.t()`, `i18next.changeLanguage()` e `createInstance()` intactas, a única coisa que muda é o caminho de importação e a inicialização.

2. **Migração Completa**: Substitua gradualmente as APIs do `i18next` pelas ferramentas nativas do Intlayer, e co-localize seu conteúdo em arquivos `.content.ts` próximos aos seus componentes.

Este guia cobre a **Estratégia 1** (adaptador de compatibilidade) primeiro, depois discute a migração completa opcional.

## Índice

<TOC/>

## Migração Rápida

As etapas a seguir são o mínimo necessário para executar seu aplicativo `i18next` existente no Intlayer, sem fazer alterações na sua base de código.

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

Ele detecta `i18next` e conecta o Intlayer por trás, sem alterar seus componentes:

- instala o Intlayer e o adaptador `@intlayer/i18next`
- move `i18next` para as `devDependencies`, já que o adaptador ocupa o lugar dela no bundle
- cria o `intlayer.config.ts` com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) apontando para os seus arquivos de mensagens existentes
- adiciona `i18nextVitePlugin` ao `vite.config.ts`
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
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> Mantenha `i18next` instalado: o adaptador o declara como peer dependency e usa seus tipos (`devDependencies` é suficiente).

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
      // Corresponde à sintaxe de espaço reservado do i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** associa um locale ao caminho do seu arquivo JSON, a partir da raiz do projeto. O Intlayer observa esses arquivos em desenvolvimento. A opção `format: 'i18next'` garante que placeholders como `{{name}}` sejam interpretados corretamente.

</Step>
<Step number={4} title="Atualize o Alias do Bundler (Opcional)">

Se você usa um empacotador (Vite, Webpack, esbuild), você pode injetar um alias de módulo para que `import ... from 'i18next'` resolva automaticamente para `@intlayer/i18next`. Isso remove a necessidade de alterar os caminhos de importação manualmente em toda a sua base de código.

**Para Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> O `i18nextVitePlugin()` encapsula o plugin `intlayer()` do `vite-intlayer` e adiciona automaticamente o alias de `i18next` → `@intlayer/i18next` para você. Usar o plugin `intlayer()` comum do `vite-intlayer` compila os dicionários, mas **não** adiciona o alias, você teria que renomear as importações para `@intlayer/i18next` manualmente nesse caso (veja o próximo passo).

</Step>

</Steps>

Isso é tudo para a migração rápida. Seu aplicativo agora está rodando no Intlayer, mantendo todas as suas importações e a API do `i18next` intactas.

## Migração Completa

As etapas a seguir são opcionais e podem ser feitas gradativamente. Elas desbloqueiam o conjunto completo das funcionalidades do Intlayer: editor visual, Intlayer Studio, arquivos de conteúdo tipados, automação de tradução por IA e muito mais.

<Steps>
<Step number={5} title="Renomeie Explícitamente as Importações (Opcional)" isOptional={true}>

Se você preferir tornar a dependência explícita nos seus arquivos-fonte ou não usar um plugin de bundler para criar alias nas importações, você pode renomear os caminhos de importação manualmente:

| Antes                                      | Depois                                               |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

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
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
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

Uma vez que o adaptador de compatibilidade esteja implementado, o seguinte boilerplate padrão do `i18next` pode ser excluído:

| Arquivo / Padrão                              | Por que não é mais necessário                                                                                                                                                                     |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chamadas a `i18next.init()`                   | O Intlayer inicializa tudo automaticamente; não há passo de carregamento em tempo de execução. Mantenha uma chamada que defina opções como `defaultNS` ou `interpolation`: o adaptador as aplica. |
| `i18next.use(...)`                            | O Intlayer não usa plugins de i18next, backends ou detectores de idiomas.                                                                                                                         |
| Pacotes de idiomas em JSON (`locales/*.json`) | Os bundles JSON só são necessários enquanto uma regra de conteúdo os lê. Depois de migrar para arquivos `.content.ts`, você pode excluir a pasta JSON.                                            |

Além disso, o Intlayer **descobre todos os arquivos `.content.ts` e `.content.json`** da sua codebase (em qualquer lugar do projeto, exceto `node_modules` e as saídas de build). Coloque `my-component.content.ts` ao lado de `my-component.ts` e ele é detectado no build: sem configuração, import, registro ou índice central.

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

<Question title="O que substitui o i18next-browser-languagedetector e o i18next-http-backend após a migração?">

Nada precisa ser carregado por HTTP: o Intlayer compila seus dicionários no tempo de build. A detecção de idioma é diferente. A instância de `@intlayer/i18next` começa em `lng`, ou no seu `defaultLocale`, e não executa um detector. Leia o locale do visitante você mesmo e passe-o para `i18next.changeLanguage()`.

</Question>

<Question title="Por que os resources passados para i18next.init() são ignorados após a migração?">

O adaptador lê as mensagens dos dicionários compilados do Intlayer, então os `resources` passados para `init()` ou `createInstance()` são ignorados e um aviso é exibido. Aponte uma regra de conteúdo para os arquivos JSON que alimentavam `resources` e depois remova a opção. Mantenha o restante da chamada `init()`, como `defaultNS` ou `interpolation`.

</Question>

<Question title="Como os namespaces do i18next correspondem aos dicionários do Intlayer?">

Um namespace vira um dicionário, então `t('common:title')` lê o campo `title` do dicionário `common`. Com um arquivo por namespace, use um caminho como `./src/locales/{{locale}}/{{key}}.json`. Com todos os namespaces como chaves de primeiro nível em um único arquivo por locale, mantenha `splitKeys: true`. Consulte [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md).

</Question>

<Question title="Posso migrar um backend Node.js do i18next sem um bundler?">

Sim. Não há bundler para criar aliases dos imports, então renomeie `from 'i18next'` para `from '@intlayer/i18next'` nos arquivos do servidor e execute `npx intlayer build` antes de iniciar o servidor para que os dicionários existam. Nos handlers de requisição, `i18next.getFixedT(locale)` mantém o idioma restrito a uma requisição.

</Question>

</FAQ>

## Explore Além

- [Editor Visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
- [Extensão do VS Code para o Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)
- [CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
