---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "i18n para Svelte e SvelteKit: a melhor biblioteca em 2027"
description: "svelte-i18n, Paraglide, Tolgee, wuchale e Intlayer comparados para Svelte 5 e SvelteKit: tamanho do bundle, vazamento, tipos de chaves e SSR, com dados de benchmark."
keywords:
  - melhor biblioteca i18n svelte
  - svelte i18n
  - sveltekit i18n
  - internacionalização svelte
  - localização svelte
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - comparação de bibliotecas i18n svelte
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# Melhor biblioteca i18n para Svelte com SvelteKit e Vite: como escolher em 2027

O Svelte não traz nada para i18n. Nenhum `$t`, nenhuma primitiva de locale, nenhum formato de mensagem. Todas as opções são de terceiros, e o ecossistema Svelte é onde o i18n em tempo de compilação foi mais longe, então os candidatos diferem mais entre si do que no React ou no Vue.

Este guia cobre Vite + Svelte e SvelteKit. Os números vêm do [benchmark Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/svelte.md) executado em 5 de dezembro de 2026: o mesmo app Vite + Svelte de 10 páginas e 10 locales construído com cada biblioteca.

- [Benchmark Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/svelte.md)

## Resposta curta

Estas escolhas padrão cobrem a maioria dos projetos.

- **Você tem uma SPA Vite com `svelte-i18n` e ela funciona**: fique com ela. É a opção mais documentada e lê ICU. Mas cada catálogo de locale é enviado inteiro: no benchmark, 90% do texto traduzido de uma página pertencia a outras páginas.
- **Você usa SvelteKit**: escolha uma biblioteca que mantenha o locale por requisição, e não em uma store no nível de módulo. O Paraglide e o Intlayer cuidam disso. Com o `svelte-i18n`, você faz a configuração por conta própria (veja a seção sobre SvelteKit abaixo).
- **Suas traduções chegam em ICU de um TMS ou de uma agência**: `svelte-i18n`, ou Tolgee se você quiser edição em contexto. Os dois leem ICU nativamente.
- **Você quer o menor runtime e aceita arquivos gerados no repositório**: Paraglide. A biblioteca tem 1.8 KB, mas todos os locales de uma mensagem são enviados com a página.
- **Você quer chaves tipadas e o mínimo de JavaScript por página, sem arquivos gerados no repositório**: Intlayer. No modo dinâmico, ele adicionou 11.2 KB por página em relação ao app sem i18n, o menor valor do conjunto.

## Índice

<TOC/>

## Seis perguntas a responder antes de comparar bibliotecas

1. **SPA Vite ou SvelteKit?** Em uma SPA, uma store no nível de módulo funciona bem. No SvelteKit, ela é compartilhada entre as requisições no servidor, o que muda a lista de candidatos (veja a seção sobre SvelteKit).
2. **Quem escreve as traduções?** Desenvolvedores, um TMS, uma agência que entrega strings ICU ou um pipeline de IA. O `svelte-i18n` e o Tolgee falam ICU. O Paraglide e o `typesafe-i18n` usam sintaxe própria. Alinhe com o fornecedor.
3. **Quantos locales e quantas páginas?** Dois locales e cinco páginas podem enviar tudo. Dez locales e quarenta rotas não podem, e a diferença entre catálogos em runtime e mensagens compiladas passa a ser o custo principal.
4. **Você precisa de tipos nas chaves?** `$_("cart.totl")` é uma falha em runtime no `svelte-i18n`. Bibliotecas em tempo de compilação transformam isso em um erro de tipo por construção.
5. **Stores do Svelte 4 ou runes do Svelte 5?** As runes mudam a sintaxe do estado do locale, não o problema de compartilhamento. Mas `$state` em um arquivo `.ts` compila para uma variável simples, então o runtime da biblioteca precisa entender runes se você estiver no Svelte 5.
6. **Você aceita arquivos gerados no repositório?** O Paraglide e o `typesafe-i18n` geram JavaScript ou TypeScript na sua árvore de código-fonte. Algumas equipes não veem problema nisso, outras têm conflitos de merge em cada branch paralela.

Anote as respostas. Tudo o que vem a seguir faz referência a elas.

## O panorama em uma imagem

O i18n no Svelte chegou mais tarde do que no React ou no Vue e pulou direto para as ondas de tempo de compilação.

