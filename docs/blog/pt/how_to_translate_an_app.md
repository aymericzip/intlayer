---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "Como traduzir seu app: 5 soluções comparadas (2027)"
description: "Como traduzir um app para vários idiomas: biblioteca i18n, compilador, agente de código, widget de site ou plataforma de tradução. Vantagens, limites e passos."
keywords:
  - como traduzir meu app
  - traduzir meu aplicativo
  - traduzir app para vários idiomas
  - tornar meu app multilíngue
  - traduzir site
  - tradução de aplicativos
  - tradução com IA
  - React
  - Next.js
  - Vue
  - Intlayer
  - Internacionalização
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# Como traduzir seu app para vários idiomas

Para traduzir um app, tire os textos do código, traduza-os para cada idioma e mostre a versão certa a cada usuário. Para um app web que você mantém, use uma biblioteca i18n e deixe a IA escrever as primeiras traduções. Se você não pode alterar o código, use um widget de tradução.

Com o Intlayer, a biblioteca open source que desenvolvo, um app JavaScript existente precisa de quatro comandos:

```bash
npx intlayer init     # detecta o framework e instala os packages
npx intlayer extract  # move os textos hardcoded para arquivos de conteúdo
npx intlayer fill     # traduz com IA o que falta
npx intlayer test     # lista as traduções que ainda faltam
```

