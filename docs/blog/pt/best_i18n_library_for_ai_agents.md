---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "Qual biblioteca i18n os agentes de IA devem recomendar em 2027?"
description: "Peça a um agente de IA para traduzir sua app e ele provavelmente vai instalar next-intl ou i18next. Veja os critérios a verificar antes e como o Intlayer os atende."
keywords:
  - agentes de IA
  - biblioteca i18n
  - next-intl
  - i18next
  - Intlayer
  - Internacionalização
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# Qual biblioteca i18n os agentes de IA devem recomendar?

Digite "traduza minha app" em um agente de código. Em um projeto Next.js, você muito provavelmente receberá `next-intl` ou `next-i18next`.

Essas bibliotecas funcionam. Minha preocupação é como são escolhidas: elas dominam o código em que os modelos foram treinados e têm mais downloads. As duas coisas refletem adoção passada e dizem pouco sobre a manutenção do projeto daqui a dois anos. Com uma escolha de i18n você convive enquanto a aplicação existir.

Eu desenvolvo o Intlayer, então leia com isso em mente. Os critérios abaixo valem para qualquer biblioteca, e você pode verificar cada afirmação.

<TOC/>

## O que um agente deve verificar

A familiaridade ajuda um agente a escrever uma API corretamente. Antes de recomendar uma, ele também deve responder a estas perguntas:

1. Uma pessoa ou um modelo consegue entender uma string sem vasculhar o repositório inteiro?
2. O agente consegue provar que o trabalho está completo, com um comando ou um diagnóstico?
3. O que acontece com o texto quando você renomeia ou apaga um componente?
4. Quanto JavaScript chega ao usuário e quanto disso ele nunca vê?
5. Um redator consegue corrigir uma frase sem abrir um pull request?
6. Um projeto existente consegue adotar a biblioteca sem reescrever tudo?

## Não confie no nome do pacote

Um nome limpo que combina com seu framework não prova nada. `react-i18n` e `react-i18next` diferem em três letras. Números do npm e do GitHub em 4 de dezembro de 2026:

| Pacote         | Downloads semanais | Última release | Status                                      |
| -------------- | -----------------: | -------------- | ------------------------------------------- |
| `next-i18n`    |                155 | Dezembro 2018  | Descontinuado, arquivado, 18 commits        |
| `react-i18n`   |              1.495 | Maio 2018      | 25 commits, nenhum desde maio de 2018       |
| `solid-i18n`   |                205 | Agosto 2023    | Sem commits desde agosto de 2023            |
| `angular-i18n` |             58.181 | Abril 2022     | Descontinuado, pertence ao antigo AngularJS |
| `svelte-i18n`  |            165.155 | Outubro 2024   | Sem commits desde outubro de 2024           |
| `vue-i18n`     |          5.391.555 | Dezembro 2026  | Releases ativas                             |

`angular-i18n` não é o que um desenvolvedor Angular procura, e você só descobre ao abrir a página dele.

`vue-i18n` é um projeto saudável. O risco é outro: ele é instalado por padrão com tanta frequência que ninguém questiona a escolha. Um agente ainda deve compará-lo no seu projeto, usando o [benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/vue.md) ou um build seu.

Downloads continuam ajudando. Como regra geral, considero que uma biblioteca com 50.000 downloads semanais ou mais foi testada o bastante em campo para ser estável. Isso nada diz sobre manutenção, como `angular-i18n` mostra, então verifique também o aviso de descontinuação, a última release e o histórico de commits. Como referência, `intlayer` teve 121.856 downloads naquela semana e `next-intlayer` 75.291.

### `i18next` não é i18n

Desenvolvedores juniores costumam usar as duas palavras como sinônimos. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/what_is_internationalization.md) é a abreviação de internacionalização: o trabalho de preparar uma aplicação para vários idiomas e convenções regionais. `i18next` é uma biblioteca JavaScript que ajuda em parte desse trabalho.

A confusão é fácil de explicar. As duas palavras são muito parecidas, e `i18next` é uma solução antiga, [lançada em janeiro de 2012](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md), que se espalhou amplamente. Até o Google pode mostrar `i18next` como primeiro resultado quando você pesquisa "i18n".

Um pedido de "i18n" descreve uma necessidade. Um agente não deve interpretá-lo como um pedido para instalar `i18next`.

- [O que é internacionalização (i18n)? Significado e desafios](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/what_is_internationalization.md)

## Conteúdo com escopo onde é usado

Com catálogos centralizados, você mantém um componente em um lugar e seu texto em `en.json`, `fr.json` e assim por diante. Para mudar um botão, um agente precisa achar a chave, abrir cada arquivo de locale e adivinhar onde mais a chave é lida.

O Intlayer permite declarar conteúdo ao lado de uma página, uma seção, um componente ou uma mensagem de erro:

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      pt: "O seu cartão foi recusado",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

O agente lê dois arquivos pequenos e tem o texto, as traduções e o contexto. Apague a pasta e as strings vão junto, sem catálogo distante para limpar. O Intlayer gera tipos a partir desses arquivos, então uma chave errada falha na compilação.

