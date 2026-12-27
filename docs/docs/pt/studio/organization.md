---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Gerencie sua organização no Intlayer Studio: plano e SSO"
description: "Mude o plano do Intlayer Studio, encontre suas faturas, acompanhe créditos de IA e armazenamento, configure SSO ou um mailer próprio e exclua a organização."
keywords:
  - Organização
  - Faturamento
  - Plano
  - Faturas
  - Créditos de IA
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# Gerencie sua organização no Intlayer Studio

Uma organização reúne seus membros, seus projetos e seu plano. Só administradores da organização podem alterar suas configurações.

**Onde:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Suas seções aparecem na barra lateral quando você abre a página.

## Índice

<TOC/>

## Criar ou trocar de organização

Abra o menu de organização na barra superior. Selecione outra organização ou clique em **Criar nova organização**. Um nome como `my-company` se torna **My Company**.

Para renomear a atual, abra [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## Mudar de plano e encontrar faturas

**Onde:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Atualizar**: abre a [página de preços](https://studio.intlayer.org/pricing).
- **Ver faturamento**: mostra suas faturas e sua forma de pagamento. Aparece depois que você assina.
- **Cancelar plano**: encerra a assinatura.

Uma instância auto-hospedada não tem plano, então esta seção mostra apenas os créditos de IA.

<StudioView page="organization#plan" highlight="upgrade" />

## Acompanhar os créditos de IA e o armazenamento

- [/organization#plan](https://studio.intlayer.org/organization#plan): créditos usados neste mês e armazenamento da organização.
- [/projects#usage](https://studio.intlayer.org/projects#usage): uso de IA por dia. Administradores da organização podem alternar de **Projeto** para **Organização**. Veja [Acompanhar o uso de um projeto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/projects.md#acompanhar-o-uso-de-um-projeto).
- **Uso pessoal** mostra o provider, o modelo e a chave de IA do projeto atual, quando ele tem sua própria chave. Um administrador do projeto pode clicar no lápis ao lado de **Modelo** para alterá-lo.
- O anel na barra superior mostra o que resta.

Quando todos os créditos são usados, os recursos de IA param até a renovação mensal. Para continuar, faça upgrade do plano ou [use sua própria chave de IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/projects.md#configurar-a-ia-e-o-preenchimento-automatico).

## Configurar o SSO

**Onde:** [/organization#security](https://studio.intlayer.org/organization#security)

1. Ative **Habilitar SSO** e escolha o tipo de provider: OIDC ou SAML.
2. Informe os domínios de e-mail da sua empresa. Usuários com esses domínios terão que entrar com SSO.
3. Informe os dados do seu provedor de identidade: issuer URL, client ID e client secret para OIDC, ou entity ID, SSO URL e certificado para SAML.
4. Clique em **Salvar configuração SSO**.

## Enviar e-mails pelo seu próprio provider

**Onde:** [/organization#email](https://studio.intlayer.org/organization#email)

Ative **Usar um mailer personalizado** para enviar convites e notificações via SMTP ou Resend em vez do mailer padrão do Intlayer.

## Excluir uma organização

> [!WARNING]
> Isso não pode ser desfeito. As contas dos membros são mantidas.

1. Primeiro, [exclua todos os projetos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/projects.md#excluir-um-projeto) da organização. Uma organização que ainda tem projetos não pode ser excluída.
2. Abra [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), clique em **Excluir organização** e mantenha o botão pressionado para confirmar.

<StudioView page="organization#danger-zone" highlight="delete" />

## Links úteis

- [Onde encontrar tudo no Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/navigation.md)
- [Membros e funções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/members.md)
- [Auto-hospedagem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)
