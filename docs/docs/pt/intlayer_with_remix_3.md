---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Guia completo para traduzir a sua aplicação"
description: "Configure o Intlayer no Remix 3: detecção de locale no middleware do router, handlers e views traduzidos, e URLs localizadas."
keywords:
  - Internacionalização
  - Documentação
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Padrões Web
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Adicionar links localizados: `localizeHref`, `localize(redirect)` e o runtime JSX do `remix-intlayer`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Uso do middleware e hooks do remix-intlayer"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Documentação inicial para Remix 3"
author: aymericzip
---

# Traduza o seu site Remix 3 utilizando o Intlayer

Configure i18n numa aplicação **Remix 3** com o **Intlayer**: roteamento por locale, declarações de conteúdo com tipagem segura e componentes JSX renderizados no servidor, em Node.js, Bun, Deno e Cloudflare Workers.

## O que é o Remix 3?

O **Remix 3** é um **framework web componível, independente de runtime e construído inteiramente sobre padrões web**. Não está preso a um bundler nem a uma API de servidor proprietária, e é distribuído em pacotes de propósito único:

- **`remix/fetch-router`** (ou `remix/router`): Roteamento leve e em conformidade com os padrões, baseado na Fetch API (`Request` e `Response`).
- **`remix/component`**: Um modelo de componentes JSX (`jsxImportSource: "remix/component"`). Um componente é uma função de setup que retorna uma função de renderização, parecendo React, mas mantendo o estado em closures simples de JavaScript.
- **`remix/middleware/render`**: Instala `context.render(<Page />)` em cada requisição, transmitindo a árvore JSX em uma `Response` HTML.
- **`remix/node-fetch-server`**: Adaptadores de servidor para Node.js, com suporte nativo para Bun, Deno e runtimes edge.
- **`remix/cookie`**: Análise e serialização de cookies criptograficamente seguros.

O **`remix-intlayer`** adiciona um middleware de locale e os hooks `useIntlayer` / `useDictionary` / `useLocale` do `react-intlayer`, vinculados ao contexto de requisição do Remix. Com o **Intlayer**, você obtém segurança em tempo de compilação, traduções automatizadas por IA, renderização no servidor sem sobrecarga e roteamento de locales.

## Índice

<TOC/>

## Por que escolher o Intlayer em vez de alternativas?

Em comparação com o `i18next` ou com loaders de tradução próprios, o Intlayer oferece:

<AccordionGroup>
<Accordion header="Cobertura total do Remix 3 e Padrões Web">

O `remix-intlayer` se conecta ao router Fetch do Remix 3 como um middleware baseado em padrões web (`Request`, `Response`, `Headers`, `URL`). Ele lê o locale do caminho da URL, dos cookies ou do cabeçalho `Accept-Language` e o expõe a manipuladores, visualizações e componentes `remix/component`, sem precisar repassá-lo nem prender você a um runtime.

</Accordion>
<Accordion header="Declarações de Conteúdo com Segurança de Tipos">

Sem chaves JSON soltas nem falhas em execução por chaves ausentes. O TypeScript verifica todos os locales declarados e avisa no build quando uma tradução está ausente ou é inválida.

