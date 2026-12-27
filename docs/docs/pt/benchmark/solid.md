---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Melhor solução i18n para Solid em 2027 - Relatório de Benchmark
description: Compare bibliotecas de internacionalização (i18n) para Solid como solid-primitives, solid-i18next, Tolgee e Intlayer. Relatório de desempenho detalhado sobre tamanho do bundle, vazamento e reatividade.
keywords:
  - benchmark
  - i18n
  - intl
  - solid
  - desempenho
  - intlayer
slugs:
  - doc
  - benchmark
  - solid
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-solid-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Atualização dos resultados do benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Atualização dos resultados do benchmark"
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

# Bibliotecas i18n para Solid - Relatório de Benchmark 2027

Criei a mesma aplicação Solid (10 páginas, 10 idiomas) com cada biblioteca i18n e medi o que o navegador baixa.

## Índice

<Toc/>

## Benchmark Interativo

<I18nBenchmark framework="vite-solid" vertical/>

## Referência de resultados:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Ver dados completos do benchmark](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md)
- [Ver o repositório completo do benchmark](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Introdução

As soluções de internacionalização estão entre as dependências mais pesadas em um app Solid. O principal risco é enviar conteúdo desnecessário: traduções para outras páginas e outros locais no bundle de uma única rota.

À medida que seu app cresce, esse problema pode rapidamente explodir o JavaScript enviado ao cliente e tornar a navegação lenta.

Na prática, para as implementações menos otimizadas, uma página internacionalizada pode acabar sendo várias vezes mais pesada do que a versão sem i18n.

O outro impacto é na experiência do desenvolvedor (DX): como você declara conteúdo, tipos, organização de namespaces, carregamento dinâmico e reatividade quando o local muda.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## TL;DR

- **Intlayer**: Escolha recomendada para aplicações Solid profissionais que precisam de recursos avançados e otimização (v9.5.10).
- **@solid-primitives/i18n**: Excelente alternativa leve para projetos simples, embora careça de recursos avançados como lazy loading.
- **solid-i18next**: Opção padrão, mas pesada (~3.9× o Intlayer) com os mesmos pontos negativos do React i18next.
- **Tolgee**: Plataforma de tradução rica em recursos, mas bastante pesada (~12.6kb, cerca de 2.8× Intlayer), sem primitivas Solid dedicadas (depende de @tolgee/web) e com vazamento considerável entre páginas em configurações estáticas (90% de vazamento de página).
- **Paraglide**: Abordagem inovadora, mas DX complexa e problemas de tree-shaking em algumas configurações.

![JavaScript descarregado por página com 5 bibliotecas i18n para Solid, estático e scoped dynamic: de 30.4 KB com solid-intlayer a 96.5 KB com solid-i18next, contra 21.2 KB sem i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_solid.svg?raw=true)

## Teste seu app

O [scanner de SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito verifica esses problemas nas suas próprias páginas.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## O problema

Duas alavancas são essenciais para limitar o custo de um app multilíngue:

- Dividir o conteúdo por página / namespace para não carregar dicionários inteiros quando não for necessário.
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
- [`solid-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/solid-intlayer/exports.md) (v9.5.10)
- [`@solid-primitives/i18n`](https://github.com/solidjs-community/solid-primitives/tree/main/packages/i18n) (v2.2.1)
- [`i18next`](https://github.com/i18next/i18next) (v26.0.8) + [`@mbarzda/solid-i18next`](https://github.com/mbarzda/solid-i18next) (v1.4.1)
- [`@tolgee/web`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

Estas são as versões que avaliei. O relatório de dezembro mediu versões mais recentes. Os tamanhos abaixo vêm desse relatório.

O framework é `Solid` com um app multilíngue de **10 páginas** e **10 idiomas**.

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

- **Tamanho da biblioteca de internacionalização**: Após bundling, tree-shaking e minificação, o tamanho da biblioteca i18n é o tamanho dos providers + código de hooks/primitives em um componente vazio. Não inclui o carregamento de arquivos de tradução.

- **JavaScript por página**: Para cada rota de benchmark, quanto script o navegador extrai para essa visita, em média nas páginas do conjunto (e entre idiomas onde o relatório os agrega).

- **Vazamento de outros idiomas**: É o conteúdo da mesma página mas em outro idioma que seria carregado por engano na página auditada. Este conteúdo é desnecessário e deve ser evitado. (ex. conteúdo da página `/fr/about` no bundle da página `/en/about`)

- **Vazamento de outras rotas**: A mesma ideia para **outras telas** no aplicativo: se sua cópia está viajando junto quando você abriu apenas uma página. (ex. conteúdo da página `/en/about` no bundle da página `/en/contact`). Uma pontuação alta sugere divisão fraca ou bundles muito amplos.

- **Tamanho médio do bundle do componente**: Peças de UI comuns são medidas **uma de cada vez** em vez de se esconder dentro de um número gigante de aplicativo. Mostra se a internacionalização silenciosamente infla componentes cotidianos. Por exemplo, se seu componente é renderizado novamente, ele carregará todos esses dados da memória. Anexar um JSON gigante a qualquer componente é como conectar um grande armazenamento de dados não utilizados que desacelerará o desempenho de seus componentes.

- **Responsividade da troca de idioma**: Mudo o idioma usando o controle do próprio aplicativo e cronometro quanto tempo leva até a página ter claramente trocado, o que um visitante notaria, não um micro-passo de laboratório.

- **Trabalho de renderização após uma mudança de idioma**: Um acompanhamento mais estreito: quanto esforço a interface levou para redesenhar o novo idioma uma vez que a troca está em andamento. Útil quando o tempo "sentido" e o custo do framework divergem.

- **Tempo de carregamento da página inicial**: Da navegação até o navegador considerar a página totalmente carregada para os cenários que testei. Bom para comparar inícios frios.

- **Tempo de hidratação**: Quando o aplicativo o expõe, quanto tempo o cliente gasta transformando HTML do servidor em algo que você pode realmente clicar. Um travessão nas tabelas significa que a implementação não forneceu uma figura de hidratação confiável neste benchmark.

## Estrelas do GitHub

As estrelas do GitHub são um forte indicador da popularidade de um projeto, da confiança da comunidade e da relevância a longo prazo. Embora não sejam uma medida direta da qualidade técnica, elas refletem quantos desenvolvedores consideram o projeto útil, acompanham seu progresso e têm probabilidade de adotá-lo.

<GithubStars repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## Atividade de commits

As estrelas mostram popularidade. Os commits mostram quanto trabalho é investido num projeto. No momento em que este texto foi escrito, o Intlayer soma cerca de 8.700 commits, mais do que a maioria das bibliotecas comparadas aqui e cerca de 5 vezes mais do que `next-intl` ou `next-i18next`.

<GithubCommits repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> O Intlayer é um monorepo, então o total inclui cada pacote de framework, a CLI e a documentação. Leia os commits como um sinal de atividade, não de qualidade.

## Downloads no npm

<NpmDownloads packages="@solid-primitives/i18n,@mbarzda/solid-i18next,@inlang/paraglide-js,@tolgee/web,solid-intlayer" period="last-6-months" />

Os downloads recompensam as soluções mais antigas, não as melhores. Uma biblioteca lançada há anos continua sendo instalada por cada projeto que a escolheu na época, por cada execução de CI e por cada pacote que depende dela. O número mede a inércia mais do que uma escolha atual.

Os assistentes de IA amplificam o efeito. `next-intl`, `i18next` e `vue-i18n` estão por toda parte no código com que foram treinados, então eles os sugerem por padrão, sem comparar as alternativas. Cada sugestão gera downloads, que alimentam a próxima sugestão. Compare pelo benchmark, não pelo número de downloads.

## Resultados em detalhes

### 1 - Soluções a evitar

> Nenhuma solução clara a evitar no ecossistema Solid.

### 2 - Soluções aceitáveis

<Tabs>

<Tab label="solid-i18next" value="solid-i18next">

**(solid-i18next)** (`i18next@26.0.8`):

O `solid-i18next` é provavelmente a opção mais popular porque foi uma das primeiras a atender às necessidades de i18n de apps JavaScript. Também possui um amplo conjunto de plugins da comunidade para problemas específicos.

O pacote é pesado (~17.5kb, o que é cerca de 3.9× o `solid-intlayer`).

Ainda assim, compartilha as mesmas principais desvantagens das stacks construídas sobre o `t('a.b.c')`: otimizações são possíveis, mas consomem muito tempo, e grandes projetos correm o risco de más práticas (namespaces + carregamento dinâmico + tipos).

</Tab>
<Tab label="@solid-primitives/i18n" value="@solid-primitives/i18n">

**(@solid-primitives/i18n)** (`@solid-primitives/i18n@2.2.1`):

O Solid primitive é extremamente leve e eficiente. Recomendo essa solução para projetos leves, mas pode rapidamente carecer de recursos para soluções profissionais que incluam gerenciamento de cookies, redirecionamento de proxy, formatadores etc.
Também carece de lazy loading e scoping de namespaces para otimização do tamanho da página.

No relatório de dezembro, as suas páginas ainda pesam 80.8 KB, com 90% de fuga de página.

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/web@7.2.0`):

O `Tolgee` oferece uma plataforma completa de gerenciamento de traduções com recursos de edição in-context.

No Solid, atualmente não há um adaptador nativo oficial (como `@tolgee/solid`), exigindo que os desenvolvedores façam a integração via `@tolgee/web` com sinais personalizados.

O pacote é relativamente pesado (~12.6kb, cerca de 2.8× `solid-intlayer`).

Sem um mecanismo de divisão granular por página no Solid, todas as traduções são carregadas na memória logo na inicialização em configurações estáticas. Isso gera um alto vazamento no bundle (50.0% de vazamento de localidade, 90.0% de vazamento de página) e tamanhos médios de bundle por página de ~92.3kb (em comparação com ~36.4kb para o Intlayer).

A reatividade na troca de idioma é muito rápida (0.6ms), aproveitando a reatividade refinada do Solid, embora a sobrecarga de hidratação seja um pouco maior (~5.6ms contra ~3.4ms para o Intlayer).

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

O `Paraglide` oferece uma abordagem inovadora e bem pensada. Ainda assim, neste benchmark, o tree-shaking que a empresa anuncia não funcionou para minha implementação. O fluxo de trabalho e a DX também são mais complexos do que outras opções.
Pessoalmente, não gosto de ter que regenerar arquivos JS antes de cada push, o que cria um risco constante de conflito de merge através de PRs.
Finalmente, em comparação com outras soluções, o Paraglide não usa um store (ex: Solid signal) para recuperar o local atual para renderizar o conteúdo. Para cada nó analisado, ele solicitará o local do localStorage / cookie etc. Isso leva à execução de lógica desnecessária que impacta a reatividade do componente.

</Tab>
</Tabs>

### 3 - Recomendações

<Tabs>

<Tab label="solid-intlayer" value="solid-intlayer">

**(Intlayer)** (`solid-intlayer@9.5.10`):

Eu não julgarei pessoalmente o `solid-intlayer` por uma questão de objetividade, já que é minha própria solução.

</Tab>
</Tabs>

### Nota pessoal

Esta nota é pessoal e não afeta os resultados do benchmark. Ainda assim, no mundo do i18n, você costuma ver consenso em torno de um padrão como `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` para o conteúdo traduzido.

Em apps Solid, injetar uma função como um `JSX.Element` é, na minha opinião, um antipadrão. Também adiciona complexidade evitável e overhead de execução de JavaScript (mesmo que seja quase imperceptível).

## Perguntas Frequentes

<FAQ>

<Question title="Qual é a melhor biblioteca de i18n para SolidJS?">

No relatório de dezembro de 2026, com o conteúdo dividido por página e por idioma, as páginas pesam 30,4 KB com `solid-intlayer`, 38,1 KB com Tolgee, 40,3 KB com `solid-i18next` e 41,1 KB com Paraglide, contra 21,2 KB sem i18n. `@solid-primitives/i18n` fica em 80,8 KB, pois não divide o conteúdo. `solid-intlayer` é a minha própria biblioteca.

</Question>

<Question title="@solid-primitives/i18n é suficiente para um app SolidJS em produção?">

É suficiente para um projeto pequeno que precisa de busca de traduções com uma biblioteca muito leve. Apps maiores costumam precisar de gerenciamento de cookies, redirecionamento por proxy, formatadores, lazy loading e escopo por namespace, que você mesmo precisa construir. No relatório de dezembro de 2026, suas páginas pesam 80,8 KB com 90% de vazamento de páginas, então o conteúdo de outras páginas cresce junto com o seu app.

</Question>

<Question title="Por que minhas páginas SolidJS incluem traduções de outras páginas?">

Um objeto de mensagens compartilhado mantém todas as chaves na memória, e as buscas `t('a.b.c')` dificultam que o bundler descarte as não utilizadas. Divida o conteúdo por página ou componente e carregue apenas o locale atual. Com `solid-intlayer`, o conteúdo é declarado por componente, e `dictionary.importMode: 'dynamic'` o carrega por locale. Consulte [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md).

</Question>

</FAQ>
