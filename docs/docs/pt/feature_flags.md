---
createdAt: 2026-12-16
updatedAt: 2026-12-17
priority: 8
title: "Feature flags: flags tipadas que você alterna pelo CMS, sem rebuild"
description: "Declare feature flags booleanas e string tipadas em intlayer.config.ts, leia-as com useFlag em React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit ou vanilla JS e alterne-as pelo CMS do Intlayer sem rebuild."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - Live Sync
  - CMS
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
    date: 2026-12-17
    changes: "Adiciona useFlag para Next.js, Vue, Svelte, Solid, Preact, Angular, Lit e vanilla JS; valores gravados em um módulo JS; flags.json contém apenas os valores que você define"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Histórico inicial"
author: aymericzip
---

# Feature flags do Intlayer

As feature flags permitem ativar ou desativar um recurso, ou escolher uma variante, sem alterar o seu código. Você declara cada flag em `intlayer.config.ts`, a lê com `useFlag` e a alterna pelo [CMS do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_CMS.md). As aplicações em execução recebem o novo valor em poucos segundos pelo [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md).

> As feature flags estão em prévia: sua API ainda pode mudar.

## Índice

<TOC />

## Por que usar as feature flags do Intlayer?

<AccordionGroup>
<Accordion header="Tipadas a partir da sua configuração">

Uma flag booleana retorna um `boolean`. Uma flag string retorna a união dos seus valores declarados, então `useFlag("pricing-layout")` é tipado como `"grid" | "list"`. Uma chave ou um valor com erro de digitação falha em tempo de compilação.

</Accordion>
<Accordion header="Alternadas sem rebuild">

Altere um valor no CMS e toda aplicação executada com `intlayer live` o aplica em poucos segundos. Use para liberar um recurso aos poucos ou para desativar um recurso com defeito em produção.

</Accordion>
<Accordion header="Funcionam sem o CMS">

Os valores ficam em um arquivo JSON do seu projeto. Sem uma chave de acesso, edite esse arquivo e a sua aplicação o lê. O CMS só acrescenta a edição remota e as atualizações ao vivo.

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
<Step number={3} title="Envie as flags para o CMS">

