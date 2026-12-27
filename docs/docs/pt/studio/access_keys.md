---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "Chaves de acesso: criar e gerenciar credenciais do Intlayer Studio"
description: "Crie uma chave de acesso do Intlayer Studio, obtenha seu client ID e client secret, escolha as permissões e depois atualize-a ou exclua-a."
keywords:
  - Chave de acesso
  - Client ID
  - Client secret
  - API key
  - Permissões
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Chaves de acesso do Intlayer Studio

Uma chave de acesso é um **client ID** e um **client secret** que conectam sua aplicação, a CLI ou sua CI a um projeto do Studio.

**Onde:** [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys), com o projeto selecionado.

## Índice

<TOC/>

## Criar uma chave de acesso

> Mais rápido: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/login.md) abre o Studio e fornece as credenciais.

Manualmente:

<Steps>
<Step number={1} title="Abra as chaves de acesso">

Selecione seu projeto, abra [Projetos > Chaves de acesso](https://studio.intlayer.org/projects#access-keys) e clique em **Criar chave de acesso**.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="Dê um nome e defina os limites">

- **Nome**: uma chave por uso (`local`, `ci`, `production`) facilita lidar com um vazamento.
- **Expira em**: de 1 dia a 3 anos, uma data personalizada ou sem expiração.
- **Direitos**: veja [Escolher os direitos](#escolher-os-direitos).
- **Escopo do ambiente** e **Escopo de idioma**: limitam a chave a alguns ambientes ou idiomas. Cada opção só aparece se o projeto tiver vários. Uma chave limitada a alguns idiomas [não pode escrever dicionários](#escolher-os-direitos).
- **Endereços IP permitidos** (opcional): veja [Restringir os endereços IP](#restringir-os-enderecos-ip).

</Step>
<Step number={3} title="Copie as credenciais">

Copie o client ID e o client secret para o seu arquivo `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="Referencie-as na sua configuração">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> O client secret pode dar acesso de escrita ao seu conteúdo. Mantenha-o no servidor, nunca faça commit dele e nunca o exponha ao navegador.

## Escolher os direitos

Você só pode dar a uma chave os direitos que você mesmo tem.

Uma chave limitada a alguns idiomas pode ler os dicionários, mas não escrevê-los, porque `intlayer push` envia todos os idiomas de uma vez. Isso também vale para as chaves de um membro limitado a alguns idiomas.

| Categoria       | Direito           | Marcado por padrão        | Necessário para                                                                                                                          |
| --------------- | ----------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Conteúdo        | **Dicionários**   | Sim                       | Fazer push e pull dos dicionários                                                                                                        |
| Banco de dados  | **Tabelas**       | Não                       | Ler ou fazer push das tabelas do [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_database.md) |
| Banco de dados  | **Registros**     | Não                       | Ler ou escrever registros                                                                                                                |
| Desenvolvimento | **Feature flags** | **Leitura** e **Escrita** | Ler e fazer push das [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/feature_flags.md)                     |
| Insights        | **Análise**       | Não                       | Ler as análises, por exemplo com o [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)           |
| Configurações   | **Projeto**       | Sim                       | Fazer push da sua configuração                                                                                                           |

As categorias **Banco de dados**, **Desenvolvimento** e **Insights** seguem a barra lateral: se a seção estiver oculta nela, clique em **Ver mais opções** para exibir seus direitos. Os direitos já marcados em uma categoria oculta são listados abaixo do botão.

## Restringir os endereços IP

Esse limite é opcional: por padrão, uma chave funciona a partir de qualquer endereço. Para defini-lo, insira em **Endereços IP permitidos** um endereço IPv4 ou IPv6, ou um intervalo CIDR, por linha:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

Requisições de qualquer outro endereço são recusadas com o erro `ACCESS_KEY_IP_NOT_ALLOWED`, mesmo com um secret válido.

- Use-o para clientes com endereço de saída fixo, como um servidor de produção. A maioria dos runners de CI e das conexões domésticas muda de endereço.
- Se o seu servidor também tiver um endereço IPv6, adicione-o.
- Os endereços são definidos na criação da chave. Para alterá-los, crie uma nova chave.
- O servidor MCP hospedado chama o Studio a partir do próprio endereço, então uma chave restrita não funciona com ele.

## Quem pode usar uma chave

Uma chave age como o membro que a criou. Só esse membro pode ver o client secret, atualizá-la ou excluí-la. Os outros membros do projeto, inclusive os admins, veem o nome, os direitos e um secret mascarado.

## Atualizar uma chave

Clique em **Atualizar** na chave para gerar um novo client secret. O secret antigo e as sessões abertas com ele param de funcionar imediatamente, então atualize todos os lugares que o usam. O client ID não muda.

<StudioView page="projects#access-keys" highlight="refresh" />

## Excluir uma chave

Clique em **Excluir** na chave e mantenha o botão pressionado para confirmar. Isso não pode ser desfeito: as aplicações que a usam perdem o acesso ao Studio.

## Perguntas frequentes

<FAQ>

<Question title="Por que o client secret está oculto por asteriscos?">

Outro membro criou a chave, ou você não tem acesso de escrita ao projeto. Só o criador de uma chave vê o secret completo. Crie sua própria chave.

</Question>
<Question title="Por que Criar chave de acesso está desativado?">

Você precisa de acesso de escrita ao projeto. Peça a um admin do projeto para alterar sua função em [Projetos > Membros](https://studio.intlayer.org/projects#members).

</Question>
<Question title="Por que intlayer push falha com um erro de permissão?">

A chave pode estar limitada a alguns idiomas, ou pertencer a um membro que está. Crie uma chave sem limite de idioma, a partir de uma conta com acesso a todos os idiomas.

</Question>
<Question title="Por que recebo ACCESS_KEY_IP_NOT_ALLOWED?">

A chave está limitada a alguns endereços IP e sua requisição vem de outro. Verifique o endereço de saída do seu servidor e crie uma chave que o permita.

</Question>
<Question title="Meu secret vazou. O que devo fazer?">

Atualize a chave, ou exclua-a se nada mais a usar, e depois atualize suas variáveis de ambiente.

</Question>

</FAQ>

## Links úteis

- [Onde encontrar tudo no Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/navigation.md)
- [Membros e funções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/login.md)
- [Configuração de autenticação](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md#configuracao-de-autenticacao)
