---
createdAt: 2026-12-03
updatedAt: 2026-12-23
priority: 8
title: "Otimização de carregamento - Traduções dinâmicas sem espera"
description: "Saiba como o Intlayer antecipa os dicionários dinâmicos para mostrar o texto no primeiro acesso, na navegação e na troca de locale, sem fallback de carregamento."
keywords:
  - Otimização de carregamento
  - Dicionários dinâmicos
  - Suspense
  - Hidratação
  - Pré-carregamento
  - Intlayer
  - Next.js
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Páginas Svelte, Lit, vanilla e Solid aguardam seus dicionários antes de hidratar; coleções e variantes são pré-carregadas"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Adicionado o pré-carregamento de chunks anunciado pelo servidor para TanStack Start, React Router, Nuxt e SolidStart. Documento inicial: agrupamento de chunks, pré-carregamento, espera na navegação e transferência do servidor para o cliente no Next.js"
author: aymericzip
---

# Otimização de carregamento: traduções dinâmicas sem espera

A [otimização do bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md) define **o que** os usuários baixam: apenas o conteúdo da página atual, na locale atual. A otimização de carregamento define **quando** esse conteúdo chega, para a página nunca precisar esperar por ele.

- [Otimização do bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md)

**Você não precisa configurar nada.** Tudo aqui se aplica automaticamente aos builds de produção. Mantenha a mesma chamada a `useIntlayer`, com o mesmo import, sem listar os dicionários de cada página.

## Índice

<TOC />

## Por que o carregamento importa no modo dinâmico

Com `importMode: 'static'` (padrão), o conteúdo do componente fica embutido no seu chunk JavaScript. O texto já está disponível ao renderizar.

Com `importMode: 'dynamic'`, cada dicionário é dividido em um pequeno chunk JSON por locale. Quem lê o site em inglês nunca baixa o conteúdo francês. Em contrapartida, é preciso baixar o chunk antes de mostrar o texto.

Sem otimização, o download só começa ao renderizar o componente. A página segue estas etapas:

<Steps spacing="sm">
<Step number={1}>

O JavaScript da rota é baixado e executado.

</Step>
<Step number={2}>

O componente renderiza e solicita seu dicionário.

</Step>
<Step number={3}>

O dicionário ainda não chegou: o componente suspende e aparece um fallback de carregamento (ou nada).

</Step>
<Step number={4}>

O dicionário chega e o componente renderiza novamente, agora com seu texto.

</Step>
</Steps>

A etapa 3 é visível. No React 19, custa pelo menos **300 ms**: ao mostrar um fallback de Suspense, o React adia a exibição do conteúdo por 300 ms para evitar piscadas, mesmo que o dicionário chegue 10 ms depois.

Essa espera pode aparecer em três momentos:

| Momento                                      | Sem otimização de carregamento                                                                                                                                      |
| :------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Primeiro carregamento (SSR + hidratação)** | O servidor já renderizou o texto no HTML, mas o navegador só descobre os dicionários quando seu JavaScript é executado, e depois espera por eles antes de hidratar. |
| **Navegação no cliente**                     | Um clique renderiza a nova página antes dos dicionários chegarem e mostra um fallback.                                                                              |
| **Troca de locale**                          | Os dicionários da nova locale precisam ser baixados antes de alterar o texto.                                                                                       |

A otimização elimina as duas primeiras esperas e reduz a terceira ao mínimo.

![Sem otimização de carregamento, o dicionário é baixado depois que o componente renderiza, atrás de um fallback. Com ela, é baixado junto com o JavaScript da rota e nenhum fallback aparece](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/load_timeline.svg?raw=true)

## O que o Intlayer faz

Em qualquer framework, o Intlayer aplica três ideias:

1. **Iniciar o download cedo**, assim que carregar o código que precisa do dicionário, sem esperar a renderização.
2. **Aguardar o conteúdo antes de mostrar a página**, para sempre renderizá-la com texto.
3. **Usar o que o servidor sabe**: ele renderizou a página, então pode enviar os dicionários que leu (Next.js) ou indicar ao navegador quais baixar imediatamente (frameworks servidor Vite).

Tudo parte dos arquivos gerados para cada dicionário dinâmico: um JSON por locale e um arquivo de entrada que associa cada locale ao seu loader.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

No build, a chamada a `useIntlayer` é reescrita para ler essa entrada:

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

