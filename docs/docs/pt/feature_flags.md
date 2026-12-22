---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flags: flags tipadas que você alterna pelo Studio, sem rebuild"
description: "Declare feature flags booleanas e string tipadas em intlayer.config.ts, leia-as com useFlag em React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit ou vanilla JS e alterne-as pelo Intlayer Studio sem rebuild."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - A/B Testing
  - Progressive Rollout
  - Live Content
  - Studio
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` de uma regra usa por padrão a chave do seu experimento; `intlayer build` inclui os valores e regras do CMS quando tem uma chave de acesso"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Adição de `experiments`: regras de segmentação, rollouts progressivos e testes A/B em uma flag, além dos dicionários e tabelas cuja variante a segue"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Adiciona useFlag para Next.js, Vue, Svelte, Solid, Preact, Angular, Lit e vanilla JS; valores gravados em um módulo JS; flags.json contém apenas os valores que você define"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Histórico inicial"
author: aymericzip
---

# Feature flags do Intlayer

As feature flags permitem ativar ou desativar um recurso, ou escolher uma variante, sem alterar o seu código. Você declara cada flag em `intlayer.config.ts`, a lê com `useFlag` e a alterna pelo [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md). As aplicações em execução recebem o novo valor em poucos segundos pelo [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md).

> As feature flags estão em prévia: sua API ainda pode mudar.

## Índice

<TOC />

## Por que usar as feature flags do Intlayer?

<AccordionGroup>
<Accordion header="Tipadas a partir da sua configuração">

Uma flag booleana retorna um `boolean`. Uma flag string retorna a união dos seus valores declarados, então `useFlag("pricing-layout")` é tipado como `"grid" | "list"`. Uma chave ou um valor com erro de digitação falha em tempo de compilação.

</Accordion>
<Accordion header="Alternadas sem rebuild">

Altere um valor no Studio e toda aplicação executada com `intlayer live` o aplica em poucos segundos. Use para liberar um recurso aos poucos ou para desativar um recurso com defeito em produção.

</Accordion>
<Accordion header="Funcionam sem o Studio">

Os valores ficam em um arquivo JSON do seu projeto. Sem uma chave de acesso, edite esse arquivo e a sua aplicação o lê. O Studio só acrescenta a edição remota e as atualizações ao vivo.

</Accordion>
</AccordionGroup>

## Configuração

<Steps>
<Step number={1} title="Declare suas flags">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

Reinicie o seu servidor de desenvolvimento ou execute `npx intlayer build`. O Intlayer gera os tipos das flags e cria um `.intlayer/flag/flags.json` vazio, onde você pode sobrescrever um valor localmente.

</Step>
<Step number={2} title="Leia uma flag">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

Chame `useFlag` em um contexto de injeção: um inicializador de campo ou o construtor.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

Em uma island, use o `useFlag` do framework dela.

  </Tab>
</Tabs>

Os componentes que usam `useFlag` são renderizados novamente quando o valor muda.

</Step>
<Step number={3} title="Envie as flags para o Studio">

Crie uma chave de acesso no [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) (as novas chaves podem ler e gravar flags por padrão), adicione-a ao seu `.env` e depois envie a configuração:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

As flags aparecem na página **Feature flags** do Studio, com o valor padrão. Cada ambiente do Studio tem seus próprios valores.

</Step>
<Step number={4} title="Aplique as mudanças ao vivo">

Ative o Live Content e depois inicie a sua aplicação ao lado do `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Alterne uma flag no Studio: a página é atualizada sem recarregar.

`intlayer live 3000:4143` serve a sua aplicação na porta `3000` e as rotas live em `/_intlayer`. Veja o [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md) para Next.js e outros servidores.

</Step>
</Steps>

## Declarando flags

Cada chave de `flags` é uma flag. As chaves usam letras, dígitos, `.`, `_` e `-`, com até 100 caracteres.

| Campo         | Tipo                    | Descrição                                                                                         |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Obrigatório.                                                                                      |
| `values`      | `string[]`              | Obrigatório para uma flag `string`: os valores que ela pode assumir, ao menos um, sem duplicatas. |
| `default`     | `boolean \| string`     | Valor usado até que alguém o altere. Por padrão `false`, ou o primeiro de `values`.               |
| `description` | `string`                | Exibida no Studio.                                                                                |

Uma flag string só aceita os valores declarados: texto livre não é suportado, então todo valor tratado pelo seu código é conhecido de antemão.

## Lendo flags

