---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "O i18n do T3 Code: 370 KB antes do primeiro pixel"
description: "O T3 Code diz que desempenho é a única coisa em que nunca faz concessões. Depois lançou traduções. Desmontei os bundles de produção: 370 KB de i18n antes do primeiro pixel para um usuário francês, 63% do catálogo para telas que ele nunca abriu, cada string enviada duas vezes, 18.000 chamadas à biblioteca e um link com investidores que ninguém mencionou."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - Internacionalização
  - i18n
  - Tamanho do bundle
  - Blog
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# Fizemos engenharia reversa do i18n do T3 Code: qualidade deixou de ser uma promessa

Há menos de uma semana, todo mundo estava olhando para a telemetria do T3 Code ([bom resumo aqui](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). O T3 Code é o app open source de Theo Browne para agentes de código. O ponto da telemetria era sobre dados saindo da sua máquina. Então eu também fucei no código. Este post é sobre os dados que entram.

Em 12 de novembro, o T3 Code fez o merge de [#31313](https://github.com/pingdotgg/t3code/pull/31313) e [#33169](https://github.com/pingdotgg/t3code/pull/33169) e se tornou multilíngue: web, desktop e mobile. Duas semanas depois: 10 idiomas e 10.298 strings. Gerei os bundles de produção e os desmontei.

<iframe title="Fizemos engenharia reversa do i18n do T3 Code: qualidade deixou de ser uma promessa" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

O que um usuário francês recebe:

- **370 KB** de i18n em gzip antes de o primeiro pixel aparecer: um runtime de 39 KB mais um catálogo de 331 KB.
- **Mais da metade** para telas que ele não abriu.
- **Cada string duas vezes**: uma em inglês, outra em francês.
- Um runtime de i18n de **38 KB**, o dobro do react-i18next, inclusive para usuários de inglês.
- Um componente `<T>` que percorre, serializa, calcula o hash e reconstrói seu JSX ao renderizar: **cerca de 29 vezes** o custo de um JSX simples. Além de **três patches escritos à mão** no código compilado da biblioteca, em duas semanas, para impedir que outras chamadas recalculem hashes e refaçam o parse de strings a cada renderização.
- **18.000 chamadas** à biblioteca em toda a codebase, indexadas por um hash que quebra quando alguém corrige um erro de digitação.
- No mobile, **todos os nove idiomas** em cada instalação (3,6 MB de bytecode). Menos dramático, mas ainda é peso morto.

Theo também é um dos investidores da empresa por trás dessa biblioteca. Já chego lá.

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> `AGENTS.md` do T3 Code, em "Performance without compromise"

[![AGENTS.md do T3 Code, destacado: "the things we can never compromise on", "2. Performance without compromise", "We have not, and we're proud of the performance of T3 Code", "Make sure all changes are considerate of performance impact"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

É uma afirmação ousada para se escrever no repositório. Desempenho está na lista das coisas em que o T3 Code "nunca pode fazer concessões". Então levei isso ao pé da letra.

Theo também deixou uma regra nesse mesmo arquivo:

[![Uma nota de Theo no AGENTS.md do T3 Code, destacada: Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

Meça duas vezes, corte uma. Então vamos medir.

> **Divulgação:** Eu criei o [Intlayer](https://intlayer.org), uma biblioteca de i18n concorrente. Leia este post como uma nota competitiva, NÃO como uma análise neutra.

<TOC/>

## A biblioteca que o T3 Code escolheu: GT

O T3 Code optou pela [General Translation](https://github.com/generaltranslation/gt) (GT): `gt-react` na web e no desktop, `gt-react-native` no mobile.

A GT é mais uma empresa do que uma biblioteca. Os SDKs têm licença MIT e são gratuitos. O dinheiro está na tradução por IA: `gt translate` envia suas strings para os servidores da GT e as devolve a partir da CDN da GT. O SDK é a porta de entrada.

A proposta é "sem chaves": o texto em inglês _é_ a chave. Você envolve JSX em `<T>`, strings em `gt()`, constantes em `msg()`:

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

Depois, `gt generate` calcula o hash de cada string em inglês e escreve um catálogo grande por idioma, indexado por esse hash:

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

O T3 Code não usa o serviço de tradução da GT. _"There is no GT cloud"_, diz o próprio guia de i18n. A equipe escreve as traduções direto no JSON. Guarde isso para a seção sobre o aprisionamento.

## #1 O runtime: 38 KB, todo mundo paga

O runtime é entregue a todos os usuários, em cada carregamento de página. Uma biblioteca de i18n detecta o idioma, carrega as traduções certas, recorre a um fallback quando falta uma e formata plurais, datas e números. As principais fazem isso em **5 a 20 KB gzipped**.

A GT coloca sete pacotes no caminho de inicialização do T3 Code: **117 KB minificados, cerca de 39 KB gzipped**. Inclusive para usuários de inglês.

| Pacote                           | Minificado |
| -------------------------------- | ---------: |
| `@generaltranslation/react-core` |    23,4 KB |
| `gt-i18n`                        |    23,4 KB |
| `@generaltranslation/icu`        |    20,1 KB |
| `generaltranslation`             |    16,2 KB |
| `@generaltranslation/format`     |    15,9 KB |
| `@generaltranslation/api`        |    12,4 KB |
| `gt-react`                       |     5,7 KB |

`@generaltranslation/api` é o cliente da nuvem da GT, com endpoints e tudo. O T3 Code não usa essa nuvem, e o cliente é entregue na inicialização mesmo assim.

É o runtime mais pesado do benchmark: o dobro do react-i18next, mais de dez vezes o Lingui.

[![Custo de runtime apenas da biblioteca de i18n (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### O texto pesa mais que a biblioteca

Uma biblioteca maior não é necessariamente mais completa. E, de qualquer forma, a biblioteca raramente é a parte pesada.

Pegue qualquer app. Uma biblioteca de i18n típica pesa cerca de 20 KB. O texto exibido em uma página, cerca de 30 KB. Agora empilhe esse mesmo texto para cada idioma: 30 em inglês, 30 em francês, 30 em espanhol, e assim por diante. É essa pilha que pesa.

No T3 Code, a diferença é ainda maior: 39 KB de biblioteca contra 331 KB de texto em francês. Guarde isso para a próxima seção.

### A equipe sabia

A equipe sabia. O PR original dá o número:

[![PR #31313 do T3 Code: "gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

Eles mediram e aceitaram. Tudo bem. Os catálogos são outra história.

## #2 O catálogo: 331 KB antes do primeiro pixel

Esse mesmo PR também mediu os catálogos: _"loaded with a lazy `import()` per locale (3.6 kB each)"_. Verdade na época, quando só a página de configurações estava traduzida.

Duas semanas e 10.000 strings depois, cada idioma é um chunk de **705 KB a 1,16 MB**. O francês tem **842 KB brutos, 331 KB gzipped**. Impossível não ver no analisador de bundle: os dez blocos gigantes (contornados em vermelho) não são funcionalidades, são idiomas.

![Treemap do build web do T3 Code, com os dez catálogos de idiomas contornados](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

E o app não renderiza nada até o catálogo estar carregado:

```ts
// apps/web/src/main.tsx
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

A intenção é boa: ninguém quer um flash de inglês. Mas, antes do primeiro frame, um usuário de inglês baixa 39 KB de i18n. Um usuário francês: **370 KB**.

![JavaScript de i18n baixado antes da primeira renderização, app web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

São **+18% de JavaScript gzipped antes do primeiro frame** para um usuário francês.

No desktop, o Electron lê do disco, então ninguém percebe. Na web, todo mundo percebe: app.t3.codes, além de todo navegador que se conecta a um servidor T3 via Tailscale ou um túnel T3 Connect, que o projeto chama de "core to the product". Muitas vezes de um celular, pela rede.

### 63% é para outras telas

Então, o que há nesses 331 KB? Associei cada uma das 10.298 entradas em francês aos chunks de JavaScript que contêm sua fonte em inglês:

![Quem precisa das 10.298 strings do catálogo francês do T3 Code?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**Só 35% são usadas na inicialização. 63% são para telas que você ainda não abriu**: a visualização de thread (1.014 strings), controles de layout de painéis (630), configurações de conexão (510), o diálogo "add provider" (392)… E 177 strings não são usadas pelo cliente de forma alguma.

Para ser justo, muitos frameworks de apps pré-carregam uma página assim que você passa o mouse sobre o link. O roteador do T3 Code (TanStack Router, com `defaultPreload: "intent"`) faz isso para os chunks de rotas, e a barra lateral de configurações pré-carrega suas seções da mesma forma. Então, mesmo com texto por página, você baixaria parte dele de qualquer jeito, mas em segundo plano, depois do primeiro frame, e só para as páginas que você aponta. Aqui, tudo bloqueia a primeira renderização.

Esse é o problema de um catálogo por idioma. É um repositório global gigante, ligado a cada componente. Todo `<T>` e `gt()` lê do mesmo objeto, então nenhuma página consegue carregar apenas o próprio texto. Para exibir uma página, você carrega todas.

### Eles foram avisados em janeiro

Em janeiro, Theo tuitou que a General Translation fez a internacionalização passar de "f\*\*\* this" para "trivial". Respondemos que a mágica tem um custo: um arquivo JSON enorme, carregado em todas as páginas.

[![A thread de Theo de janeiro de 2026 elogiando a General Translation, nossa resposta sobre o JSON carregado em todas as páginas e a resposta da GT](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

Resposta da GT: _"Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!"_

Zero carregamentos de JSON em páginas em inglês. Verdade. Muito trabalho otimizando páginas traduzidas? Dez meses depois, um usuário francês ainda baixa 331 KB antes do primeiro pixel.

### Cada string, duas vezes

A GT encontra as traduções calculando o hash do inglês, em tempo de execução. Então o inglês também precisa ser enviado:

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

Um usuário francês baixa cada string duas vezes: em inglês dentro dos componentes, em francês no catálogo.

![Conteúdo vs biblioteca vs parser ICU, inicialização web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

**39 KB de inglês** para todos na inicialização (162 KB brutos). **331 KB de francês** por cima. Ao lado disso, todo o resto da biblioteca tem 32 KB. O peso está no conteúdo.

## #3 Com patches a cada renderização

O tamanho não é o único custo. Doze dias depois de adotar a GT, um PR de desempenho ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), "thread switches paint the timeline in their first frame") precisou aplicar patches nos arquivos `dist/` compilados da GT. Os comentários dos patches explicam por quê.

Em `patches/gt-i18n@1.0.40.patch`:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

Em `patches/@generaltranslation__format@0.1.9.patch`:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

Até esses patches, a GT calculava hash, fazia parse e validava a cada renderização. (Um quarto patch, do [#38982](https://github.com/pingdotgg/t3code/pull/38982), corrige o setter de locale do `gt-react-native` no Android.)

Os patches estão presos a versões exatas, e a GT lança rápido: **694 versões do `gt-react` desde julho de 2024**, 20 no último mês, v12 já em pré-lançamento. A cada atualização, alguém refaz tudo à mão.

### O que o `<T>` faz ao renderizar

Quando `<T>Clone <Var>{repo}</Var> and bring the local files.</T>` renderiza, o componente precisa:

<Steps spacing="xs">
<Step number={1} title="Percorre">

Percorre a árvore JSX que você passou.

</Step>
<Step number={2} title="Serializa">

Serializa em JSON (`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="Calcula o hash">

Calcula o hash desse JSON (a menos que um `$_hash` pré-calculado seja passado).

</Step>
<Step number={4} title="Busca">

Busca o hash no catálogo.

</Step>
<Step number={5} title="Reconstrói">

Reconstrói uma cópia traduzida dos seus elementos com `cloneElement`.

</Step>
</Steps>

Toda vez que seus filhos mudam.

Fiz um benchmark: 2.000 parágrafos renderizados com `react-dom/server`, mesma saída em francês nos dois casos.

![Renderização de 2.000 parágrafos traduzidos: JSX simples 1,1 ms vs componente T 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

Cerca de **16 µs por `<T>`, quase 30 vezes o JSX simples.** Não é catastrófico: o `<T>` faz memoização por locale, parâmetros e filhos, o T3 Code compila com o React Compiler, que pula parte do trabalho, e o app continua utilizável. Este é um limite superior: uma primeira renderização, ou uma nova renderização em que os filhos mudaram.

Intlayer, Paraglide e i18next pulam esse trabalho. Você declara o conteúdo antecipadamente, e o componente o lê sem percorrer árvores nem calcular hash.

### ICU: um padrão, mas pesado

Por que um parser? O catálogo é só JSON: texto, sem lógica. Algo precisa transformar um plural escrito como `{count, plural, one {# file} other {# files}}` em algo que o SDK consiga executar, para que `t.myKey({ count: 2 })` retorne "2 files". Esse é o papel do parser: fazer a ponte entre o formato das mensagens e a lógica do SDK.

O parser por trás dessas mensagens é o ICU MessageFormat. Sim, o ICU virou um padrão. Mas é pesado: `@generaltranslation/icu` tem cerca de **7 KB gzipped** (20 KB minificados) no build do T3 Code. E foi projetado para Java e C (ICU4J, ICU4C), não para apps JavaScript que enviam seu código pelas redes do mundo inteiro. Pesado, e nem sempre eficiente: por isso várias outras bibliotecas (i18next, vue-i18n, Paraglide, Intlayer) optaram por um formato de mensagens próprio. Escrevi mais sobre isso:

- [O ICU é inadequado para JavaScript no lado do cliente](https://intlayer.org/blog/why-icu-is-not-made-for-js)

Quando uma equipe precisa de três patches em duas semanas para impedir que sua biblioteca de i18n queime CPU, o problema está no design da biblioteca.

## Mobile: nove idiomas no bolso (e isso é, em grande parte, aceitável)

No mobile, os catálogos são carregados com "required on demand":

```ts
// apps/mobile/src/i18n/I18nProvider.tsx
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

O `require()` preguiçoso atrasa quando eles _executam_, mas eles são _enviados_ do mesmo jeito: o Metro não divide o código, então os nove catálogos estão no app.

![Catálogos de tradução dentro do bundle iOS do T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **21,7% do bundle JavaScript** (4,86 MB de 22,4 MB) são traduções.
- Como bytecode do Hermes, **+3,61 MB** (28,53 → 32,14 MB). Construí com e sem para conferir.
- Um usuário de inglês não lê nada disso. Todos os outros leem um nono.

No mobile, isso é um problema menor. O app é instalado uma vez e tudo já está no dispositivo, então nada bloqueia o primeiro frame, e trocar de idioma é instantâneo. O carregamento preguiçoso por página também não mudaria muita coisa, já que o Metro envia um único bundle de qualquer forma.

O único custo real é o tamanho: 3,6 MB a mais em cada instalação e em cada atualização over-the-air (`expo-updates`, `frequentUpdates: true`). Incômodo, não escândalo. Muitos apps móveis multilíngues têm o mesmo problema.

Uma solução: **deixar o usuário baixar o idioma pelo app e armazená-lo localmente**.

Depois há o Hermes, que não tem `Intl.Locale`, `Intl.DisplayNames` e `Intl.PluralRules`. A GT precisa deles, então entram os polyfills do FormatJS. Runtime mais polyfills: **609 KB minificados, 178 KB gzipped**. Só o `@formatjs/intl-getcanonicallocales` tem 162 KB.

## #4 Preso: 18.000 chamadas

### "Sem chaves" não significa sem trabalho

O `<T>` só traduz [o texto escrito diretamente entre suas tags](https://github.com/generaltranslation/gt). Todo placeholder, rótulo, toast e mensagem de erro precisa de sua própria chamada de função:

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

Eu contei: **18.087 chamadas à GT em 1.279 arquivos**, entre web (11.576), mobile (4.934) e pacotes compartilhados mais desktop (1.577). São **8.954 `gt()`, 6.888 `msg()` e 2.245 `<T>`**, além de uma regra de lint personalizada para pegar as que as pessoas esquecem.

### Corrija um erro de digitação, perca nove traduções

Depois, a manutenção. O próprio guia de i18n do T3 Code traz os avisos:

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

O inglês é a chave. Corrija "recieve", e o hash muda. A tradução em francês some, e as outras oito com ela. Nenhum erro ou aviso: o app volta para o inglês.

### Chaves mortas

Chaves mortas se acumulam de qualquer forma. A CLI varre pastas inteiras, em vez de seguir o que o app importa. Duas semanas depois, **177 entradas (1,7%)** pertencem a código que o app web nunca entrega, como "Enter a project path." Todo mundo as baixa, em todos os idiomas. Vou conferir de novo em seis meses. Boto a mão no fogo que entre 5% e 10% do conteúdo carregado estará órfão.

### Difícil de abandonar

Lembre-se: o T3 Code não usa a nuvem da GT. Pulou a única coisa que a GT vende. O que sobra é a peça de que menos precisa: o runtime mais pesado da comparação, envolvendo **18.000 pontos de chamada**.

E sair não vai ser barato. Os catálogos são indexados pela função de hash própria da GT, e o código está cheio de `<T>`, `gt()` e `msg()`.

## Siga o dinheiro

Então, por que a GT?

Em fevereiro, a General Translation [patrocinou um vídeo](https://www.youtube.com/watch?v=RYWrK2hsIB8) no canal de Theo ("Never mind (OpenAI won again)", 6 de fevereiro de 2026: _"Thank you General Translation for sponsoring!"_).

[![O site da General Translation no trecho patrocinado do vídeo de Theo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

Em 10 de novembro, a GT [anunciou uma captação de US$ 27 milhões](https://slator.com/general-translation-raises-27-million/) (Seed e Série A, a A liderada pela a16z). Seis dias depois, anunciou em seu blog que o Paraglide JS "is now part of General Translation". Usuários do Paraglide estão sendo direcionados para o mesmo lugar: a GT promete "new, optional paths to GT inference", e o paraglidejs.com agora recomenda a GT para traduzir mensagens.

O `gt-react` passou de 3.300 downloads semanais há um ano para **443.000** na semana passada:

[![Downloads semanais do gt-react no npm](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

O modelo de negócios? Vender tradução por IA. E a CLI deles só aceita uma chave da GT (`GT_API_KEY`). Sem traga-sua-própria chave da OpenAI ou da Anthropic.

Mas amplie a visão. Nos últimos doze meses, o react-i18next foi baixado quase **700 milhões** de vezes. `gt-react`: **3,4 milhões**. Duzentas vezes menos.

![Downloads no npm nos últimos 12 meses](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

O financiamento é uma aposta no serviço de tradução. Se o SDK se sustenta é outra questão. O T3 Code é a maior resposta pública até agora.

Agora, a parte que eu insinuei. Esse mesmo anúncio de financiamento agradece aos investidores-anjo da GT, e **Theo Browne** está na lista. Theo não escreveu os PRs que trouxeram a GT para o T3 Code, um membro da equipe escreveu, e o post não diz quando ele investiu. Mas é o app dele, a regra dele ("measure twice") e o dinheiro dele na GT.

Então, alguém mediu isso em escala total antes de entregar?

## Você deve evitar a General Translation?

Provavelmente. Dispensar nomes de chaves é tentador, mas no T3 Code a conta inclui:

<AccordionGroup>
<Accordion header="Runtime mais pesado">

O runtime mais pesado que medi: 38 KB gzipped, com um cliente de nuvem que o app não usa.

</Accordion>
<Accordion header="Trabalho a cada render">

Hashing e parsing a cada renderização, corrigidos à mão em duas semanas.

</Accordion>
<Accordion header="Catálogo bloqueando a primeira pintura">

Um catálogo de 331 KB bloqueando a primeira renderização, em sua maioria para telas que você não abriu.

</Accordion>
<Accordion header="Textos enviados duas vezes">

Cada string enviada duas vezes para usuários que não falam inglês.

</Accordion>
<Accordion header="18.000 chamadas manuais">

18.000 chamadas manuais.

</Accordion>
<Accordion header="Traduções perdidas por um erro de digitação">

Traduções que somem com um erro de digitação.

</Accordion>
<Accordion header="Difícil de sair">

Uma codebase difícil de abandonar, soldada ao hash da GT.

</Accordion>
<Accordion header="Custo no mobile">

No mobile, um custo menor: +3,6 MB de bytecode para idiomas que você não lê, além de polyfills de Intl.

</Accordion>
</AccordionGroup>

A GT não é inútil. Dispensar nomes de chaves economiza tempo, o ICU é um padrão de verdade e a tradução hospedada é prática se você a compra. Mas a GT elimina as chaves e mantém o trabalho manual. Um compilador pode extrair esse texto em tempo de build e entregar a cada página apenas o seu próprio conteúdo, no seu próprio idioma. Isso custa tempo de build, claro. Prefiro pagar na máquina de build a pagar no navegador de cada usuário.

Usar o texto-fonte como chave não é novidade, aliás. O Lingui também faz isso, mas calcula o hash e compila em tempo de build, com um runtime de 3,4 KB. A GT faz esse trabalho no navegador, ao renderizar.

As três abordagens lado a lado:

|                              | i18next (+ react-i18next)                          | GT (gt-react)                                | Intlayer (react-intlayer)                                                                                    |
| ---------------------------- | -------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Marcação das strings         | Substitua cada uma por `t("key")`, escreva o JSON  | Envolva cada uma em `<T>`, `gt()` ou `msg()` | Nada com o compilador, que extrai o texto do JSX simples em tempo de build. Ou `useIntlayer("key")`          |
| Chave                        | Um nome que você escolhe: `t("thread.scrollHint")` | Um hash do texto em inglês                   | O compilador gera uma a partir das primeiras palavras, editável quando o compilador a grava no código-fonte  |
| Layout do catálogo           | Namespaces, que você pode carregar por rota        | Um arquivo por locale, gerado pela CLI       | Um dicionário por componente, por locale; os compartilhados são mergeados em um único chunk (veja a Parte 2) |
| Formato de mensagem          | Sintaxe própria `{{var}}`, ICU via plugin          | ICU MessageFormat, parseado em runtime       | Funções de conteúdo tipadas (`insert`, `enu`, `cond`…), ICU opcional                                         |
| Custo de runtime (gzip)      | 18,3 KB                                            | 38,0 KB                                      | 4,8 KB                                                                                                       |
| Trabalho na renderização     | Lê uma chave                                       | Percorre, serializa e calcula o hash do JSX  | Lê uma chave                                                                                                 |
| Tradução automática          | Nenhuma embutida: use qualquer ferramenta ou TMS   | Serviço da GT                                | CLI usando sua própria chave de provedor de IA. Execute localmente ou no CI                                  |
| Maturidade                   | Desde 2012                                         | Jovem, apoiada por um fornecedor de tradução | Desde 2024                                                                                                   |
| Commits (30 de nov. de 2026) | 2.804 + 2.085 (dois repositórios)                  | 4.053 (monorepo `generaltranslation/gt`)     | 8.040 (monorepo `aymericzip/intlayer`)                                                                       |

O T3 Code mediu, sim, a GT. Uma vez, em uma página de configurações, com um catálogo de 3,6 kB. Ninguém mediu de novo depois que o app inteiro foi traduzido. Essa segunda medição é a parte do "measure twice".

## Quem está escrevendo o código agora?

O próprio guia do T3 Code diz que a maioria das contribuições agora vem do próprio T3 Code:

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> `AGENTS.md` do T3 Code, "A note from Theo"

Ou seja, agentes de código. A equipe ainda é tão cuidadosa com seu código quanto era, ou código gerado por IA e dinheiro de VC estão piorando o software?

Em 2026, você quer uma empresa financiada por VC no comando das suas traduções?

## Parte 2: o mesmo app, no Intlayer (primeiros resultados)

Então migrei o app web do T3 Code para o Intlayer, em cima do mesmo commit: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

Medido com o Intlayer 9.9.4, em inglês (os outros idiomas ainda não foram preenchidos). Resumindo:

<AccordionGroup>
<Accordion header="Tamanho do runtime">

O runtime é 6× mais leve com o Intlayer.

</Accordion>
<Accordion header="i18n antes do primeiro frame">

Antes do primeiro frame, um usuário em inglês baixa 44 KB de i18n com o Intlayer, contra 78 KB com a GT. Um usuário francês: continua 44 KB, contra 409 KB.

</Accordion>
<Accordion header="Peso das páginas e tempo de renderização">

Cada página baixa menos JavaScript (de 2,0 a 2,1 MB, contra 2,2 MB). Mas em inglês a GT ainda renderiza primeiro: a tela inicial fica pronta em 578 ms contra 948 ms, e as páginas de configurações de 4% a 17% antes. Meu palpite: os dicionários que o Intlayer carrega na inicialização são 19 arquivos separados, enquanto o inglês da GT fica dentro dos próprios componentes.

</Accordion>
<Accordion header="Tempo de build">

O build leva 33 segundos com o compilador do Intlayer, contra 19 segundos com a GT. Esse é o passo extra: a cada build, o compilador faz o parse de cada componente, extrai seu texto e injeta as chamadas `useIntlayer()`, em memória. (A opção `compiler.saveComponents` grava essa transformação de volta nos arquivos-fonte. Rode uma vez, ou de vez em quando quando chegar texto novo: os componentes ficam transformados de vez, e o passo extra desaparece.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![Bytes de i18n antes da primeira renderização, app web (gzip): General Translation vs. Intlayer, usuário de inglês e de francês](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Bytes de i18n antes da primeira renderização, app web (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![Treemap do build web do T3 Code no Intlayer, com os chunks de dicionário carregados na inicialização contornados](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: os chunks de dicionário carregados na inicialização_

  </Column>
</Columns>

> **Nota:** Os números do Intlayer para o francês reutilizam a medição do inglês. No Intlayer, o inglês é um dicionário entre outros, sem uma camada de tradução por cima, então um usuário francês carrega dicionários franceses exatamente da mesma forma que um usuário de inglês carrega os ingleses.

## Conclusão

O Intlayer também não é perfeito. Depois de anos ralando nesse problema, estou convencido de que não existe um jeito perfeito de fazer i18n na web em dez. 2026. Você sempre paga em algum lugar: em requisições e trabalho extra em runtime, ou em tempo de build extra para pós-processar tudo. O Intlayer paga principalmente na máquina de build.

Mas a GT é uma das piores implementações que já vi. Ela me lembra o [Lingo.dev](https://github.com/lingodotdev/lingo.dev), outro vendor de tradução com um SDK gerado por IA como porta de entrada. O Lingo.dev ainda publica fixes, mas parece estar perdendo fôlego: o package `lingo.dev` agora avisa a cada execução que está sendo substituído, com suporte até o fim de 2026.

Para ser justo, a GT é jovem. Com o dinheiro novo, e com o que a IA está mudando, o SDK pode melhorar. Do lado do negócio, US$ 27 milhões é impressionante, uma das maiores rodadas em ferramentas de localização:

![Rodadas de investimento em ferramentas de localização: Smartling US$ 160 mi, Lokalise US$ 50 mi, Weglot € 45 mi, Smartcat US$ 43 mi, General Translation US$ 27 mi, Lingo.dev US$ 4,2 mi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

Acho que a GT colocou o dinheiro na frente do SDK. E vender tradução é um modelo de negócio estranho hoje, quando qualquer modelo de IA consegue traduzir suas strings (de novo, a CLI do Intlayer roda com a sua própria chave de provedor de IA).

Sim, parte deste post é um concorrente frustrado criticando uma biblioteca que entendeu mal o desafio.

A outra parte mira o Theo, e essa é mais difícil de escrever. Ele foi uma referência para mim por anos. Hoje nos importamos com coisas diferentes: ele publica cada vez mais vídeos, busca cada vez mais views e receita e presta menos atenção à qualidade do que entrega. O i18n do T3 Code é o caso mais claro que encontrei.

**Disclaimer:** nunca usei o web app da GT para gerenciar traduções. Visto de fora, parece bem feito.

## Fontes

- PRs do T3 Code: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (i18n web), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (i18n mobile), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (patches da GT)
- Documentação do T3 Code: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- Telemetria: [resumo do Sulat](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [Código-fonte do SDK da General Translation](https://github.com/generaltranslation/gt)
- Thread de Theo sobre a GT e as respostas, 5 a 7 de janeiro de 2026 (X)
- Vídeo patrocinado: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- Financiamento da GT: blog da GT, "Raising $27m to localize the world's best companies" (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- Downloads no npm: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [gt-react no npm](https://www.npmjs.com/package/gt-react)
- Lingo.dev: aviso de substituição em [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272)
- [Benchmark de bibliotecas de i18n](https://github.com/intlayer-org/benchmark-i18n)
- [Medição do Intlayer no T3 Code](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
