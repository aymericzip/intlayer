---
createdAt: 2026-07-08
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Analytics: exposição de conteúdo e testes A/B"
description: Descubra como o @intlayer/analytics rastreia visualizações de página/idioma e exposição de conteúdo, e como usá-lo para executar testes A/B em seu conteúdo do Intlayer.
keywords:
  - Analytics
  - Teste A/B
  - Audiência
  - Internacionalização
  - Documentação
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "Usuários com sessão iniciada e seus atributos com `identify()`, filtros por idioma, identidade e atributo no Studio, visitas da equipe excluídas dos relatórios, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` substitui `useConversion()` e `useExperiment()`: os experimentos vêm das flags, os objetivos são atribuídos automaticamente. Exportações de Analytics movidas para o ponto de entrada `/analytics` (ex.: `react-intlayer/analytics`) e removidas da raiz do pacote"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Ativar os analytics por predefinição quando `@intlayer/analytics` está instalado"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, pacote @intlayer/analytics, rastreamento a nível de provider/node, testes A/B, dashboard"
author: aymericzip
---

# Documentação do Intlayer Analytics

O `@intlayer/analytics` é um pacote complementar opcional que informa **qual conteúdo é realmente exibido** aos seus visitantes (qual página, em qual idioma (locale) e qual trecho específico de conteúdo traduzido) para que você possa entender seu público e executar **testes A/B em conteúdos**.

## Índice

<TOC/>

## O que ele rastreia

O `@intlayer/analytics` agrupa três tipos de eventos anônimos:

| Evento             | Onde é capturado                        | O que ele te diz                                                                                                                 |
| ------------------ | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | Nível do Provider (`IntlayerProvider`)  | Qual página e idioma uma sessão visualizou, no carregamento inicial, mudança de rota ou mudança de idioma.                       |
| `content_exposure` | Nível do Node (`useIntlayer` / plugins) | Qual chave de dicionário / caminho de chave foi realmente resolvido e exibido, e, se parte de um experimento, qual **variante**. |
| `conversion`       | Onde você chamar `track()`              | Um objetivo atingido (cadastro, clique, compra…), contado também para o braço de cada experimento em andamento.                  |

Os eventos são coletados na memória e enviados como uma **única solicitação em lote (batch request) aproximadamente a cada 20 segundos**, nunca a cada toque de tecla ou renderização, portanto, a análise nunca afeta o tempo de primeira renderização. Um objetivo `track()` é a exceção: é enviado de imediato.

## Como ele potencializa testes A/B em conteúdo

Os [experimentos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md) decidem qual valor de uma flag, e portanto qual [variante](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/variants.md) do seu conteúdo, cada visitante recebe. O Analytics fecha o ciclo sem código extra:

1. Cada visualização de página registra o braço de cada experimento de que o visitante participa.
2. Cada visitante que atinge um objetivo de `track()` conta uma vez para esses braços, qualquer que seja a página.
3. A página do experimento no dashboard compara os braços e diz quando um deles vence.

- [Testes A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md)

## Por que usar o Intlayer Analytics em vez do Google Analytics?

O Google Analytics conta o tráfego. O Intlayer Analytics também mostra qual conteúdo e qual tradução cada visitante viu, na mesma plataforma em que você edita esse conteúdo.

<AccordionGroup>
<Accordion header="Leveza">

O cliente pesa **cerca de 4 KB com gzip**, é carregado em lazy a partir do seu próprio bundle e envia **uma única requisição agrupada a cada ~20 segundos**. O Google Analytics carrega o `gtag.js` de um domínio de terceiros: cerca de 150 KB comprimidos, 450 KB de JavaScript para fazer parse (medido em dezembro de 2026).

</Accordion>
<Accordion header="Plataforma all-in-one">

Conteúdo, traduções, variantes, testes A/B, conversões e analytics ficam em **um único dashboard e uma única API**. O Google Analytics não tem testes A/B desde o encerramento do Google Optimize em setembro de 2023, então você precisa de uma segunda ferramenta e do código que liga as duas.

</Accordion>
<Accordion header="Pensado para apps multilíngues">

O Intlayer registra **o locale que seu app realmente serviu**, enquanto a dimensão Idioma do Google Analytics reflete a configuração do navegador. Locale e país são relatórios separados, já que nem todos os falantes de francês moram na França. Cada exposição indica a chave do dicionário, o locale e a variante exibidos, assim você vê qual tradução performa.