Fora de um componente (server components, loaders, middleware, rotas de API, páginas Astro, scripts Node), leia o valor atual com `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Cada pacote de framework reexporta `getFlag`, `getFlags` e `subscribeFlags`. `subscribeFlags` chama você de volta a cada mudança.

## Segmentação e experimentos

Por padrão, todo visitante recebe o valor do ambiente. Os `experiments` servem outro valor a alguns visitantes e podem escolher o conteúdo que segue a flag. Uma flag declara apenas os seus valores: todo o resto fica nos seus experimentos.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // Todos os visitantes francófonos
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // Depois, 10 % dos visitantes mobile
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // 20 % dos visitantes participam
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| Campo          | Descrição                                                                                                 |
| -------------- | --------------------------------------------------------------------------------------------------------- |
| `flag`         | Obrigatório. Chave da flag servida pelo experimento.                                                      |
| `rules`        | Regras que decidem qual visitante recebe qual valor.                                                      |
| `dictionaries` | Dicionários cuja variante segue a flag. Veja [Flags que escolhem conteúdo](#flags-que-escolhem-conteudo). |
| `database`     | Tabelas do banco de dados cuja variante segue a flag.                                                     |
| `description`  | Finalidade do experimento.                                                                                |

O Intlayer lê as regras em ordem, as do primeiro experimento de uma flag antes das do seguinte. A primeira regra aplicável decide, e um visitante ao qual nenhuma regra se aplica recebe o valor do ambiente.

| Regra        | Aplica-se a                                                                                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `target`     | Todos os visitantes que correspondem a `when`.                                                                                                                 |
| `rollout`    | `percentage` % dos visitantes que correspondem a `when`. Aumentar a porcentagem mantém os visitantes já incluídos.                                             |
| `experiment` | `allocation` % dos visitantes que correspondem a `when` (todos por padrão), divididos entre os `arms` de acordo com o `weight`. O primeiro braço é o controle. |

`when` restringe uma regra a um público. Todos os campos definidos precisam corresponder:

| Campo         | Corresponde a                                                              |
| ------------- | -------------------------------------------------------------------------- |
| `locales`     | O locale do visitante. `"fr"` também corresponde a `"fr-CA"`.              |
| `countries`   | O país do visitante (código ISO), quando o seu servidor o fornece.         |
| `urlPatterns` | O pathname da página. `*` corresponde a quaisquer caracteres: `"/blog/*"`. |
| `devices`     | `"mobile"`, `"tablet"` ou `"desktop"`.                                     |

Um visitante mantém o mesmo valor em cada visita. O Intlayer guarda um id anônimo no cookie `INTLAYER_VISITOR` e deduz o valor a partir dele: nenhuma requisição e nenhum armazenamento por flag. Rollouts e experimentos precisam desse id, então uma leitura sem visitante (um build, um script) aplica apenas as regras `target`.

Para verificar um valor, force-o com a URL. Ele fica forçado pelo resto da visita:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` e `getFlag` retornam o valor servido ao visitante. `getFlagDecision` também informa qual regra ou experimento o escolheu:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

Para um teste A/B passo a passo, da declaração aos resultados, veja [Testes A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md).

> As regras definidas no Studio se aplicam antes das de `intlayer.config.ts`. Elas chegam ao seu app pelo `intlayer live`, ou no próximo `intlayer build` que tenha uma chave de acesso.

## Flags que escolhem conteúdo

