---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Gerencie sua conta do Intlayer Studio: senha, 2FA e exclusão"
description: "Altere seu nome, avatar ou senha no Intlayer Studio, ative a autenticação de dois fatores, adicione uma passkey, conecte o GitHub ou exclua sua conta."
keywords:
  - Conta
  - Perfil
  - Senha
  - Autenticação de dois fatores
  - Passkey
  - Excluir conta
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Gerencie sua conta do Intlayer Studio

Todas as configurações pessoais estão em uma única página.

**Onde:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile), ou clique no seu e-mail na parte inferior da barra lateral e depois em **Visualizar perfil**.

## Índice

<TOC/>

## Alterar seu nome ou avatar

- **Nome**: clique em **Editar perfil**.
- **Avatar**: clique na foto atual e escolha um arquivo JPEG, PNG, WebP ou GIF.

<StudioView page="profile" highlight="rename" />

## Alterar ou redefinir sua senha

- **Você sabe sua senha**: clique em **Alterar senha** no seu perfil, ou abra [/auth/password/change](https://studio.intlayer.org/auth/password/change). Marque **Sair dos meus outros dispositivos** para encerrar suas outras sessões.
- **Você ainda não tem senha**, porque se cadastrou com GitHub, Google ou outro provider: a mesma página envia por e-mail um link para definir uma.
- **Você a esqueceu**: abra [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) e informe seu e-mail. Se o link tiver expirado, a página oferece um novo.

## Ativar a autenticação de dois fatores

1. Em **Autenticação de dois fatores**, clique em **Ativar autenticação de dois fatores** e digite sua senha.
2. Escaneie o QR code com seu aplicativo autenticador, ou copie a chave nele, e digite o código de 6 dígitos.
3. Guarde os códigos de backup em um lugar seguro. Se perder seu dispositivo, clique em **Usar um código de backup** ao entrar.

<StudioView page="profile" highlight="two-factor" />

## Adicionar uma passkey

Em **Chaves de acesso** (passkeys), adicione uma passkey para entrar com sua impressão digital, seu rosto ou uma chave de segurança, em vez de uma senha.

## Conectar o GitHub, o GitLab ou outra conta

Em **Contas conectadas**, clique em **Conectar** ao lado do provider: Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn ou Microsoft.

Para vincular um repositório a um projeto, veja [Conectar um repositório Git](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/projects.md#conectar-um-repositorio-git).

## Usar várias contas

Clique no seu e-mail na parte inferior da barra lateral e depois em **Adicionar outra conta**. O mesmo menu alterna entre as contas e permite sair de cada uma.

## Excluir sua conta

> [!WARNING]
> Isso não pode ser desfeito. Você também é removido de todas as organizações e projetos.

Suas organizações e projetos não são excluídos junto com a conta. Se você for o único administrador de uma organização, primeiro [promova outro membro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/members.md#alterar-uma-funcao) ou [exclua a organização](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/organization.md#excluir-uma-organizacao). Caso contrário, ninguém poderá gerenciá-la.

1. Abra [seu perfil](https://studio.intlayer.org/profile) e role até a zona de perigo na parte inferior.
2. Clique em **Excluir conta**.
3. Digite seu endereço de e-mail e mantenha o botão pressionado para confirmar.

<StudioView page="profile" highlight="delete" />

## Links úteis

- [Onde encontrar tudo no Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/navigation.md)
- [Membros e funções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/members.md)
