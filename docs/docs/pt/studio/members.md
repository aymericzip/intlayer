---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Membros e funções: convide sua equipe para o Intlayer Studio"
description: "Convide membros para sua organização no Intlayer Studio, adicione-os a um projeto, escolha a função e limite o acesso a alguns ambientes ou idiomas."
keywords:
  - Membros
  - Funções
  - Permissões
  - Equipe
  - Convidar
  - Revisor
  - Acesso de tradutor
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Membros e funções no Intlayer Studio

Convide uma pessoa para a **organização** e depois adicione-a a cada **projeto** em que ela trabalha.

| Nível       | Onde                                                                      |
| ----------- | ------------------------------------------------------------------------- |
| Organização | [/organization#members](https://studio.intlayer.org/organization#members) |
| Projeto     | [/projects#members](https://studio.intlayer.org/projects#members)         |

## Índice

<TOC/>

## Convidar alguém

<Steps>
<Step number={1} title="Convide a pessoa para a organização">

Abra [Organização > Membros](https://studio.intlayer.org/organization#members), informe o e-mail em **Convidar um membro**, escolha uma função e clique em **Convidar**. A pessoa recebe um e-mail. Se ainda não tiver conta, uma é criada para esse endereço.

Só administradores da organização podem convidar. O número de membros depende do seu [plano](https://studio.intlayer.org/pricing).

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="Adicione a pessoa ao projeto">

Selecione o projeto, abra [Projetos > Membros](https://studio.intlayer.org/projects#members), escolha a pessoa em **Adicionar um membro**, escolha uma função e clique em **Adicionar**.

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## Funções na organização

| Função            | Pode                                                                      |
| ----------------- | ------------------------------------------------------------------------- |
| **Administrador** | Gerenciar membros, funções, faturamento, SSO e todos os projetos          |
| **Membro**        | Pertencer à organização e trabalhar nos projetos aos quais for adicionado |

## Funções no projeto

| Função            | Pode                                                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Administrador** | Gerenciar as configurações, os membros, as chaves de acesso e todo o conteúdo do projeto, incluindo os dicionários                 |
| **Membro**        | Criar e editar dicionários, tags e registros do banco de dados, ler as análises, alternar feature flags e rodar experimentos       |
| **Revisor**       | Ler o conteúdo e as análises, e editar as traduções de dicionários e registros do banco de dados, mas não o idioma de origem deles |

Administradores da organização têm os direitos de administrador de projeto em todos os projetos, exceto nos registros do banco de dados, que exigem uma função no projeto.

> Só administradores podem excluir dicionários e tags.

## Alterar uma função

Abra a lista de membros da organização ou do projeto e escolha outra função na coluna **Função**. A mudança é salva imediatamente.

Você também pode clicar no avatar de um membro no cabeçalho da página da organização ou do projeto. O perfil dele abre, e os administradores podem alterar a função ou remover o membro ali.

Uma organização e um projeto sempre mantêm pelo menos um administrador. Para deixar de ser o último administrador, promova outra pessoa antes.

<StudioView page="projects#members" highlight="role" />

## Limitar um membro a alguns ambientes ou idiomas

Por exemplo, alguém que só trabalha na versão francesa do seu conteúdo, ou um prestador de serviço que não deve mexer em produção.

1. Abra [Projetos > Membros](https://studio.intlayer.org/projects#members).
2. Clique em **Configurar acesso** na linha do membro. Administradores do projeto sempre têm acesso total, por isso o botão não é exibido para eles.
3. Selecione **Restringir a ambientes específicos** ou **Restringir a idiomas específicos** e marque os que a pessoa pode usar.
4. Clique em **Salvar**.

Um membro limitado a alguns idiomas só edita as traduções desses idiomas nos dicionários. Ele não pode criar um dicionário, adicionar ou remover um campo, nem alterar um valor compartilhado por todos os idiomas. Suas [chaves de acesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/access_keys.md#escolher-os-direitos) não podem escrever dicionários.

Um membro que não pode usar a produção abre o Studio no primeiro ambiente ao qual tem acesso.

## Remover um membro

- **De um projeto**: clique em **Remover membro** em [Projetos > Membros](https://studio.intlayer.org/projects#members). A pessoa continua na organização.
- **Da organização**: clique em **Remover membro** em [Organização > Membros](https://studio.intlayer.org/organization#members) e mantenha o botão pressionado para confirmar.
- **A partir de um perfil**: clique no avatar do membro no cabeçalho da página e mantenha **Remover membro** pressionado. Isso remove a pessoa do projeto ou da organização que você está vendo.

As chaves de acesso pertencem ao projeto, não à pessoa. Se o membro conhecia um client secret, [atualize a chave](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/access_keys.md#atualizar-uma-chave).

## Links úteis

- [Onde encontrar tudo no Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/navigation.md)
- [Chaves de acesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/access_keys.md)
- [Configurar o SSO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/organization.md#configurar-o-sso)
