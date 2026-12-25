---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Atualizar pacotes Intlayer
description: Aprenda a utilizar o comando upgrade do CLI Intlayer para atualizar todos os pacotes Intlayer do seu projeto ou monorepo e migrar a configuração e os arquivos de conteúdo.
keywords:
  - CLI
  - Upgrade
  - Atualizar
  - Pacotes
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Remover os pacotes Intlayer obsoletos. Converter os arquivos de declaração de conteúdo para a sintaxe `$`. Migrar os arquivos de configuração para a v10. Remover os plugins sync convertidos em regras de conteúdo. Atualizar os skills do Intlayer instalados"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Instala e registra os plugins de lint / Prettier, atualiza as entradas do servidor MCP"
  - version: 9.5.8
    date: 2026-09-23
    changes: "Adicionar o comando upgrade"
author: aymericzip
---

# Atualizar Pacotes Intlayer

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

O comando `upgrade` lista os pacotes do Intlayer declarados em cada `package.json` do seu projeto, incluindo workspaces de monorepo, e os atualiza para a última versão publicada: integrações de frameworks, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` e todos os outros pacotes `@intlayer/*`. Depois ele migra seus arquivos de configuração e de declaração de conteúdo, e atualiza as ferramentas ao redor deles.

> **Atualizando da v9 para a v10?** Execute `npx intlayer@latest upgrade`. Sem `@latest`, a CLI v9 instalada é executada, e ela não migra nem a configuração nem os arquivos de conteúdo. Veja as [notas de migração da v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/releases/v10.md#migre-com-um-comando).

## Argumentos:

- `--project-root [projectRoot]` - Opcional. O diretório raiz do projeto. Por padrão, o comando inicia a partir do `package.json` mais próximo acima do diretório de trabalho atual.
- `--dry-run` - Opcional. Lista os pacotes com a versão de destino, as chaves de configuração e os arquivos de conteúdo a migrar, e os skills do Intlayer desatualizados, sem modificar nenhum arquivo.
- `--tag <tag>` - Opcional. A dist-tag npm para a qual atualizar (por exemplo `canary`). O padrão é `latest`.
- `--no-eslint` - Opcional. Não instala nem registra as regras de lint do Intlayer.
- `--no-prettier` - Opcional. Não instala nem registra o plugin Prettier do Intlayer.

## O que faz:

1. **Lista os pacotes Intlayer** - Faz scan a cada `package.json` do projeto (ignorando `node_modules` e saídas de build) à procura de dependências e devDependencies `intlayer`, `@intlayer/*`, `*-intlayer` e `intlayer-*`.
2. **Obtém a versão de destino** - Lê a versão da dist-tag selecionada (`latest` por padrão) de cada pacote a partir do registo npm.
3. **Reescreve os intervalos** - Atualiza cada intervalo desatualizado diretamente no ficheiro, mantendo o seu operador (`^`, `~` ou nenhum) e a indentação do ficheiro. Uma dist-tag (`latest`, `canary`) é substituída por um intervalo com `^`: para uma tag, o npm mantém qualquer versão já instalada ou em cache, pelo que os pacotes anteriores poderiam permanecer no seu CI. Os pacotes que não fazem mais parte do Intlayer, como `@intlayer/dictionaries-entry`, `@intlayer/chokidar` ou `intlayer-cli`, são removidos do `package.json`: o `intlayer` já inclui o que eles forneciam.
4. **Instala de uma só vez** - Executa uma única instalação a partir da raiz do workspace (o diretório mais próximo com um lock file), utilizando o gestor de pacotes associado ao lock file:

| Lock file                       | Comando        |
| ------------------------------- | -------------- |
| `bun.lock` / `bun.lockb`        | `bun install`  |
| `pnpm-lock.yaml`                | `pnpm install` |
| `yarn.lock`                     | `yarn install` |
| `package-lock.json` ou sem lock | `npm install`  |

Se não houver nenhum lock file, o campo `packageManager` do `package.json` (por exemplo `"bun@1.2.0"`) é utilizado antes de recorrer ao npm.

Intervalos que não apontam para o registo, como `workspace:*`, `file:`, `link:`, `catalog:` ou URLs git, nunca são modificados.

5. **Arquivos de configuração** - Migra o arquivo `intlayer.config.*` ou `.intlayerrc` do projeto e de cada workspace para as chaves atuais, como faz o [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/configuration.md#migrar-a-configuracao). Quando converte todos os plugins `syncJSON`, `loadJSON`, `syncPO` ou `loadPO` em regras de conteúdo, `@intlayer/sync-json-plugin` ou `@intlayer/sync-po-plugin` é removido do `package.json` e a instalação é executada novamente. O pacote permanece se outro arquivo do projeto ainda o mencionar.
6. **Declarações de conteúdo** - Converte os nós de conteúdo de cada arquivo `.json`, `.jsonc`, `.json5`, `.yaml` e `.yml` do projeto (tanto declarações `.content.*` quanto fontes das regras de conteúdo), do formato `nodeType` da v9 para a [sintaxe `$`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/releases/v10.md#nos-de-conteudo-usam-a-sintaxe-dolar): `{ "nodeType": "translation", "translation": { … } }` vira `{ "$t": { … } }`. Os comentários e a ordem das chaves são mantidos. Um arquivo em que isso não seja possível é reescrito a partir dos seus dados, com um aviso. Objetos escritos à mão com `nodeType` em um arquivo `.content.ts` ou `.content.js` são listados com o arquivo e a linha, sem ser reescritos: substitua-os pela função correspondente (`t()`, `enu()`…). Os arquivos já na sintaxe `$` não são alterados.
7. **Plugins de lint e Prettier** - Quando o projeto usa ESLint / oxlint para lint ou Prettier para formatação, instala `eslint-plugin-intlayer` / `prettier-plugin-intlayer` se faltarem e os registra: `...intlayer.configs.recommended` na flat config do ESLint, as regras em `.oxlintrc.json` e o plugin na config do Prettier (JSON, YAML, JavaScript ou TypeScript). Se o formato de uma config não puder ser editado com segurança, o comando mostra o snippet para colar.
8. **Servidor MCP** - Aponta as entradas MCP stdio do Intlayer no projeto (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) para `@intlayer/mcp@<tag>`, para que o `npx` inicie o servidor atualizado em vez de uma cópia em cache.
9. **Skills** - Procura os skills do Intlayer (`intlayer-usage`, `intlayer-react`…) instalados por [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md) na pasta de cada ferramenta de IA (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), workspaces incluídos. Os arquivos que diferem da versão atual, incluindo as referências de documentação, são reescritos, portanto as alterações que você fez neles são substituídas. Nenhum skill novo é adicionado, e seus outros skills permanecem inalterados.

## Exemplos:

### Listar as atualizações disponíveis sem aplicá-las:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### Atualizar para a versão canary:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## Exemplo de saída:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## Notas:

- Execute o comando a partir da raiz do seu repositório para atualizar todos os workspaces. Execute-o a partir de um workspace para atualizar apenas esse workspace.
- Se o seu próprio código importa um pacote obsoleto diretamente, atualize esse import: o pacote é removido sem verificar seus arquivos de código-fonte.
- Pacotes cuja versão não pode ser obtida (pacote privado ou não publicado) são listados e mantidos inalterados. Se nenhuma puder ser obtida (offline, proxy, dist-tag desconhecida), o comando para antes de escrever qualquer arquivo.
- Os skills vêm da versão da CLI que você executa. Use `npx intlayer@latest upgrade` para obter os mais recentes.
- Se a instalação falhar, os intervalos atualizados são mantidos no `package.json`. Execute manualmente o comando de instalação do seu gestor de pacotes.