![Erro de TypeScript em home.content.ts: falta a tradução en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Zero Overhead de Pacote no Servidor">

O Remix 3 renderiza o JSX no servidor e envia o HTML por streaming, então apenas o texto do locale solicitado chega à saída. Nenhum bundle de hidratação ou catálogo de traduções é necessário, a menos que um componente seja marcado como `clientEntry`.

</Accordion>
<Accordion header="Pronto para Agentes de IA e Automação">

As declarações de conteúdo (`.content.ts`) ficam ao lado da lógica das rotas, o que reduz o contexto exigido por um modelo de linguagem (LLM). `intlayer fill` e `intlayer test` automatizam as traduções em CI/CD, ao custo do seu próprio provedor de IA.

</Accordion>
<Accordion header="Editor Visual e Intlayer Studio">

O [Editor Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) auto-hospedado e o [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md) permitem que editores não técnicos, tradutores e redatores atualizem o conteúdo sem fazer novo deploy do código.

![Editor visual: um texto selecionado na aplicação, com seus valores em inglês, francês e espanhol em um painel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Editor Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Guia Passo a Passo

<Tabs defaultTab="code">
  <Tab label="Código" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Como internacionalizar a sua aplicação com o Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer Remix 3 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Veja o [Modelo de Aplicação](https://github.com/aymericzip/intlayer-remix-3-template) no GitHub.

<Steps>
<Step number={1} title="Instalar Dependências">

Instale `intlayer`, `remix-intlayer` e `remix` (versão 3) usando seu gerenciador de pacotes preferido:

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: Motor principal de internacionalização que fornece gestão de configurações, declaração de dicionários (`t()`, `Dictionary`), ferramentas CLI e interpretador em tempo de execução.
- **`remix-intlayer`**: A integração com Remix 3: o middleware de router `intlayer()` que resolve o locale de cada requisição, e os hooks `useIntlayer`, `useDictionary` e `useLocale` que o leem em qualquer ponto subsequente.
- **`remix`**: O pacote unificado do framework Remix 3 que exporta `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render` e `remix/node-fetch-server`.

</Step>
<Step number={2} title="Configurar o Intlayer">

### Arquitetura

O `intlayer()` é registrado em `createRouter()` antes do `render()`. Ele remove o prefixo de locale antes da correspondência do router, então `src/routes.ts` declara cada rota uma única vez, sem segmento `:locale`. O restante da requisição é executado num escopo `AsyncLocalStorage`, para que `useIntlayer` / `useLocale` leiam o locale sem argumentos. As declarações de conteúdo ficam ao lado das visualizações em `src/`:

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Configuração

Crie um arquivo `intlayer.config.ts` na raiz do seu projeto para declarar os idiomas suportados e as configurações de internacionalização:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.PORTUGUESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.PORTUGUESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.PORTUGUESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> Para configurações adicionais, consulte a [documentação de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md).

- [documentação de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)

</Step>
<Step number={3} title="Declarar o Conteúdo Multilíngue">

Declare o seu conteúdo localizado em um arquivo `.content.ts`:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      pt: "Bem-vindo ao Remix 3",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      pt: "Uma aplicação combinável baseada em padrões web com i18n nativa.",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      pt: "Alterar idioma:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> O Intlayer também suporta formatos JSON, YAML e CommonJS. Veja a [Documentação sobre Declaração de Conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md).

- [Documentação sobre Declaração de Conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md)

![F12 em useIntlayer no Home.tsx abre o arquivo de conteúdo home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Compilar os Dicionários Intlayer">

Compile as definições do dicionário para gerar os tipos TypeScript e registros de execução:

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

Isso compila o seu conteúdo no diretório de artefatos `.intlayer`, permitindo autocompletar completo no TypeScript e consulta rápida aos dicionários.

</Step>
<Step number={5} title="Adicionar o Middleware do Intlayer">

O Remix 3 oferece um pipeline de middleware componível por meio de `createRouter({ middleware: [...] })`.

O `remix-intlayer` fornece o middleware `intlayer()`, o equivalente no Remix aos proxies do `next-intlayer` e do `vite-intlayer`. Para cada requisição recebida, ele:

1. **Roteia o locale**, conforme `routing.mode` (`prefix-no-default` por padrão). Uma URL sem prefixo de locale é redirecionada para a URL localizada do locale detectado (o cookie de armazenamento `INTLAYER_LOCALE` ou o cabeçalho personalizado `x-intlayer-locale`, depois a negociação padrão `Accept-Language`, depois o seu `defaultLocale`), a menos que esse locale não precise de prefixo. Uma URL com prefixo como `/fr/about` é servida **pela rota `/about`** em francês, `/en/about` é redirecionada para `/about`, e as regras `routing.rewrite` se aplicam nos dois sentidos (`/fr/about` → `/fr/a-propos`). No modo `search-params`, a URL leva o locale como `?locale=`. Os arquivos estáticos e, com `routing.domains`, os domínios por locale são tratados como nas outras integrações.
2. **Resolve o locale** no contexto de requisição do Remix, como `context.intlayer` (ou `context.get(Intlayer)`), com `locale`, `defaultLocale` e `availableLocales`.
3. **Persiste o locale** pelo cookie / cabeçalho configurado, para que as requisições seguintes resolvam o mesmo locale.

Por isso as rotas são declaradas uma única vez, sem segmento `:locale`, em qualquer modo de roteamento. O restante da requisição é executado num escopo `AsyncLocalStorage` vinculado ao contexto de requisição, e os hooks leem o locale sem argumentos em manipuladores de rotas, visualizações e componentes `remix/component`:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// Em qualquer ponto após o middleware
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` ou `useIntlayer("faq", { item: 2 })` sobrescrevem o locale da requisição para uma chamada, e `useDictionary(homeContent)` lê um dicionário importado em vez de uma chave. Fora de uma requisição, os hooks recorrem ao locale padrão.

> O middleware também prepara os dicionários do Intlayer quando o servidor inicia, de modo que a ausência de um `intlayer build` não deixa o registro vazio.

> Defina `routing.enableProxy: false` em `intlayer.config.ts` para manter apenas a resolução da locale e tratar o roteamento você mesmo. `intlayer({ ignore })` deixa as requisições correspondentes intactas (um prefixo de API, por exemplo), e `intlayer({ isDevServer })` controla se a locale armazenada conduz os redirecionamentos no modo automático padrão de `enableProxy`.

</Step>
<Step number={6} title="Definir Rotas com Segurança de Tipos">

Defina as rotas da aplicação com `route()` de `remix/routes`. Declare-as uma única vez, sem segmento de locale. O middleware atende todos os idiomas a partir delas:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` oferece geração de URLs com tipagem segura em toda a aplicação, e `getLocalizedPath` aplica o modo de roteamento a elas:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="Renderizar Páginas Localizadas com JSX">

O Remix 3 renderiza a interface do usuário com componentes JSX de `remix/component`. Um componente é uma **função de setup** que recebe um `Handle` e retorna uma **função de renderização**. O setup é executado uma vez por instância, o render a cada atualização, e as props são lidas através de `handle.props`.

Comece com um shell compartilhado `Document` que define os atributos `<html lang="..." dir="...">` a partir do locale resolvido pelo middleware:

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

Em seguida, crie a página inicial. Ela lê o dicionário localizado com `useIntlayer` e renderiza um seletor de idiomas a partir da prop `pathname`, que o router passa no passo 8:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> O JSX do Remix não é React: `class` é escrito como está (`className` também é aceito) e novas renderizações são disparadas explicitamente com `handle.update()`. Valores interpolados são escapados automaticamente. Os hooks do Intlayer são funções simples que leem o escopo da requisição, portanto podem ser chamados tanto na função de setup quanto na de renderização.

</Step>
<Step number={8} title="Ligar o Roteador e o Servidor">

Adicione o middleware `render()` de `remix/middleware/render` junto com o middleware do Intlayer. Ele instala `context.render(node, init)` em cada requisição, transmitindo a árvore JSX em uma `Response` HTML (adicionando `<!DOCTYPE html>` no início e configurando o cabeçalho `Content-Type`):

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… → `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render` aceita um `ResponseInit` opcional como segundo argumento, por ex. `context.render(<NotFoundPage />, { status: 404 })`. O locale resolvido permanece acessível a partir do handler como `context.intlayer.locale`, por exemplo para construir uma resposta `Response.json`.

Por fim, exponha o roteador através de um manipulador `fetch` padrão. O mesmo roteador funciona no Node.js, Bun, Deno e Cloudflare Workers:

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`Servidor em execução em http://localhost:${PORT}`);
  });
}

// Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="Links Internacionalizados" isOptional={true}>

O middleware redireciona `/about` para `/fr/about` para os visitantes franceses. Aponte diretamente para a URL localizada: você evita o redirecionamento e os mecanismos de busca veem a URL certa. Este componente localiza seu `href` para a localidade da requisição:

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

Links externos, caminhos relativos (`#faq`, `../`) e arquivos (`/logo.png`) permanecem inalterados.

<Tabs group="localized-link">
  <Tab label="Componente" value="component">

Em um handler de rota, localize o redirecionamento da mesma forma. Com a função abaixo, `localizedRedirect("/about")` redireciona para `/fr/about`:

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Em um handler de rota, envolva `redirect` (`remix/response/redirect`) com `localize`: `localizedRedirect("/about")` redireciona para `/fr/about`.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Passe `locale` para redirecionar para outro idioma: `localize(redirect, { locale: "es" })("/about")` redireciona para `/es/about`.

  </Tab>
  <Tab label="Plugin" value="plugin">

Use `remix-intlayer` como fonte de import JSX no lugar de `remix/component`: os elementos `<a>` das suas views são localizados na renderização, sem `LocalizedLink`, e `<a href="/about">` leva a `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

Com o plugin, os links seguem o idioma da requisição. Um link para outro idioma, como em um seletor de idioma, o indica com `hreflang`: `<a href="/about" hreflang="es">` leva a `/es/about`. Para redirecionamentos, use `localize(redirect)` (aba anterior).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Auditar e Preencher Traduções Automaticamente">

O Intlayer disponibiliza uma CLI para verificar traduções em falta e preenchê-las automaticamente usando IA:

```bash packageManager="npm"
# Auditar traduções ausentes
npx intlayer test