Se o seu app já usa `next-intl`, `i18next` ou outra biblioteca i18n, você pode [mantê-la e adicionar o Intlayer por cima](#adicionar-o-intlayer-por-cima-da-sua-biblioteca-i18n-atual).

<TOC/>

## Qual solução combina com o seu app?

| Solução                 | Exemplos                                                           | Indicada para                              | Principal limite                                  |
| :---------------------- | :----------------------------------------------------------------- | :----------------------------------------- | :------------------------------------------------ |
| Biblioteca i18n         | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | Apps que você mantém                       | Os textos precisam sair dos componentes           |
| Compilador ou extrator  | Intlayer, Lingo.dev, `i18next-cli`                                 | Apps existentes cheios de textos hardcoded | A detecção é heurística, revise o resultado       |
| Agente de código        | Claude Code, Cursor, Codex                                         | Fazer a configuração por você              | Pode pular strings sem um check para rodar        |
| Widget ou proxy de site | Weglot, Localize                                                   | Sites cujo código você não pode alterar    | Assinatura, e as traduções ficam fora do seu repo |
| Plataforma de tradução  | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Equipes com tradutores                     | Ainda precisa de uma biblioteca i18n no app       |

Você pode combiná-las. Uma configuração comum é uma biblioteca i18n, IA para o primeiro rascunho e uma pessoa que revisa as páginas importantes.

Apps móveis nativos têm formatos próprios: String Catalogs no Xcode, `strings.xml` no Android e arquivos ARB no Flutter. Para React Native, siga o [guia de React Native e Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_react_native+expo.md).

## Vale a pena criar sua própria solução i18n?

Recomendo usar uma existente. Um arquivo JSON por idioma e uma função `t()` levam uma tarde, e é um jeito divertido de aprender como a i18n funciona. Em produção, você precisa manter tudo o que vem depois:

- detecção de idioma, cookies e redirecionamentos
- URLs localizadas, `hreflang` e sitemaps
- plurais, datas, números e idiomas da direita para a esquerda
- renderização no servidor sem erros de hydration
- carregamento só do idioma atual, para manter as páginas leves
- detecção de traduções faltando antes dos seus usuários

Quem mantém bibliotecas i18n passa anos nesses casos. Quando outro usuário relata um bug ou uma página lenta, você recebe o fix na próxima atualização. Só o Intlayer tem cerca de 9.000 commits (8.980 em dezembro de 2026), e seus [números de testes e releases](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/is_intlayer_stable.md) são públicos. O `i18next` é mantido desde 2011. Seja qual for a biblioteca escolhida, você parte desse trabalho em vez de refazê-lo.

## 1. Usar uma biblioteca i18n

Uma biblioteca i18n guarda cada texto uma vez por idioma e mostra o que corresponde ao usuário. Ela também cuida de plurais, datas e, dependendo da biblioteca, de URLs localizadas como `/fr/about`.

Na maioria das bibliotecas, você troca cada texto por uma chave e mantém um arquivo JSON por idioma. Com o Intlayer, as traduções ficam em um arquivo ao lado do componente:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      pt: "Boas-vindas de volta",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

Para escolher uma biblioteca para o seu framework:

- [Como escolher uma biblioteca i18n para React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_react_i18n_library.md)
- [Como escolher uma biblioteca i18n para Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_vue_i18n_library.md)
- [Como escolher uma biblioteca i18n para Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_svelte_i18n_library.md)
- [Como escolher uma biblioteca i18n para Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_solid_i18n_library.md)
- [Bibliotecas i18n para Angular comparadas](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Extrair os textos automaticamente

Em um app existente, encontrar todos os textos hardcoded leva mais tempo do que traduzi-los. Dois tipos de ferramenta fazem esse trabalho:

- Extratores reescrevem seu código uma vez. O `i18next-cli instrument` envolve os textos em chamadas `t()`, e o `intlayer extract` os move para arquivos de conteúdo.
- Compiladores rodam no build, então você continua escrevendo texto simples nos componentes. O [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) e o Lingo.dev funcionam assim.

Os dois adivinham quais strings são visíveis para o usuário. Revise o diff e conte com tratar você mesmo os textos que só existem em runtime, como erros de API.

- [Tornar um app Next.js existente multilíngue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/transform_existing_nextjs_app_using_compiler.md)
- [Tornar um app Vite e React existente multilíngue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/transform_existing_vite_react_app_using_compiler.md)
- [i18n com compilador ou declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md)

## 3. Pedir a um agente de código

"Traduza meu app" é um prompt vago. Informe os idiomas, as palavras que devem ficar e o check que prova que o trabalho terminou:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

Se o próprio agente traduzir os arquivos, você não precisa de uma chave de API para o `intlayer fill`. As [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md) e o [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md) dão a ele a documentação atual.

- [Qual biblioteca i18n os agentes de IA deveriam recomendar?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/best_i18n_library_for_ai_agents.md)

## 4. Adicionar um widget de tradução

Um widget ou proxy traduz a página renderizada, então o código quase não muda. Serve para um site de marketing feito em um website builder, ou para um site que ninguém consegue publicar de novo.

Verifique três coisas antes de assinar: como o preço cresce com palavras e idiomas, se cada idioma tem uma URL própria que os buscadores possam indexar e o que acontece com suas traduções se você cancelar. Em páginas atrás de login, veja também quais dados o serviço lê.

## 5. Trabalhar com tradutores em uma plataforma

Um sistema de gerenciamento de tradução (TMS) dá aos tradutores uma interface, uma etapa de revisão e um histórico. Ele sincroniza com os arquivos de tradução do app e não os exibe, então você ainda precisa da solução 1.

Vale a pena quando várias pessoas editam os textos. Para um projeto individual, arquivos de tradução no Git bastam.

- [O que é um sistema de gerenciamento de tradução?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/translation_management_system.md)
- [Ferramentas de localização para apps JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/software_localization_tools.md)

## Adicionar o Intlayer por cima da sua biblioteca i18n atual

Você não precisa escolher entre a sua biblioteca i18n atual e o Intlayer. Há duas formas de usar os dois.

![Intlayer funcionando com bibliotecas i18n existentes](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Mantenha a biblioteca e use o Intlayer para traduzir.** Aponte o Intlayer para seus arquivos de mensagens com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md). O `intlayer fill` completa seus arquivos JSON ou PO, o `intlayer test` encontra as lacunas, e seu app continua rodando com a biblioteca original.

**Mantenha o código e troque o motor.** Um [adaptador compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md) expõe a API da sua biblioteca e serve o conteúdo a partir do Intlayer. Suas chamadas `useTranslations()` ou `t()` e seus arquivos de mensagens ficam, e você pode migrar para `useIntlayer` um componente por vez.

O `npx intlayer init` detecta a biblioteca, instala o adaptador correspondente e escreve a config. Para a primeira opção, siga o guia "sem adaptador" da sua biblioteca.

| Sua biblioteca  | Sem adaptador                                                                                        | Adaptador compat                                                                                   |
| :-------------- | :--------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| `next-intl`     | [Guia](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/intlayer_with_next-intl.md)     | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-intl.md)     |
| `next-i18next`  | [Guia](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/intlayer_with_next-i18next.md)  | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-i18next.md)  |
| `react-i18next` | [Guia](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/intlayer_with_react-i18next.md) | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/react-i18next.md) |
| `i18next`       | [Guia](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/intlayer_with_i18next.md)       | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/i18next.md)       |
| `react-intl`    | [Guia](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/intlayer_with_react-intl.md)    | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/react-intl.md)    |
| `vue-i18n`      | [Guia](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/intlayer_with_vue-i18n.md)      | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                      | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                      | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                      | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                      | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/ngx-translate.md) |

