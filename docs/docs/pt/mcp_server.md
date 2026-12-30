---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "Servidor MCP do Intlayer para assistentes de IA"
description: "Conecte o servidor MCP do Intlayer ao Cursor, VS Code ou Claude Desktop para que seu assistente de IA leia a documentação e ajude a configurar o Intlayer."
keywords:
  - Servidor MCP
  - Gerenciamento de Servidor
  - Otimização
  - Intlayer
  - Documentação
  - Configuração
  - Recursos
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "As ferramentas do Studio só são listadas após a conexão ao Intlayer Studio. Adicionadas ferramentas de administração da plataforma"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Adicionadas ferramentas de login por sessão, chaves de acesso e envio da configuração"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Adicionadas ferramentas de analytics e autenticação por chave de acesso no servidor remoto"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "Adicionado configuração do ChatGPT. Adicionado configuração do Claude Desktop. Adicionado transporte Streamable HTTP e servidor remoto"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Servidor MCP Intlayer

O **Servidor MCP (Model Context Protocol) Intlayer** oferece assistência para IDEs com inteligência artificial, personalizada para o ecossistema Intlayer.

## Configuração via CLI do Intlayer (recomendado)

O Intlayer fornece um comando CLI para configurar automaticamente o servidor MCP no seu projeto.

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

Este comando irá:

1. Perguntar qual plataforma você está usando (Cursor, VS Code, Claude Code, etc.).
2. Perguntar qual método de transporte você deseja usar (Servidor local (stdio) ou Servidor remoto (Streamable HTTP)).
3. Atualizar seu arquivo de configuração (ex.: `.cursor/mcp.json`, `.vscode/mcp.json` ou `.mcp.json` para o Claude Code).

## Onde posso usá-lo?

- Em ambientes modernos de desenvolvimento como **Cursor**, **VS Code** e qualquer IDE que suporte o protocolo MCP.
- No seu assistente de IA favorito como **Claude Desktop**, **Gemini**, **ChatGPT**, etc.

## Por que usar o Servidor MCP Intlayer?

Ao ativar o Servidor MCP Intlayer na sua IDE, você desbloqueia:

- **Documentação Contextualizada**
  O servidor MCP carrega e expõe a documentação do Intlayer. Para acelerar sua configuração, suas migrações, etc.
  Isso garante que sugestões de código, opções de comando e explicações estejam sempre atualizadas e relevantes.

- **Integração Inteligente com CLI**
  Acesse e execute comandos do Intlayer CLI diretamente da interface da sua IDE. Usando o servidor MCP, você pode permitir que seu assistente de IA execute comandos como `intlayer dictionaries build` para atualizar seus dicionários, ou `intlayer dictionaries fill` para preencher suas traduções faltantes.

  > Veja a lista completa de comandos e opções na [documentação do Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md).

- **Acesso ao Studio e aos analytics**
  Após o login, o seu assistente pode configurar seu projeto no Intlayer Studio, gerenciar os dicionários e analisar a audiência: tráfego por locale e página, exposição de conteúdo, conversões e testes A/B.

## Servidor local (stdio) vs Servidor remoto (Streamable HTTP)

O servidor MCP pode ser usado de duas maneiras:

- Servidor local (stdio)
- Servidor remoto (Streamable HTTP)

### Servidor local (stdio) (recomendado)

O Intlayer fornece um pacote NPM que pode ser instalado localmente na sua máquina. Ele pode ser instalado na sua IDE favorita, como VS Code, Cursor, assim como no seu aplicativo assistente local, como ChatGPT, Claude Desktop, etc.

Este servidor é a forma recomendada de usar o servidor MCP, pois integra todos os recursos do servidor MCP, incluindo as ferramentas CLI.

### Servidor remoto (Streamable HTTP)

A Intlayer o hospeda em https://mcp.intlayer.org, com o transporte Streamable HTTP. É público, gratuito e não exige autenticação.

