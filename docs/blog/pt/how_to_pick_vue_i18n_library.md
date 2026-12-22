---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "A melhor biblioteca de Vue i18n e Nuxt i18n em 2027"
description: "vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide e Intlayer comparados para Vue 3 e Nuxt: tamanho do bundle, tipos de chaves e SSR, com dados de benchmark."
keywords:
  - melhor biblioteca i18n para vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - internacionalização vue
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - comparação de bibliotecas i18n vue
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# A melhor biblioteca de Vue i18n e Nuxt i18n: como escolher em 2027

"Vue i18n" é ao mesmo tempo um termo genérico e o nome da biblioteca que quase todo mundo instala. O `vue-i18n` é um bom padrão, mas não é a única opção, e as perguntas que deveriam guiar a escolha (SSR ou não, quantas páginas, quem escreve as traduções) raramente são feitas antes do `npm install`.

Este guia cobre Vite + Vue 3 e Nuxt. Os números vêm do [benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/vue.md) executado em 5 de dezembro de 2026: o mesmo app Vite + Vue de 10 páginas construído com cada biblioteca.

- [Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/vue.md)

## Resposta curta

Estas escolhas padrão cobrem a maioria dos projetos Vue e Nuxt.

- **App Vite + Vue 3 com poucos locales**: `vue-i18n` no modo Composition API, com `@intlify/unplugin-vue-i18n` para o build runtime-only. Ele tem o maior ecossistema, e o lazy loading de cada locale com `import()` basta nesse porte.
- **App Nuxt que precisa de rotas localizadas, `hreflang` e tags de SEO**: `@nuxtjs/i18n`. Ele envolve o `vue-i18n` e cuida do roteamento, da detecção de idioma e das tags de head sem código.
- **Suas traduções chegam em ICU de um TMS ou de uma agência**: o Tolgee lê ICU nativamente. O `vue-i18n` usa sua própria sintaxe de plural e precisa de um message compiler customizado para ICU.
- **Você quer chaves tipadas sem manter um schema**: Paraglide ou Intlayer. Os dois geram os tipos a partir do conteúdo.
- **Seu conteúdo vai além de labels de UI (markdown, links no meio das frases) ou é traduzido por IA**: Intlayer. Seus nós de conteúdo aceitam markdown e HTML, e o `intlayer fill` traduz os locales ausentes com a sua própria API key.

## Índice

<TOC/>

## Seis perguntas a responder antes de comparar bibliotecas

1. **SPA Vite + Vue 3 ou Nuxt?** Em uma SPA, o custo do catálogo é um problema de bundle JS. No Nuxt, também é um problema de payload HTML, porque as mensagens são serializadas no estado de SSR e hidratadas. A maioria das queixas de "o vue-i18n é lento" vem de apps Nuxt por esse motivo.
2. **Quem escreve as traduções?** Desenvolvedores, um TMS, uma agência que entrega strings ICU ou um pipeline de IA. O `vue-i18n` usa sua própria sintaxe de plural separada por pipe, não ICU. Isso importa se as strings vêm de fora.
3. **Quantos locales e quantas páginas?** Dois locales e cinco páginas podem enviar tudo. Dez locales e quarenta rotas não podem, e a estratégia de carregamento passa a ser o custo principal.
4. **Você precisa de tipos nas chaves?** `t("cart.totl")` compila no `vue-i18n`, a menos que você passe um generic de schema de mensagens, e esse schema briga com os catálogos carregados sob demanda.
5. **O que o conteúdo contém?** Só labels de UI, ou markdown, links no meio das frases e blocos por locale. Conteúdo rico é onde um `t()` que retorna uma string fica desajeitado.
6. **CSP é uma restrição?** O build padrão do `vue-i18n` compila as mensagens no navegador com `new Function`. Builds runtime-only precisam do `@intlify/unplugin-vue-i18n` para pré-compilar no build.

