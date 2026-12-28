---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: traduzir dicionários com IA"
description: "Complete as traduções que faltam, audite as existentes e traduza seus dicionários do Intlayer com IA pela CLI, localmente ou em CI."
keywords:
  - Preencher
  - Auditar
  - Traduzir
  - Dicionários
  - CLI
  - Intlayer
  - IA
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Preencher / auditar / traduzir dicionários

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

O `intlayer fill` procura nos seus arquivos de declaração de conteúdo traduções faltantes, inconsistências estruturais e incompatibilidades de tipo, e grava as atualizações que mantêm seus dicionários consistentes e completos.

<iframe title="Seus arquivos JSON de i18n, verificados e preenchidos por IA" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Pontos-Chave:

- Divide arquivos JSON grandes em chunks para se manter dentro dos limites da janela de contexto do modelo de IA.
- Retenta a tradução se o formato de saída estiver incorreto.
- Incorpora contexto específico da aplicação e do arquivo para melhor precisão na tradução.
- Para conteúdo extraído pelo compilador, envia o componente de origem junto com as strings, para que cada uma seja traduzida sabendo onde é exibida (botão, título, placeholder…).
- No modo `complete`, nunca sobrescreve traduções existentes.
- Processa arquivos, chunks e locales em paralelo usando um sistema de fila para aumentar a velocidade.

## Apelidos:

- `fill` não tem alias: `intlayer dictionary` (`dictionaries`, `dic`) agrupa apenas `build`, `watch`, `pull` e `push`.

## Exemplos de saída:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## Argumentos:

**Opções de lista de arquivos:**

- **`-f, --file [files...]`**: Uma lista de arquivos específicos de declaração de conteúdo para auditar. Se não fornecido, todos os arquivos `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` descobertos com base na configuração do seu arquivo serão auditados.

  > Exemplo: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: Filtra dicionários com base em chaves. Se não fornecido, todos os dicionários serão auditados.

  > Exemplo: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: Filtra dicionários com base em chaves (apelido para --keys).

  > Exemplo: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: Exclui dicionários com base em chaves. Se não fornecido, todos os dicionários serão auditados.

  > Exemplo: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: Exclui dicionários com base em chaves (apelido para --excluded-keys).

  > Exemplo: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: Filtra dicionários pelo caminho do arquivo. A correspondência é exata, relativa ao diretório base: padrões glob não são expandidos.

  > Exemplo: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Opções de saída de entrada:**

- **`--source-locale [sourceLocale]`**: O locale de origem para traduzir. Se não especificado, o locale padrão da sua configuração será usado.

- **`--output-locales [outputLocales...]`**: Locales de destino para traduzir. Se não especificado, todos os locales da sua configuração serão usados, exceto o locale de origem.

- **`--mode [mode]`**: Modo de tradução: `complete`, `review`. O padrão é `complete`. `complete` preencherá todo o conteúdo faltante, `review` preencherá o conteúdo faltante e revisará as chaves existentes.

**Opções do Git:**

- **`--git-diff`**: Executa apenas nos dicionários que incluem alterações da base (padrão `origin/main`) para o branch atual (padrão: `HEAD`).
- **`--git-diff-base`**: Especifica a referência base para o git diff (padrão `origin/main`).
- **`--git-diff-current`**: Especifica a referência atual para o git diff (padrão: `HEAD`).
- **`--uncommitted`**: Inclui alterações não commitadas.
- **`--unpushed`**: Inclui alterações não enviadas (unpushed).
- **`--untracked`**: Inclui arquivos não rastreados.

  > Exemplo: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Exemplo: `npx intlayer fill --uncommitted --unpushed --untracked`

**Opções de IA:**

