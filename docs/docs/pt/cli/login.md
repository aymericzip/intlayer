---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login: autenticar no Studio"
description: Aprenda como usar o comando de login do Intlayer CLI para autenticar-se no Intlayer Studio e obter credenciais de acesso.
keywords:
  - CLI
  - Login
  - Autenticação
  - Studio
  - Intlayer
  - Credenciais
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Comando de Login do Intlayer CLI

## Descrição

O comando `login` autentica a CLI no Intlayer Studio. Ele abre o seu navegador padrão, onde você gera um token de sessão de 2h ou escolhe uma chave de acesso (Client ID e Client Secret).

## Uso

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

ou

```bash
intlayer login [options]
```

## Opções

### `--studio-url <url>`

Especifica a URL do Intlayer Studio para se conectar para autenticação.

- **Tipo**: `string`
- **Padrão**: O valor configurado em `studio.url` ou `https://studio.intlayer.org`
- **Exemplo**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### Opções de Configuração

Você também pode usar opções de configuração comuns:

- `--env-file <path>`: Caminho para o arquivo de ambiente
- `-e, --env <env>`: Ambiente de execução
- `--base-dir <dir>`: Diretório base do projeto
- `--verbose`: Habilitar saída detalhada (padrão: true)
- `--prefix <prefix>`: Prefixo para os logs

## Como Funciona

1. **Inicialização do Servidor Local**: O comando inicia um servidor HTTP local em uma porta aleatória para receber as credenciais do Studio
2. **Abertura do Navegador**: O comando abre automaticamente o seu navegador padrão na URL de login do Studio
3. **Autenticação**: Entre com sua conta Intlayer, escolha a organização e o projeto e depois um token de sessão de 2h ou uma chave de acesso
4. **Recepção das Credenciais**: O servidor local recebe a sua escolha do Studio. O token de sessão é salvo em `.intlayer/tmp/cli-session.json` até expirar
5. **Instruções**: Com uma chave de acesso, o terminal e a página do navegador mostram o que adicionar ao seu projeto

## Saída

Com um token de sessão, o comando imprime a data de expiração. Com uma chave de acesso, ele exibe:

1. **As credenciais recebidas** (Client ID e Client Secret)
2. **Instruções para o arquivo `.env`:**

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Instruções para o arquivo de configuração do Intlayer**:

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
}
```

## Mantendo a chave de acesso segura

Uma **chave de acesso** é um par `clientId` / `clientSecret` que todo comando credenciado (`push`, `pull`, `fill`, `configuration push`, `live`, …) usa para autenticar. Você a cria ou escolhe durante o `intlayer login`.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` é uma credencial do lado do servidor.** Ela concede acesso total à API com escopo do projeto, leitura e escrita de seus dicionários, seu projeto e sua organização. Mantenha-a em `.env` (ignorado pelo git) ou no armazenamento de segredos do CI, e nunca a coloque inline no arquivo de configuração.

Intlayer impõe isso em vez de apenas documentá-lo:

- `clientSecret` é **removido da configuração que seu bundler incorpora**, portanto não pode chegar a um bundle do navegador qualquer que seja a integração do framework que você use. Ele é apenas lido do lado do servidor, em tempo de execução, a partir do ambiente.
- `clientId` é diferente: é a **chave pública** do projeto, segura para enviar, e usada por [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md#configuration) para obter um token de curta duração, apenas para ingestão.

Comentar `clientId` é suficiente para desabilitar todo comportamento credenciado (busca remota de dicionários, acesso ao Studio, análises) mesmo quando as variáveis de ambiente ainda estão definidas.

Para pipelines de CI, prefira o flag `--ci`, que injeta as credenciais pela duração de uma única execução em vez de persistí-las.

## Configuração Manual

Se o navegador não abrir automaticamente, você pode visitar manualmente a URL exibida no terminal.

## Exemplos

### Login com URL do Studio personalizado

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### Login com Arquivo de Ambiente Específico

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### Login em Modo Verbose

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## Solução de Problemas

### Navegador Não Abre

Se o navegador não abrir automaticamente, copie a URL exibida no terminal e abra-a manualmente no seu navegador.

### Problemas de Conexão

Se você encontrar problemas de conexão, verifique:

1. Que a URL do Studio esteja correta
2. Que sua conexão com a internet esteja funcionando corretamente
3. Que não haja firewalls bloqueando a conexão

### Credenciais não recebidas

Se as credenciais não forem recebidas:

1. Certifique-se de que você concluiu o processo de autenticação no navegador
2. Verifique se a porta local não está bloqueada
3. Tente executar o comando novamente

## Próximos passos

Após completar o login:

1. Adicione as credenciais ao seu arquivo `.env`
2. Configure seu arquivo `intlayer.config.*` com as credenciais
3. Use comandos da CLI para gerenciar seus dicionários:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md)

## Veja também

- [Documentação da CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
- [Configuração do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
