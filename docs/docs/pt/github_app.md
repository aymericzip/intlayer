---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "GitHub App do Intlayer: automatize as traduções nos pull requests"
description: "Instale a GitHub App do Intlayer para traduzir o conteúdo que falta nos seus pull requests, verificar os locales obrigatórios e fazer commit das edições do Intlayer Studio no seu repositório."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Tradução automática
  - CI/CD
  - Intlayer
  - Localização
  - Ferramentas de desenvolvimento
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Histórico inicial"
author: aymericzip
---

# GitHub App: automatize as traduções nos seus pull requests

A [GitHub App do Intlayer](https://github.com/apps/intlayer-i18n) conecta seu repositório ao Intlayer. Depois de instalada, ela:

- abre um pull request com os workflows que traduzem e verificam seu conteúdo,
- permite que o [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md) faça commits nos repositórios que você escolheu, sem depender da conta do GitHub de um membro da equipe.

O build do seu código roda nas suas próprias GitHub Actions, não nos servidores do Intlayer.

## Configurar o app

<Steps>

<Step number={1} title="Prepare seu repositório">

Seu branch padrão precisa de um arquivo `intlayer.config`. Se você ainda não tem um, execute:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Você também pode instalar o app primeiro: ele abre o pull request quando o arquivo chega ao branch padrão.

</Step>

<Step number={2} title="Instale o app">

O app é instalado pela página dele no GitHub. Essa página não é o repositório do código-fonte do Intlayer, e nada é adicionado ao seu computador nem às suas dependências.

1. Abra a [página do app Intlayer](https://github.com/apps/intlayer-i18n) e clique em **Install**.
2. Escolha sua conta ou organização.
3. Selecione **Only select repositories** e, depois, os repositórios que usam o Intlayer.
4. Clique em **Install**.

O GitHub dá ao app acesso apenas a esses repositórios. Em seguida, o app abre um pull request em cada um que tenha um arquivo `intlayer.config`.

Em uma organização, um proprietário pode precisar aprovar a instalação.

</Step>

<Step number={3} title="Adicione uma chave de IA">

O workflow de tradução precisa de acesso a uma IA. No seu repositório, abra **Settings → Secrets and variables → Actions** e adicione uma destas opções:

- `AI_API_KEY`: a chave do seu provedor de IA. O padrão é a OpenAI. Para usar outro, altere `AI_PROVIDER` e `AI_MODEL` em `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: sua [chave de acesso do Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/access_keys.md). Descomente também as linhas correspondentes em `intlayer-fill.yml`.

Sem uma chave, a etapa de tradução é ignorada e o workflow continua verde.

</Step>

<Step number={4} title="Faça merge do pull request">

O app abre um pull request chamado **ci: add Intlayer workflows**. Revise-o e faça o merge. Ele adiciona:

| Arquivo                               | Em cada pull request                                                                                                                     |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | Traduz o conteúdo que falta e faz commit no branch                                                                                       |
| `.github/workflows/intlayer-test.yml` | Falha quando faltam traduções em um [locale obrigatório](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md) |

Os comandos correspondem ao seu gerenciador de pacotes e ao seu monorepo, se houver. Os arquivos que já existem não são alterados.

</Step>

<Step number={5} title="Conecte o repositório ao Studio" isOptional={true}>

Siga esta etapa para que o Studio faça commit das edições no seu repositório ou execute seu pipeline quando o conteúdo mudar.

1. Abra [/projects#repository](https://studio.intlayer.org/projects#repository) e clique em **GitHub**.
2. Selecione o repositório. Sua conta do GitHub precisa de acesso de escrita a ele.
3. Ative as opções desejadas, como **Fazer commit das edições do Studio no repositório**.

<StudioView page="projects#repository" highlight="provider" />

Se o repositório já estava conectado antes da instalação do app, desconecte-o e conecte-o de novo. O Studio passa a usar o app em vez da sua conta do GitHub.

</Step>

</Steps>

## Verificar se funciona

Abra um pull request que adicione um texto apenas no seu idioma padrão. O **Intlayer Fill** faz commit das traduções que faltam no branch.

## Permissões

| Permissão         | Acesso            | Usada para                                                                                      |
| ----------------- | ----------------- | ----------------------------------------------------------------------------------------------- |
| **Contents**      | Leitura e escrita | Encontrar sua configuração e fazer commit do conteúdo                                           |
| **Pull requests** | Leitura e escrita | Abrir o pull request de configuração e propor as edições do Studio quando um branch é protegido |
| **Workflows**     | Leitura e escrita | Adicionar os arquivos de workflow                                                               |
| **Metadata**      | Somente leitura   | Exigida pelo GitHub para todos os apps                                                          |

Para mudar os repositórios selecionados ou desinstalar o app, abra **Settings → Applications → Installed GitHub Apps** no GitHub. Para uma organização, abra **Settings → GitHub Apps** na organização.

## Perguntas frequentes

<FAQ>

<Question title="Por que o app não abriu um pull request?">

O app não faz nada quando:

- o branch padrão não tem um arquivo `intlayer.config`,
- os dois arquivos de workflow já existem,
- ele já abriu esse pull request antes, mesmo que você o tenha fechado.

No último caso, adicione você mesmo os workflows com `npx intlayer init ci`.

</Question>

<Question title="Preciso do app para usar o Intlayer no GitHub Actions?">

Não. `npx intlayer init ci` escreve os mesmos workflows. Veja [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/CI_CD.md).

</Question>

<Question title="Funciona com GitLab, Bitbucket ou Codeberg?">

O app é apenas para o GitHub. Para os outros provedores, use `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="Por que meu pull request fica esperando os checks depois das traduções?">

O commit do **Intlayer Fill** não inicia seus workflows de novo. Se o seu branch exige checks, faça push de outro commit no pull request para executá-los.

</Question>

</FAQ>

## Documentação relacionada

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/CI_CD.md)
- [Projetos do Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/projects.md)
- [Completar as traduções com a CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md)