Crie uma chave de acesso no [CMS do Intlayer](https://app.intlayer.org/projects#access-keys) (as novas chaves podem ler e gravar flags por padrão), adicione-a ao seu `.env` e depois envie a configuração:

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

As flags aparecem na página **Feature flags** do CMS, com o valor padrão. Cada ambiente do CMS tem seus próprios valores.

</Step>
<Step number={4} title="Aplique as mudanças ao vivo">

Ative o Live Sync e depois inicie a sua aplicação ao lado do `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  editor: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    liveSync: true,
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

Alterne uma flag no CMS: a página é atualizada sem recarregar.

`intlayer live 3000:4143` serve a sua aplicação na porta `3000` e as rotas live em `/_intlayer`. Veja o [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md) para Next.js e outros servidores.

</Step>
</Steps>

## Declarando flags

Cada chave de `flags` é uma flag. As chaves usam letras, dígitos, `.`, `_` e `-`, com até 100 caracteres.

| Campo         | Tipo                    | Descrição                                                                                         |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Obrigatório.                                                                                      |
| `values`      | `string[]`              | Obrigatório para uma flag `string`: os valores que ela pode assumir, ao menos um, sem duplicatas. |
| `default`     | `boolean \| string`     | Valor usado até que alguém o altere. Por padrão `false`, ou o primeiro de `values`.               |
| `description` | `string`                | Exibida no CMS.                                                                                   |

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

## De onde vêm os valores

O Intlayer escolhe o primeiro valor válido, nesta ordem:

1. O valor do CMS para o ambiente, enquanto `intlayer live` roda com uma chave de acesso. Ele fica na memória.
2. `.intlayer/flag/flags.json`, que você pode editar manualmente.
3. O `default` da declaração.

`flags.json` contém apenas os valores que você define. O Intlayer nunca grava um valor nele, então um `default` alterado em `intlayer.config.ts` vale para toda flag que o arquivo não define. Remova uma chave do arquivo para voltar ao valor padrão:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

`intlayer build` lê apenas o arquivo e os valores padrão. Um valor que não corresponde à sua declaração (um erro de digitação no JSON, um valor string removido) é ignorado com um aviso no terminal, e o valor padrão se aplica. O arquivo em si permanece como você o escreveu.

Faça commit de `flags.json` se a sua equipe deve compartilhar os mesmos valores locais, ou ignore-o para que cada desenvolvedor mantenha os seus. `npx intlayer build --clean` o preserva.

## Em produção

No momento do build, o Intlayer grava os valores em `.intlayer/main/flags.mjs`, um módulo JavaScript simples incluído na sua aplicação. `flags.json` nunca é importado, e a aplicação publicada não precisa da pasta `.intlayer`.

> Mantenha `.intlayer` intacta até que a sua aplicação seja construída: o bundler resolve as flags por meio dela. Não a exclua, nem a retire do contexto de build (`.dockerignore`, cache de CI), entre `intlayer build` e o build da sua aplicação.

Uma aplicação empacotada mantém os valores do seu build. Para alternar flags sem rebuild, execute-a com `intlayer live` e Live Sync ativado ([passo 4](#configuracao)):

- **Os navegadores** escutam o `intlayer live` e atualizam as páginas abertas.
- **O seu servidor** (renderização no servidor, rotas de API) atualiza os valores em segundo plano, no máximo uma vez por segundo.
- **Um servidor Node simples** (sem bundler) lê os valores gerados em `.intlayer/main`: faça o deploy dessa pasta junto com ele.

No modo proxy (`intlayer live 3000:4143`), a sua aplicação e o Live Sync compartilham uma única porta: não é necessário subdomínio nem rota extra. Veja [Fazendo o deploy do Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md#fazendo-o-deploy-do-live-sync).

## Alternando flags pelo CMS

A página **Feature flags** do CMS lista as flags do ambiente selecionado. Troque de ambiente pela barra superior.

- Um interruptor altera uma flag booleana, uma lista altera uma flag string.
- Uma mudança em produção pede uma confirmação antes.
- **Redefinir para o padrão** aparece quando um valor difere do seu valor padrão.
- Uma flag removida de `intlayer.config.ts` passa para **Não declaradas mais**. A sua aplicação a ignora. Exclua-a quando nenhum branch a usar mais.

Admins e membros do projeto podem alternar flags. Revisores só podem vê-las.

## FAQ

<FAQ>

<Question title="Preciso do CMS do Intlayer?">

Não. Sem uma chave de acesso, edite `.intlayer/flag/flags.json` e a sua aplicação o lê. Com o Live Sync ativado e `npx intlayer live` em execução, editar o arquivo também atualiza as páginas abertas.

</Question>
<Question title="Posso segmentar um usuário, um locale ou uma porcentagem de visitantes?">

Ainda não. Uma flag tem um valor por ambiente. Regras de segmentação e lançamentos progressivos estão previstos.

</Question>
<Question title="Uma mudança de flag se aplica a uma aplicação já publicada?">

Sim, se a aplicação roda com `intlayer live` e o Live Sync está ativado: as páginas abertas e a renderização no servidor acompanham a mudança. Uma aplicação iniciada sem ele mantém os valores do seu build até o próximo build. Veja [Em produção](#em-producao).

</Question>
<Question title="As flags deixam o meu bundle mais pesado?">

Quase nada. Os valores são um objeto pequeno gravado em um módulo gerado. A conexão live só é aberta quando um componente lê uma flag e o Live Sync está ativado.

</Question>
<Question title="O que acontece com a renderização no servidor?">

Os componentes são renderizados sem erro de hidratação. Com Next.js, o servidor renderiza os valores live e os envia com o HTML. Com outros frameworks, os componentes renderizam os valores do build no servidor e durante a hidratação, e depois exibem os valores live. `getFlag` fora dos componentes sempre retorna o valor live.

</Question>

</FAQ>
