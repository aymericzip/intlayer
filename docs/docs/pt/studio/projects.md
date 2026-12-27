---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Projetos do Intlayer Studio: ambientes, Git e configurações"
description: "Crie um projeto no Intlayer Studio, altere idiomas e URL da aplicação, adicione ambientes, conecte um repositório Git, configure a IA e exclua o projeto."
keywords:
  - Projeto
  - Ambientes
  - Repositório Git
  - Configuração
  - Webhooks
  - Auto-fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Gerencie projetos no Intlayer Studio

Um projeto reúne o conteúdo, as chaves de acesso e a configuração de uma aplicação.

Um projeto por aplicação mantém análises, feature flags e chaves de acesso separadas. Projetos podem [compartilhar dicionários](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md#projectids-string).

**Onde:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). Mostra as configurações do projeto selecionado, com suas seções na barra lateral, ou a lista de projetos se nenhum estiver selecionado. Clique em **Voltar para todos os projetos** na barra lateral para retornar à lista.

## Índice

<TOC/>

## Encontrar um projeto

Busque na lista pelo nome e clique em um projeto para abri-lo. Para trocar de outra página, abra o menu de projeto na barra superior.

O logo ao lado de um nome é o framework do projeto. No TanStack Start, é a biblioteca de UI: React ou Solid. O Studio o detecta, e tira o screenshot do projeto, quando a URL da aplicação é definida ou alterada. [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/configuration.md) o lê do seu `package.json`. Até lá, o Studio mostra a primeira letra do nome.

## Criar um projeto

Clique em **Criar projeto** na lista, ou abra o menu de projeto na barra superior e clique em **Criar novo projeto**. Depois, escolha:

- **Importar um repositório Git**: o Studio encontra seu `intlayer.config` e cria o projeto a partir dele.
- **Começar com um projeto vazio**: informe um nome.

