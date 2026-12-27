---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl no Next.js 16: guia de configuração do App Router"
description: "Configure o next-intl no Next.js 16 com next/root-params e proxy.ts, veja o que muda no Next.js 14 e 15 e automatize as traduções com o Intlayer."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - i18n Next.js
  - internacionalização
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Como configurar o next-intl no Next.js 16 (App Router)

Desde o Next.js 16.3, o next-intl lê o locale de `next/root-params`. Suas páginas continuam estáticas sem `setRequestLocale`. A primeira parte configura isso, a segunda deixa o Intlayer extrair e traduzir o conteúdo do mesmo app.

## Índice

<TOC/>

## O que muda conforme a sua versão do Next.js

| Next.js     | Arquivo de roteamento | Como o next-intl lê o locale             | Para manter páginas estáticas                                        |
| :---------- | :-------------------- | :--------------------------------------- | :------------------------------------------------------------------- |
| 16.3+       | `proxy.ts`            | `next/root-params`                       | `generateStaticParams` no layout raiz                                |
| 16.0 a 16.2 | `proxy.ts`            | `next/root-params`, atrás de uma flag    | `generateStaticParams` no layout raiz                                |
| 15.5        | `middleware.ts`       | `next/root-params`, atrás de uma flag    | `generateStaticParams` no layout raiz                                |
| Até 15.4    | `middleware.ts`       | `requestLocale`, enviado pelo middleware | `generateStaticParams`, e `setRequestLocale` em cada layout e página |

A flag é `experimental: { rootParams: true }` em `next.config.ts`. `requestLocale` e `setRequestLocale` ainda funcionam nas versões recentes, mas o next-intl agora os trata como legacy.

## Parte 1: configurar o next-intl

Se um agente de código escrever a configuração, passe este prompt a ele e use os passos abaixo para revisar o resultado:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="Instalar o next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

Depois, registre o plugin. Ele encontra `src/i18n/request.ts` sozinho.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Declarar os locales e o proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

O proxy pega o locale da URL, depois do cookie `NEXT_LOCALE`, depois do idioma do navegador.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Carregar as mensagens com getRequestConfig">

Crie um arquivo JSON por locale. O primeiro nível de chaves é o namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

A request config carrega esses arquivos. É ela que depende da sua versão do Next.js.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 e posteriores'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` recebe o nome da pasta `[locale]`. Antes da 16.3, ative a flag `rootParams`, ou o build falha neste import.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 e anteriores'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

Chame `setRequestLocale(locale)` em cada layout e página, antes de qualquer outra função do next-intl. Uma página que esquece disso é renderizada a cada requisição.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Mover suas rotas para app/[locale]">

`[locale]/layout.tsx` precisa ser o layout raiz, o que renderiza `<html>`. Caso contrário, `locale` não é um root param.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

O `NextIntlClientProvider` envia todas as mensagens ao navegador, inclusive as de outras páginas. Em um app grande, passe a prop `messages` só com os namespaces de que a página precisa.

</Step>
<Step number={5} title="Ler suas mensagens: useTranslations vs getTranslations">

| Onde                                                   | API                                                     |
| :----------------------------------------------------- | :------------------------------------------------------ |
| Server Components async, `generateMetadata`            | `await getTranslations("about")`                        |
| Client Components, Server Components que não são async | `useTranslations("about")`                              |
| Server Actions, Route Handlers                         | `await getTranslations({ locale, namespace: "about" })` |

Root params não existem em Server Actions e Route Handlers, então passe o locale você mesmo nesses casos.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

Rode `next build` para conferir o resultado. Cada página deve aparecer uma vez por locale com um `●`. Um `ƒ` significa que ela é renderizada a cada requisição.

Para `hreflang`, o sitemap e o `robots.txt`, veja [Internacionalização e SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/internationalization_and_SEO.md).

- [Internacionalização e SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/internationalization_and_SEO.md)

## Parte 2: automatizar o conteúdo com o Intlayer

O next-intl exibe suas mensagens. Você ainda escreve as chaves, move as strings para o JSON e traduz cada arquivo. O Intlayer pode assumir esse trabalho sem substituir suas chamadas a `useTranslations`.

<Steps>
<Step number={1} title="Rodar intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

Ele detecta o next-intl e muda quatro coisas:

| O quê                | Mudança                                                                                                 |
| :------------------- | :------------------------------------------------------------------------------------------------------ |
| Pacotes              | Adiciona `intlayer`, `next-intlayer` e `@intlayer/next-intl`, e move `next-intl` para `devDependencies` |
| `next.config.ts`     | Importa o plugin de `@intlayer/next-intl/plugin`                                                        |
| `intlayer.config.ts` | Arquivo novo, com seus locales e o caminho das suas mensagens JSON                                      |
| Tipos, `.gitignore`  | Adiciona a pasta gerada `.intlayer`                                                                     |

Seus componentes, rotas e arquivos JSON ficam como estão.

</Step>
<Step number={2} title="Conferir o roteamento">