</Accordion>
<Accordion header="Privacidade">

**Sem cookies**, enquanto o Google Analytics define cookies `_ga` que duram dois anos. O ID de sessão é por aba e rotativo; o backend armazena apenas o hash SHA-256 dele e nunca o endereço IP. As estatísticas diárias guardam apenas o país, enquanto a visão ao vivo guarda também a cidade e coordenadas arredondadas a cerca de 1 km, por uma hora. Nada é compartilhado com o Google, e você pode fazer [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md) do backend para manter os dados na sua própria infraestrutura. Os rollouts de flags e os experimentos adicionam um único cookie anônimo, `INTLAYER_VISITOR`, que mantém cada visitante no mesmo braço. A opção [`crossDomain`](#visitas-entre-subdominios), desativada por padrão, adiciona o cookie `INTLAYER_SESSION`.

</Accordion>
<Accordion header="Plug and play">

Sem tag de script, sem tag manager, sem código de eventos. Instale o `@intlayer/analytics`: o provider do Intlayer que você já monta registra visualizações de página, trocas de locale e exposições de conteúdo, com as suas configurações `auth` e `studio` existentes.

</Accordion>
<Accordion header="Histórico de longo prazo">

Os totais diários de visualizações de página, exposições de conteúdo e conversões **nunca expiram**, para você comparar ano a ano. Os usuários ativos cobrem os últimos 400 dias. Nas propriedades padrão do Google Analytics 4, os dados no nível de evento usados nas explorações ficam guardados por no máximo 14 meses.

</Accordion>
<Accordion header="Agentes de IA">

Com uma chave de acesso, o [servidor MCP do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md) dá ao seu agente de IA tanto o analytics quanto os dicionários. Ele pode identificar o locale com pior desempenho, reescrever a tradução ou a call to action e depois ler os resultados do teste A/B.

</Accordion>
</AccordionGroup>

## Instalação

`@intlayer/analytics` é uma **dependência opcional** de todos os pacotes de framework (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), pelo que a maioria dos projetos já a tem. Instale-a explicitamente se a sua configuração ignorar dependências opcionais (`npm install --no-optional`, instalações com `NODE_ENV=production` de alguns gerenciadores de pacotes, …):

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

Instalar o pacote liga os analytics, depois de definido o `auth.clientId`: `analytics.enabled` é `true` por predefinição e o `@intlayer/config` resolve-o para `false` sempre que o pacote não for encontrado no seu projeto. Se você não instalá-lo, todos os pontos de integração se resolvem como uma operação nula (no-op), veja [Custo zero quando não instalado](#custo-zero-quando-nao-instalado) abaixo.

## Configuração

Os analytics não precisam de configuração para arrancar: estão **ativados por predefinição** e **reutilizam os blocos de configuração `auth` e `studio` existentes** para o endpoint e a chave de projeto.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Apenas os domínios do projeto podem enviar eventos
    clientId: "your-client-id", // Também usado como chave de projeto de análises
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Também usado como endpoint de ingestão de análises
  },
};

export default config;
```

- `auth.backendURL`: a URL base para a qual os eventos de analytics são enviados (`POST {backendURL}/api/public/events`).
- `auth.clientId`: a chave **pública** do projeto. Identifica o projeto quando o SDK pede um token de ingestão e atua como **chave de ativação**: os analytics permanecem totalmente desativados (e removidos pelo tree-shaking, veja abaixo) até que o `clientId` seja configurado.
- `auth.clientSecret`: **nunca é usado pelos analytics nem enviado ao navegador.** É uma credencial apenas de servidor.

A chave de acesso não precisa de nenhuma permissão específica para enviar eventos. A permissão `analytics:read` cobre apenas a leitura dos relatórios, por exemplo a partir do servidor MCP.

`auth.applicationURL` é obrigatório e enviado ao projeto com `npx intlayer config push`. Apenas os eventos enviados do seu domínio e subdomínios, ou [dos outros domínios do projeto](#sites-em-varios-dominios), são registrados. Com `https://example.com`, `www.example.com` e `fr.example.com` são aceitos. Eventos de `localhost`, de deployments de preview em outro domínio e requisições sem o cabeçalho `Origin`, como as de apps nativos, são ignorados. Se o app estiver em outro domínio em staging, crie um [ambiente](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/projects.md#use-environments) e envie a URL dele com `npx intlayer config push --env staging`. Os eventos dele passam a ser aceitos e contam nos mesmos relatórios.

