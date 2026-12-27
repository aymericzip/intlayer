---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Melhor solução i18n para Svelte em 2027 - Relatório de Benchmark
description: Compare bibliotecas de internacionalização (i18n) para Svelte como svelte-i18n, Paraglide, Tolgee e Intlayer. Relatório de desempenho detalhado sobre tamanho do bundle, vazamento e reatividade.
keywords:
  - benchmark
  - i18n
  - intl
  - svelte
  - desempenho
  - intlayer
slugs:
  - doc
  - benchmark
  - svelte
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-svelte-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Atualização dos resultados do benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Update benchmark results"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Atualização dos resultados do benchmark"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Adicionar comparativo de estrelas do GitHub"
  - version: 8.7.12
    date: 2026-01-06
    changes: "Inicialização do benchmark"
---

# Bibliotecas i18n para Svelte - Relatório de Benchmark 2027

Criei a mesma aplicação Svelte (10 páginas, 10 idiomas) com cada biblioteca i18n e medi o que o navegador baixa.

## Índice

<Toc/>

## Benchmark Interativo

<I18nBenchmark framework="vite-svelte" vertical/>

## Referência de resultados:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Ver dados completos do benchmark](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md)
- [Ver o repositório completo do benchmark](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Introdução

As soluções de internacionalização estão entre as dependências mais pesadas em um app Svelte. O principal risco é enviar conteúdo desnecessário: traduções para outras páginas e outros locais no bundle de uma única rota.

À medida que seu app cresce, esse problema pode rapidamente explodir o JavaScript enviado ao cliente e tornar a navegação lenta.

Na prática, para as implementações menos otimizadas, uma página internacionalizada pode acabar sendo várias vezes mais pesada do que a versão sem i18n.

O outro impacto é na experiência do desenvolvedor (DX): como você declara conteúdo, tipos, organização de namespaces, carregamento dinâmico e reatividade quando o local muda.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## TL;DR

- **Intlayer**: A escolha mais eficiente em desempenho (v9.5.10), com as páginas mais leves: 42.7 KB com carregamento dinâmico.
- **Paraglide**: Forte candidato para tree-shaking, mas possui uma experiência de desenvolvedor mais complexa e overhead de reatividade.
- **Tolgee**: Plataforma de tradução rica em recursos com edição in-context, mas bastante pesada (~13.0kb, cerca de 3.4× Intlayer), e em configurações estáticas apresenta vazamento substancial entre páginas (90% de vazamento de página).
- **svelte-i18n**: Abrangente e padrão para Svelte, mas carrega um peso de bundle muito maior (~4.4× o Intlayer).

![JavaScript descarregado por página com 4 bibliotecas i18n para Svelte, estático e scoped dynamic: de 42.7 KB com svelte-intlayer a 106.3 KB com svelte-i18n, contra 31.5 KB sem i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_svelte.svg?raw=true)

## Teste seu app

O [scanner de SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito verifica esses problemas nas suas próprias páginas.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## O problema

Duas alavancas são essenciais para limitar o custo de um app multilíngue:

- Dividir o conteúdo por página / namespace para no carregar dicionários inteiros quando não for necessário.
- Carregar o local correto dinamicamente, apenas quando necessário.

Entendendo as limitações técnicas dessas abordagens:

**Carregamento dinâmico**

Sem carregamento dinâmico, a maioria das soluções mantém as mensagens na memória desde o primeiro render, o que adiciona um overhead significativo para apps com muitas rotas e locais.

Com carregamento dinâmico, você aceita uma troca: menos JS inicial, mas às vezes uma requisição extra ao trocar de idioma.

**Divisão de conteúdo (Splitting)**

Sintaxes construídas em torno de `t('a.b.c')` são muito convenientes, mas frequentemente incentivam a manutenção de grandes objetos JSON em tempo de execução. Esse modelo torna o tree-shaking difícil, a menos que a biblioteca ofereça uma estratégia real de divisão por página.

## Metodologia

Para este benchmark, comparamos as seguintes bibliotecas:

- `Base App` (Sem biblioteca i18n)
- [`svelte-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/svelte-intlayer/exports.md) (v9.5.10)
- [`svelte-i18n`](https://github.com/kaisermann/svelte-i18n) (v4.0.1)
- [`@tolgee/svelte`](https://github.com/tolgee/tolgee-js) (v7.2.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

Estas são as versões que avaliei. O relatório de dezembro mediu versões mais recentes. Os tamanhos abaixo vêm desse relatório.

O framework é `Svelte` com um app multilíngue de **10 páginas** e **10 idiomas**.

Comparamos **quatro estratégias de carregamento**:

| Estratégia                | Sem namespaces (global)                          | Com namespaces (scoped)                                               |
| :------------------------ | :----------------------------------------------- | :-------------------------------------------------------------------- |
| **Carregamento estático** | **Static**: Tudo na memória ao iniciar.          | **Scoped static**: Dividido por namespace; tudo carregado ao iniciar. |
| **Carregamento dinâmico** | **Dynamic**: Carregamento sob demanda por local. | **Scoped dynamic**: Carregamento granular por namespace e local.      |

## Resumo das estratégias

- **Static**: Simples; sem latência de rede após o carregamento inicial. Desvantagem: grande tamanho de bundle.
- **Dynamic**: Reduz o peso inicial (lazy-loading). Ideal quando você tem muitos locais.
- **Scoped static**: Mantém o código organizado (separação lógica) sem requisições de rede extras complexas.
- **Scoped dynamic**: Melhor abordagem para _code splitting_ e desempenho. Minimiza a memória carregando apenas o que a view atual e o local ativo precisam.

### O que medi:

Cada página foi aberta em um navegador real, e os tamanhos são em gzip.

- **Tamanho da biblioteca de internacionalização**: Após bundling, tree-shaking e minificação, o tamanho da biblioteca i18n é o tamanho do código de providers + stores em um componente vazio. Não inclui o carregamento de arquivos de tradução.

- **JavaScript por página**: Para cada rota de benchmark, quanto script o navegador puxa nessa visita, em média nas páginas do conjunto (e entre locales onde o relatório as agrupa).

- **Vazamento de outros locales**: É o conteúdo da mesma página mas em outro idioma que seria carregado por engano na página auditada. Este conteúdo é desnecessário e deve ser evitado. (ex: conteúdo da página `/fr/about` no bundle da página `/en/about`)

- **Vazamento de outras rotas**: A mesma ideia para **outras telas** do app: se a sua cópia vem junto quando você apenas abriu uma página. (ex: conteúdo da página `/en/about` no bundle da página `/en/contact`). Uma pontuação alta sugere splitting fraco ou bundles muito amplos.

- **Tamanho médio do bundle do componente**: Peças comuns da UI são medidas **uma de cada vez** em vez de se esconder dentro de um número gigante do app. Mostra se a internacionalização silenciosamente inflaciona componentes cotidianos. Por exemplo, se seu componente fizer rerender, carregará todos esses dados da memória. Anexar um JSON gigante a qualquer componente é como conectar um grande armazenamento de dados não utilizados que desacelerará o desempenho de seus componentes.

- **Responsividade da troca de idioma**: Eu troco o idioma usando o controle do próprio app e cronometro quanto tempo leva até a página ter claramente mudado, o que um visitante notaria, não um micro-passo de laboratório.

- **Trabalho de renderização após uma troca de idioma**: Um follow-up mais estreito: quanto esforço a interface levou para repintar para o novo idioma uma vez que a troca está em andamento. Útil quando o tempo "sentido" e o custo do framework divergem.

- **Tempo de carregamento inicial da página**: Da navegação até o navegador considerar a página totalmente carregada para os cenários que testei. Bom para comparar cold starts.

- **Tempo de hidratação**: Quando o app o expõe, quanto tempo o cliente gasta transformando HTML do servidor em algo que você realmente pode clicar. Um travessão nas tabelas significa que essa implementação não forneceu um número de hidratação confiável neste benchmark.

## Estrelas do GitHub

As estrelas do GitHub são um forte indicador da popularidade de um projeto, da confiança da comunidade e da relevância a longo prazo. Embora não sejam uma medida direta da qualidade técnica, elas refletem quantos desenvolvedores consideram o projeto útil, acompanham seu progresso e têm probabilidade de adotá-lo.

<GithubStars repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## Atividade de commits

As estrelas mostram popularidade. Os commits mostram quanto trabalho é investido num projeto. No momento em que este texto foi escrito, o Intlayer soma cerca de 8.700 commits, mais do que a maioria das bibliotecas comparadas aqui e cerca de 5 vezes mais do que `next-intl` ou `next-i18next`.

<GithubCommits repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> O Intlayer é um monorepo, então o total inclui cada pacote de framework, a CLI e a documentação. Leia os commits como um sinal de atividade, não de qualidade.

## Downloads no npm

<NpmDownloads packages="svelte-i18n,@inlang/paraglide-js,@tolgee/svelte,svelte-intlayer" period="last-6-months" />

Os downloads recompensam as soluções mais antigas, não as melhores. Uma biblioteca lançada há anos continua sendo instalada por cada projeto que a escolheu na época, por cada execução de CI e por cada pacote que depende dela. O número mede a inércia mais do que uma escolha atual.

Os assistentes de IA amplificam o efeito. `next-intl`, `i18next` e `vue-i18n` estão por toda parte no código com que foram treinados, então eles os sugerem por padrão, sem comparar as alternativas. Cada sugestão gera downloads, que alimentam a próxima sugestão. Compare pelo benchmark, não pelo número de downloads.

## Resultados em detalhes

### 1 - Soluções a evitar

> Nenhuma solução clara a evitar no ecossistema Svelte.

### 2 - Soluções aceitáveis

<Tabs>

<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

O `Paraglide` oferece uma abordagem inovadora e bem pensada. No contexto de um app Vite + Svelte, o tree-shaking que a empresa anuncia funcionou conforme o esperado, o que é excelente.
Mas no caso do React + TanStack Start, o tree-shaking não funcionou como esperado, o mesmo para o Next.js. Dito isso, o uso do Paraglide em um projeto Svelte e TanStack Start valeria uma dupla verificação.
O fluxo de trabalho e a DX também são mais complexos do que outras opções.
Pessoalmente, não gosto de ter que regenerar arquivos JS antes de cada push, o que cria um risco constante de conflito de merge através de PRs. A ferramenta também parece mais focada no Vite do que no Next.js.
Finalmente, em comparação com outras soluções, o Paraglide não usa um store (ex: Svelte store) para recuperar o local atual para renderizar o conteúdo. Para cada nó analisado, ele solicitará o local do localStorage / cookie etc. Isso leva à execução de lógica desnecessária que impacta a reatividade do componente.

> Nota sobre o paraglide: a solução injeta código em sua base de código para importações; como resultado, a métrica 'lib size' no relatório de benchmark é quase 0. A geração de código é algo bom, porque a função utilizada incluirá apenas a lógica necessária (prefixo em todos os lugares vs sem prefixo, cookie vs armazenamento, etc.). Em comparação, o Intlayer realiza essa filtragem via injeções de variáveis de ambiente durante o build para forçar o bundler a fazer tree-shaking do conteúdo dependendo da lógica. Graças a isso, o paraglide e o intlayer acabam sendo soluções de 6 a 10 vezes mais leves que o i18next ou o next-intl.

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/svelte@7.2.1`):

O `Tolgee` oferece uma plataforma completa de localização com edição in-context e integração oficial para o Svelte via `@tolgee/svelte`.

O pacote é relativamente pesado (~13.0kb, cerca de 3.4× `svelte-intlayer`).

Sem uma divisão granular por página no Svelte, todas as traduções são carregadas na memória logo na inicialização em configurações estáticas. Isso causa um vazamento substancial no bundle (50.0% de vazamento de localidade, 90.0% de vazamento de página) e tamanhos médios de bundle por página de ~104.1kb (em comparação com ~62.2kb para o Intlayer).

A reatividade na troca de idioma é muito rápida (0.5ms), beneficiando-se das stores reativas do Svelte, embora a sobrecarga de hidratação seja um pouco maior (~6.2ms contra ~5.2ms para o Intlayer).

</Tab>
<Tab label="svelte-i18n" value="svelte-i18n">

**(svelte-i18n)** (`svelte-i18n@4.0.1`):

Esta solução atende a todas as necessidades de i18n em um projeto Svelte. Mas, como é o caso do i18next ou de outras grandes soluções de i18n, é um pouco pesada (~16.6kb, o que é cerca de 4.4× o `svelte-intlayer`).

</Tab>
</Tabs>

### 3 - Recomendações

<Tabs>

<Tab label="svelte-intlayer" value="svelte-intlayer">

**(Intlayer)** (`svelte-intlayer@9.5.10`):

Eu não julgarei pessoalmente o `svelte-intlayer` por uma questão de objetividade, já que é minha própria solução.

</Tab>
</Tabs>

### Nota pessoal

Esta nota é pessoal e não afeta os resultados do benchmark. Ainda assim, no mundo do i18n, você costuma ver consenso em torno de um padrão como `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` para o conteúdo traduzido.

Em apps Svelte, injetar uma função como um `Slot` é, na minha opinião, um antipadrão. Também adiciona complexidade evitável e overhead de execução de JavaScript (mesmo que seja quase imperceptível).

## Perguntas Frequentes

<FAQ>

<Question title="Qual é a melhor biblioteca de i18n para Svelte?">

No relatório de dezembro de 2026, com o conteúdo dividido por página e por idioma, as páginas pesam 42,7 KB com `svelte-intlayer`, 49,0 KB com Tolgee, 55,9 KB com `svelte-i18n` e 60,9 KB com Paraglide, contra 31,5 KB sem i18n. `svelte-i18n` é a escolha consolidada e o Tolgee adiciona edição em contexto. `svelte-intlayer` é a minha própria biblioteca.

</Question>

<Question title="O Paraglide é menor que o svelte-i18n?">

Depende de como você carrega o conteúdo. O Paraglide gera o código dele no seu projeto, então o tamanho da biblioteca é próximo de zero, e o tree-shaking funciona em um app Vite e Svelte. Com carregamento estático, suas páginas pesam 60,9 KB contra 106,3 KB no `svelte-i18n`. Quando o conteúdo do `svelte-i18n` é dividido e carregado dinamicamente, o `svelte-i18n` chega a 55,9 KB.

</Question>

<Question title="Quanto o lazy loading das traduções economiza em um app Svelte?">

Neste benchmark, as páginas com `svelte-intlayer` caem de 62,2 KB com carregamento estático para 42,7 KB quando o conteúdo é dividido por página e por idioma. O `svelte-i18n` cai de 106,3 KB para 55,9 KB. A economia cresce com o número de páginas e de locales. Com o Intlayer, ative com `dictionary.importMode: 'dynamic'`, veja [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md).

</Question>

</FAQ>