# Preencher traduções ausentes usando IA
npx intlayer fill
```

```bash packageManager="pnpm"
# Auditar traduções ausentes
pnpm dlx intlayer test

# Preencher traduções ausentes usando IA
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Auditar traduções ausentes
yarn dlx intlayer test

# Preencher traduções ausentes usando IA
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Auditar traduções ausentes
bun x intlayer test

# Preencher traduções ausentes usando IA
bun x intlayer fill
```

</Step>
</Steps>

## Configuração do TypeScript

Aponte o JSX para o runtime `remix/component` e certifique-se de que o seu `tsconfig.json` inclui os tipos gerados do `.intlayer`:

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` é o que faz com que `<HomePage />` resolva para o `createElement` do Remix em vez do React.

## Conclusão

O Remix 3 e o Intlayer dão a você uma stack enxuta, totalmente tipada, portável entre runtimes e baseada em padrões web abertos, de páginas de marketing localizadas a serviços distribuídos globalmente e renderizados na edge.

## Perguntas Frequentes

<FAQ>

<Question title="Como detectar o idioma do usuário no Remix 3?">

Registre `intlayer()` em `createRouter()`, antes de `render()`. No modo de roteamento padrão, ele usa primeiro o prefixo da URL. Sem prefixo, lê o locale armazenado (o cookie `INTLAYER_LOCALE` ou o cabeçalho `x-intlayer-locale`), depois `Accept-Language` e por fim o seu `defaultLocale`. Leia o resultado com `useLocale()` em qualquer ponto da requisição, ou como `context.intlayer.locale` em um handler.

</Question>

<Question title="Como adicionar tags hreflang a um app Remix 3?">

Renderize um `<link rel="alternate">` por locale no `<head>` do seu componente de documento. `getMultilingualUrls` de `intlayer` retorna a URL localizada de um caminho para cada locale declarado:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Prefixe cada URL com a origem do seu site, pois os mecanismos de busca esperam links `hreflang` absolutos.

</Question>

<Question title="O Intlayer funciona com Remix 3 no Cloudflare Workers ou no Bun?">

Sim. `remix-intlayer` é um middleware de Fetch router, então o mesmo router roda no Node.js, Bun, Deno e Cloudflare Workers. Ele mantém o locale da requisição em `AsyncLocalStorage` de `node:async_hooks`. No Cloudflare Workers, ative a flag de compatibilidade `nodejs_compat` na configuração do Wrangler para que esse módulo esteja disponível.

</Question>

</FAQ>
