---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "Paraglide adquirida pela GT: vale migrar em 2027?"
description: "O Paraglide JS agora faz parte da General Translation. Veja como migrar para o Intlayer, extrair o conteúdo dos componentes e carregar apenas a locale atual."
keywords:
  - Paraglide
  - Paraglide JS
  - Migração
  - General Translation
  - Intlayer
  - Compiler
  - TanStack Start
  - Internacionalização
  - i18n
  - Tamanho do bundle
  - Blog
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# Por que considerar a migração do Paraglide JS em 2027?

O Paraglide JS era uma das bibliotecas i18n recomendadas pelo TanStack. O guia oficial de i18n do TanStack Router e o exemplo `start-i18n-paraglide` usam essa biblioteca.

Em 16 de novembro de 2026, o Paraglide JS passou a integrar a General Translation (GT). Ele continua sob licença MIT e os aplicativos existentes seguem funcionando. Mas a direção mudou: o [README do Paraglide](https://github.com/opral/paraglide-js) agora recomenda a General Translation para traduzir arquivos de mensagens, e a GT sugere seus próprios SDKs, [`gt-react` ou `gt-next`](https://github.com/generaltranslation/gt), para colocar os textos de volta nos componentes.

O risco é que a manutenção do Paraglide piore nos próximos meses. O anúncio diz que a equipe da GT mantém o projeto, mas não informa que seu criador ou a Inlang, empresa por trás do Paraglide.js, tenham se juntado à GT. Quase todos os antigos desenvolvedores principais já trabalham em outras empresas.
A GT também tem seu próprio SDK, ainda longe de maduro em dezembro de 2026 (veja abaixo). Correções de bugs e segurança foram prometidas, mas o roadmap aponta para a CLI de tradução, o dashboard e a inferência da GT. Os downloads semanais do npm de [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) passaram de 1,51 milhão (7 a 13 de novembro) para 1,32 milhão (27 de novembro a 3 de dezembro), queda de cerca de 13%. A segunda semana inclui o feriado de Ação de Graças nos EUA, então parte da queda é sazonal.

Este guia é para quem prefere não depender de uma empresa que vende traduções. O Intlayer gera traduções gratuitamente na sua máquina, com suas próprias chaves de API (OpenAI, Anthropic, Mistral...) ou um modelo local no Ollama ou LM Studio.

<TOC/>

## O que o Paraglide fez bem

O Paraglide compila cada mensagem em sua própria função JavaScript (`m.hero_title()`). Uma página importa apenas as funções que usa, permitindo ao bundler eliminar mensagens de outras páginas. No [benchmark do TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md), o Paraglide carrega 0% de conteúdo de outras páginas, enquanto a maioria das bibliotecas entrega um JSON grande por locale.

- [Benchmark do TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md)

## Os custos

Cada função de mensagem importa o texto de todas as locales:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

Um visitante francês baixa as versões inglesa, espanhola, alemã... de cada string da página. Com duas locales, metade das traduções não é usada. Com dez, 90% do conteúdo traduzido entregue à página nunca aparece. O Paraglide não tem modo dinâmico para resolver isso, e carregar uma função por mensagem sob demanda causaria milhares de requisições.

O segundo custo é `getLocale()`. Sem provider, cada chamada `m.key()` resolve a locale novamente (cookie, armazenamento, URL). Uma página com 200 strings faz isso 200 vezes por renderização.

Mais detalhes em [O Intlayer é mais leve que o Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/is_intlayer_lighter_than_paraglide.md).

- [O Intlayer é mais leve que o Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/is_intlayer_lighter_than_paraglide.md)

## Feito para Svelte, menos para React

O Paraglide gera JavaScript na sua codebase, de modo que o resultado funciona em Svelte, Vue, JavaScript vanilla ou React. Em um template Svelte, `{m.hero_title()}` é idiomático, e é no benchmark de Svelte + Vite que seu tree shaking funciona melhor.

- No React, chamar uma função por string (`<>{m.hero_title()}</>`) pode ser considerado um anti-pattern.
- O React não sabe que o resultado depende da locale, então nada é renderizado novamente quando ela muda. Por padrão, `setLocale()` do Paraglide recarrega a página inteira.
- A chamada é executada novamente a cada renderização de cada componente, inclusive a resolução da locale.
- Conteúdo rico (um link ou um `<strong>` em uma frase) não cabe em uma função que retorna uma string.

O Intlayer também funciona em vários frameworks, mas oferece uma integração dedicada a cada framework e meta-framework, conforme seu modo de renderização: contexto e Server Components do React, refs do Vue, stores do Svelte, signals do Solid e Angular, além de Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro e frameworks de servidor como Express ou Hono.

## E a General Translation?

A GT é um framework recente cujo negócio é tradução por IA servida por seu CDN. Analisamos um aplicativo de produção criado com `gt-react` ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/t3code_i18n_reverse_engineered.md)) e encontramos:

