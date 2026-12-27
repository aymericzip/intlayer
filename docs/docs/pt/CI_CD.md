---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "Integração CI/CD do Intlayer para traduções"
description: Aprenda como integrar o Intlayer em seu pipeline CI/CD para gerenciamento e implantação automatizados de conteúdo.
keywords:
  - CI/CD
  - Integração Contínua
  - Implantação Contínua
  - Automação
  - Internacionalização
  - Documentação
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Geração Automática de Traduções em um Pipeline CI/CD

O Intlayer permite a geração automática de traduções para seus arquivos de declaração de conteúdo. Existem várias maneiras de realizar isso dependendo do seu fluxo de trabalho.

## Índice

<TOC/>

## No seu pipeline de CI

`intlayer init ci` escreve dois jobs, executados em cada pull request ou merge request:

- **fill** traduz com IA o conteúdo em falta na pull request e depois faz commit dele na branch.
- **test** falha quando faltam traduções em locales obrigatórias.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

No GitHub, a [GitHub App do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/github_app.md) também pode propor esses arquivos em um pull request.

O fornecedor é obtido do seu remoto `origin`. Defina-o com `--provider <github|gitlab|bitbucket|codeberg>`.

| Fornecedor                                  | Ficheiros                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions                              | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, incluindo instâncias self-hosted | `.gitlab/intlayer.gitlab-ci.yml`, incluído a partir de `.gitlab-ci.yml`        |
| Bitbucket Pipelines                         | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)                  | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

Um `.gitlab-ci.yml` ou `bitbucket-pipelines.yml` existente nunca é alterado: o comando imprime as linhas a adicionar.

### Dar ao pipeline acesso à IA

Adicione uma destas opções aos secrets ou variáveis do seu repositório:

- `AI_API_KEY`: a sua própria chave de fornecedor de IA. `AI_PROVIDER` e `AI_MODEL` selecionam o modelo.
- `INTLAYER_CLIENT_ID` e `INTLAYER_CLIENT_SECRET`: a sua [chave de acesso do Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/access_keys.md). No GitHub e no Codeberg, descomente também estas linhas no workflow.

Onde adicioná-las:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. Deixe "Protect variable" desmarcado.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### Permitir que o GitLab envie as traduções

O job do GitLab precisa de permissão para fazer push. Permita pedidos Git push em Settings → CI/CD → Job token permissions, ou adicione uma variável `INTLAYER_GIT_TOKEN` com um token de acesso ao projeto com o scope `write_repository`.

### O código dos componentes como contexto

O job corre num checkout do seu código, por isso o `intlayer fill` envia à IA, tal como localmente, o código-fonte dos componentes extraídos pelo [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md). Editar um componente basta para selecionar o respetivo dicionário. Adicione `--no-component-context` ao comando para desativar.

> Num monorepo, `--ci` executa cada comando em todos os projetos Intlayer do repositório.

> `--git-diff` seleciona apenas o conteúdo alterado desde a branch de destino, definida com `--git-diff-base` (por predefinição `origin/main`).

- [documentação CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)

## Usando o Studio

Com o Intlayer, você pode adotar um fluxo de trabalho onde apenas um único idioma é declarado localmente, enquanto todas as traduções são gerenciadas remotamente através do Studio. Isso permite que o conteúdo e as traduções fiquem completamente desacoplados da base de código, oferecendo mais flexibilidade para os editores de conteúdo e possibilitando o recarregamento dinâmico do conteúdo (sem necessidade de reconstruir a aplicação para aplicar as alterações).

<StudioView page="translate" />

### Configuração de Exemplo

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // As locales opcionais serão geridas remotamente
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Credenciais do Studio, caso use o Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Ajuda a garantir uma geração consistente das traduções
  },
};

export default config;
```

Para saber mais sobre o Studio, consulte [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

## Usando Husky

Você pode integrar a geração de traduções no seu fluxo de trabalho local do Git usando o [Husky](https://typicode.github.io/husky/).

### Configuração de Exemplo

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // As locales opcionais serão geridas remotamente
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Ajuda a garantir uma geração consistente das traduções
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # Para garantir que os dicionários estão atualizados
npx intlayer fill --unpushed --mode complete    # Preenche apenas o conteúdo em falta, não atualiza o existente
```

> Para mais informações sobre os comandos CLI do Intlayer e seu uso, consulte a [documentação CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md).

- [documentação CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)

> Se você tiver múltiplos aplicativos no seu repositório usando instâncias separadas do Intlayer, você pode usar o argumento `--base-dir` assim:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## Perguntas Frequentes

<FAQ>

<Question title="Por que a verificação de testes do Intlayer continua vermelha depois que o job fill fez o commit das traduções?">

No GitHub Actions, os workflows de fill e de teste começam juntos no pull request, então o job de teste verifica o commit que existia antes das traduções. A mensagem de commit do bot contém `[skip ci]`, o que significa que nenhuma nova execução é iniciada. Execute o job de teste novamente depois que o fill fizer o push, ou faça push de outro commit na branch.

</Question>

<Question title="Por que o workflow intlayer fill não roda em pull requests de forks?">

O workflow do GitHub gerado ignora forks de propósito: um pull request de um fork não tem acesso aos secrets do seu repositório e não pode receber um push do job. O workflow de teste não precisa de chave de IA. Para traduzir o conteúdo do contribuidor, execute `intlayer fill` você mesmo em uma branch do repositório principal.

</Question>

<Question title="O job de CI traduz o projeto inteiro a cada pull request?">

Não. O comando gerado é `intlayer fill --git-diff --mode complete`, comparado com a branch de destino. Ele seleciona o conteúdo alterado pelo pull request e preenche as traduções que faltam sem reescrever as existentes. Consulte o [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md) para ver os outros filtros.

</Question>

</FAQ>