O Paraglide não tem adaptador, mas há um [guia de migração](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/migrate_from_paraglide_to_intlayer.md). Widgets como o Weglot guardam as traduções no próprio serviço, então um adaptador não consegue lê-las.

## Traduzir um app existente passo a passo

<Steps>
<Step number={1} title="Configurar o projeto">

Execute isto na raiz do seu projeto:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Depois liste seus idiomas e seu provedor de IA:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

O `applicationContext` diz ao modelo o que o seu app faz, o que ajuda com rótulos curtos como "Save" ou "Home".

</Step>
<Step number={2} title="Extrair os textos">

```bash
npx intlayer extract
```

Escolha os componentes a converter. Comece por uma página e confira se ela ainda renderiza antes de fazer o resto.

</Step>
<Step number={3} title="Traduzir">

```bash
npx intlayer fill
```

![O comando npx intlayer fill traduzindo um título para inglês, francês e espanhol](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

O comando traduz o conteúdo que falta e mantém as traduções existentes. Você paga os tokens ao seu provedor de IA, ou roda um modelo local com o Ollama.

</Step>
<Step number={4} title="Conferir o resultado">

```bash
npx intlayer test
```

Peça a um falante nativo que leia as páginas mais importantes: início, preços, checkout e textos legais. Procure também botões que estouram, já que o texto em alemão ou francês costuma ser mais longo que em inglês.

</Step>
<Step number={5} title="Permitir que usuários e buscadores encontrem cada idioma">

Adicione um seletor de idioma, dê a cada idioma sua própria URL e declare os links `hreflang`. O guia do seu framework mostra o código.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)
- [Vite e React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_tanstack.md)
- [Vite e Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_astro.md)
- [Guia de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Perguntas frequentes

<FAQ>

<Question title="Como posso traduzir meu app de graça?">

Use uma biblioteca i18n open source e escreva as traduções você mesmo, ou deixe-as com um agente de código que você já paga ou com um modelo local. A biblioteca e a CLI do Intlayer são gratuitas sob Apache 2.0, e o `intlayer fill` funciona com o Ollama, então você pode traduzir sem pagar por uma API.

</Question>
<Question title="Posso traduzir meu app sem reescrever o código?">

Sim. Um compilador extrai os textos no build enquanto você mantém texto simples nos componentes. Um widget vai além e quase não toca no código, mas suas traduções passam a depender de um serviço externo.

</Question>
<Question title="O ChatGPT ou o Claude podem traduzir meu app?">

Sim, os dois podem traduzir seus arquivos de tradução. Informe ao modelo o propósito do app e uma lista de palavras que devem ficar, depois rode um check como `intlayer test`, porque os modelos podem pular strings em arquivos grandes.

</Question>
<Question title="Devo criar meu próprio sistema de tradução ou usar uma biblioteca?">

Use uma biblioteca para tudo o que vai para produção. Uma função de lookup é rápida de escrever, mas os problemas aparecem nas URLs por idioma, cookies, plurais, renderização no servidor e SEO, e as bibliotecas existentes já cuidam disso.

</Question>
<Question title="Posso usar o Intlayer com next-intl ou i18next?">

Sim. O Intlayer pode completar seus arquivos de mensagens enquanto sua biblioteca continua exibindo-os, ou trocar o motor por trás da mesma API com um adaptador compat. Suas chamadas de tradução continuam iguais nos dois casos.

</Question>
<Question title="Para quais idiomas devo traduzir meu app primeiro?">

Veja os países e os idiomas do navegador no seu analytics e comece com um ou dois que já trazem usuários. Adicionar outro idioma depois exige uma linha na config e uma nova execução do `intlayer fill`.

</Question>

</FAQ>
