---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "Testes A/B: experimentos de conteúdo com feature flags"
description: "Execute testes A/B no seu conteúdo com o Intlayer: declare um experimento em intlayer.config.ts e sirva uma variante de dicionário por braço em React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit ou vanilla JS, sem flicker nem erro de hidratação."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` de uma regra usa por padrão a chave do seu experimento; os resultados contam cada visitante uma vez"
author: aymericzip
---

# Testes A/B com o Intlayer

Com o Intlayer, um experimento é uma regra de uma [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/feature_flags.md): a flag divide os visitantes em braços, e cada braço pode servir sua própria variante de um dicionário. Seus componentes continuam lendo o conteúdo como de costume.

> Os testes A/B estão em preview: a API ainda pode mudar.

## Índice

<TOC />

## Como funciona

<AccordionGroup>
<Accordion header="Atribuído no navegador, sem requisição">

Cada visitante recebe um id anônimo, guardado no cookie `INTLAYER_VISITOR`. O braço é calculado a partir desse id e do nome do experimento: nenhuma chamada ao servidor, nenhum armazenamento por experimento e o mesmo braço em cada visita. O Analytics envia este id com as exposições e os objetivos, para que cada visitante conte uma única vez. O backend armazena apenas o seu hash SHA-256.

</Accordion>
<Accordion header="Tipado e traduzido">

Os braços são valores de uma flag tipada, então um braço com erro de digitação falha na checagem de tipos do seu código, e a validação da configuração aponta um valor de regra ausente em `values`. Cada braço pode ser uma variante de dicionário, traduzida em todos os locales como o resto do seu conteúdo.

</Accordion>
<Accordion header="Sem custo quando não usado">

Um projeto sem experimentos não inclui nada desse código no bundle. Um experimento adiciona cerca de 2 KB gzip.

</Accordion>
</AccordionGroup>

## Configuração

<Steps>
<Step number={1} title="Declare o experimento">

Declare uma flag do tipo string cujos valores são os seus braços e, depois, um experimento sobre ela. `dictionaries` e `database` listam os dicionários e as tabelas cuja variante segue a flag.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... outras opções de configuração
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // dicionários que seguem a flag
      database: ["blog"], // tabelas do banco de dados que seguem a flag
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

O primeiro braço é o controle. Sem `weight`, os braços dividem os visitantes igualmente.

Os resultados são registrados com a chave do experimento (`cta-copy`). Defina `experiment` na regra para usar outro nome, por exemplo para compartilhar a mesma divisão entre vários flags.

</Step>
<Step number={2} title="Escreva uma variante por braço">

A entrada padrão serve o braço `"default"`. Todos os outros braços leem a variante com o nome do seu valor.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      pt: "Comece seu teste grátis",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      pt: "Restam só 3 vagas, comece agora",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Veja [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md) para saber como declarar variantes.

As tabelas listadas em `database` funcionam da mesma forma: `db.<table>.get()` e `list()` retornam a variante do registro com o nome do braço, ou o registro base para `"default"`. Uma `variant` passada na chamada sempre prevalece.

</Step>
<Step number={3} title="Leia o conteúdo">

Nada muda nos seus componentes: cada visitante recebe a variante do seu braço.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

O mesmo vale para todos os pacotes de framework, incluindo Next.js, Solid, Preact, Angular, Lit e vanilla JS.

</Step>
</Steps>

## Testar código em vez de conteúdo

Quando os braços mudam um comportamento em vez de um texto, omita `dictionaries` e leia a flag:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

Veja [Lendo flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/feature_flags.md#lendo-flags) para cada framework.

## Escolher quem participa

| Campo        | Efeito                                                                                                           |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| `allocation` | Porcentagem dos visitantes que participam (100 por padrão). Os demais recebem o valor do ambiente.               |
| `arms`       | Os valores a comparar, cada um com um `weight` opcional. `[{ weight: 1 }, { weight: 3 }]` distribui 25 % / 75 %. |
| `when`       | Restringe o experimento a alguns `locales`, `countries`, `urlPatterns` ou `devices`.                             |

Esses campos pertencem a uma regra do tipo `experiment`, nas `rules` do experimento:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % dos visitantes mobile na França
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

As regras se aplicam em ordem: uma regra `target` ou `rollout` colocada antes tira os visitantes dela do teste. Veja [Segmentação e experimentos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/feature_flags.md#segmentacao-e-experimentos) para conhecer todas as regras.

## Verificar cada braço

Force um braço com a URL. Ele fica forçado pelo resto da visita:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Separe várias flags com uma vírgula: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

A [extensão de navegador do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/chrome_extension.md#testes-a/b) lista os braços dos seus experimentos e força um deles com um clique.

## Medir os resultados

Com o [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md), cada visualização de página registra o braço servido ao visitante. Chame `track()` onde o visitante atinge o objetivo:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

Os resultados contam visitantes, não visualizações de página: um visitante que vê cinco páginas ou clica duas vezes conta uma vez. Um objetivo conta para cada experimento em que o visitante entrou antes de alcançá-lo, em qualquer página. Braços forçados e visitantes fora do experimento são excluídos. Os resultados aparecem na página do experimento no dashboard.

<StudioView page="experiments" />

Para usar outra ferramenta de analytics, leia o braço com `getFlagDecision` e envie-o com os seus eventos:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

Um visitante fora do experimento não tem o campo `experiment`, e um braço forçado tem `isForced: true`: exclua os dois dos seus resultados.

## Alterar um experimento em andamento

Um visitante mantém o seu braço enquanto o experimento mantiver o nome, os braços e os pesos.

- **Aumentar `allocation`** mantém os visitantes que já estão no experimento e adiciona novos.
- **Mudar os pesos** move alguns visitantes para outro braço.
- **Renomear `experiment`** sorteia todos os braços de novo: faça isso apenas para recomeçar do zero.
- **Duas flags com o mesmo nome de `experiment`** e os mesmos braços colocam o visitante no mesmo braço em ambas. Use isso para testar uma mudança que envolve várias flags.

Os experimentos declarados em `intlayer.config.ts` mudam com um rebuild. Os iniciados pelo dashboard chegam ao seu app pelo [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md) sem rebuild, e o próximo `intlayer build` com uma chave de acesso os inclui.

Para recomeçar do zero, um admin do projeto pode clicar em **Excluir os dados** no fim da aba **Configuração**. Isso exclui os participantes e as conversões em todos os ambientes onde a chave do experimento é usada, e não pode ser desfeito.

## Encerrar um experimento

1. Defina o `default` da flag com o valor vencedor (um valor definido no Studio ou em `flags.json` o substitui: atualize-o lá também). Todos os visitantes fora do teste o recebem.
2. Remova o experimento de `experiments`. Agora todos os visitantes recebem o vencedor.
3. Após o deploy, mova o conteúdo vencedor para a entrada padrão do dicionário, exclua as outras variantes e remova a flag.

## Renderização no servidor

O servidor ainda não conhece o visitante. Ele renderiza o valor do ambiente, o navegador faz a hidratação com a mesma saída, e o braço do visitante se aplica logo após a hidratação. Uma single-page app mostra o braço certo desde o primeiro render.

Para ler o braço do visitante no servidor (`getFlag`, server components), informe ao Intlayer quem enviou a requisição. Os client components continuam renderizando o valor do ambiente até a hidratação. Veja [Renderização no servidor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/feature_flags.md#renderizacao-no-servidor).

## FAQ

<FAQ>

<Question title="O visitante vê o controle antes do seu braço?">

Em uma single-page app, não: o braço é conhecido antes do primeiro render. Com renderização no servidor, os client components renderizam o valor do ambiente até a hidratação. As leituras no servidor recebem o braço do visitante quando você informa o visitante com `setFlagContextResolver`.

</Question>
<Question title="O que acontece quando os cookies são apagados?">

O visitante recebe um novo id e pode cair em outro braço. O mesmo vale entre navegadores e dispositivos diferentes.

</Question>
<Question title="Posso executar vários experimentos ao mesmo tempo?">

Sim. Cada experimento divide os visitantes por conta própria, então estar em um braço de um experimento não diz nada sobre o braço de outro.

</Question>
<Question title="Posso iniciar ou parar um experimento pelo Studio?">

Sim, na página **Testes A/B** do dashboard. Seu app recebe a mudança pelo [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md) (`intlayer live`), sem rebuild. Um experimento do dashboard é aplicado antes das regras de `intlayer.config.ts`. Sem `intlayer live`, o próximo `intlayer build` com uma chave de acesso a aplica.

</Question>
<Question title="Um objetivo pode ser uma página em vez de um clique?">

Sim. No dashboard, escolha um objetivo do tipo **page** e informe o caminho, como `/thank-you` ou `/checkout/*`. Cada visualização de uma página correspondente conta para o braço do visitante, sem chamar `track()`.

</Question>
<Question title="Como meço um objetivo?">

Chame `track("goal")` a partir de `useTracker()`. O Intlayer o conta para o braço de cada experimento em andamento de que o visitante participa. Veja [Rastrear objetivos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/analytics.md#rastrear-objetivos).

</Question>

</FAQ>