Ele não tem ferramentas CLI, autocompletar com IA, etc. Sem credenciais, apenas as ferramentas de documentação funcionam. Envie uma chave de acesso para usar também as ferramentas do Studio e de analytics, veja [Ferramentas de analytics](#ferramentas-de-analytics).

> Devido aos custos de hospedagem do servidor, a disponibilidade do servidor remoto não pode ser garantida. Limitamos o número de conexões simultâneas. Recomendamos usar o método de transporte do servidor local (stdio) para uma experiência mais confiável.

## Setup via Intlayer VS Code extension

1. Abra a paleta de comandos (Ctrl+Shift+P ou Cmd+Shift+P).
2. Digite `Intlayer: Setup MCP`
3. Escolha a plataforma que você usa (ex: `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, etc.).
4. Escolha o MCP para instalar (stdio, Streamable HTTP)
5. Pressione Enter.

## Configuração manual

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Configuração no Cursor

Siga a [documentação oficial](https://docs.cursor.com/context/mcp) para configurar o servidor MCP no Cursor.

Na raiz do seu projeto, adicione o seguinte arquivo de configuração `.cursor/mcp.json`:

#### Servidor local (stdio) (recomendado)

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Servidor remoto (Streamable HTTP)

Aponte seu cliente MCP para o serviço hospedado:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

Com `@latest`, o `npx` busca a última versão publicada a cada inicialização em vez de reutilizar a cópia em cache.

  </Tab>
  <Tab label="VS Code" value="vscode">

### Configuração no VS Code

Siga a [documentação oficial](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) para configurar o servidor MCP no VS Code.

Para usar o Intlayer MCP Server com o VS Code, você precisa configurá-lo nas configurações do seu espaço de trabalho ou do usuário.

#### Servidor local (stdio) (recomendado)

Crie um arquivo `.vscode/mcp.json` na raiz do seu projeto:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Servidor remoto (Streamable HTTP)

Aponte seu cliente MCP para o serviço hospedado:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### Configuração no ChatGPT

#### Servidor remoto (Streamable HTTP)

Siga a [documentação oficial](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) para configurar o servidor MCP no ChatGPT.

1. Vá para o [painel de prompts](https://platform.openai.com/prompts)
2. Clique em `+ Create`
3. Clique em `Tools (Create or +)`
4. Selecione `MCP Server`
5. Clique em `Add new`
6. Preencha os seguintes campos:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. Clique em `Save`

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Configuração no Claude Desktop

Siga a [documentação oficial](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) para configurar o servidor MCP no Claude Desktop.

Caminho do arquivo de configuração:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### Servidor local (stdio) (recomendado)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Servidor remoto (Streamable HTTP)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### Configurar no Claude Code (CLI)

Siga a [documentação oficial](https://modelcontextprotocol.io/quickstart/user) para configurar o servidor MCP no Claude Code.

#### Servidor local (stdio) (recomendado)

Para conectar o servidor Intlayer MCP ao Claude Code usando stdio:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Servidor remoto (HTTP Streamable)

Para conectar o servidor Intlayer MCP ao Claude Code usando HTTP Streamable:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## Usando o Servidor MCP via CLI

Você também pode executar o servidor MCP Intlayer diretamente pela linha de comando para testes, depuração ou integração com outras ferramentas.

```bash
# Instalar globalmente
npm install -g @intlayer/mcp

# Ou usar diretamente com npx (recomendado)
npx @intlayer/mcp
```

## Configurar o Intlayer Studio pelo seu assistente

No servidor local, o seu assistente pode fazer login em seu nome e conectar sua aplicação ao Intlayer Studio. Peça, por exemplo:

> Faça meu login no Intlayer Studio, crie um projeto para esta aplicação, conecte-a e depois publique sua configuração e seu conteúdo.

| Ferramenta                                       | Para que serve                                                                   |
| ------------------------------------------------ | -------------------------------------------------------------------------------- |
| `intlayer-login`                                 | Fazer login pelo navegador. A sessão dura 2 horas e é compartilhada com a CLI    |
| `intlayer-session-get`                           | Mostrar o usuário conectado e a organização, o projeto e o ambiente selecionados |
| `intlayer-organization-select`                   | Trabalhar em outra organização                                                   |
| `intlayer-cms-project-create`, `-select`         | Criar ou selecionar o projeto                                                    |
| `intlayer-cms-environment-create`, `-select`     | Criar ou selecionar um ambiente                                                  |
| `intlayer-access-key-create`, `-list`, `-delete` | Gerenciar as chaves de acesso do projeto                                         |
| `intlayer-config-push`                           | Publicar a configuração local: locales, editor, feature flags                    |
| `intlayer-push`                                  | Publicar o conteúdo local                                                        |
| `intlayer-logout`                                | Remover a sessão da sua máquina                                                  |

`intlayer-access-key-create` grava `INTLAYER_CLIENT_ID` e `INTLAYER_CLIENT_SECRET` no arquivo de ambiente da sua aplicação, adiciona esse arquivo ao `.gitignore` e ativa as credenciais no `intlayer.config`. O secret não é exibido na conversa. Por padrão, a chave pode ler e escrever conteúdo, configuração e feature flags, mas não excluí-los.

A organização, o projeto e o ambiente selecionados assim valem apenas para a sessão: seu dashboard não muda. A CLI compartilha a sessão, então `intlayer push` usa o último ambiente selecionado. Passe `--env production` para voltar à produção.

> A sessão tem os mesmos direitos da sua conta, exceto excluir projetos e organizações.

### Quais ferramentas são listadas

Para manter pequeno o contexto do seu assistente, o servidor lista apenas as ferramentas que ele pode usar:

- **Sem conexão com o Studio**: documentação, ferramentas CLI locais e `intlayer-login` no servidor local.
- **Conectado** com uma sessão ou uma chave de acesso: também conteúdo, projetos, chaves de acesso, analytics, banco de dados, feature flags, `intlayer-push` e `intlayer-pull`.

A lista é atualizada depois que você entra ou sai. Se o seu client não mostrar as novas ferramentas, reconecte o servidor MCP.

No servidor remoto, `intlayer-login` não está disponível. Envie o token de sessão em um header `Authorization: Bearer <session-token>` ou use uma chave de acesso. `intlayer-access-key-create` então retorna o secret na conversa.

## Ferramentas de administração da plataforma

Estas ferramentas são para os admins da plataforma, por exemplo em uma instância self-hosted. Elas só são listadas no servidor local, depois que um admin faz login com `intlayer-login`. A chave de acesso de um admin também funciona se tiver a permissão `user:admin`.

| Ferramenta                            | Para que serve                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------ |
| `intlayer-admin-users-list`           | Listar as contas, com os cadastros mais recentes primeiro                            |
| `intlayer-admin-user-deletion-impact` | Ver as sessões, os workspaces e os projetos removidos com uma conta                  |
| `intlayer-admin-user-sessions-revoke` | Desconectar uma conta de todos os navegadores e CLIs                                 |
| `intlayer-admin-user-delete`          | Excluir definitivamente uma conta, suas sessões e os workspaces que ninguém mais usa |

Encerrar sessões e excluir uma conta exigem o e-mail da conta e um motivo. O servidor registra ambos com o admin que fez o pedido. A sua própria conta, outros admins e contas com uma assinatura ativa não podem ser excluídos dessa forma.

## Ferramentas de analytics

O servidor responde a perguntas como "quais locales cresceram este mês?", "em quais páginas os visitantes franceses chegam?" ou "por que as conversões caíram na semana passada?" usando os analytics coletados pelo seu projeto no Intlayer Studio.

| Ferramenta                               | Para que serve                                                                                                        |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | Listar as dimensões e métricas disponíveis, a retenção de dados, os locales e os experimentos A/B                     |
| `intlayer-analytics-run-report`          | Visualizações de página, visitantes, páginas de entrada, exposição de conteúdo e conversões por data, locale, página… |
| `intlayer-analytics-run-realtime-report` | Atividade dos últimos 60 minutos                                                                                      |
| `intlayer-analytics-list-annotations`    | Eventos datados que explicam uma mudança: edições de conteúdo, commits do repositório, novos locales, experimentos    |
| `intlayer-analytics-page-flow`           | Caminhos de navegação a partir de uma página                                                                          |

Os relatórios contêm apenas dados agregados e anônimos. Todas as datas estão em UTC.

### Funis

Um funil acompanha as visitas por etapas ordenadas, cada uma alcançada por uma página ou um objetivo `track()`.

| Ferramenta                | Para que serve                                                     |
| ------------------------- | ------------------------------------------------------------------ |
| `intlayer-funnel-list`    | Listar os funis salvos e suas etapas                               |
| `intlayer-funnel-targets` | Listar as páginas e os objetivos `track()` que uma etapa pode usar |
| `intlayer-funnel-report`  | Conversão, tempo mediano e saídas de cada etapa, por idioma e país |
| `intlayer-funnel-create`  | Salvar um funil, exibido na página **Analytics** do dashboard      |
| `intlayer-funnel-update`  | Renomear um funil ou substituir suas etapas                        |
| `intlayer-funnel-delete`  | Excluir um funil salvo                                             |

Criar, alterar e excluir um funil exige o direito **ANALYTICS : WRITE**.

### Autenticação

No servidor local, faça login com `intlayer-login`. Para um acesso duradouro, crie uma chave de acesso no dashboard do seu projeto (**Project settings > Access keys**) e ative o direito **ANALYTICS : READ**. Mantenha apenas os direitos de que seu assistente precisa.

<Tabs>
  <Tab label="Servidor local (stdio)" value="local-server">

Defina as credenciais como variáveis de ambiente do servidor:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="Servidor remoto (Streamable HTTP)" value="remote-server">

Envie as credenciais como headers:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> Evite colar seu client secret no chat: ele ficaria armazenado no histórico da conversa.

## Perguntas Frequentes

<FAQ>

<Question title="Preciso de uma conta Intlayer para usar o servidor MCP?">

Não para o básico. Sem fazer login, você pode pesquisar a documentação, e o servidor local também executa ferramentas da CLI como build e teste de conteúdo. As ferramentas do Studio e de analytics precisam de `intlayer-login` ou de uma chave de acesso. Traduzir com `intlayer-fill` requer acesso a IA, seja sua própria chave de API do provedor ou uma conta Intlayer.

</Question>

<Question title="Meu assistente de IA pode traduzir meu app pelo servidor MCP do Intlayer?">

Sim, no servidor local. A ferramenta `intlayer-fill` traduz o conteúdo que falta, e você pode restringi-la por chave de dicionário, arquivo, locale de saída ou mudanças do git. Ela grava nos seus arquivos de conteúdo, então revise o diff depois. Peça ao assistente para executar `intlayer-content-test` para ver o que ainda falta. Consulte o [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md).

</Question>

<Question title="Qual é a diferença entre o servidor MCP do Intlayer e os Agent Skills?">

O servidor MCP é um processo em execução que expõe ferramentas que seu assistente pode chamar: consulta à documentação, comandos da CLI e ações do Studio. Os [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md) são arquivos de instruções copiados para o seu projeto que explicam como escrever código Intlayer para o seu framework. Eles funcionam bem juntos.

</Question>

</FAQ>