![História das bibliotecas de i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Dicionários em runtime (2019 a 2020): svelte-i18n, sveltekit-i18n">

Catálogos JSON, ICU interpretado no navegador via `intl-messageformat`, locale em stores no nível de módulo (`$locale`, `$_`). O mais adotado, bem documentado; a configuração de SSR fica por sua conta.

</Accordion>
<Accordion header="Tipos gerados (2020 a 2022): typesafe-i18n">

Um gerador observa seus catálogos e emite accessors tipados (`$LL.cart.total()`). Modelo sólido, arquivos gerados no repositório, e o repositório não teve muita atividade recentemente.

</Accordion>
<Accordion header="Compilador e conteúdo colocalizado (2022 a 2026): Paraglide, wuchale, Intlayer">

O Paraglide compila cada mensagem em uma função exportada, para que o bundler elimine por tree-shaking o que uma rota nunca chama. O `wuchale` extrai as strings do markup no build. O Intlayer declara o conteúdo por componente e gera tipos e dicionários por componente.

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

O `svelte-i18n` fica no canto superior esquerdo por padrão: `register("fr", () => import("./fr.json"))` dá carregamento dinâmico por locale, mas um catálogo de locale é um único objeto, e carregá-lo carrega o texto de todas as páginas. O Paraglide segue o caminho oposto: cada mensagem é um export próprio, então o tree-shaking elimina o eixo das páginas, mas não há carregamento por locale. O Intlayer trata o eixo das páginas com declarações por componente e o eixo dos locales com imports dinâmicos.

Se a sua resposta à pergunta 3 foi "muitas páginas", dê mais peso a esta seção do que a qualquer preferência de API. O artigo [i18n por componente vs centralizado](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/per-component_vs_centralized_i18n.md) trata do lado da manutenção desse mesmo trade-off.

- [i18n por componente vs centralizado](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/per-component_vs_centralized_i18n.md)

## Os candidatos

![Ecossistema de bibliotecas i18n para Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Biblioteca        | Modelo de conteúdo                  | Tipos de chaves             | Formato de mensagem            | Tamanho da biblioteca (gzip) |
| :---------------- | :---------------------------------- | :-------------------------- | :----------------------------- | :--------------------------- |
| `svelte-i18n`     | Catálogos JSON por locale           | Não (union escrita à mão)   | ICU                            | 16.6 KB                      |
| `@tolgee/svelte`  | Central, edição em contexto         | Não                         | ICU                            | 13.0 KB                      |
| `svelte-intlayer` | `.content.ts` ao lado do componente | Gerados, ativos por padrão  | Intlayer (+ ICU via adaptador) | 3.8 KB                       |
| Paraglide         | Funções de mensagem geradas         | Gerados                     | Próprio                        | 1.8 KB                       |
| `wuchale`         | Extraído do markup no build         | Desnecessários (sem chaves) | Próprio                        | Não medido                   |
| `typesafe-i18n`   | Módulos TS gerados                  | Gerados                     | Próprio                        | Fora do benchmark            |

O tamanho da biblioteca é a store mais o accessor em um componente vazio, após bundling e minificação. Sozinho, ele diz pouco: o runtime do Paraglide é pequeno porque o código é gerado no seu repositório. O que os usuários baixam é a biblioteca mais o conteúdo da página, que a próxima tabela mede.

### O que uma página realmente envia

Mesmo app, medido por página. O app sem i18n pesa 31.5 KB de JavaScript (gzip). "JS extra" é o melhor resultado que cada biblioteca alcançou entre quatro estratégias de carregamento. As colunas de vazamento usam o carregamento dinâmico sem namespaces, ou o único modo que a biblioteca suporta.

| Biblioteca       | JS extra por página (melhor estratégia) | Conteúdo de outras páginas | Conteúdo de outros locales |
| :--------------- | :-------------------------------------- | :------------------------- | :------------------------- |
| Intlayer         | +11.2 KB                                | 58.7%                      | 19.3%                      |
| `@tolgee/svelte` | +17.5 KB                                | 90.0%                      | 0%                         |
| `svelte-i18n`    | +24.4 KB                                | 90.0%                      | 23.1%                      |
| Paraglide        | +29.4 KB                                | 63.1%                      | 50.0% (sem modo dinâmico)  |
| `wuchale`        | +46.8 KB                                | 89.8%                      | Não medido                 |

Versões: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n` e `wuchale` têm resultados parciais em alguns modos. Os [resultados brutos](https://github.com/intlayer-org/benchmark-i18n/tree/main) incluem todas as páginas e todos os locales.

- [Resultados brutos](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Leia a coluna de outras páginas em relação a um piso: o app sem i18n já marca 61.6%, porque esta SPA Vite empacota o markup de todas as páginas junto. O Intlayer e o Paraglide ficam nesse piso, então quase não adicionam nada de outras páginas. As bibliotecas baseadas em catálogos chegam a 90%. No eixo dos locales, o Tolgee foi o único com 0%, e o Paraglide envia todos os locales de cada mensagem.

As tabelas não mostram os custos de fluxo de trabalho. O Paraglide gera código no seu repositório, o que significa uma etapa de regeneração antes de cada commit e conflitos de merge nos arquivos gerados. O Intlayer exige um plugin de bundler (`vite-intlayer`), então não roda em um setup sem build.

## i18n no SvelteKit: um locale por requisição

Em uma SPA Vite, uma store no nível de módulo é correta: uma aba, um usuário, um locale. No SvelteKit, o mesmo módulo roda no servidor para todos os visitantes, então um locale definido durante uma requisição é lido pela seguinte, e a requisição B é renderizada no idioma da requisição A. O bug só aparece com tráfego concorrente, e é por isso que costuma chegar à produção.

O que cada candidato faz a respeito:

- **`svelte-i18n`**: a store fica no nível de módulo. Você lê o locale no `hooks.server.ts`, passa-o por `locals` e `load` e depois faz o `setContext` você mesmo.
- **Paraglide**: traz uma integração com o SvelteKit que cuida do roteamento e lê o locale a cada chamada de mensagem, em vez de usar uma store compartilhada.
- **Intlayer**: um segmento de rota opcional `[[locale=locale]]`, detecção do locale a partir dos headers e cookies no `hooks.server.ts`, e `setupIntlayer(data.locale)` no layout raiz, que coloca o locale no context. O [guia do SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_svelte_kit.md) percorre cada arquivo.

- [Guia do SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_svelte_kit.md)

Resolva duas questões de roteamento antes de escolher a biblioteca: se o locale padrão recebe prefixo (`/en/about` ou `/about`) e de onde a primeira requisição lê o locale (URL, cookie ou `Accept-Language`). As duas pesam mais para o SEO do que a própria biblioteca.

## Atividade de commits

Os commits mostram quanto trabalho é investido em cada projeto. Monorepos contam todos os pacotes que publicam, então leia o número como um sinal de atividade, não de qualidade.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## Downloads no npm

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

Os downloads medem a inércia. Uma biblioteca lançada anos atrás continua sendo instalada por todos os projetos que a escolheram na época e por cada execução da CI, e os assistentes de IA sugerem as bibliotecas que mais viram no treinamento, o que soma ainda mais downloads.

## Combine suas respostas com uma biblioteca

<AccordionGroup>
<Accordion header="SPA Vite, equipe pequena, poucos locales">

`svelte-i18n`. É a opção mais documentada, o `$_` se lê com naturalidade no markup, e `register` mais `waitLocale()` cobrem o lazy loading por locale. Condicione a primeira renderização a `isLoading`, senão as chaves brutas aparecem por um instante. Se o app puder ganhar um servidor mais tarde, coloque o locale no context do Svelte desde o primeiro dia em vez de depender da store do módulo; isso não custa nada agora e evita um bug que só aparece em produção depois.

</Accordion>
<Accordion header="As traduções vêm de um TMS ou de uma agência que entrega ICU">

O `svelte-i18n` é nativo em ICU via `intl-messageformat`, então se conecta diretamente à maioria dos fornecedores. O Tolgee também lê ICU. O Paraglide e o `typesafe-i18n` usam sintaxe própria e precisam de conversão. O Intlayer lê ICU pelo seu adaptador `svelte-i18n`, que mantém seus catálogos como estão. O formato `.content.ts` próprio dele usa uma sintaxe de plural própria, então um pipeline ICU deve passar pelo adaptador.

</Accordion>
<Accordion header="Segurança de tipos é inegociável">

Qualquer coisa menos um setup `svelte-i18n` puro, em que a única tipagem é uma union escrita à mão que se distancia do JSON imediatamente. O `typesafe-i18n`, o Paraglide e o Intlayer geram tipos a partir do conteúdo. Verifique a atividade do repositório do `typesafe-i18n` antes de apostar uma codebase nele. O artigo [detectar traduções ausentes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/detecting_missing_translations.md) compara o que cada um detecta no build.

- [Detectar traduções ausentes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/detecting_missing_translations.md)

</Accordion>
<Accordion header="Você não quer arquivos gerados no repositório">

Isso elimina o Paraglide e o `typesafe-i18n`. O `svelte-i18n` e o Intlayer mantêm sua saída em `node_modules` ou em um diretório de build; com o Intlayer, os arquivos `.content.ts` são código-fonte escrito à mão, e os dicionários compilados e os tipos ficam em `.intlayer/`, que é ignorado.

</Accordion>
<Accordion header="As traduções serão produzidas por IA">

Nesse caso, o JSON centralizado não tem mais nenhum consumidor que o justifique. Conteúdo colocalizado mais uma CLI que preenche os locales ausentes é o caminho mais curto. O comando `fill` do Intlayer roda com a sua própria API key (OpenAI, Anthropic, Mistral, Gemini) ou com um modelo local, e só traduz o que mudou. O Tolgee vende tradução com IA hospedada, e o README do Paraglide agora indica a General Translation para o mesmo trabalho.

</Accordion>
</AccordionGroup>

## Onde cada biblioteca deixa a desejar

- **`svelte-i18n`**: o runtime mais pesado do conjunto, sem tipos de chaves, sem divisão por página e com uma store no nível de módulo que vaza entre requisições no SvelteKit, a menos que você configure o context por conta própria.
- **Tolgee**: sem tipos de chaves, sem divisão por página (90% de conteúdo de outras páginas); a edição em contexto é o argumento de venda.
- **`typesafe-i18n`**: um processo de watcher, arquivos gerados no repositório e um repositório com pouca atividade recentemente.
- **Paraglide**: arquivos gerados commitados no repositório e regenerados antes de cada push, conflitos de merge em branches paralelas, todos os locales de uma mensagem são enviados com ela, e o locale é resolvido a cada chamada em vez de ser lido de uma store. Desde novembro de 2026, o projeto pertence à General Translation.
- **`wuchale`**: ideia de extração interessante, ainda em fase inicial. Só resultados parciais no benchmark Svelte, problemas de reatividade no do React e documentação escassa.
- **Intlayer**: plugin de build obrigatório, ecossistema menor, ICU só pelo adaptador e conteúdo espalhado pela codebase por design, então exportar um único JSON para um tradutor exige tooling. No modo dinâmico, o benchmark ainda encontrou 19.3% de conteúdo de outros locales em uma página.

## Como cada opção fica no código

O mesmo componente, um resumo de carrinho com um título e um plural, escrito com cada candidato. Compare onde o conteúdo fica, como o locale é armazenado e o que o type checker sabe.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inglês">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Francês">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU via `intl-messageformat`, locale em uma store no nível de módulo. O `$_` aceita qualquer string; a única tipagem é uma union que você escreve à mão.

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
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Cada mensagem é uma função gerada e tipada, eliminada por tree-shaking se nunca for chamada. A pasta `paraglide/` é gerada no seu repositório, e o locale é lido a cada chamada em vez de vir de uma store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inglês">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="Francês">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Accessors tipados gerados por um processo de watcher. O modelo é sólido; os arquivos gerados ficam no repositório e o projeto tem tido pouca atividade recentemente.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ pt: "Seu carrinho", en: "Your cart", fr: "Votre panier" }),
    items: t({
      pt: plural({ one: "{{count}} item", other: "{{count}} itens" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

Todos os locales em um único arquivo ao lado do componente. O `useIntlayer` retorna uma readable store, então `$content` é a auto-subscription que você já conhece, e o locale fica no context (seguro para SSR) em vez de em um singleton de módulo.

  </Tab>
</Tabs>

Já usa o `svelte-i18n`? O [adaptador de compatibilidade `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/svelte-i18n.md) cria um alias do pacote no nível do bundler, para que `$_`, `$date`, `$number` e suas chaves planas continuem funcionando enquanto o Intlayer serve o conteúdo.

- [Adaptador de compatibilidade `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/svelte-i18n.md)

## Antes de decidir

**Verifique a atividade do repositório.**

Commits, tempo de resposta às issues e se a última versão minor saiu este ano. Um design sólido sem mantenedor é uma migração esperando para acontecer.

**Não escolha pelos downloads no npm.**

A biblioteca mais instalada é a que saiu primeiro, não a que se encaixa em uma codebase Svelte de 2027. Os downloads medem o histórico, não a adequação.

![Tier list das bibliotecas de i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Pergunte quem paga o mantenedor e o que ele vende.**

Dois dos candidatos para Svelte levam a uma empresa que vende tradução:

- Paraglide: entrou para a General Translation em 16 de novembro de 2026, e seu README agora recomenda a GT para traduzir os arquivos de mensagens.
- Tolgee: a biblioteca é a porta de entrada para a plataforma do próprio Tolgee.

Os mantenedores precisam de financiamento, e o patrocínio é como a maior parte do open source sobrevive. Mesmo assim, isso molda o roadmap: uma empresa que cobra por palavra hospedada ou por palavra processada tem pouco motivo para tornar a tradução gratuita dentro do seu tooling. O Intlayer não cobra por palavra. O `intlayer fill` chama o modelo com a sua própria chave, e o [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md) não tem limite de assentos, palavras ou projetos.

- [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)

**Está pronta para agentes de IA?**

Os agentes ainda têm dificuldade com i18n: esquecem locales, inventam chaves e misturam sintaxes de mensagem. A biblioteca traz [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md) ou um [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md) para que o agente possa listar, preencher e testar o conteúdo? E o carregamento do conteúdo é otimizado por padrão, ou alguém precisa revisar namespaces e lazy imports a cada trimestre?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)
- [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)

**Detecção de conteúdo não utilizado.**

Os catálogos só crescem. O build do Intlayer remove os campos não utilizados e os registra no log (`build.purge`). O Paraglide chega lá pela arquitetura, já que uma função de mensagem nunca chamada é eliminada por tree-shaking. Todas as outras deixam a limpeza por sua conta.

**Experiência do desenvolvedor.**

Tempo até a primeira string traduzida, suporte no editor ([extensão para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md) com hover e go-to-definition), um [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) que extrai as strings hardcoded dos seus componentes e uma forma de quem não é desenvolvedor editar o conteúdo ([editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)) sem pull request.

- [Extensão para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)
- [Compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)
- [Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)

## Perguntas frequentes

<FAQ>

<Question title="O svelte-i18n ainda é a escolha padrão certa em 2027?">

Para uma SPA Vite com um catálogo pequeno, sim. É a opção mais documentada, e a compatibilidade com ICU importa para muitas equipes. No SvelteKit ou acima de algumas dezenas de páginas, seus custos (sem tipos, sem escopo, store compartilhada) começam a se acumular.

</Question>

<Question title="Qual biblioteca de i18n para Svelte é segura para SSR no SvelteKit?">

Uma que mantenha o locale por requisição: o Paraglide o resolve a cada chamada, o Intlayer o guarda no context do Svelte. O `svelte-i18n` também funciona, desde que você passe o locale por `locals`, `load` e `setContext` por conta própria.

</Question>

<Question title="O tree-shaking do Paraglide é real?">

Para as páginas, sim: no benchmark, o Paraglide quase não adicionou nada de outras páginas. Ele não divide por locale, então todos os locales de uma mensagem são enviados com a página. Verifique os dois pontos na sua própria stack.

</Question>

<Question title="A escolha da biblioteca afeta o SEO?">

Indiretamente. Os crawlers se importam com o roteamento, o `hreflang`, o `<html lang>` e se o texto está no HTML renderizado no servidor. Veja o [guia de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/hreflang_guide_multilingual_seo.md).

- [Guia de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Para ir mais longe

- [Benchmark i18n para Svelte: tamanho do bundle, vazamento e tempos de troca de locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/svelte.md)
- [Adaptador de compatibilidade drop-in para `svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/svelte-i18n.md)
- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)
- [i18n com compilador vs declarativo](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md)
- [i18n por componente vs centralizado](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/per-component_vs_centralized_i18n.md)
- [Como a otimização do bundle funciona no build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md)
- [Configurar o i18n em um app Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+svelte.md)
- [App SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_svelte_kit.md)

O mesmo guia para

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_solid_i18n_library.md)