Um experimento pode fazer um dicionário seguir a sua flag. Seus componentes leem o dicionário como de costume: eles nunca leem a flag.

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": { type: "string", values: ["default", "urgent"], default: "default" },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }],
      },
    ],
  },
},
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      pt: "Restam só 3 vagas",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // a variante do braço do visitante
```

- Uma flag do tipo string serve a variante com o nome do seu valor. `"default"` serve a entrada padrão, então uma flag que escolhe conteúdo precisa declarar `"default"` entre os seus `values`.
- Uma flag booleana serve a variante com o nome da flag quando vale `true` e a entrada padrão quando vale `false`.
- Se o dicionário não declara uma variante, usa-se a variante do provider e, depois, a entrada padrão.
- Uma variante passada na chamada (`useIntlayer("cta", { variant: "urgent" })`) sempre prevalece.
- Um dicionário só pode seguir uma flag.
- `intlayer build` avisa quando um dicionário não tem a variante de um valor do seu flag: os visitantes que recebem esse valor veriam a entrada padrão.

### Renderização no servidor

O servidor ainda não conhece o visitante: ele renderiza o valor que um visitante sem id recebe, e o navegador faz a hidratação com a mesma saída. O valor do visitante se aplica logo após a hidratação. Uma single-page app o mostra desde o primeiro render.

Para renderizar o valor do visitante no servidor, informe ao Intlayer quem é o visitante da requisição:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

Seu app só paga por esses recursos quando os usa: um projeto sem `experiments` não inclui nada desse código.

## De onde vêm os valores

O Intlayer escolhe o primeiro valor válido, nesta ordem:

1. O valor do Studio para o ambiente, enquanto `intlayer live` roda com uma chave de acesso, ou como obtido pelo `intlayer build` com uma chave de acesso.
2. `.intlayer/flag/flags.json`, que você pode editar manualmente.
3. O `default` da declaração.

`flags.json` contém apenas os valores que você define. O Intlayer nunca grava um valor nele, então um `default` alterado em `intlayer.config.ts` vale para toda flag que o arquivo não define. Remova uma chave do arquivo para voltar ao valor padrão:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

Sem chave de acesso, `intlayer build` lê apenas o arquivo e os valores padrão. Com uma chave, ele também obtém os valores e as regras definidos no Studio e os grava no build, nunca no `flags.json`. Um valor que não corresponde à sua declaração (um erro de digitação no JSON, um valor string removido) é ignorado com um aviso no terminal, e o padrão se aplica. O arquivo fica como você o escreveu.

Faça commit de `flags.json` se a sua equipe deve compartilhar os mesmos valores locais, ou ignore-o para que cada desenvolvedor mantenha os seus. `npx intlayer build --clean` o preserva.

## Em produção

No momento do build, o Intlayer grava os valores em `.intlayer/main/flags.mjs`, um módulo JavaScript simples incluído na sua aplicação. `flags.json` nunca é importado, e a aplicação publicada não precisa da pasta `.intlayer`.

> Mantenha `.intlayer` intacta até que a sua aplicação seja construída: o bundler resolve as flags por meio dela. Não a exclua, nem a retire do contexto de build (`.dockerignore`, cache de CI), entre `intlayer build` e o build da sua aplicação.

Uma aplicação empacotada mantém os valores do seu build. Para alternar flags sem rebuild, execute-a com `intlayer live` e Live Content ativado ([passo 4](#configuracao)):

- **Os navegadores** escutam o `intlayer live` e atualizam as páginas abertas.
- **O seu servidor** (renderização no servidor, rotas de API) atualiza os valores em segundo plano, no máximo uma vez por segundo.
- **Um servidor Node simples** (sem bundler) lê os valores gerados em `.intlayer/main`: faça o deploy dessa pasta junto com ele.

No modo proxy (`intlayer live 3000:4143`), a sua aplicação e o Live Content compartilham uma única porta: não é necessário subdomínio nem rota extra. Veja [Fazendo o deploy do Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md#fazendo-o-deploy-do-live-content).

## Alternando flags pelo Studio

A página **Feature flags** do Studio lista as flags do ambiente selecionado. Troque de ambiente pela barra superior.

- Um interruptor altera uma flag booleana, uma lista altera uma flag string.
- Uma mudança em produção pede uma confirmação antes.
- **Redefinir para o padrão** aparece quando um valor difere do seu valor padrão.
- Uma flag removida de `intlayer.config.ts` passa para **Não declaradas mais**. A sua aplicação a ignora. Exclua-a quando nenhum branch a usar mais.

Admins e membros do projeto podem alternar flags. Revisores só podem vê-las.

## FAQ

<FAQ>

<Question title="Preciso do Intlayer Studio?">

Não. Sem uma chave de acesso, edite `.intlayer/flag/flags.json` e a sua aplicação o lê. Com o Live Content ativado e `npx intlayer live` em execução, editar o arquivo também atualiza as páginas abertas.

</Question>
<Question title="Posso segmentar um usuário, um locale ou uma porcentagem de visitantes?">

Sim, com `experiments`: um locale, um país, uma URL, um dispositivo, uma porcentagem de visitantes ou um teste A/B. Veja [Segmentação e experimentos](#segmentacao-e-experimentos). Você também pode iniciar um teste A/B pelo Studio: veja [Testes A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/ab_testing.md).

</Question>
<Question title="Uma mudança de flag se aplica a uma aplicação já publicada?">

Sim, se a aplicação roda com `intlayer live` e o Live Content está ativado: as páginas abertas e a renderização no servidor acompanham a mudança. Uma aplicação iniciada sem ele mantém os valores do seu build até o próximo build. Veja [Em produção](#em-producao).

</Question>
<Question title="As flags deixam o meu bundle mais pesado?">

Quase nada. Os valores são um objeto pequeno gravado em um módulo gerado. A conexão live só é aberta quando um componente lê uma flag e o Live Content está ativado.

</Question>
<Question title="O que acontece com a renderização no servidor?">

Os componentes são renderizados sem erro de hidratação. Com Next.js, o servidor renderiza os valores live e os envia com o HTML. Com outros frameworks, os componentes renderizam os valores do build no servidor e durante a hidratação, e depois exibem os valores live. `getFlag` fora dos componentes sempre retorna o valor live.

</Question>

</FAQ>
