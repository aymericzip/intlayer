---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: ler e enviar a config"
description: "Use a CLI do Intlayer para exibir sua configuração resolvida e enviá-la ao Intlayer Studio, mantendo o painel e o projeto sincronizados."
keywords:
  - Configuração
  - Config
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Documentar `system.dir`, que substitui as pastas de `system`. Converter `codeDir` e `excludedPath` em `code` e `exclude` das regras de conteúdo em `configuration migrate`. Converter `content`, `compiler`, `dictionary.fill` e os plugins sync em regras de conteúdo no `configuration migrate`, e adicionar `configuration explain`. Adiciona o comando `configuration migrate`"
author: aymericzip
---

# Gerenciar Configuração

## Obter Configuração

O comando `configuration get` exibe a sua configuração resolvida do Intlayer, incluindo as configurações de locale. Use-o para verificar sua instalação.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Apelidos:

- `npx intlayer config get`
- `npx intlayer conf get`

## Argumentos:

- **`--env`**: Especifica o ambiente (ex: `development`, `production`).
- **`--env-file`**: Fornece um arquivo de ambiente personalizado para carregar variáveis.
- **`--base-dir`**: Especifica o diretório base para o projeto.
- **`--verbose`**: Ativa o log detalhado para depuração. (padrão para true usando CLI)
- **`--no-cache`**: Desativa o cache.
- **`--ci`**: Executa o comando em cada projeto Intlayer do monorepo (ou apenas no atual quando executado de dentro de um diretório de projeto). Credenciais por projeto podem ser injetadas via `INTLAYER_PROJECT_CREDENTIALS`, um objeto JSON que associa cada caminho de projeto a `{ "clientId", "clientSecret" }`.

## Enviar Configuração

O comando `configuration push` envia sua configuração para o Intlayer Studio e o editor, junto com suas feature flags e tabelas de banco de dados, se houver. Ele é necessário para usar dicionários remotos no Editor Visual do Intlayer.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Apelidos:

- `npx intlayer config push`
- `npx intlayer conf push`

## Argumentos:

- **`--env`**: Especifica o ambiente (ex: `development`, `production`). Com `--env staging`, a configuração é salva apenas no [ambiente](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) `staging`. Por padrão, o próprio projeto é atualizado.
- **`--env-file`**: Fornece um arquivo de ambiente personalizado para carregar variáveis.
- **`--base-dir`**: Especifica o diretório base para o projeto.
- **`--verbose`**: Ativa o log detalhado para depuração. (padrão para true usando CLI)
- **`--no-cache`**: Desativa o cache.
- **`--ci`**: Executa o comando em cada projeto Intlayer do monorepo (ou apenas no atual quando executado de dentro de um diretório de projeto). Credenciais por projeto podem ser injetadas via `INTLAYER_PROJECT_CREDENTIALS`, um objeto JSON que associa cada caminho de projeto a `{ "clientId", "clientSecret" }`.
- **`--dry-run`**: Informa as mudanças nas tabelas do banco de dados sem aplicá-las. A configuração e as feature flags não são enviadas.
- **`--force`**: Aplica mudanças de tabela incompatíveis. Registros que não atendem ao novo schema são marcados como inválidos.

Depois do envio, seu projeto fica conectado ao Intlayer Studio e suas equipes podem gerenciar os dicionários dele.

## Migrar a Configuração

O comando `configuration migrate` move as chaves v9 do seu arquivo de configuração para o lugar delas na v10. Ele edita o arquivo no próprio lugar e mantém cada valor como foi escrito, incluindo referências a `process.env` e comentários. Ele lê arquivos TypeScript, JavaScript e JSON (`.json`, `.jsonc`, `.json5`, `.intlayerrc`), e também migra os dos workspaces abaixo do projeto.

A partir da v9, execute `npx intlayer@latest upgrade`: ele atualiza os pacotes e depois executa esta migração.

- A migração renomeia `cms` para `studio` e `liveSync` para `liveContent`. Se as duas seções existirem, ela as deixa no lugar para você mesclá-las.
- `build.outputFormat` passa para `system`. `codeDir` e `excludedPath`, em `content`, `build` ou `system`, viram `code` e `exclude` das regras de conteúdo: apenas os diretórios de código fora do projeto viram regras, os outros são descartados porque o projeto é sempre lido.
- As pastas de `system` (`dictionariesDir`, `mainDir`, `cacheDir`…) tornam-se `system.dir` quando compartilham o mesmo pai, e são removidas quando mantêm o valor padrão.
- As chaves de `editor` passam para `auth`, `studio` e `liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` e `dictionary.fill` viram [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md). `watch` e `formatCommand` passam para `build`.
- Os plugins `syncJSON`, `syncPO`, `loadJSON` e `loadPO` viram regras de conteúdo, seus imports são removidos e os pacotes a desinstalar são listados. `format: 'icu'` vira `next-intl`, `react-intl` ou `lingui` quando apenas um deles está instalado.
- O que não pode ser convertido, como um `contentDir` calculado em runtime, fica no lugar e é informado com o motivo.

Uma configuração sem `content` não recebe nenhum: todos os arquivos `.content.*` são lidos por padrão. Executar o comando de novo não muda nada.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Apelidos:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Argumentos:

- **`--file`**: Arquivo de configuração a migrar, relativo ao diretório base, como um preset (padrão: o arquivo de configuração do projeto e os dos seus workspaces).
- **`--dry-run`**: Lista as mudanças sem escrever o arquivo.
- **`--base-dir`**: Especifica o diretório base para o projeto.

## Explicar um Arquivo

O comando `configuration explain` mostra qual [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) se aplica a um componente ou a um arquivo de conteúdo, as regras descartadas e o motivo, e para onde vai o conteúdo. As regras são escolhidas por precisão, não por ordem: use-o quando duas regras se sobrepõem.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

Para um arquivo de mensagens, ele mostra a regra, a sintaxe das mensagens e se cada chave de primeiro nível é um dicionário.

## Argumentos:

- **`<file>`**: Componente ou arquivo de conteúdo, relativo ao diretório base.
- **`--base-dir`**: Especifica o diretório base para o projeto.
