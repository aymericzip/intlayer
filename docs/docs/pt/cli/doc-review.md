---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: revisar docs traduzidas"
description: Aprenda como revisar arquivos de documentação para qualidade, consistência e completude em diferentes locais.
keywords:
  - Revisão
  - Documento
  - Documentação
  - IA
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Adicionar o flag `--ci`"
  - version: 9.0.0
    date: 2026-06-17
    changes: "Adicionar opção --log"
author: aymericzip
---

# Revisar Documento

O comando `doc review` analisa arquivos de documentação para qualidade, consistência e completude em diferentes locais.

## Pontos-chave:

- Divide arquivos markdown grandes em chunks que cabem na janela de contexto do modelo de IA.
- Pula os chunks já traduzidos e inalterados.
- Processa arquivos e locales em paralelo com uma fila.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` e `--locales` são obrigatórios. Os exemplos abaixo os omitem para mostrar uma opção por vez.

Use-o para verificar se os arquivos já traduzidos estão corretos. Na maioria dos casos:

- Use `doc translate` quando o arquivo traduzido ainda não existir.
- Use `doc review` quando ele já existir.

> Revisar um arquivo inteiro consome mais tokens de entrada do que traduzi-lo, mas `doc review` pula as partes inalteradas.

## Argumentos:

**Opções de lista de arquivos:**

- **`--doc-pattern [docPattern...]`**: Padrões glob dos arquivos a revisar.

  > Exemplo: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Padrões glob dos arquivos a excluir.

  > Exemplo: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Pular o arquivo se ele foi modificado antes do tempo especificado.
  - Horário absoluto, como "2025-12-05" (string ou Date)
  - Tempo relativo em ms, como `1 * 60 * 60 * 1000` (1 hora)
  - Lê a data de atualização do arquivo com `fs.stat`, portanto o Git ou outras ferramentas que modificam arquivos podem afetá-la.

  > Exemplo: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Pular o arquivo se ele foi modificado dentro do tempo especificado.
  - Horário absoluto, como "2025-12-05" (string ou Date)
  - Tempo relativo em ms, como `1 * 60 * 60 * 1000` (1 hora)
  - Lê a data de atualização do arquivo com `fs.stat`, portanto o Git ou outras ferramentas que modificam arquivos podem afetá-la.

  > Exemplo: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Pular o arquivo se ele já existir.

  > Exemplo: `npx intlayer doc review --skip-if-exists`

**Opções de modo de revisão:**

- **`--mode [mode]`**: Como a revisão é executada. O padrão é `apply`.

  - `apply`: traduz com IA os blocos divergentes e grava os arquivos.
  - `report`: nenhuma chamada de IA. Registra os blocos que precisam de atenção (números de linha e conteúdo, locales base e de destino), para que outro agente escreva as traduções.
  - `synthesis`: nenhuma chamada de IA e nenhuma saída por bloco. Registra apenas o resumo final.

  > Exemplo: `npx intlayer doc review --mode report`

  > Exemplo: `npx intlayer doc review --mode synthesis`

Todos os modos terminam com uma síntese: os documentos alinhados com o documento base e os que ainda têm blocos a editar.

**Opções de saída da entrada:**

- **`--locales [locales...]`**: Locales de destino a revisar.

  > Exemplo: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: Local de origem (documento base) para comparar.

  > Exemplo: `npx intlayer doc review --base-locale en`

**Opções de processamento de arquivos:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Número de revisões (um arquivo em um locale) executadas simultaneamente. Padrão: 3, máximo: 10.

  > Exemplo: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**Opções de IA:**

- **`--model [model]`**: Modelo de IA (ex.: `gpt-3.5-turbo`).
- **`--provider [provider]`**: Provedor de IA.
- **`--temperature [temperature]`**: Temperatura do modelo de IA.
- **`--api-key [apiKey]`**: Sua própria chave de API para o serviço de IA.
- **`--application-context [applicationContext]`**: Contexto adicional para a IA.
- **`--data-serialization [dataSerialization]`**: Formato de dados dos recursos de IA: `json` (padrão, confiável), `toon` (menos tokens, menos consistente).
- **`--custom-prompt [prompt]`**: Personaliza o prompt base de revisão. Na maioria dos casos, prefira `--custom-instructions`.

  > Exemplo: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Minha aplicação é uma loja de gatos"`

**Opções de variáveis de ambiente:**

- **`--env`**: Especifica o ambiente (exemplo: `development`, `production`).
- **`--env-file [envFile]`**: Fornece um arquivo de ambiente personalizado para carregar variáveis.
- **`--base-dir`**: Especifica o diretório base do projeto.
- **`--no-cache`**: Desativa o cache.

  > Exemplo: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Executa o comando em cada projeto Intlayer do monorepo (ou apenas no atual quando executado de dentro de um diretório de projeto). Credenciais por projeto podem ser injetadas via `INTLAYER_PROJECT_CREDENTIALS`, um objeto JSON que associa cada caminho de projeto a `{ "clientId", "clientSecret" }`.

  > Exemplo: `npx intlayer doc review --ci`

**Opções de log:**

- **`--verbose`**: Ativa o log detalhado para depuração. (padrão para true usando CLI)

  > Exemplo: `npx intlayer doc review --verbose`

**Opções de instruções personalizadas:**

- **`--custom-instructions [customInstructions]`**: Instruções adicionadas ao prompt, como regras de formatação ou de tradução de URLs.

  > Exemplo: `npx intlayer doc review --custom-instructions "Evite traduzir URLs e mantenha o formato markdown"`

  > Exemplo: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Opções do Git:**

- **`--git-diff`**: Executa apenas nos arquivos alterados entre a base (padrão `origin/main`) e a branch atual (padrão `HEAD`).
- **`--git-diff-base`**: Especifica a referência base para o git diff (padrão `origin/main`).
- **`--git-diff-current`**: Especifica a referência atual para o git diff (padrão: `HEAD`).
- **`--uncommitted`**: Inclui alterações não comitadas.
- **`--unpushed`**: Inclui alterações não enviadas.
- **`--untracked`**: Inclui arquivos não rastreados.

  > Exemplo: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Exemplo: `npx intlayer doc review --uncommitted --unpushed --untracked`

> O caminho do arquivo de saída é construído substituindo estes padrões:
>
> - `/{{baseLocale}}/` por `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` por `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` por `_{{locale}}.`
> - `{{baseLocale}}_` por `{{locale}}_`
> - `.{{baseLocale}}.` por `.{{locale}}.`
>
> Se nenhum padrão corresponder, `.{{locale}}` é adicionado antes da extensão do arquivo: `./my/file.md` vira `./my/file.fr.md` para o francês.