Um nome no estilo de repositório vira um nome legível: `intlayer-vite-react-template` cria **Intlayer Vite React Template**. Para renomear o projeto, abra [/projects#general](https://studio.intlayer.org/projects#general).

O número de projetos depende do seu [plano](https://studio.intlayer.org/pricing). Em seguida, [crie uma chave de acesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/access_keys.md) para conectar sua aplicação.

## Alterar a configuração

**Onde:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

Esta seção guarda os idiomas, as URLs da aplicação e as configurações de IA do projeto. Para atualizá-los:

- Faça o push a partir do seu código com [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/configuration.md).
- Como administrador do projeto, use os botões da seção: **Editar configuração**, **Enviar arquivo de configuração** ou **Importar do repositório**. Eles aparecem quando o projeto já tem uma configuração.

<StudioView page="projects#configuration" highlight="locales" />

O [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/content.md#editar-conteudo-no-seu-site) precisa da URL da aplicação.

## Usar ambientes

**Onde:** [/projects#general](https://studio.intlayer.org/projects#general), em **Ambientes**

Cada ambiente tem seu próprio conteúdo. `production` sempre existe e não pode ser excluído. Só administradores do projeto podem criar, migrar ou excluir um ambiente.

- **Criar**: clique em **Adicionar ambiente**, informe um nome como `staging` e clique em **Criar**.
- **Trocar**: selecione-o na lista, ou use o menu de ambiente na barra superior.
- **Definir sua URL**: clique no ícone de lápis e informe onde o app roda, por exemplo `https://my-app-staging.vercel.app`. A análise, o editor visual e as requisições do navegador que usam a chave pública passam a funcionar nesse domínio. Sem uma URL, o ambiente usa a do projeto.
- **Copiar conteúdo**: clique em **Migrar**, escolha a origem e o destino e depois o que copiar. **Preencher apenas os ausentes** mantém o conteúdo existente no destino, **Sobrescrever tudo** o substitui.
- **Excluir**: clique no ícone de lixeira e mantenha o botão pressionado para confirmar. O conteúdo e as configurações do ambiente são perdidos.

Na CLI, `--env staging` carrega `.env.staging`:

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` salva a configuração no ambiente, incluindo `auth.applicationURL`. As configurações do projeto não mudam.

<StudioView page="projects#general" highlight="environments" />

## Configurar a IA e o preenchimento automático

**Onde:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **Usar OpenRouter**: execute os recursos de IA com sua própria chave e modelo do OpenRouter. Eles deixam de usar os créditos de IA do seu plano.
- **Preenchimento automático ao publicar**: traduz automaticamente o conteúdo ausente quando um dicionário muda.

<StudioView page="projects#ai" highlight="auto-fill" />

Veja [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/autoFill.md) para traduzir a partir da sua codebase.

## Conectar um repositório Git

**Onde:** [/projects#repository](https://studio.intlayer.org/projects#repository)

O Studio suporta GitHub, GitLab (inclusive auto-hospedado), Bitbucket, Codeberg e Gitee. Clique em um provider: se sua conta ainda não estiver conectada, a página de autorização dele abre na hora. Depois selecione o repositório. Se ele contiver um único arquivo de configuração do Intlayer, o Studio o usa sem perguntar.

Após a conexão, um diálogo sugere criar uma [chave de acesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/access_keys.md) se o projeto não tiver nenhuma.

Você também pode:

- **Mudar a branch**: edite **Branch** no repositório conectado e clique em **Salvar**. A branch precisa conter o arquivo de configuração.
- **Fazer commit das edições do Studio no repositório**: quando um dicionário com a localização `hybrid` é editado no Studio, seu arquivo `.content` é atualizado e commitado.
- **Usar o código dos componentes como contexto de tradução**: quando o Studio traduz um dicionário extraído pelo [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md), a IA recebe o código-fonte do componente a partir do repositório, para saber onde cada texto é exibido. As classes CSS são removidas e os segredos detectados são mascarados. Ativado por padrão.
- **Configurar CI**: verifique se o repositório tem um workflow de CI e adicione um que faça o build da sua aplicação quando o conteúdo mudar.
- **Adicionar webhook**: acione a Vercel, a Netlify ou seu próprio pipeline quando o conteúdo mudar.

<StudioView page="projects#repository" highlight="provider" />

Veja [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/CI_CD.md).

## Acompanhar o uso de um projeto

**Onde:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **Uso de IA**: créditos, tokens e requisições dos últimos 7, 30 ou 90 dias, dia a dia. Chamadas com sua própria chave de IA contam nos tokens, não nos créditos.
- **Funcionalidades**, **Modelos** e **Chaves de acesso** detalham esse uso. Membros veem apenas as chaves de acesso que criaram.
- **Membros** mostra o uso de cada membro, só para administradores.
- **Armazenamento**: tamanho das tabelas do banco de dados e dos assets do projeto, e o que resta no plano da organização. Uma instância auto-hospedada não tem limite de armazenamento, por isso fica oculto.

Administradores da organização podem alternar de **Projeto** para **Organização** para ver todos os projetos juntos.

<StudioView page="projects#usage" />

## Excluir um projeto

> [!WARNING]
> Isso não pode ser desfeito. Tudo no projeto é excluído, em todos os ambientes: dicionários, tags, assets e seus arquivos, tabelas do banco de dados, feature flags, experimentos, análises, chaves de acesso e configurações.

Só administradores do projeto veem esta seção.

1. Abra [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) e clique em **Excluir projeto**.
2. Confira a lista do que é excluído junto com o projeto.
3. Digite o nome do projeto, ou copie-o com o botão e cole.
4. Mantenha **Excluir** pressionado para confirmar.

Um dicionário compartilhado com outros projetos é mantido. Ele só é removido deste. As contas dos membros do projeto também são mantidas.

<StudioView page="projects#danger-zone" highlight="delete" />

## Links úteis

- [Onde encontrar tudo no Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/navigation.md)
- [Chaves de acesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/access_keys.md)
- [Membros e funções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/members.md)
- [Referência de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)
