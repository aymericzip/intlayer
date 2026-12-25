---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer standalone: Intlayer para qualquer página"
description: "Gere um único bundle JavaScript do Intlayer e dos pacotes necessários, para usar em páginas sem gerenciador de pacotes nem bundler."
keywords:
  - Standalone
  - Bundle
  - CLI
  - Intlayer
  - Editor
  - Studio
slugs:
  - doc
  - concept
  - cli
  - standalone
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Adicionar o flag `--ci`"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Inicialização da documentação do comando standalone"
author: aymericzip
---

# Bundle Standalone

O comando `standalone` junta o Intlayer e os pacotes escolhidos num único ficheiro JavaScript, para páginas sem gestor de pacotes nem bundler (HTML/JS simples).

Usa o [esbuild](https://esbuild.github.io/) para combinar esses pacotes e as suas dependências.

## Utilização

```bash packageManager="npm"
npx intlayer standalone --packages [pacotes...] [opções]
```

```bash packageManager="yarn"
yarn intlayer standalone --packages [pacotes...] [opções]
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages [pacotes...] [opções]
```

```bash packageManager="bun"
bun x intlayer standalone --packages [pacotes...] [opções]
```

## Opções

- `-o, --outfile [outfile]` - Opcional. O nome do ficheiro de saída. O padrão é `intlayer-bundle.js`.
- `--packages [pacotes...]` - Opcional. Pacotes a incluir (`intlayer`, `vanilla-intlayer`). Por predefinição, todos os pacotes Intlayer.
- `--version [version]` - Opcional. A versão dos pacotes a empacotar. Se não for especificada, o padrão é a versão do CLI do Intlayer.
- `--minify` - Opcional. Se deve minificar a saída. O padrão é `true`.
- `--platform [platform]` - Opcional. A plataforma de destino para o bundle (ex: `browser`, `node`). O padrão é `browser`.
- `--format [format]` - Opcional. O formato de saída para o bundle (ex: `esm`, `cjs`, `iife`). O padrão é `esm`.

## Opções Comuns

- `--env-file [envFile]` - Ficheiro de ambiente.
- `-e, --env [env]` - Ambiente.
- `--base-dir [baseDir]` - Diretório base.
- `--no-cache` - Desativar cache.
- `--ci` - Executa o comando em cada projeto Intlayer do monorepo (ou apenas no atual quando executado de dentro de um diretório de projeto). Credenciais por projeto podem ser injetadas via `INTLAYER_PROJECT_CREDENTIALS`, um objeto JSON que associa cada caminho de projeto a `{ "clientId", "clientSecret" }`.
- `--verbose` - Saída detalhada.

## Exemplos:

### Criar um bundle para Vanilla JS:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

Isto cria `intlayer.js` com `intlayer` e `vanilla-intlayer`, minificado, em formato ESM, pronto para uma tag `<script>`.

### Empacotar uma versão específica:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --version 8.6.4
```

### Empacotar com um formato diferente:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --format iife
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --format iife
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --format iife
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --format iife
```

## O que faz:

1. **Cria um ambiente temporário** - Configura um diretório temporário para gerir as dependências.
2. **Instala pacotes** - Utiliza o `npm` ou `bun` (se disponível) para instalar os pacotes solicitados e as suas dependências.
3. **Gera um ponto de entrada** - Cria um ficheiro de entrada temporário que exporta todos os pacotes solicitados e os expõe como variáveis globais ao ser executado num navegador.
4. **Empacota com o esbuild** - Utiliza o esbuild para empacotar tudo num único ficheiro, aplicando a minificação e formatação conforme solicitado.
5. **Gera o ficheiro** - Escreve o bundle resultante no caminho de saída especificado.

## Variáveis Globais

No navegador, cada pacote fica exposto em `window` com um nome derivado do nome do pacote (`intlayer` passa a `Intlayer`, `vanilla-intlayer` passa a `VanillaIntlayer`).

```javascript
// Aceder ao Intlayer a partir do bundle
const { getLocaleName } = window.Intlayer;
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;
```