Use um projeto por app: os relatórios de um projeto descrevem então um único público, e suas flags e chaves de acesso afetam apenas esse app. Os projetos podem [compartilhar dicionários](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md#projectids-string), então vários apps podem usar o mesmo conteúdo.

Se a chave de acesso for recusada, o SDK registra um erro no console do navegador. Ou a chave não existe (verifique `auth.clientId`), ou a página não está em um [domínio do projeto](#sites-em-varios-dominios).

Se você hospeda o Intlayer por conta própria (self-host), a análise aponta automaticamente para a sua própria instância, já que compartilha o `auth.backendURL`.

### Como desativar

O bloco opcional `analytics` ajusta, ou desliga, a recolha:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // Predefinição: true, retira toda a integração do bundle
    flushInterval: 20_000, // Milissegundos entre dois envios em lote
    sampleRate: 1, // Fração de sessões a registar, de 0 (nenhuma) a 1 (todas)
  },
};

export default config;
```

Desinstalar `@intlayer/analytics` tem o mesmo efeito que `enabled: false`. Consulte a [referência de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md#configuracao-de-analytics) para a lista completa de campos.

- [referência de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md#configuracao-de-analytics)

## Uso

### Rastreamento automático a nível de provider

Nenhuma alteração de código é necessária. Assim que o `@intlayer/analytics` estiver instalado e `auth.clientId` configurado, o `IntlayerProvider` automaticamente:

- inicializa o client de analytics na montagem (mount),
- registra um `page_view` no carregamento inicial,
- registra um `page_view` a cada mudança de rota ou de locale,
- inicia o ciclo de limpeza (flush loop) de ~20s e limpa quaisquer eventos restantes na desmontagem / fechamento da aba (via `fetch(..., { keepalive: true })`, com fallback para `navigator.sendBeacon`).

O ponto de entrada varia conforme o framework, mas em todos os casos é o mesmo que você já usa para configurar o Intlayer, então não há nada mais a adicionar:

<Tabs group="framework">
  <Tab label="React" value="react">

    O `IntlayerProvider` monta o provider de analytics internamente.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    O `next-intlayer` reexporta o `IntlayerProvider` do React, então o analytics é conectado da mesma forma.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    O plugin `intlayer` registra os hooks de analytics no ciclo de vida do componente raiz.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Com o Nuxt, o `nuxt-intlayer` instala o plugin por você: não há nada a fazer.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` inicia o analytics a partir do componente que configura o Intlayer.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Mantém o locale sincronizado ao navegar entre locales
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    O `IntlayerProvider` monta o provider de analytics internamente.

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    O `IntlayerProvider` monta o provider de analytics de forma lazy, para que esse chunk fique fora do caminho crítico.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()` já inclui `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > Use `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) isoladamente apenas se você gerenciar os providers individualmente.

  </Tab>
</Tabs>

### Rastreamento automático a nível de node (nó)

Toda vez que o `useIntlayer` resolve um trecho de conteúdo para exibição, o interpretador reporta um evento `content_exposure` para a exata combinação de `dictionaryKey` + caminho da chave + idioma, novamente, nenhuma alteração de código é necessária. Cada nó é contado uma vez por visualização de página: uma lista renderizada 50 vezes envia um evento, não 50.

### Rastrear objetivos

Chame `track()` onde um visitante atinge um objetivo: um cadastro, um clique em um call to action, uma compra. `useTracker()` tem a mesma assinatura em cada um destes pacotes de framework:

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

Passe um valor para somá-lo por objetivo, como a receita: `track("purchase", { value: 49 })`.

Cada objetivo aparece na seção **Sinais** da página Analytics. Se o visitante participa de um [experimento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md), o objetivo também é contado para o braço que ele recebeu: não há nada a passar.

- [Testes A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md)

### Usuários com sessão iniciada

`identify()` informa ao Intlayer qual usuário está visitando seu app, com o JWT que seu app já fornece a ele. Um usuário passa então a contar uma vez por dia, mesmo em vários dispositivos. Você também pode descrever o usuário, para comparar grupos nos relatórios.

Declare quem assina os tokens e execute `npx intlayer config push`. Pule esta etapa se você já definiu `database.auth.jwt` para o [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_database.md): o analytics usa os mesmos emissores por padrão.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

Chame `identify()` quando um usuário entrar, e `identify(null)` quando ele sair:

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // Sua biblioteca de autenticação

  const token: string = getToken(); // O JWT do usuário

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // Opcional: o que você sabe sobre o usuário
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()` retorna `identify` no pacote de cada framework. Chame-o novamente quando sua biblioteca de autenticação renovar o token, como faz o efeito acima. Com um token expirado, os próximos eventos são contados sem usuário.