O framework decide quando chamar os loaders e renderizar a página. É aqui que as abordagens diferem.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (aplicações de página única)

Aplica-se a apps React, Vue, Svelte, Solid, Preact, Lit e vanilla com Vite.

**1. Uma requisição por seção da página.** No build, o Intlayer agrupa os dicionários de cada página carregada sob demanda em um chunk por locale. Dicionários compartilhados vão para o chunk principal ou para um compartilhado apenas entre as páginas envolvidas. Nenhuma página baixa conteúdo de outra.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. O download começa junto com o código da página.** Cada entrada de dicionário começa a carregar a locale do visitante assim que é avaliada:

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. O router aguarda o conteúdo.** O Intlayer envolve as chamadas `import()` do app: carregar uma página também carrega seus dicionários e só resolve quando estão na memória:

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

Os chunks dos dicionários são solicitados junto com o código. A página renderiza quando ambos chegam, sem fallback. Se o router faz prefetch ao passar o mouse, os dicionários também são antecipados.

**4. A primeira página é pré-carregada pelo HTML.** O Intlayer adiciona a `index.html` um pequeno script que detecta a locale e pré-carrega os dicionários iniciais em paralelo ao JavaScript principal:

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. Svelte, Lit, vanilla e Solid aguardam antes da primeira renderização.** React, Preact e Vue mantêm o texto do servidor na tela enquanto um dicionário carrega. Os outros frameworks o apagariam, então seu arquivo principal aguarda os dicionários da primeira página, que o HTML já solicitou:

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

Essa espera usa um `await` de nível superior, compatível com o `build.target` padrão do Vite. Com um target mais antigo (`es2020`, por exemplo), a página renderiza na hora e o texto aparece quando os dicionários chegam.

**6. Coleções e variantes também são pré-carregadas.** Cada entrada tem seu próprio chunk. Em apps Svelte, Lit, vanilla e Solid, o Intlayer pré-carrega as entradas que seu código nomeia, como `useIntlayer("hero", { variant: "promo" })`. Quando o seletor só é conhecido em tempo de execução, como `() => ({ variant })`, ele pré-carrega:

- a variante `default`, se existir;
- caso contrário, todas as variantes, até cinco;
- nada para um item de coleção, para que um único item nunca baixe a coleção inteira.

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

O TanStack Start usa Vite e recebe as mesmas otimizações da aba **Vite**: agrupamento, download junto ao código e chamadas `import()` que aguardam os dicionários.

O TanStack Router separa cada rota em seu próprio chunk e o carrega com `import()`. O Intlayer envolve esse `import()` para resolver a rota somente após carregar os dicionários:

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**Navegação no cliente.** Com `defaultPreload: "intent"`, passar o mouse em um link pré-carrega o código da rota e seus dicionários. O clique mostra a página imediatamente.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**Primeiro carregamento.** O servidor renderiza a página com texto e anuncia no `<head>` os chunks de dicionários lidos pela página, na locale do visitante:

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

O navegador os baixa em paralelo com o código da rota, e a hidratação já os encontra lá: sem ida e volta extra, sem fallback. O custo é uma tag HTML por chunk e nenhum JavaScript no navegador.

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router, Nuxt, SolidStart

Esses frameworks usam Vite e recebem as mesmas otimizações de build da aba **Vite**: agrupamento e download iniciado assim que o código da página carrega.

**Primeiro carregamento.** Como no TanStack Start, o servidor anuncia os chunks de dicionários lidos pela página, na locale do visitante, pelo próprio head do framework:

| Framework        | Canal                                                          |
| :--------------- | :------------------------------------------------------------- |
| **React Router** | `preloadModule` do React 19, elevado para o `<head>`           |
| **Nuxt**         | Gerenciador de head do Nuxt, com seu `cdnURL` ou `app.baseURL` |
| **SolidStart**   | Assets de servidor do Solid, injetados no `<head>`             |

O navegador baixa os chunks junto com o JavaScript da página, então a hidratação não espera por eles.

**Navegação no cliente.** Nuxt e SolidStart carregam cada página com um `import()` que o Intlayer envolve, então a página renderiza com seus dicionários. O React Router carrega os módulos de rota pelo próprio runtime, então os dicionários são solicitados quando o módulo de rota executa. Isso adiciona uma ida e volta, durante a qual a página anterior continua na tela: sem fallback.

