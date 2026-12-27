---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Intlayer Studio | Traduções, bancos de dados e análises"
description: "Gerencie traduções e bancos de dados e acompanhe as estatísticas dos seus projetos no Intlayer Studio."
keywords:
  - Intlayer Studio
  - CMS
  - Editor Visual
  - Internacionalização
  - Documentação
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - studio
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
history:
  - version: 9.0.0
    date: 2026-07-08
    changes: "Seção «Sincronização ao vivo» movida para sua própria página (live-sync.md), mantendo aqui uma breve introdução com link. Adicionada seção de Auto-hospedagem: bootstrap Docker Compose, inventário de serviços, configuração SDK, recursos opcionais e notas de atualização"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Adiciona documentação sobre live sync"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Substitui o campo `hotReload` por `liveSync`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Intlayer Studio

<iframe title="Editor Visual + Studio para sua Aplicação Web: Intlayer Explicado" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Edite traduções no CMS multilíngue do [Intlayer Studio](https://studio.intlayer.org), gerencie registros do banco de dados e acompanhe as visitas ao seu site.

![Interface do Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp)

## Índice

<TOC/>

## Como se orientar no Studio

| Guia                                                                                                    | Conteúdo                                                                |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [Navegação](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/navigation.md)         | Qual URL abrir para cada tarefa                                         |
| [Chaves de acesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/access_keys.md) | Criar, renovar e excluir um client ID e um client secret                |
| [Membros e funções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/members.md)    | Convidar a equipe, escolher funções, limitar o acesso                   |
| [Projetos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/projects.md)            | Configuração, ambientes, repositório Git, configurações de IA, exclusão |
| [Conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/content.md)             | Dicionários, traduções, editor visual, tags, imagens                    |
| [Organização](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/organization.md)     | Plano, faturas, créditos de IA, SSO, exclusão                           |
| [Conta](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/account.md)                | Senha, 2FA, passkeys, exclusão da conta                                 |

<StudioView page="overview" />

## Controlar o Studio com um agente de IA

Você pode pedir a um agente de IA que faça seu trabalho no Studio em vez de navegar página por página. Dicionários, tags, feature flags, testes A/B e registros do banco de dados podem ser gerenciados de duas formas:

- **No Studio**: abra o assistente IA na barra superior. Ele mostra cada alteração antes e a aplica quando você aprova.
- **No seu editor de código**: conecte o [servidor MCP do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md) ao Claude Code, Cursor, VS Code ou outro cliente MCP. Seu agente de código também pode criar projetos, ambientes e chaves de acesso, e ler seu analytics.

Ambos são limitados às suas próprias permissões. Gerenciar membros, mudar de plano e excluir um projeto ou uma organização continuam no dashboard. O servidor MCP prepara os testes A/B como rascunhos: inicie-os pelo Studio. O assistente IA pode adicionar registros ao banco de dados, mas não editá-los nem excluí-los.

<StudioView page="assistant" />

## Entendendo os dicionários distantes

O Intlayer faz uma distinção entre dicionários 'locais' e 'distantes'.

- Um dicionário 'local' é um dicionário que é declarado no seu projeto Intlayer. Como o arquivo de declaração de um botão, ou sua barra de navegação. Externalizar seu conteúdo não faz sentido neste caso porque esse conteúdo não deve mudar com frequência.

- Um dicionário 'distante' é um dicionário que é gerenciado através do Intlayer Studio. Pode ser útil para permitir que sua equipe gerencie seu conteúdo diretamente no seu site, e também tem como objetivo usar recursos de testes A/B e otimização automática de SEO.

## Editor visual vs Studio

O editor [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) é uma ferramenta que permite gerenciar seu conteúdo em um editor visual para dicionários locais. Uma vez que uma alteração é feita, o conteúdo será substituído na base de código. Isso significa que a aplicação será reconstruída e a página será recarregada para exibir o novo conteúdo.

- [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)

Em contraste, o Intlayer Studio gerencia dicionários distantes em um editor visual. As alterações **não** tocam sua base de código e, com o [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md) ativado, o site as exibe automaticamente.

## Integração

Para mais detalhes sobre como instalar o pacote, veja a seção relevante abaixo:

### Integração com Next.js

Para integração com Next.js, consulte o [guia de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_15.md).

- [Next.js 15 i18n - Guia completo para traduzir seu aplicativo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_15.md)

### Integração com Create React App

Para integração com Create React App, consulte o [guia de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_create_react_app.md).

- [i18n no Create React App: guia completo de tradução](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_create_react_app.md)

### Integração com Vite + React

Para integração com Vite + React, consulte o [guia de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md).

- [Vite + React i18n - Guia completo para traduzir seu aplicativo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md)

## Instalar os pacotes do editor e de analytics

Para funcionar por completo, o Studio precisa de dois pacotes na sua aplicação:

- **`@intlayer/editor`** permite que o Studio abra sua aplicação no editor visual, para você editar o conteúdo diretamente nas suas páginas.
- **`@intlayer/analytics`** registra qual conteúdo e qual variante seus visitantes veem. Ele alimenta os relatórios de audiência e os testes A/B do Studio.

Ambos são dependências opcionais dos pacotes de framework (`react-intlayer`, `vue-intlayer`…), por isso muitas vezes já estão instalados. Instale-os explicitamente se o seu gerenciador de pacotes ignorar as dependências opcionais (`npm install --omit=optional`, por exemplo):

```bash packageManager="npm"
npm install @intlayer/editor @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/editor @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/editor @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/editor @intlayer/analytics
```

Em seguida, defina `editor.enabled` como `true` na sua configuração, como mostrado abaixo. O analytics começa sozinho assim que o pacote estiver instalado e `auth.clientId` estiver definido.

- [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md)
- [Testes A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md)

## Configuração

Execute o seguinte comando para fazer login no Intlayer Studio:

```bash packageManager="npm"
npx intlayer login
```

```bash packageManager="yarn"
yarn intlayer login
```

```bash packageManager="pnpm"
pnpm intlayer login
```

```bash packageManager="bun"
bun x intlayer login
```

Isso abrirá seu navegador padrão para concluir o processo de autenticação e receber as credenciais necessárias (Client ID e Client Secret) para usar os serviços do Intlayer.

No seu arquivo de configuração do Intlayer, você pode personalizar as configurações do Studio:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... outras configurações
  auth: {
    /**
     * Obrigatório
     *
     * A URL da aplicação.
     * Esta é a URL alvo do editor visual.
     */
    applicationURL: process.env.INTLAYER_APPLICATION_URL,

    /**
     * Obrigatório
     *
     * Client ID e client secret são necessários para ativar o editor.
     * Eles permitem identificar o usuário que está editando o conteúdo.
     * Podem ser obtidos criando um novo cliente no Intlayer Studio - Projetos (https://studio.intlayer.org/projects).
     * clientId: process.env.INTLAYER_CLIENT_ID,
     * clientSecret: process.env.INTLAYER_CLIENT_SECRET,
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    /**
     * Obrigatório para editar sua aplicação a partir do Studio
     *
     * Permite que o editor visual do Studio interaja com sua aplicação.
     * Padrão: `false`.
     */
    enabled: true,
  },
  studio: {
    /**
     * Opcional
     *
     * No caso de estar a hospedar o Intlayer Studio por conta própria, pode definir a URL do Studio.
     *
     * A URL do Intlayer Studio.
     * Por padrão, está definida para https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL,

    /**
     * Opcional
     *
     * No caso de estar a hospedar o Intlayer Studio por conta própria, pode definir a URL do backend.
     *
     * A URL do backend.
     * Por padrão, está definida para https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
};

export default config;
```

> Se não tiver um client ID e client secret, pode obtê-los criando um novo cliente no [Intlayer Studio - Projects](https://studio.intlayer.org/projects).

<StudioView page="projects#access-keys" highlight="create" />

> Para ver todos os parâmetros disponíveis, consulte a [documentação de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md).

- [documentação de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)

## Usando o Studio

### Enviar a sua configuração

Para configurar o Intlayer Studio, pode usar os comandos do [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md).

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="bun"
bun x intlayer config push
```

> Se usar variáveis de ambiente no seu ficheiro de configuração `intlayer.config.ts`, pode especificar o ambiente desejado usando o argumento `--env`:

```bash packageManager="npm"
npx intlayer config push --env production
```

```bash packageManager="yarn"
yarn intlayer config push --env production
```

```bash packageManager="pnpm"
pnpm intlayer config push --env production
```

```bash packageManager="bun"
bun x intlayer config push --env production
```

Este comando envia a sua configuração para o Intlayer Studio.

### Enviar um dicionário

Para transformar os seus dicionários de localidade num dicionário remoto, pode usar os comandos do [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md).

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key
```

> Se usar variáveis de ambiente no seu ficheiro de configuração `intlayer.config.ts`, pode especificar o ambiente desejado usando o argumento `--env`:

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key --env production
```

Este comando envia os seus dicionários de conteúdo iniciais, tornando-os disponíveis para obtenção e edição assíncronas através da plataforma Intlayer.

### Editar o dicionário

Depois, poderá ver e gerir o seu dicionário no [Intlayer Studio](https://studio.intlayer.org/dictionary).

<StudioView page="dictionary" />

## Acesso programático com o SDK `@intlayer/api`

Além da CLI e do editor visual, o Intlayer oferece um SDK tipado no pacote [`@intlayer/api`](https://www.npmjs.com/package/@intlayer/api). Ele permite tratar o Studio como um **banco de dados de conteúdo headless**: você pode buscar projetos, buscar dicionários e enviá-los ou atualizá-los diretamente a partir da sua própria aplicação, scripts ou pipeline de CI.

O SDK cuida da autenticação para você. Desde que seu `clientId` e `clientSecret` estejam disponíveis (na sua configuração do Intlayer ou no ambiente), ele obtém e renova automaticamente um token de acesso OAuth2 e assina cada requisição.

### Instalação

```bash packageManager="npm"
npm install @intlayer/api
```

```bash packageManager="yarn"
yarn add @intlayer/api
```

```bash packageManager="pnpm"
pnpm add @intlayer/api
```

```bash packageManager="bun"
bun add @intlayer/api
```

### Como funciona: autenticador + endpoints

O SDK é dividido em **duas importações separadas** propositalmente, para manter seu bundle pequeno:

1. `createIntlayerCMS`: cria um **autenticador** leve. Ele apenas contém as credenciais e o token de acesso gerenciado; não sabe nada sobre nenhum domínio específico.
2. `dictionaryEndpoint`, `projectEndpoint`, …, **vinculadores de endpoint** por domínio, cada um importado de seu próprio subcaminho (`@intlayer/api/dictionary`, `@intlayer/api/project`, …). Você passa o autenticador para o endpoint que precisa.

Como cada endpoint é importado separadamente, seu bundle inclui apenas os domínios que você realmente usa, importar `dictionaryEndpoint` nunca puxa o cliente de projeto, IA ou qualquer outro domínio.

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

// A configuração é opcional: quando omitida, as credenciais são lidas de
// `@intlayer/config/built`, que resolve as variáveis de ambiente
// INTLAYER_CLIENT_ID e INTLAYER_CLIENT_SECRET.
export const cmsAuthenticator = createIntlayerCMS();
```

> [!WARNING]
> As credenciais do Studio (`clientId` / `clientSecret`) concedem **acesso de escrita** ao seu conteúdo. Sempre crie o autenticador apenas no **lado do servidor** (server actions, route handlers, scripts, CI). Nunca importe para código do lado do cliente ou exponha suas credenciais ao navegador.

Se preferir não depender da configuração em tempo de build, passe as credenciais explicitamente:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

export const cmsAuthenticator = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    // Opcional, para backends auto-hospedados:
    // backendURL: process.env.INTLAYER_BACKEND_URL,
  },
});
```

> Obtenha suas credenciais criando uma nova chave de acesso no [Intlayer Studio - Projects](https://studio.intlayer.org/projects).

### Buscar projetos

```typescript fileName="projects.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { projectEndpoint } from "@intlayer/api/project";

const cmsAuthenticator = createIntlayerCMS();

// Listar os projetos acessíveis com suas credenciais
const { data: projects } =
  await projectEndpoint(cmsAuthenticator).getProjects();

// Ler os insights de localização agregados do projeto selecionado
const { data: insights } =
  await projectEndpoint(cmsAuthenticator).getProjectInsights();
```

### Buscar dicionários

```typescript fileName="read-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Listar todos os dicionários remotos do projeto
const { data: dictionaries } =
  await dictionaryEndpoint(cmsAuthenticator).getDictionaries();

// Ou obter um único dicionário pela chave
const { data: dictionary } = await dictionaryEndpoint(
  cmsAuthenticator
).getDictionary("my-first-dictionary-key");
```

### Enviar e atualizar dicionários

Use o Studio como um banco de dados para gravar conteúdo:

```typescript fileName="write-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Criar um novo dicionário
await dictionaryEndpoint(cmsAuthenticator).addDictionary({
  key: "my-first-dictionary-key",
  content: { title: "Hello world" },
});

// Fazer upsert de um lote de dicionários (criá-los ou atualizá-los em uma única chamada)
await dictionaryEndpoint(cmsAuthenticator).pushDictionaries([
  { key: "home", content: { title: "Home" } },
  { key: "about", content: { title: "About" } },
]);

// Atualizar um dicionário existente
await dictionaryEndpoint(cmsAuthenticator).updateDictionary({
  id: "<dictionary-id>",
  key: "home",
  content: { title: "Updated title" },
});
```

> Dica: reutilize o endpoint vinculado para evitar repetição:
>
> ```typescript codeFormat="typescript"
> const dictionary = dictionaryEndpoint(cmsAuthenticator);
> await dictionary.pushDictionaries([myDictionary]);
> const { data } = await dictionary.getDictionaries();
> ```

### Extraindo um único método

Cada método de endpoint já está autenticado e é independente (gerencia seu próprio token), então você pode extrair um e passá-lo adiante, por exemplo, para injetá-lo como dependência:

```typescript fileName="push.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const dictionary = dictionaryEndpoint(createIntlayerCMS());

// Já autenticado, renova o token automaticamente a cada chamada
export const pushDictionaries = dictionary.pushDictionaries;

// Uso
await pushDictionaries([{ key: "home", content: { title: "Home" } }]);
```

## Live Content

O Live Content permite que seu aplicativo reflita as alterações de conteúdo do Studio em tempo de execução, sem necessidade de reconstrução ou reimplantação. Quando habilitado, as atualizações são transmitidas para um servidor Live Content que atualiza os dicionários que seu aplicativo lê.

Para o guia de configuração completo (configuração, iniciando o servidor Live Content, fluxo de trabalho de desenvolvimento local e restrições), consulte a [documentação do Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md).

- [documentação do Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md)

## Auto-hospedagem

O Intlayer pode ser executado inteiramente em sua própria infraestrutura. Este comando prepara a stack Docker Compose (dashboard, API, banco de dados e armazenamento de objetos), com os emails enviados pela sua chave Resend ou por um relay SMTP:

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Para o guia de configuração completo, referência de variáveis de ambiente, instruções de atualização e procedimentos de backup/restauração, consulte o [Guia de Auto-hospedagem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md).

- [Guia de Auto-hospedagem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)

## Depuração

Se encontrar problemas com o Studio, verifique o seguinte:

- A aplicação está em execução.

- A configuração [`auth`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md#auth-configuration) está corretamente definida no seu arquivo de configuração do Intlayer.
  - Campos obrigatórios:
    - `auth.applicationURL` corresponde ao URL da sua aplicação.
    - O URL do Studio (`studio.url`), se você hospeda o Studio por conta própria.

- Certifique-se de que a configuração do projeto foi enviada para o Intlayer Studio.

- O pacote `@intlayer/editor` está instalado na sua aplicação e `editor.enabled` é `true`.

- O editor visual usa um iframe para exibir seu website. Certifique-se de que a Política de Segurança de Conteúdo (CSP) do seu website permite o URL do Studio como `frame-ancestors` ('https://studio.intlayer.org' por padrão). Verifique o console do editor para qualquer erro.

## Perguntas Frequentes

<FAQ>

<Question title="Qual é a diferença entre o Intlayer Studio e o editor visual?">

O [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) edita dicionários locais e grava as alterações na sua base de código: a aplicação é recompilada e a alteração passa pela revisão e pelo deploy de sempre. O Studio edita dicionários remotos: sua base de código não é tocada e, com o Live Content ativado, o site em execução incorpora a alteração sem deploy. As equipes costumam usar ambos: o editor para o conteúdo dos desenvolvedores e o Studio para o conteúdo que o marketing muda toda semana.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)

</Question>
<Question title="Quanto a i18n adiciona ao tamanho do bundle?">

Muito menos do que uma configuração baseada em namespaces, porque uma página nunca baixa um catálogo que não renderiza. O markup renderizado no servidor resolve seu conteúdo no próprio servidor, e o compilador em tempo de build substitui as chamadas `useIntlayer` pelas entradas exatas que o componente utiliza, descartando chaves e idiomas não utilizados. Os [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md) dividem o restante por locale. Comparado às alternativas habituais, o Intlayer reduz o tamanho do bundle e da página em até 50%. Consulte [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md) e o [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md).

- [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md)
- [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md)

</Question>
<Question title="Posso migrar do i18next, next-intl ou react-i18next sem reescrever meus componentes?">

Sim, e existem dois caminhos. Você pode migrar o conteúdo progressivamente com o [guia de migração do i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md) ou o [guia de migração do next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-intl_to_intlayer.md). Ou você pode manter sua API atual integralmente: os [adaptadores de compatibilidade (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md) expõem exatamente a mesma interface de `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` e `Lingui`, porém alimentados pelos dicionários do Intlayer, permitindo que apenas os imports mudem enquanto o código dos componentes permanece idêntico.

- [guia de migração do i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md)
- [guia de migração do next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-intl_to_intlayer.md)
- [adaptadores de compatibilidade (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)

</Question>
<Question title="Posso manter meus arquivos de tradução JSON existentes?">

Sim. O [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md) mantém seus arquivos `/messages/{locale}/{namespace}.json` como fonte de verdade e gera dicionários Intlayer a partir deles, em ambas as direções. O [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-po.md) faz o mesmo para catálogos gettext, e os [arquivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md) permitem dividir o conteúdo por idioma em vez de agrupar todos os locales em um único arquivo.

- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md)
- [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-po.md)
- [arquivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md)

</Question>
<Question title="Preciso mover meu conteúdo chave por chave?">

Não. Execute `npx intlayer extract` e o Intlayer lê seus arquivos fonte, extrai as strings voltadas para o usuário e escreve um arquivo `.content` ao lado de cada um, para que você revise um diff em vez de copiar strings para um catálogo uma a uma. Consulte o [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md)

Para um fluxo de trabalho totalmente automatizado, o [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) faz o mesmo em tempo de build em código JSX, TSX, Vue e Svelte, gerando os dicionários a cada alteração para que não haja necessidade de manter chaves manualmente. Como opera por análise estática, strings criadas exclusivamente em tempo de execução ficam fora de alcance, necessitando de algumas anotações para diferenciar texto do usuário de lógica interna da aplicação.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)

</Question>
<Question title="Quais ferramentas de editor e agentes de IA estão disponíveis?">

Cinco ferramentas, todas opcionais:

- **[Extensão VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)**: navegue de uma chave `useIntlayer` diretamente para o arquivo de conteúdo que a declara, extraia conteúdo de um componente e execute build, fill, test, push e pull pela paleta de comandos ou pela aba dedicada do Intlayer.
- **[Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)**: a mesma inteligência em qualquer editor compatível com LSP, com ir para definição, localizar referências, pré-visualizações de valores traduzidos ao passar o mouse, autocompletar e alertas para chaves não declaradas. Também resolve chamadas de `i18next`, `react-i18next`, `next-intl` e `use-intl`, facilitando a migração.
- **[Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)**: expõe a documentação e a CLI do Intlayer para Cursor, VS Code, Claude Desktop, Claude Code e ChatGPT, permitindo que os assistentes respondam com base na documentação atualizada e executem comandos como `intlayer fill`.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)**: habilidades focadas como `intlayer-config`, `intlayer-cli` e `intlayer-content`, além de uma por framework, ensinando ao agente suas regras de roteamento e tipos de nós.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/eslint.md)**: a regra `no-raw-text` identifica strings hardcoded, com regras adicionais para chaves estáticas e conteúdo não utilizado.

</Question>
<Question title="Qual conteúdo deve ser movido para o Studio?">

Conteúdos que mudam com frequência e não dependem do ciclo de lançamento do código: textos de landing pages, termos de preços, avisos promocionais, tudo o que o time de marketing gerencia. Textos estruturais da interface, como rótulos de botões e mensagens de validação de formulários, funcionam melhor como dicionários locais mantidos no repositório junto aos componentes que os utilizam.

</Question>
<Question title="O que acontece se o Studio estiver inacessível?">

A aplicação recorre automaticamente à declaração local do dicionário compilada no build. Assim, uma falha de conexão ou indisponibilidade temporária degrada graciosamente para o conteúdo embutido na aplicação em vez de renderizar uma página em branco. Por essa razão, manter uma declaração local de fallback para todo dicionário remoto é uma excelente prática.

</Question>
<Question title="Posso auto-hospedar o Studio?">

Sim. O Studio pode rodar integralmente na sua própria infraestrutura com Docker Compose, sendo a solução ideal quando os dados não podem sair da sua rede corporativa. Consulte o [guia de auto-hospedagem do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md).

- [guia de auto-hospedagem do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)

</Question>
<Question title="Editores de conteúdo precisam de um desenvolvedor para publicar alterações?">

Não, essa é a razão dos dicionários remotos: um editor altera o texto no Studio e, com o [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/live.md) ativado, o site em execução reflete a mudança sem esperar por um build.

- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/live.md)

</Question>
<Question title="Posso automatizar o Studio via scripts em vez de usar a interface web?">

Sim. O SDK `@intlayer/api` expõe os mesmos endpoints que a interface web utiliza, permitindo listar projetos, inspecionar dicionários e enviar atualizações através de scripts ou esteiras de CI/CD.

</Question>
<Question title="O Studio oferece suporte a testes A/B em traduções?">

Sim. Dicionários remotos suportam [variantes de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/variants.md), e o módulo de [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md) reporta métricas de exposição de cada variante, permitindo testar empiricamente qual redação converte melhor.

- [variantes de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/variants.md)
- [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md)

</Question>
<Question title="O Studio é gratuito?">

A biblioteca Intlayer, a CLI, o compilador e o editor visual são gratuitos e de código aberto sob a licença Apache 2.0. O Studio em nuvem hospedado é um serviço pago opcional que também pode ser [auto hospedado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md) sem custo de licença.

- [auto hospedado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)

</Question>

</FAQ>