- O servidor do Intlayer verifica a assinatura do token. Um token recusado não bloqueia nada: a visita é contada como anônima.
- `session` aceita qualquer atributo que seu app conheça, como `plan` ou `company_size`. Nenhum é obrigatório: omita os que você não tem, mesmo que só para alguns usuários.
- São mantidos no máximo 20 atributos, 2 KB no total. Um nome começa com uma letra e contém letras, dígitos, `_` ou `-`. Os valores são textos, números ou booleanos. Nomes e valores têm no máximo 64 caracteres. Os demais são ignorados.
- O servidor transforma `age` em uma faixa, como `25-34`, e não guarda a idade exata.
- Um `company_size` enviado como número também vira uma faixa, como `11-50`. Informe `country` como código ISO, como `FR`: o Studio mostra o nome do país.
- Os atributos aparecem na audiência, em **Utilizadores com sessão iniciada**, na seção **Comparar** dos [funis](#funis) e nos [filtros](#filtrar-os-visitantes).
- Eles se aplicam apenas às novas visitas. As estatísticas anteriores não mudam.

> Nunca envie um atributo que identifique uma pessoa, como um email ou um nome. Idade e gênero são dados pessoais: informe seus visitantes de que você os coleta.

### Sua equipe

As visitas dos membros do seu projeto têm o perfil `team`, que os relatórios excluem a menos que você o selecione. Elas também são excluídas dos resultados dos experimentos. Uma visita pertence à equipe em qualquer um destes casos:

- **Mesmo dispositivo do Studio**: um membro abriu o Studio com a mesma rede e o mesmo navegador nos últimos 30 dias.
- **Mesmo email**: o JWT passado a `identify()` contém o email de um membro, com o claim `email_verified` definido como `true`.

Um membro que visita seu site de uma rede em que nunca abriu o Studio é contado como visitante. Por outro lado, um visitante que compartilha a rede e a versão exata do navegador de um membro, por exemplo no mesmo escritório, é tomado pela equipe. Ative `deviceSignature` para distingui-los:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // Padrão: false
  },
};

export default config;
```

O SDK passa então a comparar também o tamanho da tela, o número de núcleos do processador, a plataforma, os pontos de toque, o fuso horário e os idiomas do dispositivo. O relatório passa também a contar os tamanhos de tela dos visitantes e a distinguir iPads de Macs.

> Ler essas características é uma forma de fingerprinting, que exige o consentimento do visitante na União Europeia. O SDK não as lê enquanto a opção `isCookieEnabled` do provider do Intlayer for `false`. Essa opção é `true` por padrão: se seu site tem um banner de consentimento, passe `false` até o visitante aceitar.

## Sites em vários domínios

Um app pode servir seus idiomas a partir de subdomínios (`fr.example.com`) ou de outros domínios (`example.cn`). Use a mesma chave de acesso em todos: as visitas contam então nos mesmos relatórios.

- Os **subdomínios** de `auth.applicationURL` são sempre aceitos.
- Os **domínios dos locales**, definidos em [`routing.domains`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md#configuracao-de-roteamento), também são aceitos.
- **Qualquer outro domínio**, como um mirror do seu site, vai em `auth.applicationURL`, que aceita uma lista. O Studio e o editor visual abrem a primeira URL por padrão. Mude para outra na barra superior.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

Execute `npx intlayer config push` depois de alterar esses domínios: o backend os lê do projeto. Cada domínio também aceita seus subdomínios. As visitas de qualquer outro domínio são recusadas, mesmo com a sua chave de acesso.

Para ler as visitas de um único domínio, [filtre os relatórios](#filtrar-os-visitantes) por domínio. O domínio é registrado somente nas novas visitas.

## Visitas entre subdomínios

Por padrão, um visitante que passa de `example.com` para `app.example.com` inicia uma nova visita. Ative `crossDomain` na configuração de cada aplicação para manter o mesmo identificador de visita:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // Padrão: false
  },
};

export default config;
```