> O Astro faz o build do servidor antes do cliente, então o servidor não conhece os nomes dos chunks do cliente: suas páginas hidratam como antes, baixando os dicionários quando o código da ilha é executado. O SvelteKit ainda não tem anúncio pelo servidor, mas suas páginas aguardam os dicionários antes de hidratar: isso custa um round trip a mais, e o texto continua na tela.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` configura tudo. Não há nada a adicionar aos componentes ou layouts.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. Navegação no cliente.** Apenas no bundle do navegador, o Intlayer faz cada entrada de dicionário aguardar a locale atual antes de terminar de carregar:

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

O Next.js aguarda os módulos da próxima página antes de mostrá-la, inclusive no prefetch. A página renderiza com texto, sem fallback. Com prefetch de `<Link>`, os dicionários são baixados antes do clique.

**2. Primeiro carregamento (transferência do servidor para o cliente).** O servidor lê os dicionários dos componentes cliente para gerar o HTML. O Intlayer os envia no fluxo HTML para evitar outro download no navegador:

1. Durante a renderização no servidor, o Intlayer registra cada dicionário dinâmico lido por um componente cliente na locale atual.
2. Escreve esses dados em um pequeno script inline, antes do markup que os usa.
3. No navegador, os componentes leem o conteúdo desse script. A hidratação começa sem requisições de dicionários.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

O script contém apenas o que a página realmente leu, na locale atual. Dicionários lidos por componentes servidor são excluídos: seu texto já está no HTML. Você economiza requisições, não bytes.

> Essas otimizações precisam do Next.js 15 com webpack, ou do Next.js 16 com webpack ou Turbopack. O Next.js 14, e o Next.js 15 com Turbopack, não recebem nenhuma delas.

 </Tab>
</Tabs>

## Suporte por framework

| Framework                                                  | Agrupamento | Download antecipado | Navegação sem fallback | Primeiro carregamento sem espera |
| :--------------------------------------------------------- | :---------: | :-----------------: | :--------------------: | :------------------------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |     ✅      |         ✅          |           ✅           |                ➖                |
| **TanStack Start**                                         |     ✅      |         ✅          |           ✅           | ✅ (pré-carregamento de chunks)  |
| **React Router**                                           |     ✅      |         ✅          |   ✅ (+1 round trip)   | ✅ (pré-carregamento de chunks)  |
| **Nuxt**                                                   |     ✅      |         ✅          |           ✅           | ✅ (pré-carregamento de chunks)  |
| **SolidStart**                                             |     ✅      |         ✅          |           ✅           | ✅ (pré-carregamento de chunks)  |
| **Astro**                                                  |     ✅      |         ✅          |           ➖           |                ❌                |
| **Next.js 16** (Turbopack e webpack)                       |     ➖      |         ✅          |           ✅           |      ✅ (conteúdo no HTML)       |
| **Next.js 15** (webpack)                                   |     ➖      |         ✅          |           ✅           |      ✅ (conteúdo no HTML)       |
| **Next.js 14**, e **15** com Turbopack                     |     ➖      |         ❌          |           ❌           |                ❌                |

- ➖: não se aplica. SPAs Vite não têm renderização no servidor, sites Astro navegam entre páginas completas, e o Next.js agrupa seus próprios chunks.
- O SvelteKit recebe as otimizações de build da aba **Vite**, e suas páginas hidratam quando seus dicionários estão na memória. O tempo que isso leva ainda não foi medido.
- **Pré-carregamento de chunks**: o servidor anuncia os chunks de dicionários da página, que o navegador baixa junto com o JavaScript da página. **Conteúdo no HTML**: o servidor envia o próprio conteúdo, então o navegador não faz nenhuma requisição.

## Resultados medidos

Medições em builds de produção com 50 ms de latência de rede:

| Cenário                              | Antes                                   | Depois                    |
| :----------------------------------- | :-------------------------------------- | :------------------------ |
| Next.js 16, navegação no cliente     | 307 ms, com fallback                    | 4 a 10 ms, sem fallback   |
| Next.js 16, hidratação de página SSR | ~345 ms, com requisições de dicionários | ~262 ms, sem requisições  |
| SPA Vite, navegação no cliente       | 361 ms, com fallback                    | 58 ms, sem fallback       |
| TanStack Start, hidratação           | 210 ms                                  | 168 ms (estático: 170 ms) |
| React Router, hidratação             | 181 ms                                  | 137 ms (estático: 135 ms) |
| Nuxt, hidratação                     | 241 ms                                  | 185 ms (estático: 184 ms) |
| SolidStart, hidratação               | 192 ms                                  | 133 ms (estático: 128 ms) |

A hidratação dos frameworks servidor Vite foi medida em HTTP/2. O custo em runtime é de cerca de **100 a 170 bytes** de JavaScript por página no modo dinâmico e **zero** no modo estático. Os pré-carregamentos de chunks dos frameworks servidor Vite não adicionam nenhum JavaScript, apenas uma tag `<link>` por chunk no HTML.

## Troca de locale

Ao trocar de locale, o Intlayer baixa os dicionários da nova locale para a página atual, com uma requisição por seção, e atualiza o texto.

O Intlayer não pré-carrega outras locales. A maioria dos visitantes nunca muda de idioma: antecipar todas eliminaria a principal vantagem do modo dinâmico, baixar apenas a locale do visitante.

No Next.js, o conteúdo transferido para a locale anterior continua no HTML, mas nunca é exibido: cada dicionário é armazenado sob sua chave **e** locale (`about-page.fr`, `about-page.es`), então um componente em espanhol só lê conteúdo em espanhol.

## Boas práticas

- **Agrupe por seção de página, não por componente pequeno.** Um dicionário por seção (header, preços, FAQ) reduz requisições e cria chunks úteis. Arquivos `.content` com a mesma chave são mesclados pelo Intlayer.
- **Mantenha estático o conteúdo pequeno e onipresente.** Navegação e footer comuns pouco ganham no modo dinâmico. Use `importMode: 'static'` neles e `'dynamic'` em conteúdos longos e apps com muitas locales.
- **Deixe o router fazer prefetch.** Antecipar uma página no hover ou quando fica visível também baixa seus dicionários, permitindo renderizar no clique.
- **Verifique a aba de rede.** Em produção, os chunks dos dicionários devem baixar junto com o JavaScript na navegação. Uma página Next.js renderizada no servidor deve hidratar sem solicitar dicionários, e uma página TanStack Start, React Router, Nuxt ou SolidStart deve listar seus chunks de dicionários como `<link rel="modulepreload">` no HTML.
- **Sirva via HTTP/2.** Em HTTP/1.1, os navegadores abrem seis conexões por host. Uma página que já pré-carrega seis scripts (como o Nuxt costuma fazer) atrasa a sétima requisição, seja ela qual for, em um round trip.

## FAQ

<FAQ>

<Question title="Preciso alterar o código ou a configuração?">

Não. Continue chamando `useIntlayer` do mesmo package. No Next.js basta envolver a configuração com `withIntlayer` para instalar tudo o que foi descrito.

</Question>
<Question title="Isso se aplica em desenvolvimento?">

Não. As otimizações se aplicam aos builds de produção. Em desenvolvimento, os dicionários carregam sob demanda para manter os rebuilds rápidos.

</Question>
<Question title="A transferência do servidor para o cliente aumenta o HTML?">

Um pouco, mas corresponde ao conteúdo que o navegador baixaria de qualquer forma. Inclui apenas dicionários dinâmicos lidos por componentes cliente na renderização do servidor, na locale atual. Os de componentes servidor Next.js são excluídos: seu texto já está no HTML.

</Question>
<Question title="Por que minha página Nuxt ou TanStack Start ainda solicita seus dicionários no primeiro carregamento?">

O servidor os anuncia, mas não envia o conteúdo. Eles são baixados junto com o JavaScript da página, então a hidratação não espera por eles. Enviar o conteúdo no HTML, como faz o Next.js, exigiria que o servidor tivesse exatamente o chunk que o navegador lê, e os builds de servidor do Vite leem o dicionário completo.

</Question>
<Question title="É o mesmo que `getStaticProps`?">

O princípio é o mesmo: o servidor entrega os dados usados ao navegador para evitar outra busca. Aqui você não precisa escrever nada. O Intlayer detecta os dicionários lidos na renderização e envia exatamente esses.

</Question>
<Question title="Isso ajuda no modo estático?">

O modo estático não precisa disso: o conteúdo já está no JavaScript de cada componente, sem espera. A otimização faz o modo dinâmico se comportar visualmente como o estático, preservando downloads menores.

</Question>

</FAQ>