- **`--model [model]`**: O modelo de IA a ser usado para a tradução (padrão: `claude-haiku-5-5`). Aplicado apenas com a sua própria chave de API, ou com `ollama` / `lmstudio`.
- **`--provider [provider]`**: O provedor de IA a ser usado para a tradução. O padrão é o `ai.provider` da sua configuração; caso contrário, `anthropic`.
- **`--temperature [temperature]`**: Configuração de temperatura para o modelo de IA.
- **`--api-key [apiKey]`**: Forneça sua própria chave de API para o serviço de IA.
- **`--custom-prompt [prompt]`**: Forneça um prompt personalizado para suas instruções de tradução.
- **`--application-context [applicationContext]`**: Forneça contexto adicional para a tradução pela IA.
- **`--data-serialization [dataSerialization]`**: O formato de serialização de dados a ser usado nas funcionalidades de IA do Intlayer. Opções: `json` (padrão, confiável), `toon` (menos tokens, menos consistente).

  > Exemplo: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "Minha aplicação é uma loja de gatos"`

  **Opções de variáveis de ambiente:**

- **`-e, --env`**: Especifica o ambiente (exemplo: `development`, `production`).
- **`--env-file [envFile]`**: Fornece um arquivo de ambiente personalizado para carregar as variáveis.

  > Exemplo: `npx intlayer fill --env-file .env.production.local`

  > Exemplo: `npx intlayer fill --env production`

**Opções de configuração:**

- **`--base-dir`**: Especifica o diretório base do projeto.

  > Exemplo: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: Desativa o cache.

  > Exemplo: `npx intlayer fill --no-cache`

- **`--ci`**: Executa o comando em cada projeto Intlayer do monorepo (ou apenas no atual quando executado de dentro de um diretório de projeto). Credenciais por projeto podem ser injetadas via `INTLAYER_PROJECT_CREDENTIALS`, um objeto JSON que associa cada caminho de projeto a `{ "clientId", "clientSecret" }`.

  > Exemplo: `npx intlayer fill --ci`

**Opções de preparação:**

- **`--build`**: Força a construção dos dicionários antes do preenchimento, `--build false` a pula. Sem a opção, o cache da construção é usado.

- **`--skip-metadata`**: Ignorar o preenchimento de metadados ausentes (descrição, título, tags) para dicionários.

- **`--no-component-context`**: Não enviar à IA o componente de origem dos dicionários extraídos pelo compilador. Por padrão, o código do componente (truncado em 30.000 caracteres) é anexado à solicitação de tradução como contexto.

**Opções de log:**

- **`--verbose`**: Ativa o log detalhado para depuração. (padrão para true ao usar CLI)

## Traduzir com Claude Code, Codex ou OpenCode

Se você já está conectado a um agente de código, o `intlayer fill` pode traduzir com ele. Nenhuma chave de API é necessária:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

Para usá-lo por padrão, defina o provider na sua configuração:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Instale a CLI do agente e faça login, depois instale o `@intlayer/ai` no seu projeto.
- O Intlayer executa a CLI na sua máquina e nunca lê as credenciais dela. O uso conta na sua própria conta e nos limites dela.
- `claude-code` usa o modelo `haiku` por padrão, `codex` e `opencode` escolhem o próprio. Altere com `--model`.
- Se `ANTHROPIC_API_KEY` estiver definida no seu ambiente, o Claude Code usa essa chave em vez da sua assinatura.
- Esses providers funcionam apenas na CLI, não no Studio. `--temperature` não tem efeito neles.

## Exemplo:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

Este comando irá traduzir o conteúdo do inglês para francês e espanhol para todos os arquivos de declaração de conteúdo no diretório `src/home/` usando o modelo Claude Haiku 5.5.

## Perguntas Frequentes

<FAQ>

<Question title="Preciso de uma conta Intlayer para traduzir com intlayer fill?">

Não. Com sua própria chave de provedor de IA (`--api-key` ou `ai.apiKey` na configuração) e o pacote `@intlayer/ai` instalado, a tradução roda na sua máquina e você paga o seu provedor. O Ollama não precisa de chave. Sem uma chave local, o comando passa pelo backend do Intlayer, que exige credenciais do Studio (`npx intlayer login`).

</Question>

<Question title="Quais provedores de IA o intlayer fill suporta?">

A Anthropic é o padrão. Você também pode definir `ai.provider` ou `--provider` como OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI ou um modelo local com Ollama, entre outros. A [referência de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md) lista todos os valores aceitos. Escolha o modelo com `ai.model` ou `--model`.

</Question>

<Question title="Como traduzir apenas o conteúdo alterado em um pull request?">

Execute `fill` com `--git-diff`. Ele limita a execução aos dicionários com alterações entre uma referência base e a atual, `origin/main` e `HEAD` por padrão:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

No CI, busque histórico git suficiente para que a branch base esteja disponível.

</Question>

</FAQ>