O [adaptador `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-intl.md) responde aos imports de `next-intl` do seu código. Dois pontos a conferir depois do `init`:

- Em `intlayer.config.ts`, defina `routing.enableProxy` como `true`. Seu `proxy.ts` agora passa pelo Intlayer e não faz nada enquanto o valor for `false`.
- O adaptador ainda não lê `next/root-params`. Chame `setRequestLocale` nos seus layouts e páginas para mantê-los estáticos, como no Next.js 15.4.

- [Adaptador `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-intl.md)

</Step>
<Step number={3} title="Extrair texto hardcoded">

Escreva seu componente com texto normal e rode:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

O texto vai para um arquivo de conteúdo, e o componente o lê de lá:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

Por padrão, o texto vai para um arquivo `.content.ts` ao lado do componente. Para manter tudo nos seus JSON do next-intl, adicione uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md):

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md)

</Step>
<Step number={4} title="Ou deixar o compilador fazer isso">

O [compilador do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) extrai o texto durante o build do Next.js e não mexe nos seus componentes. Instale `@intlayer/babel` e ative-o:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| Você quer                                       | Use                |
| :---------------------------------------------- | :----------------- |
| Revisar cada mudança ou limpar um app existente | `intlayer extract` |
| Escrever texto normal e nunca gerenciar chaves  | Compilador         |

- [Compilador do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)

</Step>
<Step number={5} title="Traduzir o que falta">

```bash
npx intlayer fill
```

`fill` traduz os locales que faltam com o provedor de IA e a chave definidos em `intlayer.config.ts`, e mantém suas traduções existentes. Rode-o antes de um build de produção: um arquivo de conteúdo novo só tem o seu locale padrão, e o TypeScript o rejeita até os outros existirem. `npx intlayer test` lista o que falta, por exemplo na sua CI.

- [Comando `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md)
- [Comando `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/test.md)

</Step>
<Step number={6} title="Configurar seu editor e seu agente">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

A [extensão do VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md) entende `useTranslations` e `getTranslations`. Passe o mouse sobre uma chave para ler as traduções, clique nela para abrir a mensagem e extraia um texto pela dica no fim da linha.

As [skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md) e o [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md) dão ao seu agente de código a documentação e os comandos do Intlayer, então você pode pedir "extraia e traduza a página de preços".

- [Extensão do VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)
- [Skills para agentes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)
- [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)

</Step>
</Steps>

O [template do next-intl](https://github.com/aymericzip/next-intl-template) é um app completo que roda com o adaptador.

## Tamanho do bundle: next-intl e o adaptador

O [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md) constrói o mesmo app de 10 páginas e 10 locales com cada configuração (`next-intl` 4.14.2) e mede o que é enviado ao navegador.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Números-chave (gzip):

| Configuração                      | Tamanho da biblioteca | JS médio por página | Vazamento de outros locales | Vazamento de outras páginas |
| :-------------------------------- | --------------------: | ------------------: | --------------------------: | --------------------------: |
| Base (sem i18n)                   |                     - |            141.0 KB |                        0.0% |                        0.0% |
| `next-intl`                       |               14.7 KB |            153.6 KB |                        4.2% |                       89.8% |
| `@intlayer/next-intl` (compat)    |                8.0 KB |            148.7 KB |                        0.0% |                        0.0% |
| `next-intlayer` (Intlayer nativo) |                5.5 KB |            141.3 KB |                        0.0% |                        0.0% |

Na configuração com `next-intl`, todas as mensagens são carregadas em um layout compartilhado. Por isso, 89.8% do texto enviado a uma página pertence a outras páginas.

## Perguntas frequentes

<FAQ>

<Question title="Ainda preciso de setRequestLocale com o next-intl?">

A partir do Next.js 16.3, não, se `src/i18n/request.ts` lê o locale de `next/root-params`. Da 15.5 à 16.2, ative antes `experimental.rootParams`. Em versões mais antigas, chame-o em cada layout e página que você quer estáticos.

</Question>

<Question title="O next-intl funciona com o Next.js 16 e o proxy.ts?">

Sim. O Next.js 16 renomeia `middleware.ts` para `proxy.ts`. O conteúdo do arquivo não muda.

</Question>

<Question title="Preciso do NextIntlClientProvider?">

Só para Client Components que chamam hooks do next-intl. Server Components leem a request config diretamente.

</Question>

<Question title="Preciso reescrever meu código do next-intl para usar o Intlayer?">

Não. `@intlayer/next-intl` tem a mesma API, então suas chamadas a `useTranslations` e `getTranslations` ficam. Você pode migrar para `useIntlayer` um componente por vez, ou nunca.

</Question>

<Question title="next-intl ou next-i18next?">

Os dois funcionam com o App Router. O next-intl usa mensagens ICU, o next-i18next usa o formato e os plugins do i18next. Veja [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Para ir mais longe

- [Migrar do next-intl para o Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer com Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)
- [Referência do `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md)
- [Suíte de benchmarks de i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md)