O SDK guarda o identificador de visita no cookie `INTLAYER_SESSION`, no domínio mais amplo que o navegador aceita, portanto não há domínio a preencher. O cookie é eliminado após 30 minutos sem visualização de página nem objetivo. As abas abertas no site contam então como uma única visita.

- Domínios diferentes (`example.com` e `example.app`) mantêm visitas separadas.
- Os relatórios e os funis continuam a ler um projeto de cada vez.

> Este cookie pode exigir o consentimento do visitante, sobretudo na União Europeia. O SDK não o escreve, e elimina-o, enquanto a opção `isCookieEnabled` do provider do Intlayer for `false`.

## Privacidade e desempenho

- **Anônimo por design (Anonymous by design)**: as sessões são identificadas por um id rotativo; o backend apenas armazena um **hash SHA-256** desse id, nunca o id bruto, nunca um endereço IP.
- **Usuários com sessão iniciada**: com [`identify()`](#usuarios-com-sessao-iniciada), os dados passam a ser pseudônimos. O backend armazena um hash com chave do id do usuário, diferente em cada projeto, e os atributos de `session`. Ele nunca armazena o token nem o email. Mencione isso na sua política de privacidade.
- **Dispositivos da equipe**: apenas os dispositivos dos membros que abrem o Studio são armazenados, como hashes com chave, por 30 dias. O hash de um visitante é comparado com eles e depois descartado.
- **Experimentos**: o id `INTLAYER_VISITOR` só é enviado com as exposições e os objetivos dos experimentos, para que cada visitante conte uma única vez.
- **Visitas**: para calcular os [funis](#funis), as páginas e os objetivos de cada sessão são guardados em ordem por 91 dias, com o id de sessão em hash, o locale e o código de país.
- **Localização**: as estatísticas diárias e as visitas guardam apenas um código de país. A visão ao vivo guarda também a cidade e coordenadas arredondadas a cerca de 1 km, por uma hora. Ambos vêm dos cabeçalhos de geolocalização do CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). Se esses cabeçalhos não tiverem coordenadas, o backend procura o IP numa base de dados local e depois o descarta (`GEOIP_DISABLED=true` desativa isso no self-hosting).
- **Dispositivos**: as estatísticas diárias guardam o tipo de dispositivo, o sistema operacional e o navegador, sem as versões. O backend os lê do cabeçalho `User-Agent`, que não armazena. O tamanho da tela só é adicionado com `deviceSignature`.
- **URLs excluem parâmetros de busca** por padrão, então strings de query (query strings) nunca são capturadas.
- **Amostragem (sampling)**: `sampleRate` registra apenas uma fração das sessões em aplicativos de alto tráfego. Objetivos e exposições de experimentos são sempre registrados. Com um valor abaixo de `1`, um funil que mistura páginas e objetivos não conta as visitas deixadas de fora.
- **Em lotes (batched)**: uma requisição aproximadamente a cada 20 segundos (`flushInterval`), ou antes quando há 500 eventos no buffer. Só um objetivo `track()` é enviado de imediato.

### Custo zero quando não instalado

Sem `@intlayer/analytics` instalado, com `analytics.enabled: false` ou sem `auth.clientId`, a integração é removida do seu bundle no build: sem código extra, sem requisição, sem erro.

Sessões dentro do editor visual do Intlayer nunca são contadas.

## Verificar se está funcionando

Os novos eventos demoram um momento para aparecer no Studio. Para testar a configuração sem esperar, use uma destas opções:

- **Pelo Studio**: enquanto a página **Analytics** ainda não tem dados, ela mostra um botão que testa a configuração.
- **Pelo seu site**: abra a [extensão do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/chrome_extension.md#testar-os-recursos-do-intlayer-do-seu-site), clique em **Testar recursos do Intlayer**, entre na conta e depois clique em **Verificar a análise**.

Nenhuma delas precisa de uma rota no seu app. O servidor do Intlayer visita o seu `auth.applicationURL` como um visitante e observa o que o SDK envia. Ele verifica se:

1. O SDK está na página: `@intlayer/analytics` está instalado e `auth.clientId` estava definido no momento do build.
2. A chave de acesso existe e pertence ao seu projeto.
3. A página está em um [domínio do projeto](#sites-em-varios-dominios).

A visita não é contada nas suas estatísticas. O site precisa ser público: `localhost` não pode ser testado.

## Dashboard: Página Analytics

Depois que seu projeto coletar eventos, a página **Analytics** no [Intlayer Studio](https://studio.intlayer.org/analytics) (visível na barra lateral após selecionar um projeto) mostra:

- **Usuários ativos**: visitantes distintos na janela selecionada, desde uma visão ao vivo e a última hora até 3 anos, ou todo o período. Janelas acima de 30 dias aparecem quando há histórico suficiente.
- **Usuários hoje** e **usuários nos últimos 7 dias**.
- **Visualizações de página** na janela selecionada.
- Um **gráfico de evolução** de visitantes distintos diários.
- Abas de detalhamento por **Locales**, **Localização (Location)** e **Páginas**, classificando seu público por locale, por país e por página.
- **Dispositivos**: visitantes por tipo de dispositivo (computador, celular, tablet, TV), sistema operacional, navegador e tamanho da tela. O tamanho da tela exige `deviceSignature`. Só as novas visitas são contadas.
- **Sinais**: um gráfico por objetivo enviado com `track()`, por dia, com os experimentos que o contaram.
- **Funis**: a parcela das visitas que passam de uma etapa para a seguinte, por locale e por país.

Por padrão, todos os visitantes são contados, exceto [sua equipe](#sua-equipe).

<StudioView page="analytics" />

### Filtrar os visitantes

A audiência, os sinais e os funis compartilham um único filtro: o que você seleciona em um se aplica aos outros dois, e o Studio o memoriza para cada projeto. Escolha quais visitantes contar:

- **Idioma**: os idiomas do seu projeto. Um funil mantém as visitas cuja primeira etapa está em um deles.
- **Domínio**: aparece quando seu app recebe visitas em vários domínios. Como a identidade, este filtro cobre no máximo os últimos 90 dias.
- **Identidade**: todos os visitantes, os [usuários com sessão iniciada](#usuarios-com-sessao-iniciada) ou os visitantes anônimos.
- **A minha equipa**: [sua equipe](#sua-equipe) é excluída por padrão. Inclua-a com os outros visitantes, ou mostre apenas sua equipe.
- **Atributos**: uma seção para cada atributo que seu app enviou a `identify()` nos últimos 90 dias, com seus 50 valores mais frequentes. **Não indicado** seleciona os usuários com sessão iniciada sem esse atributo. `age` e `company_size` são filtrados entre um mínimo e um máximo.

Vários valores de um mesmo atributo se somam. Vários atributos restringem a seleção: `plan: pro` e `region: Brittany` mantêm os usuários que atendem aos dois.

O idioma sozinho mantém todos os períodos, mas o fluxo de usuários cobre então no máximo os últimos 90 dias. Um relatório filtrado por identidade ou atributo é calculado a partir das visitas, mantidas por 91 dias:

- Os períodos de mais de 90 dias não estão disponíveis.
- `/fr/pricing` conta como `/pricing`, e uma página recarregada várias vezes seguidas conta uma vez, então as visualizações de página podem ser menores do que sem filtro.
- Os sinais não mostram os experimentos que os contaram.

### Funis

Um funil é uma lista ordenada de etapas, como página inicial, preços, cadastro, compra. Abra a [seção Funis](https://studio.intlayer.org/analytics#funnels), que mostra todos os seus funis em uma grade. Clique em **Criar** para adicionar um.

- Pesquise um funil pelo nome, ou por uma página ou um objetivo de suas etapas. Nos filtros, **Sinais** e **Páginas** mantêm os funis que usam os itens selecionados.
- Arraste um cartão pela alça para organizar a grade, ou coloque o foco na alça e pressione as setas do teclado. A ordem é salva no seu navegador.
- Clique em **Expandir** em um cartão para ver os detalhes, ou mude para a lista para mostrar cada funil em largura total.

Um funil aberto alterna entre **Resultados** e **Editar**. Altere o nome dele em **Editar**. Um funil sem nome recebe o da primeira e da última etapa, como `/pricing → signup`.

Em **Editar**, monte as etapas:

- Arraste uma página ou um objetivo entre duas etapas para inseri-lo, ou clique nele para adicioná-lo no final.
- Solte-o sobre uma etapa para aceitar qualquer um dos dois. Use isso para caminhos traduzidos, como `/pricing` ou `/tarifs`.
- Arraste uma etapa para reordená-la, ou coloque o foco na alça dela e pressione as setas para cima e para baixo.
- Digite um caminho com `*` no campo de busca para abranger várias páginas, como `/blog/*`.

**Resultados** desenha o funil: ele se estreita à medida que visitas são perdidas. Abaixo de cada etapa, veja quantas foram perdidas, para onde foram depois e o tempo mediano até a etapa seguinte. Expanda **Comparar** para classificar cada locale, país ou atributo dos seus [usuários com sessão iniciada](#usuarios-com-sessao-iniciada), e ver as etapas em que um deles fica claramente abaixo dos outros.

Como as visitas são contadas:

- Uma visita é uma aba do navegador. Os visitantes podem abrir outras páginas entre duas etapas.
- Os prefixos de locale são ignorados: `/fr/pricing` conta como `/pricing`.
- Os períodos são de 7, 30 ou 90 dias. As visitas anteriores ao lançamento dos funis não são incluídas.

Os membros do projeto podem salvar funis. Os reviewers podem montar e explorar um, mas não salvá-lo.

### Excluir os dados

Os administradores do projeto podem excluir os dados coletados em [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone), por exemplo para remover as visitas de um período de testes:

- **Excluir os dados de audiência**: visualizações de página, visitantes, localizações e navegação. Os funis recomeçam do zero.
- **Excluir os dados dos sinais**: os objetivos enviados com `track()`.
- **Excluir os dados de exposição do conteúdo**: quantas vezes cada conteúdo foi exibido.
- **Excluir os resultados de todos os experimentos**: participantes e conversões dos testes A/B.
- **Excluir todos os dados de análise**: tudo o que está acima.

A exclusão abrange todos os ambientes do projeto e não pode ser desfeita. Seus funis salvos, experimentos e conteúdo são mantidos, e as novas visitas continuam sendo registradas.

## Perguntas Frequentes

<FAQ>

<Question title="Por que o Intlayer Analytics não mostra dados no localhost?">

Os eventos só são registrados quando vêm do domínio de `auth.applicationURL`, de um dos seus subdomínios ou de [outro domínio do projeto](#sites-em-varios-dominios). O Intlayer ignora eventos de `localhost`, de deploys de preview em outro domínio e requisições sem o cabeçalho `Origin`. Para um domínio de staging, crie um ambiente e envie a URL dele com `npx intlayer config push --env staging`. Para verificar um site público, use o teste de configuração no Studio ou na extensão de navegador do Intlayer.

</Question>

<Question title="Como saber quais idiomas os visitantes do meu app React ou Next.js usam?">

Instale `@intlayer/analytics`, defina `auth.clientId` e mantenha seu `IntlayerProvider` montado. Cada visualização de página registra o locale que seu app exibiu, no primeiro carregamento, na mudança de rota e na troca de locale. Abra a página Analytics no Intlayer Studio e depois a aba **Locales** para classificar sua audiência por idioma. **Location** é uma aba separada, então você pode comparar o idioma exibido com o país do visitante.

</Question>

<Question title="Posso rastrear quais traduções são exibidas aos usuários sem adicionar código de eventos?">

Sim. Quando `useIntlayer` resolve um conteúdo para exibição, o interpretador envia um evento `content_exposure` com a chave do dicionário, o caminho da chave e o locale. Ele adiciona a variante quando o conteúdo pertence a um experimento. Cada nó conta uma vez por visualização de página, então as novas renderizações não inflam os números. Você só escreve chamadas `track()` para metas como um cadastro ou uma compra.

</Question>

</FAQ>

## Links úteis

- [Dicionários Dinâmicos - Coleções & Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
- [Editor Visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Referência de Configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)
- [Guia de Auto-hospedagem (Self-Hosting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)
