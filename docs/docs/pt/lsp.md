---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "Language server do Intlayer (LSP) para sua IDE"
description: Saiba como o servidor de linguagem do Intlayer traz Go-to-Definition, busca de referências, pré-visualizações ao passar o cursor, autocompletar de chaves e diagnósticos para o seu IDE e o seu agente de IA.
keywords:
  - LSP
  - Servidor de linguagem
  - Go to Definition
  - Autocompletar
  - Diagnósticos
  - IDE
  - Intlayer
  - VS Code
  - Neovim
  - TypeScript
slugs:
  - doc
  - lsp
history:
  - version: 9.9.4
    date: 2026-11-30
    changes: "Correção da configuração do Zed, pré-visualização de valores e suporte a Vue, Svelte e Astro"
  - version: 9.1.3
    date: 2026-08-10
    changes: "Adicionados busca de referências, hover, autocompletar e diagnósticos"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# Servidor LSP do Intlayer

O **servidor de linguagem do Intlayer** conecta uma chamada como `useIntlayer("home")` ao arquivo `.content.ts` que a declara, nos dois sentidos. Ele implementa o [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/), para que o seu IDE e o seu agente de IA possam usá-lo.

## Funcionalidades

| Funcionalidade                     | Atalho               | O que faz                                                                                                              |
| ---------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Ir para a definição**            | `F12` / `Cmd+Clique` | Saltar de uma chave de dicionário ou do uso de um campo para a sua declaração no arquivo de conteúdo                   |
| **Localizar todas as referências** | `Shift+F12`          | A partir de um arquivo de conteúdo, listar todos os pontos de chamada que usam essa chave ou campo                     |
| **Hover**                          | passar o cursor      | Pré-visualizar os campos de um dicionário, ou o valor traduzido de um campo, sem sair do arquivo                       |
| **Autocompletar**                  | `"` `'` `` ` `` `.`  | Sugerir as chaves de dicionário declaradas dentro de um getter, e os campos de conteúdo após `.` ou em desestruturação |
| **Diagnósticos**                   | automático           | Avisar quando uma chave não está declarada em nenhum arquivo de conteúdo                                               |
| **Pré-visualização de valores**    | automático           | Mostrar o valor de cada campo na locale padrão no fim da linha                                                         |
| **Conteúdo não utilizado**         | automático           | Esmaecer os dicionários e campos que nenhum componente lê                                                              |

- **Dicionários mesclados**: uma chave dividida entre vários arquivos de conteúdo retorna um resultado por arquivo.
- **Compatível com monorepo**: o servidor resolve o `intlayer.config.*` _mais próximo_ de cada arquivo, de modo que vários projetos em um mesmo workspace tenham seus próprios dicionários.
- **Nos dois sentidos**: em um arquivo de conteúdo, o Go-to-Definition lista os componentes que usam a chave ou o campo.
- **Vue, Svelte e Astro**: os single-file components são analisados por meio dos seus blocos script.

### Chamadas suportadas

A chave é lida de um argumento posicional do tipo string ou de um objeto de opções (`{ namespace }`, `{ id }`).

| Biblioteca                  | Chamadas                                                 |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

Pacotes suportados: todos os pacotes `*-intlayer` (`next-intlayer`, `react-intlayer`, `vue-intlayer`, `svelte-intlayer`, `solid-intlayer`, `preact-intlayer`, `angular-intlayer`, `lit-intlayer`, `express-intlayer`, `hono-intlayer`, `fastify-intlayer`, `intlayer`) e os pacotes adaptadores de compatibilidade que mantêm a sua sintaxe de i18n atual.

> O servidor lê os dicionários da saída de build: execute `npx intlayer build` ou mantenha o seu servidor de desenvolvimento rodando.

## Instalação

O servidor é distribuído como o binário `intlayer-lsp` em `@intlayer/lsp`:

```bash packageManager="npm"
npm install --save-dev @intlayer/lsp
```

```bash packageManager="yarn"
yarn add --dev @intlayer/lsp
```

```bash packageManager="pnpm"
pnpm add --save-dev @intlayer/lsp
```

```bash packageManager="bun"
bun add --dev @intlayer/lsp
```

Instale-o globalmente (`npm install -g @intlayer/lsp`) se o seu editor precisar do `intlayer-lsp` no `PATH`, como o plugin do Claude Code e as configurações abaixo que chamam o binário diretamente.

## Configuração

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

Instale a [extensão do Intlayer para VS Code](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension). O servidor de linguagem vem incluído desde a v8.12.0 e inicia automaticamente, **nenhuma configuração necessária**.

Outros recursos da extensão:

- [documentação da extensão do VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/) e [Windsurf](https://windsurf.com/) são forks do VS Code: instale a [extensão do Intlayer para VS Code](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) uma vez e o servidor é ativado automaticamente, **nenhuma configuração necessária**.

  </Tab>
  <Tab label="Claude Code" value="claude-code">

O **plugin para o Claude Code**, hospedado no repositório do Intlayer, resolve as suas chaves de dicionário como símbolos, em vez de recorrer ao `grep`.

Coloque o binário no seu `PATH`, depois registre o marketplace e instale o plugin:

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

O `install` também habilita o plugin. **Reinicie o Claude Code**: os servidores de linguagem são carregados na inicialização, então o plugin só tem efeito depois disso.

O Claude Code então inicia o servidor em arquivos `.ts`, `.tsx`, `.js`, `.jsx`, `.vue`, `.astro` e `.svelte`, e usa `goToDefinition`, `findReferences` e `hover` ao navegar pelo seu código.

Se o Go-to-Definition ainda não fizer nada, a sua versão do Claude Code pode condicionar a ferramenta LSP a uma flag:

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

O Zed só inicia os servidores de linguagem registrados pelo próprio Zed ou por uma extensão, por isso o `@intlayer/lsp` precisa da extensão **Intlayer**. Uma entrada `lsp.intlayer-lsp.binary` apenas nas configurações (como `npx --yes @intlayer/lsp`) não inicia nada por si só.

Instale o **Intlayer** pela página de extensões do Zed. Até que seja publicado lá, instale [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension) com `zed: install dev extension`. Uma instalação dev compila a extensão, por isso exige o Rust instalado via [rustup](https://rustup.rs) com o target `wasm32-wasip2` (`rustup target add wasm32-wasip2`).

A extensão instala o `@intlayer/lsp` a partir do npm, mantém-no atualizado e o inicia com o binário Node.js do próprio Zed, ao lado dos outros servidores de linguagem do Zed: nenhuma configuração é necessária. Para ver os valores dos campos no código, ative os inlay hints:

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

`show_type_hints` e `show_parameter_hints` se aplicam a todos os servidores de linguagem. Defini-los como `false` oculta os hints de tipos e parâmetros do TypeScript e mantém os valores do Intlayer.

A extensão também registra o [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md) do Intlayer, para que o agente do Zed possa ler a documentação do Intlayer e executar a CLI. Ative-o nas configurações do Agent Panel.

Para executar outra build do servidor, como um checkout local, defina `lsp.intlayer-lsp.binary`. A extensão passa a iniciar esse comando em vez do pacote npm; `arguments` tem como padrão `["--stdio"]`:

```json fileName="~/.config/zed/settings.json"
{
  "lsp": {
    "intlayer-lsp": {
      "binary": {
        "path": "/usr/local/bin/node",
        "arguments": [
          "/path/to/intlayer/packages/@intlayer/lsp/dist/esm/index.mjs",
          "--stdio"
        ]
      }
    }
  }
}
```

  </Tab>
  <Tab label="Neovim" value="neovim">

Usando o [nvim-lspconfig](https://github.com/neovim/nvim-lspconfig), registre uma configuração de servidor personalizada:

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- Iniciar o servidor com npx para dispensar uma instalação global
      cmd = { 'npx', '--yes', '@intlayer/lsp' },
      filetypes = {
        'typescript',
        'typescriptreact',
        'javascript',
        'javascriptreact',
        'vue',
        'svelte',
      },
      root_dir = lspconfig.util.root_pattern(
        'intlayer.config.ts',
        'intlayer.config.js',
        'package.json'
      ),
    },
  }
end

lspconfig.intlayer_lsp.setup({})
```