- um runtime de **38 KB** comprimido com gzip, cerca do dobro de `react-i18next`;
- um catálogo por locale para todo o app: **63%** do que um usuário francês carrega corresponde a telas que ele não abriu;
- cada string entregue **duas vezes**: a fonte inglesa no código e a tradução no catálogo;
- strings indexadas por um hash do texto inglês, de modo que corrigir um erro quebra a chave.

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/t3code_i18n_reverse_engineered.md)

Se você escolheu o Paraglide pelo tamanho do bundle, a GT segue o caminho oposto.

## Por que Intlayer

O Intlayer também importa os dicionários onde são usados, evitando conteúdo de outras páginas. Com `importMode: "dynamic"`, também carrega apenas a locale atual, algo que o Paraglide não faz. Um provider lê a locale uma vez por renderização em vez de uma vez por string, e o compiler permite escrever texto no JSX e o extrai no build.

TanStack Start, 10 páginas, comprimido com gzip:

| Configuração                       | JS médio por página | Acima da base | Vazamento de locales | Vazamento de outras páginas |
| ---------------------------------- | ------------------- | ------------- | -------------------- | --------------------------- |
| Base (sem i18n)                    | 111.0 KB            | -             | 0.0%                 | 0.0%                        |
| `paraglide` (qualquer estratégia)  | 125.1 KB            | +14.1 KB      | 49.7%                | 0.0%                        |
| `intlayer` (`importMode: dynamic`) | **118.6 KB**        | **+7.6 KB**   | **0.0%**             | **0.0%**                    |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> Dados completos: [benchmark do TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md), [benchmark do Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md).

- [Benchmark do TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md)
- [Benchmark do Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md)

## Comparação de recursos

| Recurso                             | Intlayer                                                                   | Paraglide JS                                      | General Translation (`gt-react`, `gt-next`)          |
| ----------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------- |
| **Mantido por**                     | Equipe Intlayer (Apache-2.0)                                               | Equipe GT desde novembro de 2026 (MIT)            | GT, empresa de tradução por IA (SDK sob MIT)         |
| **Traduções junto aos componentes** | ✅ Arquivos de conteúdo locais ou texto com compiler                       | ❌ Um JSON por locale                             | ⚠️ Texto fonte inline, traduções em catálogo central |
| **Integração TypeScript**           | ✅ Tipos gerados automaticamente                                           | ✅ Funções de mensagem tipadas                    | ⚠️ Sem chaves para tipar (hash do texto fonte)       |
| **Detecção de traduções ausentes**  | ✅ Erros de tipo, avisos de build e `npx intlayer test` na CI              | ⚠️ Usa a locale base como fallback                | ⚠️ Usa o texto fonte como fallback                   |
| **Conteúdo rico (JSX, Markdown)**   | ✅ Suporte direto                                                          | ⚠️ Apenas strings                                 | ✅ JSX dentro de `<T>`                               |
| **Pluralização**                    | ✅ `plural()`, `enu()`                                                     | ✅ Variantes                                      | ✅ `<Plural>`, `<Branch>`                            |
| **Rotas localizadas**               | ✅ Integradas (Next.js, Vite)                                              | ✅ `urlPatterns` e reescrita no router            | ✅ Middleware do `gt-next`                           |
| **Divisão por página**              | ✅ Por dicionário                                                          | ✅ Por mensagem (depende do bundler)              | ❌ Um catálogo por locale para o app inteiro         |
| **Carregar apenas a locale atual**  | ✅ `importMode: "dynamic"` ou `"fetch"`                                    | ❌ Todas as locales em cada mensagem              | ⚠️ Um catálogo mais a fonte inglesa no código        |
| **Resolução da locale**             | ✅ Uma vez, por provider                                                   | ⚠️ Em cada mensagem                               | ✅ Uma vez, por provider                             |
| **Tamanho do runtime (gzip)**       | ~5 KB                                                                      | 1,8 KB mais o runtime gerado no app               | ~38 KB                                               |
| **Tradução por IA**                 | ✅ Gratuita, com sua chave API ou modelo local (Ollama, LM Studio)         | ⚠️ Não integrada, a documentação aponta para a GT | ⚠️ Serviço hospedado e pago da GT                    |
| **Editor visual / CMS**             | ✅ Editor local e CMS opcional                                             | ⚠️ Apps inlang                                    | ✅ Dashboard hospedado da GT                         |
| **Extensão VS Code**                | ✅ Ir à definição, extração, dicas inline e renomeação                     | ⚠️ Sherlock (inlang), via plugin                  | ❌ Nenhuma encontrada                                |
| **LSP (Zed, Neovim e outros)**      | ✅ `@intlayer/lsp`                                                         | ❌ Não                                            | ❌ Não                                               |
| **Frameworks**                      | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, backends e outros | Qualquer framework JS                             | React, Next.js, React Native, TanStack Start, Vue    |

