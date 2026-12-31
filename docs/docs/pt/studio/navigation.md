---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Navegação no Intlayer Studio: onde achar cada página e opção"
description: "Encontre a URL do Intlayer Studio para cada tarefa: criar chave de acesso, adicionar membros, gerenciar dicionários, trocar de ambiente ou de plano."
keywords:
  - Intlayer Studio
  - Navegação
  - Dashboard
  - Chaves de acesso
  - Membros
  - Dicionários
  - Configurações da conta
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Navegação no Intlayer Studio

A URL direta para cada tarefa no [Intlayer Studio](https://studio.intlayer.org).

Usa auto-hospedagem? Substitua `https://studio.intlayer.org` pela sua URL. Os caminhos são os mesmos.

## Índice

<TOC/>

## Antes de começar: organização, projeto, ambiente

O Studio tem três níveis:

- Uma **organização** reúne os membros, o plano e os projetos.
- Um **projeto** reúne o conteúdo, as chaves de acesso e a configuração de uma aplicação.
- Um **ambiente** (`production`, `staging`…) guarda sua própria versão do conteúdo de um projeto.

As URLs do Studio não contêm o nome do projeto. **Cada página mostra a organização, o projeto e o ambiente selecionados na barra superior**: se um link abrir o conteúdo errado, verifique-os primeiro.

<StudioView page="overview" highlight="projects" />

## Encontrar uma página por tarefa

### Conta

| Quero…                                | Ir para                                                                              |
| ------------------------------------- | ------------------------------------------------------------------------------------ |
| Entrar                                | [/auth/login](https://studio.intlayer.org/auth/login)                                |
| Criar uma conta                       | [/auth/register](https://studio.intlayer.org/auth/register)                          |
| Redefinir uma senha esquecida         | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset)      |
| Alterar meu nome, avatar ou senha     | [/profile](https://studio.intlayer.org/profile)                                      |
| Ativar o 2FA ou adicionar uma passkey | [/profile](https://studio.intlayer.org/profile)                                      |
| Conectar GitHub, GitLab ou Google     | [/profile](https://studio.intlayer.org/profile), **Contas conectadas**               |
| Excluir minha conta                   | [/profile](https://studio.intlayer.org/profile), **Excluir conta** na parte inferior |

Veja [Gerencie sua conta](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/account.md).

### Projeto

| Quero…                                             | Ir para                                                                       |
| -------------------------------------------------- | ----------------------------------------------------------------------------- |
| Criar, abrir ou renomear um projeto                | [/projects](https://studio.intlayer.org/projects)                             |
| Criar, atualizar ou excluir uma chave de acesso    | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Adicionar um membro ao projeto, limitar seu acesso | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Alterar os idiomas ou a URL da aplicação           | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Criar, migrar ou excluir um ambiente               | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Usar minha chave de IA, ativar o auto-fill         | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Conectar um repositório Git, CI ou webhooks        | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| Ver o uso de IA por dia e o armazenamento          | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Excluir um projeto                                 | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

Veja [Gerencie projetos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/projects.md) e [Chaves de acesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/access_keys.md).

### Organização

| Quero…                                        | Ir para                                                                           |
| --------------------------------------------- | --------------------------------------------------------------------------------- |
| Renomear a organização                        | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Convidar ou remover um membro, mudar a função | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Mudar de plano, ver faturas                   | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Ver créditos de IA e armazenamento            | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Configurar o SSO                              | [/organization#security](https://studio.intlayer.org/organization#security)       |
| Enviar e-mails pelo meu próprio provider      | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Excluir a organização                         | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

Veja [Membros e funções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/members.md) e [Gerencie sua organização](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/organization.md).

### Conteúdo

| Quero…                                            | Ir para                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------ |
| Ver o progresso das traduções                     | [/](https://studio.intlayer.org), a página **Visão geral**         |
| Criar, editar ou excluir um dicionário            | [/dictionary](https://studio.intlayer.org/dictionary)              |
| Abrir um dicionário                               | `/dictionary/<dictionary-key>`                                     |
| Traduzir vários dicionários lado a lado           | [/translate](https://studio.intlayer.org/translate)                |
| Editar conteúdo diretamente no meu site           | [/editor](https://studio.intlayer.org/editor)                      |
| Gerenciar coleções                                | [/collection](https://studio.intlayer.org/collection)              |
| Gerenciar variantes                               | [/variants](https://studio.intlayer.org/variants)                  |
| Dar instruções à IA com tags                      | [/tags](https://studio.intlayer.org/tags)                          |
| Definir o glossário seguido pela IA               | [/glossary](https://studio.intlayer.org/glossary)                  |
| Enviar imagens                                    | [/assets](https://studio.intlayer.org/assets)                      |
| Navegar por tabelas e registros                   | [/database](https://studio.intlayer.org/database)                  |
| Importar ou exportar registros                    | `/database/<table>`                                                |
| Importar ou exportar qualquer outra lista em JSON | **Importar JSON** e **Exportar JSON** na barra de ferramentas dela |
| Ler o schema de uma tabela                        | `/database/<table>/schema`                                         |
| Esvaziar ou excluir uma tabela                    | `/database/<table>/settings`                                       |

Veja [Gerencie conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/content.md) e [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_database.md).

### Publicar e medir

| Quero…                                 | Ir para                                                                     | Guia                                                                                                                          |
| -------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Alternar uma feature flag              | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/feature_flags.md)                               |
| Ver ou iniciar um teste A/B            | [/experiments](https://studio.intlayer.org/experiments)                     | [Testes A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md)                                     |
| Criar um teste A/B                     | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [Testes A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md)                                     |
| Ver visitantes, páginas e idiomas      | [/analytics](https://studio.intlayer.org/analytics)                         | [Análise](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md)                                         |
| Ver os goals enviados com `track()`    | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [Análise](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md)                                         |
| Criar um funil de conversão            | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [Análise](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md#funis)                                   |
| Excluir os dados de analytics          | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [Análise](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md#excluir-os-dados)                        |
| Zerar os resultados de um teste A/B    | `/experiments/<experiment-key>/setup`                                       | [Testes A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md#alterar-um-experimento-em-andamento) |
| Analisar problemas de SEO i18n do site | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                               |
| Editar meu repositório GitHub online   | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                               |

## Navegar pela interface

### Barra superior

- **Menus de organização, projeto e ambiente**: alterne entre eles ou crie uma organização ou um projeto. O menu de ambiente só abre se o projeto tiver vários ambientes.
- **Menu de aplicações**: aparece quando `auth.applicationURL` contém várias URLs. Ele seleciona a que o editor visual, o scanner e o link de visita abrem. O Analytics mantém seu próprio filtro por domínio.
- **Busca** (`Ctrl + K` ou `⌘ K`): abre qualquer página, dicionário, tabela do banco de dados ou tag, e muda o tema.
- **Anel de uso**: créditos de IA e armazenamento restantes.
- **Assistente IA**: responde a perguntas sobre seu projeto e pode fazer alterações, que você aprova antes.

Clique no ícone de informação ao lado do título de uma página (**Sobre esta página**) para ver para que ela serve e abrir o guia.

O idioma e o tema do Studio ficam na parte inferior da página.

<StudioView page="assistant" />

### Barra lateral

A barra lateral agrupa as páginas em **Conteúdo**, **Desenvolvimento**, **Insights** e **Configurações**.

- Clique em **Voltar para todos os projetos** para sair do projeto atual e ver a lista. Dali, **Voltar para todas as organizações** mostra suas organizações.
- Clique no seu e-mail na parte inferior para abrir seu perfil, adicionar outra conta ou sair.
- Passe o mouse sobre uma página de dicionário, tag, tabela ou editor e abra **Mais ações** para fixá-la ou renomeá-la. Arraste os itens para reordená-los.
- Abra um dicionário, uma tag, uma tabela ou um registro e clique no ícone de alfinete (**Fixar na barra lateral**) para mantê-lo na barra lateral.
- Pressione `Alt + ←` para recolher a barra lateral.

<StudioView page="dictionary" />

### Mostrar uma seção oculta

Ocultas por padrão:

| Seção                                                | Como mostrar                                                                                                                                                                |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Banco de dados, Variantes, Feature flags, Testes A/B | Aparecem quando a configuração enviada por push as declara. Para mostrá-las antes, clique no ícone de configurações (**Seções visíveis**).                                  |
| Coleções, Tags                                       | Aparecem quando um dicionário as usa. Para mostrá-las antes, use **Seções visíveis**.                                                                                       |
| Glossário                                            | Sempre oculto no início. Para mostrá-lo, use **Seções visíveis**.                                                                                                           |
| Editor                                               | Aparece quando `editor.enabled` é `true` na configuração enviada por push. Para mostrá-lo antes, use **Seções visíveis**.                                                   |
| IDE                                                  | Aparece quando um repositório GitHub é conectado em [/projects#repository](https://studio.intlayer.org/projects#repository). Para mostrá-lo antes, use **Seções visíveis**. |
| Recursos                                             | Aparece quando o projeto tem um asset. Para enviar o primeiro, use **Seções visíveis**.                                                                                     |
| Scanner                                              | Aparece quando a URL da aplicação do projeto é pública. Uma URL `localhost` não pode ser analisada.                                                                         |
| Análise                                              | Aparece quando `@intlayer/analytics` está ativado na configuração enviada por push, ou quando há visitas coletadas. Para mostrá-la antes, use **Seções visíveis**.          |

**Dicionários** e **Traduzir** aparecem por padrão. Para ocultar uma dessas seções, desmarque-a em **Seções visíveis**.

Execute `npx intlayer config push` para atualizar esses padrões a partir do seu `intlayer.config.ts`. Você ainda pode marcar ou desmarcar qualquer seção em **Seções visíveis**: seu navegador lembra suas escolhas, até que um push mude os padrões.

Sua função também pode ocultar uma seção: Banco de dados, Feature flags e Testes A/B exigem a permissão de leitura correspondente.

## Perguntas frequentes

<FAQ>

<Question title="Por que /projects abre as configurações de um projeto em vez da lista?">

Há um projeto selecionado. Clique em **Voltar para todos os projetos** no topo da barra lateral para ver a lista.

</Question>
<Question title="Por que vou parar na página de projeto ou organização ao abrir um link?">

A página precisa de um projeto, e nenhum está selecionado. Selecione uma organização, depois um projeto, e abra o link novamente.

</Question>
<Question title="Por que um botão está desativado ou uma seção sumiu?">

Sua função não permite a ação. A exclusão de um projeto, por exemplo, só é exibida para administradores do projeto. Veja [Membros e funções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/members.md).

</Question>

</FAQ>