Anote as respostas. Tudo o que vem a seguir faz referência a elas.

## O panorama em uma imagem

O ecossistema Vue tem menos bibliotecas de i18n do que o React, e elas vêm de ondas arquiteturais diferentes.

![História das bibliotecas de i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Dicionários em runtime (2015 a 2019): vue-i18n, @nuxt/i18n">

O `vue-i18n` surgiu em 2015 e é o padrão desde então. O `@nuxt/i18n` o envolve com roteamento por locale, tags de SEO e lazy loading por locale. As mensagens são compiladas em render functions, no build se você adicionar o unplugin, e no navegador caso contrário.

</Accordion>
<Accordion header="Formatos alternativos (2020): fluent-vue">

Os arquivos `.ftl` do Mozilla Fluent trouxeram uma sintaxe de mensagens mais amigável, com variantes que levam em conta a gramática. Sem tipos de chaves, e o plugin Vite carrega todos os locales em todas as páginas.

</Accordion>
<Accordion header="Compilador e conteúdo colocalizado (2024 a 2026): Paraglide, Intlayer">

O Paraglide gera uma função por mensagem e deixa o bundler eliminar o resto por tree-shaking. O Intlayer declara o conteúdo por componente em arquivos `.content.ts` e gera os tipos a partir dele.

</Accordion>
</AccordionGroup>

A [história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md) detalha cada onda.

- [História do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## A decisão que mais importa: onde o conteúdo fica e quando ele é carregado

Duas escolhas estruturais explicam a maior parte da diferença de bundle entre as configurações:

- **Conteúdo centralizado ou com escopo.** Um `locales/en.json` para o app inteiro, ou uma declaração por componente.
- **Import estático ou dinâmico.** Tudo na inicialização, ou o locale ativo (e, idealmente, a rota ativa) buscado sob demanda.

O gráfico estima o payload de um app teórico de 1 a 10 páginas, traduzido em 1 a 10 locales, com cerca de 30 KB de texto por página.

![Vazamento teórico de conteúdo por arquitetura](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

O `vue-i18n` suporta o eixo dinâmico: `setLocaleMessage` depois de um `import()` significa que você para de enviar nove locales que ninguém lê. O que ele não oferece é o eixo das páginas. Um catálogo de locale é um único objeto, e carregá-lo carrega o texto de todas as páginas. Em uma SPA, ninguém percebe. No Nuxt, com `@nuxtjs/i18n` e mais de dez páginas, cada rota carrega as strings de todas as outras rotas, duas vezes: no chunk JS e no payload de SSR.

O [benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/vue.md) mede isso como "vazamento de outras rotas" e "vazamento de outros locales". Se a sua resposta à pergunta 3 foi "muitas páginas", esta seção pesa mais do que qualquer preferência de API. O artigo [i18n por componente vs centralizado](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/per-component_vs_centralized_i18n.md) trata do lado da manutenção desse mesmo trade-off.

- [Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/vue.md)
- [i18n por componente vs centralizado](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/per-component_vs_centralized_i18n.md)

## Os candidatos

![Ecossistema de bibliotecas i18n para Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Biblioteca     | Modelo de conteúdo                                           | Tipos de chaves              | Formato de mensagem                     | Tamanho da biblioteca (gzip) |
| :------------- | :----------------------------------------------------------- | :--------------------------- | :-------------------------------------- | :--------------------------- |
| Paraglide      | Funções de mensagem geradas                                  | Gerados                      | Próprio                                 | 59.2 KB                      |
| `fluent-vue`   | Arquivos `.ftl` (Mozilla Fluent)                             | Não                          | Fluent                                  | 29.5 KB                      |
| `vue-i18n`     | Catálogos centrais por locale, blocos SFC `<i18n>` opcionais | Opcional (generic de schema) | Próprio (plurais com pipe)              | 27.3 KB                      |
| `@nuxtjs/i18n` | Igual ao `vue-i18n`, mais roteamento e tags de SEO           | Igual ao `vue-i18n`          | Igual ao `vue-i18n`                     | `vue-i18n` mais o módulo     |
| `@tolgee/vue`  | Central, edição em contexto                                  | Não                          | ICU                                     | 13.7 KB                      |
| `vue-intlayer` | `.content.ts` por componente                                 | Gerados, ativos por padrão   | Intlayer (+ ICU, vue-i18n via `format`) | 5.3 KB                       |

O tamanho da biblioteca é o plugin mais o composable em um componente vazio, após bundling e minificação. Leia o número do Paraglide com cuidado: seu código é gerado no seu repositório, então a fronteira entre biblioteca e conteúdo não é a mesma que nas outras.

Versões: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. O `@nuxtjs/i18n` não está no benchmark.

### O que uma página realmente envia

O tamanho da biblioteca diz pouco sozinho. O que os usuários baixam é a biblioteca mais o conteúdo da página. Na mesma execução, o app sem i18n carrega 43.4 KB de JavaScript por página (gzip).

- **`vue-i18n`**: 65.3 KB por página com namespaces por rota e carregamento dinâmico, e 0% de conteúdo de outras páginas ou de outros locales. Sem namespaces, 90% do conteúdo traduzido no bundle de uma página pertence a outras páginas.
- **`@tolgee/vue`**: 60.8 KB com carregamento dinâmico. Os outros locales caem para 0%, as outras páginas ficam em 90%.
- **`fluent-vue`**: 174.0 KB com sua configuração padrão, todos os locales e todas as páginas em cada bundle, a página mais pesada da execução.
- **Intlayer**: seu build dinâmico mediu o mesmo que o estático, 141.4 KB com todas as páginas e todos os locales no bundle, nas quatro versões testadas desde setembro. O benchmark ainda não confirmou a divisão por rota no Vue, então meça no seu próprio app.
- **Paraglide**: execução incompleta, sem número por página.

Vários apps Vue rodaram apenas parcialmente, o que os [resultados brutos](https://github.com/intlayer-org/benchmark-i18n/tree/main) sinalizam por métrica.

- [Resultados brutos](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Atividade de commits

Os commits mostram quanto trabalho é investido em cada projeto. Monorepos contam todos os pacotes que publicam, então leia o número como um sinal de atividade, não de qualidade.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## Downloads no npm

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

Os downloads recompensam as soluções mais antigas, não as melhores. Uma biblioteca lançada anos atrás continua sendo instalada por todos os projetos que a escolheram na época, por cada execução da CI e por cada pacote que depende dela. O número mede mais a inércia do que uma escolha recente. Os assistentes de IA também contribuem: eles sugerem o `vue-i18n` por padrão porque ele preenche o código com o qual foram treinados.

## Combine suas respostas com uma biblioteca

<AccordionGroup>
<Accordion header="SPA Vite, equipe pequena, poucos locales">

`vue-i18n` no modo Composition (`legacy: false`), com `@intlify/unplugin-vue-i18n` para o build runtime-only e os locales carregados sob demanda com `import()`. Os blocos SFC `<i18n>` colocalizam as mensagens com o componente, mas o tooling de extração e de TMS em torno deles é mais limitado do que em torno dos catálogos JSON, então decida cedo qual dos dois a equipe vai usar.

</Accordion>
<Accordion header="As traduções vêm de um TMS ou de uma agência que entrega ICU">

A sintaxe de plural do `vue-i18n` (`"no item | one item | {count} items"`) não é ICU e não é portável. Uma exportação de TMS não a produz, e os tradutores precisam ser avisados sobre ela. O `vue-i18n` consegue ler ICU com um message compiler customizado, o Tolgee lê nativamente, e o Intlayer lê strings ICU ou `vue-i18n` pela sua opção `format`. Combine o formato antes que o primeiro catálogo exista.

</Accordion>
<Accordion header="App grande, muitas rotas, orçamento de bundle ou de payload SSR">

Planeje conteúdo com escopo e carregamento dinâmico desde o primeiro dia. O `vue-i18n` chegou a 0% de vazamento no benchmark, mas só com namespaces por rota configurados à mão, e nada os garante: um componente compartilhado que importa um namespace global desfaz a divisão sem avisar. O Intlayer declara o conteúdo por componente para que uma rota importe apenas os dicionários que usa, embora o benchmark Vue ainda não tenha confirmado isso. O Paraglide depende do tree-shaking das funções geradas e não tem carregamento por locale.

</Accordion>
<Accordion header="Segurança de tipos é inegociável">

O `vue-i18n` pode ser tipado passando um generic de schema ao `createI18n`. Funciona, e quebra no momento em que os catálogos são carregados sob demanda, porque o schema descreve mensagens que talvez ainda não estejam lá. Se você não quer manter isso, escolha uma biblioteca cujos tipos são gerados a partir do conteúdo: Paraglide ou Intlayer. O artigo [detectar traduções ausentes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/detecting_missing_translations.md) compara o que cada um detecta no build.

- [Detectar traduções ausentes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/detecting_missing_translations.md)

</Accordion>
<Accordion header="O conteúdo vai além de labels de UI">

Páginas em markdown, frases com um `<RouterLink>` no meio, componentes por locale. O `vue-i18n` tem o `<i18n-t>` para interpolação de componentes, que funciona e é verboso. Os nós de conteúdo do Intlayer aceitam markdown, HTML e objetos aninhados diretamente, o que se encaixa melhor quando o app tem muito conteúdo.

</Accordion>
<Accordion header="As traduções serão produzidas por IA">

Nesse caso, o JSON centralizado não tem mais nenhum consumidor que o justifique. Conteúdo colocalizado mais uma CLI que preenche os locales ausentes é o caminho mais curto. O comando `fill` do Intlayer roda com a sua própria API key (OpenAI, Anthropic, Mistral, Gemini) e só retraduz o que mudou.

</Accordion>
</AccordionGroup>

## Nuxt i18n: o que o @nuxtjs/i18n adiciona

O `@nuxtjs/i18n` é o `vue-i18n` mais o que um site Nuxt precisa em volta dele:

- Rotas localizadas: uma estratégia de roteamento (`prefix`, `prefix_except_default`, `prefix_and_default` ou `no_prefix`) e helpers como `useLocalePath`, `useSwitchLocalePath` e `<NuxtLinkLocale>`.
- Detecção do idioma a partir do navegador, guardado em um cookie.
- Tags de SEO: o `useLocaleHead` gera os links `hreflang`, o `og:locale` e o `<html lang>`.
- Arquivos de locale carregados por locale em vez de todos na inicialização.

Só isso já justifica o módulo para um site de conteúdo com poucas páginas. Ele compartilha o limite do `vue-i18n`: um catálogo cobre um locale inteiro, então, a partir de umas dez páginas, o payload de SSR carrega o texto de todas as rotas. Dividi-lo significa configurar mensagens por rota à mão ou migrar para conteúdo com escopo.

Para manter a API do `@nuxtjs/i18n` enquanto o Intlayer serve o conteúdo, o [adaptador de compatibilidade `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/nuxtjs-i18n.md) replica seus composables de roteamento. O [guia do Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nuxt.md) cobre uma configuração do zero.

- [Adaptador de compatibilidade `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/nuxtjs-i18n.md)
- [Guia do Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nuxt.md)

## Onde cada biblioteca deixa a desejar

- **`vue-i18n`**: runtime pesado, formato de plural próprio, tipos opcionais e frágeis com lazy loading, sem escopo por rota por padrão, chaves mortas que se acumulam em silêncio. Deixar `legacy: true` em um app Vue 3 mantém a camada de compatibilidade com o Vue 2 e perde a tipagem do `useI18n()`.
- **`fluent-vue`**: sintaxe de mensagens agradável, sem tipos de chaves, e o setup Vite padrão coloca todos os idiomas em todas as páginas.
- **`@tolgee/vue`**: sem tipos de chaves, e a edição em contexto é o principal motivo para escolhê-lo.
- **Paraglide**: arquivos gerados commitados no repositório, regeneração antes de cada push, e o locale é resolvido a cada chamada de mensagem em vez de ser lido de uma store reativa. O projeto entrou para a General Translation em novembro de 2026.
- **Intlayer**: plugin de build obrigatório, ecossistema menor, sintaxe nativa que não é ICU (o ICU passa pela opção `format` ou pelos adaptadores de compatibilidade), divisão por rota ainda não confirmada pelo benchmark Vue e conteúdo espalhado pela codebase por design, então exportar um único JSON para um tradutor exige tooling.

## Como cada opção fica no código

O mesmo componente, um resumo de carrinho com um título e um plural, escrito com cada candidato. A parte interessante não é o template, e sim onde o conteúdo fica e o que o `vue-tsc` sabe sobre ele.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inglês">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="Francês">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Espanhol">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Os plurais separados por pipe são o formato próprio do vue-i18n, não ICU, e `{count}` é uma interpolação nomeada. Os templates também podem chamar o `$t` global. O `t` aceita qualquer string, a menos que você passe um generic de schema de mensagens ao `createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="Inglês">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="Francês">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Espanhol">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

A sintaxe do Fluent lida bem com plurais e variantes gramaticais. Os ids de mensagem são strings sem tipo, e o plugin Vite coloca todos os locales em todas as páginas.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Inglês">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Francês">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Espanhol">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Cada mensagem é uma função gerada e tipada, então uma chave ausente é um erro de import. A pasta `paraglide/` é gerada no seu repositório e regenerada a cada mudança.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      pt: "Seu carrinho",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      pt: plural({ one: "{{count}} item", other: "{{count}} itens" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

Todos os locales em um único arquivo ao lado do componente. Os tipos são gerados no build, então `title` tem autocompletar e um erro de digitação faz o `vue-tsc` falhar. `<title />` renderiza um nó que o editor visual consegue alcançar; `{{ items(props.count) }}` retorna a string simples.

  </Tab>
</Tabs>

Já usa o `vue-i18n`? O [adaptador de compatibilidade `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/vue-i18n.md) cria um alias do pacote no nível do bundler, para que `useI18n()`, `$t`, os plurais com pipe e o `v-t` continuem funcionando enquanto o Intlayer serve o conteúdo. O [guia de migração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_vue-i18n_to_intlayer.md) explica como abandonar o adaptador depois, e existe um [específico para o Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_nuxtjs_i18n_to_intlayer.md).

- [Adaptador de compatibilidade `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/vue-i18n.md)
- [Guia de migração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_vue-i18n_to_intlayer.md)
- [Guia de migração específico para o Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_nuxtjs_i18n_to_intlayer.md)

## Antes de decidir

Uma tabela de funcionalidades diz o que uma biblioteca faz hoje. Estes pontos dizem como vai ser conviver com ela.

**Verifique a atividade do repositório.**

Commits, tempo de resposta às issues e se a última versão minor saiu este ano. Um design sólido sem mantenedor é uma migração esperando para acontecer.

![Tier list das bibliotecas de i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Pergunte quem paga o mantenedor e o que ele vende.**

Várias bibliotecas de i18n para Vue estão ligadas a uma empresa que vende gestão de traduções:

- `vue-i18n`: o Crowdin é sponsor do mantenedor no GitHub.
- `@tolgee/vue`: a biblioteca é a porta de entrada para a plataforma do próprio Tolgee.
- Paraglide: entrou para a General Translation em 16 de novembro de 2026, e seu README agora recomenda a GT para traduzir os arquivos de mensagens.

Os mantenedores precisam de financiamento, e o patrocínio é como a maior parte do open source sobrevive. Mesmo assim, isso molda o roadmap: uma empresa que cobra por palavra hospedada ou processada tem pouco motivo para tornar a tradução gratuita dentro do seu tooling. O Intlayer não cobra por palavra. O `intlayer fill` chama o modelo com a sua própria chave, e o [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md) não tem limite de assentos, palavras ou projetos.

- [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)

**Está pronta para agentes de IA?**

Os agentes ainda têm dificuldade com i18n: esquecem locales, inventam chaves e misturam sintaxes de mensagem. A biblioteca traz [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md) ou um [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md) para que o agente possa listar, preencher e testar o conteúdo? E o carregamento do conteúdo é otimizado por padrão, ou alguém precisa revisar namespaces e lazy imports a cada trimestre?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)
- [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)

**Detecção de conteúdo não utilizado.**

Os catálogos só crescem. O build do Intlayer remove os campos não utilizados e os registra no log (`build.purge`). O Paraglide chega lá pela arquitetura, já que uma função de mensagem nunca chamada é eliminada por tree-shaking. Todas as outras deixam a limpeza por sua conta.

**Experiência do desenvolvedor.**

Procure um [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md) ou uma [extensão para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md) que mostre as traduções no hover, uma [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md) para preencher e testar o conteúdo, um [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) que extraia as strings hardcoded e uma forma de quem não é desenvolvedor editar o conteúdo ([editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) ou [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)) sem pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)
- [Extensão para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
- [Compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)
- [Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

## Perguntas frequentes

<FAQ>

<Question title="O vue-i18n ainda é a escolha padrão certa em 2027?">

Para a maioria dos apps Vue, sim. O ecossistema é o maior, a documentação é completa e os custos são previsíveis: um runtime pesado, um formato de plural próprio e um escopo por rota que você precisa construir e defender por conta própria.

</Question>

<Question title="Qual versão do vue-i18n funciona com o Vue 3?">

A versão 9 e as posteriores são para o Vue 3; a versão 8 é para o Vue 2. No Vue 3, use a Composition API (`legacy: false`) e o `useI18n()` no `<script setup>`.

</Question>

<Question title="Devo usar o @nuxtjs/i18n ou configurar o vue-i18n à mão no Nuxt?">

Use o módulo, a menos que o seu roteamento seja incomum ou o seu app tenha poucas páginas. Configurar à mão significa reconstruir por conta própria as rotas por locale, o middleware, o `hreflang` e o sitemap, e isso é mais trabalhoso do que parece.

</Question>

<Question title="Preciso de uma biblioteca baseada em compilador?">

Só se o tamanho do bundle, o payload de SSR, os tipos gerados ou as verificações de chaves ausentes no build forem requisitos reais. O artigo [i18n com compilador vs declarativo](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md) explica o que os compiladores oferecem e onde podem errar.

- [i18n com compilador vs declarativo](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md)

</Question>

<Question title="A escolha da biblioteca afeta o SEO?">

Indiretamente. Os crawlers se importam com o roteamento, o `hreflang`, o `<html lang>` e se o texto está no HTML renderizado no servidor. Veja o [guia de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/hreflang_guide_multilingual_seo.md).

- [Guia de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Para ir mais longe

- [Benchmark i18n para Vue: tamanho do bundle, vazamento e tempos de troca de locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/vue.md)
- [vue-i18n vs Intlayer, funcionalidade por funcionalidade](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/vue-i18n_vs_intlayer.md)
- [O vue-i18n está ultrapassado?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/is_vue-i18n_outdated.md)
- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)
- [i18n com compilador vs declarativo](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md)
- [i18n por componente vs centralizado](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/per-component_vs_centralized_i18n.md)
- [Configurar o i18n em um app Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+vue.md)
- [App Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nuxt.md)

O mesmo guia para

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_solid_i18n_library.md)