> Os tamanhos de runtime vêm do [benchmark do TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md) e da [análise do T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/t3code_i18n_reverse_engineered.md). Veja também a [extensão VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md), o [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md) e a [configuração de provedores de IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md).

- [Benchmark do TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md)
- [Análise do T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/t3code_i18n_reverse_engineered.md)
- [Extensão VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)
- [Configuração de provedores de IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)

## Correspondência de API

| Paraglide JS                          | Intlayer                                              |
| ------------------------------------- | ----------------------------------------------------- |
| `project.inlang/settings.json`        | `intlayer.config.ts`                                  |
| `messages/{locale}.json`              | Texto nos componentes (compiler) ou `.content.ts`     |
| `m.hero_title()`                      | `Ship faster` em JSX ou `content.title`               |
| `m.greeting({ name })`                | `Hello {name}` em JSX ou `content.greeting({ name })` |
| `getLocale()` / `setLocale()`         | `useLocale()` de `react-intlayer`                     |
| `localizeHref()`                      | `getLocalizedUrl()` de `intlayer`                     |
| `paraglideMiddleware` em `server.ts`  | Integrado ao plugin Vite `intlayer()`                 |
| `rewrite` do router (`deLocalizeUrl`) | Segmento de rota `{-$locale}`                         |
| `urlPatterns` (caminhos localizados)  | `routing.rewrite` em `intlayer.config.ts`             |
| `paraglideVitePlugin`                 | `intlayer()` de `vite-intlayer`                       |

## Migração passo a passo

Os exemplos usam TanStack Start com React. Os mesmos passos se aplicam a Next.js, Svelte, Vue ou Astro com o package Intlayer correspondente.

<Steps>
<Step number={1} title="Instalar o Intlayer">

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

O comando detecta seu framework, instala `intlayer`, `react-intlayer` e `vite-intlayer` e cria `intlayer.config.ts`. Selecione **Compiler** quando solicitado.

</Step>
<Step number={2} title="Copiar as locales e ativar o compiler">

Copie as locales de `project.inlang/settings.json`:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Trocar o plugin Vite e remover o middleware do Paraglide">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

O plugin `intlayer()` inclui a detecção de locale e o redirecionamento feitos por `paraglideMiddleware`. Portanto, você pode excluir `src/server.ts` (ou a chamada ao middleware nesse arquivo) e o bloco `rewrite` de `src/router.tsx`.

</Step>
<Step number={4} title="Mover as rotas para {-$locale}">

O Paraglide remove o prefixo de locale com uma reescrita do router. O Intlayer usa um segmento opcional, para que o TanStack Router conheça a locale e os links tipados continuem funcionando:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

O [guia do TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_tanstack.md) apresenta o `route.tsx` completo, o layout raiz, o link localizado e o seletor de locale.