Após reiniciar o Neovim, `gd` sobre uma chave de dicionário executa Ir para a definição e `gr` executa Localizar referências.

  </Tab>
  <Tab label="coc.nvim" value="coc">

```json fileName="~/.config/nvim/coc-settings.json"
{
  "languageserver": {
    "intlayer": {
      "command": "npx",
      "args": ["@intlayer/lsp"],
      "filetypes": [
        "typescript",
        "typescriptreact",
        "javascript",
        "javascriptreact",
        "vue",
        "svelte"
      ],
      "rootPatterns": [
        "intlayer.config.ts",
        "intlayer.config.js",
        "package.json"
      ]
    }
  }
}
```

  </Tab>
  <Tab label="Helix" value="helix">

```toml fileName="~/.config/helix/languages.toml"
[language-server.intlayer-lsp]
command = "npx"
args = ["@intlayer/lsp"]

[[language]]
name = "typescript"
language-servers = ["intlayer-lsp", "typescript-language-server"]

[[language]]
name = "tsx"
language-servers = ["intlayer-lsp", "typescript-language-server"]
```

  </Tab>
  <Tab label="Outros editores" value="other">

Qualquer editor compatível com LSP pode executar o `@intlayer/lsp`. Aponte-o para:

- **Executável**: `npx @intlayer/lsp`, ou o binário `intlayer-lsp`
- **Transporte**: stdio (padrão)
- **Capacidades**: `definitionProvider`, `referencesProvider`, `hoverProvider`, `completionProvider` (caracteres de disparo `"` `'` `` ` `` `.`), diagnósticos push, `textDocumentSync: Incremental`
- **Padrões de raiz**: `intlayer.config.ts`, `intlayer.config.js`, `package.json`

Consulte a documentação de LSP do seu editor para o formato exato de configuração.

  </Tab>
</Tabs>

## Nota sobre agentes de IA em terminal

O **Claude Code** atua como um cliente LSP de verdade, veja a aba acima.

O **OpenAI Codex** e a maioria das outras ferramentas de terminal não são clientes LSP: elas leem e escrevem arquivos diretamente. Rodar o servidor sozinho não as ajuda; o valor vem de tê-lo ativo em um editor complementar cujo índice o agente possa consultar (Cursor Composer, Windsurf Cascade, Copilot Chat).

## Como funciona

O servidor carrega o `intlayer.config.*` mais próximo de cada arquivo para encontrar os dicionários compilados. Configuração, dicionários e a lista de arquivos-fonte são armazenados em cache com TTLs curtos e invalidados quando um arquivo monitorado muda (conteúdo, configuração ou dicionário compilado).

A cada requisição, o servidor analisa o documento (via [oxc](https://oxc.rs/)) e inspeciona a posição do cursor:

1. **Sobre uma string de chave** (`useIntlayer("home")`) → retorna todos os arquivos de conteúdo que declaram essa chave, posicionados na sua linha `key:`.
2. **Sobre o uso de um campo** (`content.title`, uma propriedade desestruturada, `t('path.to.field')`, `<Trans>`, …) → resolve a variável de volta até o seu dicionário e retorna o campo correspondente dentro dos arquivos de conteúdo.
3. **A partir de um arquivo de conteúdo** → executa a busca inversa, varrendo os fontes do projeto em busca dos pontos de chamada dessa chave ou campo.

## Solução de problemas

| Sintoma                                        | Causa provável                              | Solução                                                                      |
| ---------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------- |
| Nada acontece                                  | Servidor não está rodando                   | Verifique se `@intlayer/lsp` está instalado e se o seu editor o inicia       |
| Funciona no editor, mas não no Claude Code     | Plugin instalado no meio da sessão          | Reinicie o Claude Code, os servidores de linguagem carregam na inicialização |
| Nenhuma definição encontrada para uma chave    | Dicionários não compilados                  | Execute `npx intlayer build`, ou inicie o seu servidor de desenvolvimento    |
| Todas as chaves reportadas como não declaradas | Configuração não resolvida                  | Verifique se existe um `intlayer.config.ts` (ou `.js`) na raiz do projeto    |
| Projeto errado usado em um monorepo            | Falta configuração por pacote               | Adicione um `intlayer.config.*` a cada pacote que declara conteúdo próprio   |
| O servidor quebra ao iniciar                   | Versão do Node.js muito antiga              | Requer Node.js ^20.19 ou ≥ 22.12                                             |
| Nenhuma pré-visualização de valores no Zed     | Os inlay hints estão desativados por padrão | Defina `inlay_hints.enabled` como `true`                                     |

No VS Code, o servidor registra em **Exibir → Saída → "Intlayer LSP"**, útil para confirmar qual configuração foi resolvida e quantos dicionários foram encontrados.

## Perguntas Frequentes

<FAQ>

<Question title="O language server do Intlayer substitui o language server do TypeScript?">

Não. Os dois rodam lado a lado nos mesmos arquivos. O TypeScript continua cuidando de tipos, erros e imports, enquanto o `intlayer-lsp` adiciona o que depende dos seus dicionários: ir de uma chave ao arquivo `.content` dela, encontrar os componentes que leem um campo, pré-visualizar traduções e sinalizar chaves não declaradas.

</Question>

<Question title="Posso usar o LSP do Intlayer com chamadas de `react-i18next` ou `next-intl`?">

Sim, ele reconhece chamadas como `useTranslation`, `useTranslations` e `getTranslations`. Ele as resolve contra os dicionários do Intlayer, então seu projeto precisa de uma configuração do Intlayer e de conteúdo compilado, normalmente por meio de um [adaptador de compatibilidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/react-i18next.md). Ele não indexa sozinho uma configuração isolada de i18next ou next-intl.

</Question>

<Question title="Qual é a diferença entre o LSP do Intlayer e o servidor MCP?">

O LSP atende à navegação no código: definições, referências, hover, autocompletar e diagnósticos no cursor. O [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md) dá a um assistente de IA ferramentas para chamar, como ler a documentação do Intlayer ou executar build e fill. Você pode instalar os dois, pois atendem a necessidades diferentes.

</Question>

</FAQ>