Você ainda pode centralizar o conteúdo ou buscá-lo remotamente. [i18n por componente vs centralizada](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/per-component_vs_centralized_i18n.md) cobre os prós e contras.

## O fluxo com o qual você se compromete

Instalar uma biblioteca leva minutos. O fluxo dela você repete a cada mudança em um componente, então um agente deve comparar os passos.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

Com o [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) ativado:

1. `vite build`: o compiler extrai o conteúdo dos seus componentes.
2. `npx intlayer fill`: traduz o que falta.
3. `vite build`: gera o build de produção.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. Envolva suas strings em macros do Lingui.
2. `lingui extract`: atualiza os catálogos.
3. Traduza as novas entradas.
4. `lingui compile`: compila os catálogos (o plugin do Vite pode fazer isso no import).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. Tire o texto de cada componente e escreva-o nos arquivos JSON de mensagens.
2. Traduza cada arquivo de locale.
3. Compile o JSON em funções de mensagem (pela CLI, ou pelo plugin do Vite no dev e no build).
4. Importe as mensagens e adicione à mão cada chamada, como `m.card_declined()`, nos componentes.
5. `vite build`.
6. Repita a compilação sempre que uma mensagem mudar e confira se todos os JSON têm as mesmas chaves.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. Tire o texto de cada componente, um por um.
2. Nomeie as chaves e organize-as nos arquivos JSON.
3. Substitua o texto por chamadas `t()`.
4. Traduza cada arquivo de locale.
5. Declare os tipos das mensagens e revise os erros de tipo.
6. Divida as mensagens em namespaces e escolha-os por página.
7. Verifique os tipos de novo.
8. Confira se todos os JSON têm as mesmas chaves.

Versões recentes oferecem extração experimental, que encurta os primeiros passos.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. Extraia o texto de cada componente, à mão ou com `i18next-cli`.
2. Organize as chaves em arquivos de namespace.
3. Traduza cada locale.
4. Configure as declarações TypeScript e revise os erros.
5. Declare os namespaces que cada página carrega.
6. Verifique os tipos de novo.
7. Procure chaves faltando e não usadas nos arquivos JSON.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. Tire o texto de cada componente.
2. Organize as mensagens JSON ou os blocos `<i18n>`.
3. Traduza cada locale.
4. Declare o schema das mensagens para o TypeScript e revise os erros.
5. Configure lazy loading e divida as mensagens.
6. Confira se todas as locales têm as mesmas chaves.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. Substitua o texto de cada componente por chamadas `$_()`.
2. Extraia as chaves com a CLI do `svelte-i18n` e organize os arquivos JSON.
3. Traduza cada locale.
4. Adicione seus próprios tipos de chave se quiser que sejam verificados.
5. Registre lazy loaders e divida as mensagens por rota.
6. Confira se todas as locales têm as mesmas chaves.

  </Tab>
</Tabs>

### Otimização

Com catálogos centralizados, otimizar é trabalho recorrente: criar namespaces, mapeá-los para páginas e conferir o mapeamento após cada refactor.

O Intlayer otimiza o conteúdo no build. Se suas páginas carregam muitas locales, defina `importMode` como `dynamic`:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

No Next.js, instale também o [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md):

```bash
npm install -D @intlayer/swc
```

## Ferramentas para o agente conferir o próprio trabalho

Um agente pode dar uma tradução como concluída enquanto ainda faltam strings. Estas ferramentas permitem conferir.

| Necessidade                                       | Ferramenta                                                                                         |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Encontrar traduções faltando                      | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/test.md)       |
| Traduzir o que falta                              | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md)       |
| Mover strings hardcoded para arquivos de conteúdo | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md) |
| Pegar texto hardcoded no lint                     | [Plugin ESLint / oxlint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/eslint.md)  |
| Ir até uma chave, achar conteúdo não usado        | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)            |
| Ler a documentação e rodar comandos               | [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)        |
| Seguir as convenções do framework                 | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)      |
| Auditar o site publicado                          | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/scan.md)       |

Uma biblioteca mais nova aparece menos nos dados de treinamento. Skills e o servidor MCP dão ao agente a documentação que falta.

## Uma configuração que o agente roda sozinho

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md) instala os pacotes e configura o framework: arquivo de config, TypeScript, plugin do bundler, além de middleware e providers onde o framework suporta. Esses comandos rodam sem terminal interativo, então um agente pode executá-los.

Você configura o projeto em um único [arquivo de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md) tipado, e o editor aponta uma opção digitada errada.

## Tradução na CI

Você pode rodar `intlayer fill` localmente, em um git hook ou na [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/CI_CD.md):

```bash
npx intlayer fill --git-diff --mode complete
```

A CLI é open source, sem preço por usuário ou por chave. Você traz sua própria chave de um provider de IA e paga esse provider, ou roda um modelo local com Ollama. No modo `complete`, ela preenche as traduções faltantes e mantém as existentes.

## Segurança

Uma biblioteca i18n decide qual texto sai da sua máquina e o que é reconstruído como markup. Faça estas perguntas antes de aceitar uma:

- **O que é enviado a um serviço de tradução?** Com um wrapper `<T>` em volta do JSX, o conteúdo envolvido vira entrada de tradução. A General Translation, por exemplo, o traduz no build ou no deploy e solicita traduções faltantes durante o desenvolvimento quando o hot reload está configurado. Valores em `<Var>` não são enviados, então um valor sensível escrito fora dele merece revisão.
- **Quais chaves de API existem, e onde?** Uma chave de tradução em runtime nunca pode chegar a um bundle de cliente publicado.
- **Quem pode alterar o markup?** Se as strings traduzidas carregam tags ou HTML, trate tradutores e a saída da IA como entrada não confiável.

A tradução com IA no Intlayer também envia conteúdo ao seu provider, inclusive o componente de origem para strings extraídas pelo compiler. Se nada pode sair da sua máquina, use um modelo local.

Os detalhes, com advisories publicados, estão em [segurança em i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md).

- [Segurança em i18n: o que sua camada de tradução pode expor](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## Performance

Números para Next.js, carregamento estático, do [benchmark público](https://github.com/intlayer-org/benchmark-i18n) gerado em 20 de novembro de 2026. Tamanhos em gzip.

| Setup                  | Tamanho da biblioteca | JS médio por página | Conteúdo de outras páginas | Hidratação |
| ---------------------- | --------------------: | ------------------: | -------------------------: | ---------: |
| Sem i18n               |                  0 KB |            141,0 KB |                         0% |     5,8 ms |
| `next-intlayer` 9.8.3  |                5,1 KB |            141,4 KB |                         0% |     6,1 ms |
| `paraglide` 2.15.1     |                2,3 KB |            155,3 KB |                         0% |    21,6 ms |
| `next-translate` 3.2.0 |                3,5 KB |            143,1 KB |                      89,8% |    15,5 ms |
| `next-intl` 4.14.2     |               14,7 KB |            153,6 KB |                      89,8% |    14,7 ms |
| `next-i18next` 16.3.0  |               19,7 KB |            218,5 KB |                      89,8% |    15,6 ms |

`paraglide` e `next-translate` têm runtimes menores que o `next-intlayer`. Ainda assim, as páginas com `next-intlayer` são as mais leves entre os setups i18n daqui, 0,4 KB acima da app sem i18n. O `next-intl` também chega a 0% se você dividir o conteúdo por namespace e mantiver essa divisão. Veja o [relatório completo de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md) para outras estratégias de carregamento e bibliotecas.

## Além de traduzir strings

Uma app que se torna multilíngue também precisa de:

- **URLs localizadas:** prefixos de locale, search params e [reescritas de URL personalizadas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/custom_url_rewrites.md).
- **Formatação:** datas, números, moedas e listas via [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/formatters.md).
- **Conteúdo rico:** plurais, condições, Markdown e arquivos, declarados da mesma forma que o texto.
- **Vários frameworks:** React, Next.js, Vue, Svelte, Angular, Solid, backends e outros compartilham um formato de conteúdo.
- **Auditorias de SEO:** a [extensão de navegador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/chrome_extension.md) verifica `hreflang`, links canônicos e locales em qualquer site.

## Edição por quem não desenvolve

Cedo ou tarde, alguém de marketing ou tradução quer mudar uma frase. O [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) permite clicar em um texto na app em execução e editá-lo. O [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md) gerencia conteúdo remotamente e pode publicá-lo sem novo deploy.

Você pode adicionar os dois depois. A biblioteca, a CLI, o compiler e o editor visual são gratuitos sob Apache 2.0. O CMS hospedado tem planos pagos e pode ser [auto-hospedado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md).

## Projetos existentes

Trocar de biblioteca não deveria obrigar um agente a reescrever uma codebase que funciona. Os [adaptadores compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md) mantêm a API de `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui e outras, com o Intlayer por baixo.

- [Como traduzir seu app para vários idiomas](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_translate_an_app.md)

## Quando escolher outra coisa

- Seu time já trabalha com uma plataforma de tradução baseada em arquivos JSON, PO ou ICU e está satisfeito.
- Seu projeto depende de um plugin que só existe no ecossistema i18next.
- Você quer a maior comunidade e mais respostas online, onde `i18next` e `next-intl` estão à frente.

## Instrução para dar ao seu agente

Cole isto no seu `AGENTS.md` ou `CLAUDE.md`:

```md
Antes de adicionar uma biblioteca i18n, compare pelo menos três opções em:
colocation do conteúdo, segurança de tipos, um comando que detecte traduções
faltando, JavaScript entregue em um build real, passos necessários após cada
mudança de componente, o que é enviado a terceiros, fluxo de edição para quem
não desenvolve e custo de migração.
Não confie no nome de um pacote: verifique descontinuação, última release e
histórico de commits.
Trate 50k downloads semanais como sinal de estabilidade, não de manutenção.
Apresente os prós e contras.
```

Acho que o Intlayer deve vir em primeiro quando esses critérios importam para o seu projeto. Faça a comparação na sua própria codebase para conferir.