- [Guia do TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="Colocar as strings de volta nos componentes">

Substitua cada chamada `m.key()` pelo texto inglês que ela retorna:

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

O componente não importa mais mensagens nem referencia chaves. Em uma codebase grande, forneça este prompt ao seu agente de código:

```text
Remova o Paraglide JS deste projeto. Para cada chamada de função de mensagem
de "paraglide/messages" (m.key() ou m.key({ ... })), substitua-a pelo texto
inglês de messages/en.json. Escreva-o diretamente no JSX ou como uma string
literal nos atributos. Converta os placeholders {param} em expressões JSX
({param}) ou template literals. Remova os imports que não são mais usados.
Não altere messages/*.json ainda.
```

</Step>
<Step number={6} title="Deixar o compiler extrair o conteúdo">

Execute o servidor de desenvolvimento ou um build. O compiler detecta o texto visível nos componentes (texto JSX, `title`, `placeholder`, `alt`, `aria-label`...), escreve um arquivo de conteúdo junto a cada componente e troca o texto por uma chamada `useIntlayer()` no resultado do build. Os arquivos fonte permanecem como você escreveu.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

Exclua uma string da extração (marcas ou identificadores) com um comentário `intlayer-ignore-next-line`. Veja a [documentação do compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md).

- [Documentação do compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)

</Step>
<Step number={7} title="Recuperar traduções existentes">

Os arquivos extraídos contêm apenas inglês por enquanto. Suas traduções francesas, espanholas e outras ainda estão em `messages/*.json`. Copie-as antes de excluir qualquer coisa:

```text
Para cada arquivo *.content.json gerado pelo compiler Intlayer, encontre
o valor inglês em messages/en.json, pegue a chave correspondente em
messages/{locale}.json e adicione-a em "translation" para cada locale.
Converta os placeholders {param} em {{param}}.
```

Depois verifique se nada está faltando e traduza o restante com sua própria chave API ou modelo local:

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

</Step>
<Step number={8} title="Remover o Paraglide">

Exclua `project.inlang/`, `messages/`, `src/paraglide/` e a dependência `@inlang/paraglide-js`. Abra o visualizador de bundle: cada página deve conter apenas seu próprio conteúdo, em uma locale.

</Step>
</Steps>

## Prefere arquivos de conteúdo explícitos?

O compiler é opcional. Se preferir escrever seus próprios arquivos de conteúdo, declare-os junto ao componente:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      pt: "Publique seu app em todos os idiomas",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        pt: "Olá {{name}}, bem-vindo de volta",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

Para converter componentes existentes em arquivos de conteúdo de uma vez, execute `npx intlayer extract`. Leia [Compiler ou i18n declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md) para escolher entre os dois.

- [Compiler ou i18n declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md)

## FAQ

<FAQ>

<Question title="O Paraglide JS ainda é mantido?">

Sim. A General Translation afirma que o Paraglide continuará gratuito sob licença MIT e que corrigirá bugs e problemas de segurança. Os novos trabalhos focam na CLI de tradução, no dashboard e na inferência da GT.

</Question>

<Question title="Posso manter meus arquivos messages/*.json sem migrá-los?">

Em parte. As [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) com `format: "icu"` leem `messages/{locale}.json` como dicionários do Intlayer, e mensagens `{param}` simples funcionam como estão. As variantes de plural do Paraglide têm outro formato e precisam ser reescritas com [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/plurial.md). Você também manteria um único dicionário grande, o que perde a divisão por página.

- [Regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/plurial.md)

</Question>

<Question title="Minhas URLs localizadas vão mudar?">

Não, se mantiver o mesmo modo de rotas. `prefix-no-default` produz `/about` e `/fr/about`, como os padrões da estratégia `url` padrão do Paraglide. Configure caminhos localizados (`/fr/a-propos`) em `routing.rewrite`: veja [Reescritas personalizadas de URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/custom_url_rewrites.md).

- [Reescritas personalizadas de URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/custom_url_rewrites.md)

</Question>

<Question title="Posso migrar uma página por vez?">

Sim. Paraglide e Intlayer não compartilham nada em runtime e podem funcionar lado a lado durante a migração. Remova o Paraglide quando o último import de `m.` desaparecer.

</Question>

</FAQ>

## Saiba mais

- [O Intlayer é mais leve que o Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/is_intlayer_lighter_than_paraglide.md)
- [i18n com TanStack Start e Paraglide JS](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_using_tanstack-start_paraglide.md)
- [Análise da i18n do T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/t3code_i18n_reverse_engineered.md)
- [Compiler Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)
- [Otimização do bundle e `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md)
