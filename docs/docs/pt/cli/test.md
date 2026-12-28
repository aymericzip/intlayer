---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: Testar traduções ausentes
description: Aprenda como testar e identificar traduções ausentes em seus dicionários.
keywords:
  - Teste
  - Traduções Ausentes
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# Testar traduções ausentes

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="Seus arquivos JSON de i18n, verificados e preenchidos por IA" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Apelidos:

- `npx intlayer test`

Lista as traduções em falta em cada locale configurado, por chave de dicionário. Termina com o código 1 quando falta um locale obrigatório.

## Exemplo de saída:

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locales: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Locais obrigatórios: en
Locais ausentes: pl, tr, es
Locais obrigatórios ausentes: -
Total de locais ausentes: 3
Total de locais obrigatórios ausentes: 0
```

## Argumentos:

**Opções de configuração:**

- **`--env`**: Especificar o ambiente (ex.: `development`, `production`).
- **`--env-file [envFile]`**: Fornecer um arquivo de ambiente personalizado para carregar variáveis.
- **`--base-dir`**: Especificar o diretório base do projeto.

  > Exemplo: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: Desabilitar o cache.

  > Exemplo: `npx intlayer test --no-cache`

- **`--ci`**: Executa o comando em cada projeto Intlayer do monorepo (ou apenas no atual quando executado de dentro de um diretório de projeto). Credenciais por projeto podem ser injetadas via `INTLAYER_PROJECT_CREDENTIALS`, um objeto JSON que associa cada caminho de projeto a `{ "clientId", "clientSecret" }`.

  > Exemplo: `npx intlayer test --ci`

**Opções de preparação:**

- **`--build`**: Construir os dicionários antes de testar para garantir que o conteúdo esteja atualizado. True forçará a construção, false pulará a construção, undefined permitirá usar o cache da construção.

**Opções de log:**

- **`--verbose`**: Ativar logging detalhado para depuração. (padrão para true usando CLI)

  > Exemplo: `npx intlayer content test --verbose`

## Exemplo:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
