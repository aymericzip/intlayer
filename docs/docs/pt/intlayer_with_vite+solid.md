---
createdAt: 2025-04-18
updatedAt: 2026-12-23
priority: 9
title: "Vite + Solid (1 & 2) i18n - Guia completo para traduzir seu aplicativo"
description: "Configure o Intlayer em um app Vite e Solid: conteúdo traduzido reativo, seletor de idioma, rotas localizadas e dicionários tipados."
keywords:
  - Internacionalização
  - Documentação
  - Intlayer
  - Vite
  - Solid
  - JavaScript
slugs:
  - doc
  - environment
  - vite-and-solid
applicationTemplate: https://github.com/aymericzip/intlayer-vite-solid-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Usar regras de conteúdo em vez de `contentDir` e `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Usar `localize` para links e navegação localizados"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Adicionar abas Solid 2 / Solid 1 aos exemplos de código"
  - version: 9.8.2
    date: 2026-11-18
    changes: "Documentar o suporte a Solid 1 e Solid 2"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Atualizar o uso da API useIntlayer do Solid para acesso direto a propriedades"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Adicionar comando init"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Traduza seu Vite and Solid com Intlayer

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="The best i18n solution for Vite and Solid? Discover Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?si=VaKmrYMmXjo3xpk2"/>

  </Tab>

  <Tab label="Código" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-vite-solid-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://vite-solid.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer Vite + Solid Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Índice

<TOC/>

## Por que Intlayer em vez de alternativas?

O que o Intlayer faz de diferente de `@solid-primitives/i18n` e `i18next`:

<AccordionGroup>
<Accordion header="Cobertura sólida total">

O Intlayer é otimizado para funcionar perfeitamente com Solid, oferecendo **escopo de conteúdo em nível de componente**, **traduções reativas** e todos os recursos necessários para dimensionar a internacionalização (i18n).

</Accordion>
<Accordion header="Tamanho do bundle">

Uma página carrega apenas o conteúdo usado pelos seus componentes, e não um arquivo JSON inteiro. Isso reduz o tamanho do seu bundle e das suas páginas. No [benchmark de Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/solid.md), o `solid-i18next` é cerca de 3,5× mais pesado que o `solid-intlayer`, e o `@tolgee/web` cerca de 3,0× mais pesado.

</Accordion>
<Accordion header="Manutenção">

Definir o escopo do conteúdo do seu aplicativo **facilita a manutenção** de aplicativos de grande escala. Você pode duplicar ou excluir uma única pasta de recursos sem o fardo mental de revisar toda a base de código de seu conteúdo. Além disso, o Intlayer é **totalmente tipado (fully typed)** para garantir a precisão do seu conteúdo.

</Accordion>
<Accordion header="Agente de IA">

A co-localização de conteúdo **reduz o contexto necessário** pelos Large Language Models (LLMs). O Intlayer também vem com um conjunto de ferramentas, como uma **CLI** para testar traduções ausentes, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)**, e **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)**, para tornar a experiência do desenvolvedor (DX) ainda mais tranquila para os agentes de IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)

</Accordion>
<Accordion header="Automação">

`intlayer fill` traduz o conteúdo ausente, inclusive no seu CI/CD, com o LLM que você escolher: você paga apenas o seu provedor de IA. O compilador extrai o texto dos seus componentes, e o Intlayer Studio traduz em segundo plano:

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Accordion>
<Accordion header="Desempenho">

Conectar arquivos JSON enormes a componentes pode levar a problemas de desempenho e reatividade. O Intlayer otimiza o carregamento do seu conteúdo no momento da construção.

</Accordion>
<Accordion header="Escalonamento sem nenhum desenvolvedor">

Mais do que apenas uma solução i18n, o Intlayer fornece um **[editor visual] auto-hospedado(https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)** e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)** para ajudá-lo a gerenciar seu conteúdo multilíngue em **tempo real**, facilitando a colaboração com tradutores, redatores e outros membros da equipe. O conteúdo pode ser armazenado local e/ou remotamente.

- [Editor visual do Intlayer: edite o conteúdo em contexto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Guia Passo a Passo para Configurar o Intlayer em uma Aplicação Vite e Solid

<Steps>
<Step number={1} title="Configuração rápida com `intlayer init`">

Execute o comando `init` na raiz do seu projeto:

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

Ele detecta seu framework e seu gerenciador de pacotes e, em seguida:

- instala os pacotes do Intlayer para a sua stack
- cria o arquivo de configuração `intlayer.config.ts`
- adiciona os tipos do Intlayer ao `tsconfig.json` e `.intlayer` ao `.gitignore`
- adiciona o plugin `intlayer()` ao `vite.config.ts`
- registra os plugins de lint e Prettier do Intlayer se o seu projeto usa ESLint, oxlint ou Prettier

Com `--interactive`, ele também pergunta como o locale aparece nas suas URLs e como você declara seu conteúdo, e depois permite adicionar ferramentas opcionais: tradução com IA, workflows do GitHub Actions, skills para agentes, servidor MCP, extensão do VS Code e Studio.

> Agentes de IA e jobs de CI não conseguem responder a prompts: execute `npx intlayer init` sem `--interactive`.

O comando pula o que já está configurado, então você pode executá-lo novamente sem risco. Veja a [referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md) para todas as opções e subcomandos.

- [Referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md)

Se você executou o `init`, os passos 2 a 4 já estão feitos: revise os arquivos gerados e adicione seus locales em `intlayer.config.ts`, depois continue com o passo 5.

</Step>
<Step number={2} title="Instalar os pacotes do Intlayer">

Instale os pacotes com o seu gerenciador de pacotes:

```bash packageManager="npm"
npm install intlayer solid-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer solid-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer solid-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer solid-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  O pacote principal que fornece ferramentas de internacionalização para gerenciamento de configuração, tradução, [declaração de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md), transpiração e [comandos CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md).

- **solid-intlayer**
  O pacote que integra o Intlayer com a aplicação Solid. Ele fornece provedores de contexto e hooks para internacionalização em Solid.

> `solid-intlayer` suporta Solid 1.9 e Solid 2 com o mesmo pacote e a mesma API. Ele detecta a versão do `solid-js` instalada em tempo de execução, e o plugin Vite do Solid compila seus componentes com o runtime Solid da sua aplicação (pela condição de exportação `solid`). Nenhuma configuração é necessária.

- **vite-intlayer**
  Inclui o plugin Vite para integrar o Intlayer com o [empacotador Vite](https://vite.dev/guide/why.html#why-bundle-for-production), assim como middleware para detectar a localidade preferida do usuário, gerenciar cookies e lidar com redirecionamento de URL.

</Step>
<Step number={3} title="Configuração do seu projeto">

### Arquitetura

Nesta arquitetura, o `solid-intlayer` fornece o `IntlayerProvider` montado em `index.tsx` para envolver a árvore Solid. As declarações de conteúdo ficam em `src/` ao lado dos componentes.

```bash
.
├── src
│   ├── app.content.tsx
│   ├── App.css
│   ├── App.tsx                       # Main Solid component
│   ├── index.css
│   ├── index.tsx                     # Entry point with IntlayerProvider
│   └── vite-env.d.ts
├── index.html
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Configuração

Crie um arquivo de configuração para configurar os idiomas da sua aplicação:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Seus outros idiomas
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Através deste arquivo de configuração, você pode configurar URLs localizadas, redirecionamento de middleware, nomes de cookies, a localização e extensão das suas declarações de conteúdo, desabilitar logs do Intlayer no console e muito mais. Para uma lista completa dos parâmetros disponíveis, consulte a [documentação de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md).

- [documentação de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)

</Step>
<Step number={4} title="Integre o Intlayer na Sua Configuração do Vite">

Adicione o plugin intlayer na sua configuração.

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

O Solid 2 usa `@solidjs/vite-plugin` em vez de `vite-plugin-solid`, junto com o runtime `@solidjs/web`:

```bash packageManager="npm"
npm install solid-js @solidjs/web
npm install @solidjs/vite-plugin --save-dev
```

```bash packageManager="pnpm"
pnpm add solid-js @solidjs/web
pnpm add @solidjs/vite-plugin --save-dev
```

```bash packageManager="yarn"
yarn add solid-js @solidjs/web
yarn add @solidjs/vite-plugin --save-dev
```

```bash packageManager="bun"
bun add solid-js @solidjs/web
bun add @solidjs/vite-plugin --dev
```

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [solid(), intlayer()],
});
```

</Tab>
<Tab label="Solid 1" value="solid-1">

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [solid(), intlayer()],
});
```

</Tab>
</Tabs>

> O plugin Vite `intlayer()` é usado para integrar o Intlayer com o Vite. Ele garante a construção dos arquivos de declaração de conteúdo e os monitora no modo de desenvolvimento. Define variáveis de ambiente do Intlayer dentro da aplicação Vite. Além disso, fornece aliases para otimizar o desempenho.

</Step>
<Step number={5} title="Declare Seu Conteúdo">

Crie e gerencie suas declarações de conteúdo para armazenar traduções:

```tsx fileName="src/app.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { insert, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    viteLogo: t({
      en: "Vite logo",
      fr: "Logo Vite",
      es: "Logo Vite",
    }),
    solidLogo: t({
      en: "Solid logo",
      fr: "Logo Solid",
      es: "Logo Solid",
    }),
    title: "Vite + Solid",
    count: insert(
      t({
        en: "count is {{count}}",
        fr: "le compte est {{count}}",
        es: "el recuento es {{count}}",
      })
    ),
    edit: t({
      en: "Edit src/App.tsx and save to test HMR",
      fr: "Éditez src/App.tsx et enregistrez pour tester HMR",
      es: "Edita src/App.tsx y guarda para probar HMR",
    }),
    readTheDocs: t({
      en: "Click on the Vite and Solid logos to learn more",
      fr: "Cliquez sur les logos Vite et Solid pour en savoir plus",
      es: "Haga clic en los logotipos de Vite y Solid para obtener más información",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "viteLogo": {
      "$t": {
        "en": "Vite logo",
        "fr": "Logo Vite",
        "es": "Logo Vite"
      }
    },
    "solidLogo": {
      "$t": {
        "en": "Solid logo",
        "fr": "Logo Solid",
        "es": "Logo Solid"
      }
    },
    "title": {
      "$t": {
        "en": "Vite + Solid",
        "fr": "Vite + Solid",
        "es": "Vite + Solid"
      }
    },
    "count": {
      "$insert": {
        "$t": {
          "en": "count is {{count}}",
          "fr": "le compte est {{count}}",
          "es": "el recuento es {{count}}"
        }
      }
    },
    "edit": {
      "$t": {
        "en": "Edit src/App.tsx and save to test HMR",
        "fr": "Éditez src/App.tsx et enregistrez pour tester HMR",
        "es": "Edita src/App.tsx y guarda para probar HMR"
      }
    },
    "readTheDocs": {
      "$t": {
        "en": "Click on the Vite and Solid logos to learn more",
        "fr": "Cliquez sur les logos Vite et Solid pour en savoir plus",
        "es": "Haga clic en los logotipos de Vite y Solid para obtener más información"
      }
    }
  }
}
```

> Suas declarações de conteúdo podem ser definidas em qualquer lugar da sua aplicação: todos os arquivos `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` do projeto são lidos. Para restringir onde eles são procurados, use as [regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md).
>
> Para mais detalhes, consulte a [documentação de declaração de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md).

- [documentação de declaração de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md)

</Step>
<Step number={6} title="Utilize o Intlayer no Seu Código">

Aceda aos seus dicionários de conteúdo em toda a sua aplicação:

```tsx {5,9} fileName="src/App.tsx" codeFormat="typescript"
import { createSignal, type Component } from "solid-js";
import solidLogo from "./assets/solid.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import { IntlayerProvider, useIntlayer } from "solid-intlayer";

const AppContent: Component = () => {
  const [count, setCount] = createSignal(0);
  const content = useIntlayer("app");

  return (
    <>
      <div>
        <a href="https://vitejs.dev" target="_blank">
          <img src={viteLogo} class="logo" alt={content.viteLogo.value} />
        </a>
        <a href="https://www.solidjs.com/" target="_blank">
          <img
            src={solidLogo}
            class="logo solid"
            alt={content.solidLogo.value}
          />
        </a>
      </div>
      <h1>{content.title}</h1>
      <div class="card">
        <button onClick={() => setCount((count) => count + 1)}>
          {content.count({ count: count() })}
        </button>
        <p>{content.edit}</p>
      </div>
      <p class="read-the-docs">{content.readTheDocs}</p>
    </>
  );
};

const App: Component = () => (
  <IntlayerProvider>
    <AppContent />
  </IntlayerProvider>
);

export default App;
```

> No Solid, `useIntlayer` retorna conteúdo reativo (ex.: `content`). Você pode acessar suas propriedades diretamente.

> Se você quiser usar seu conteúdo em um atributo do tipo `string`, como `alt`, `title`, `href`, `aria-label`, etc., você pode usar o valor da função, como:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

</Step>
<Step number={7} title="Alterar o idioma do seu conteúdo" isOptional={true}>

Para alterar o idioma do seu conteúdo, pode usar a função `setLocale` fornecida pelo hook `useLocale`. Esta função permite definir a locale da aplicação e atualizar o conteúdo em conformidade.

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat="typescript"
import { type Component, For } from "solid-js";
import { Locales } from "intlayer";
import { useLocale } from "solid-intlayer";

const LocaleSwitcher: Component = () => {
  const { locale, setLocale, availableLocales } = useLocale();

  return (
    <select
      value={locale()}
      onChange={(e) => setLocale(e.currentTarget.value as Locales)}
    >
      <For each={availableLocales}>
        {(loc) => (
          <option value={loc} selected={loc === locale()}>
            {loc}
          </option>
        )}
      </For>
    </select>
  );
};
```

</Step>
<Step number={8} title="Adicionar Roteamento localizado à sua aplicação" isOptional={true}>

O objetivo deste passo é criar rotas únicas para cada idioma. Isto é útil para SEO e URLs amigáveis para SEO.
Exemplo:

```plaintext
- https://example.com/about
- https://example.com/es/about
- https://example.com/fr/about
```

Para adicionar roteamento por localeizado à sua aplicação, pode usar `@solidjs/router`.

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

Primeiro, instale as dependências necessárias:

```bash packageManager="npm"
npm install @solidjs/router
```

Depois, crie o router com `createRouter` e defina as suas rotas usando `localeMap`:

```tsx fileName="src/index.tsx" codeFormat="typescript"
import { render } from "@solidjs/web";
import { Router } from "./App";

const root = document.getElementById("root");

render(() => <Router>{(props) => props.children}</Router>, root!);
```

```tsx fileName="src/App.tsx" codeFormat="typescript"
import { createRouter, type RouteSectionProps } from "@solidjs/router";
import { localeMap } from "intlayer";
import { IntlayerProvider } from "solid-intlayer";
import Home from "./pages/Home";
import About from "./pages/About";

export const Router = createRouter({
  routes: localeMap(({ locale, urlPrefix }) => ({
    path: urlPrefix || "/",
    component: (props: RouteSectionProps) => (
      <IntlayerProvider locale={locale}>{props.children}</IntlayerProvider>
    ),
    children: [
      { path: "/", component: Home },
      { path: "/about", component: About },
    ],
  })),
});
```

</Tab>
<Tab label="Solid 1" value="solid-1">

Primeiro, instale as dependências necessárias:

```bash packageManager="npm"
npm install @solidjs/router@1
```

Depois, envolva a sua aplicação com o `Router` e defina as suas rotas usando `localeMap`:

```tsx fileName="src/index.tsx"  codeFormat="typescript"
import { render } from "solid-js/web";
import { Router } from "@solidjs/router";
import App from "./App";

const root = document.getElementById("root");

render(
  () => (
    <Router>
      <App />
    </Router>
  ),
  root!
);
```

```tsx fileName="src/App.tsx" codeFormat="typescript"
import { type Component } from "solid-js";
import { Route } from "@solidjs/router";
import { localeMap } from "intlayer";
import { IntlayerProvider } from "solid-intlayer";
import Home from "./pages/Home";
import About from "./pages/About";

const App: Component = () => (
  <IntlayerProvider>
    {localeMap(({ locale, urlPrefix }) => (
      <Route
        path={urlPrefix || "/"}
        component={(props: any) => (
          <IntlayerProvider locale={locale}>{props.children}</IntlayerProvider>
        )}
      >
        <Route path="/" component={Home} />
        <Route path="/about" component={About} />
      </Route>
    ))}
  </IntlayerProvider>
);

export default App;
```

</Tab>
</Tabs>

</Step>
<Step number={9} title="Alterar a URL quando o idioma mudar" isOptional={true}>

Para alterar a URL quando a locale mudar, pode usar a prop `onLocaleChange` fornecida pelo hook `useLocale`. Pode usar os hooks `useNavigate` e `useLocation` de `@solidjs/router` para atualizar o caminho da URL.

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat="typescript"
import { type Component, For } from "solid-js";
import { useLocation, useNavigate } from "@solidjs/router";
import { getLocalizedUrl } from "intlayer";
import { useLocale } from "solid-intlayer";

const LocaleSwitcher: Component = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { locale, setLocale, availableLocales } = useLocale({
    onLocaleChange: (loc) => {
      const pathWithLocale = getLocalizedUrl(location.pathname, loc);
      navigate(pathWithLocale);
    },
  });

  return (
    <select
      value={locale()}
      onChange={(e) => setLocale(e.currentTarget.value as any)}
    >
      <For each={availableLocales}>
        {(loc) => (
          <option value={loc} selected={loc === locale()}>
            {loc}
          </option>
        )}
      </For>
    </select>
  );
};
```

</Step>
<Step number={10} title="Alterar os atributos de idioma e direção do HTML" isOptional={true}>

Atualize os atributos `lang` e `dir` da tag `<html>` para corresponder à locale atual para acessibilidade e SEO.

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

```tsx fileName="src/App.tsx" codeFormat="typescript"
import { createEffect, type Component } from "solid-js";
import { useLocale } from "solid-intlayer";
import { getHTMLTextDir } from "intlayer";

const AppContent: Component = () => {
  const { locale } = useLocale();

  createEffect(
    () => locale(),
    (currentLocale) => {
      document.documentElement.lang = currentLocale;
      document.documentElement.dir = getHTMLTextDir(currentLocale);
    }
  );

  return <>{/* ... O conteúdo da sua aplicação */}</>;
};
```

</Tab>
<Tab label="Solid 1" value="solid-1">

```tsx fileName="src/App.tsx" codeFormat="typescript"
import { createEffect, type Component } from "solid-js";
import { useLocale } from "solid-intlayer";
import { getHTMLTextDir } from "intlayer";

const AppContent: Component = () => {
  const { locale } = useLocale();

  createEffect(() => {
    document.documentElement.lang = locale();
    document.documentElement.dir = getHTMLTextDir(locale());
  });

  return <>{/* ... O conteúdo da sua aplicação */}</>;
};
```

</Tab>
</Tabs>

</Step>
<Step number={11} title="Criar um Componente de Link Localizado" isOptional={true}>

Escolha uma das três abordagens: um pequeno componente (a mais leve), `localize()` (mantém os tipos do router) ou a opção `navigation` do plugin (sem alterar imports, para apps existentes).

<Tabs group="localized-link">
  <Tab label="Componente" value="component">

Um componente que localiza seu destino com `localizeHref`:

```tsx fileName="src/components/Link.tsx" codeFormat="typescript"
import { localizeHref } from "intlayer";
import type { JSX } from "@solidjs/web"; // Solid 1: solid-js
import { useLocale } from "solid-intlayer";

export const Link = (props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) => {
  const { locale } = useLocale();

  return <a {...props} href={localizeHref(props.href, locale())} />;
};
```

- Links externos, caminhos relativos (`#faq`, `../`) e arquivos (`/logo.png`) permanecem inalterados.

No código, localize o destino da mesma forma. Com o hook abaixo, `navigate("/about")` leva a `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts" codeFormat="typescript"
import { type NavigateOptions, useNavigate } from "@solidjs/router";
import { localizeHref } from "intlayer";
import { useLocale } from "solid-intlayer";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: string, options?: Partial<NavigateOptions>) =>
    navigate(localizeHref(to, locale()), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Envolva `A` (Solid 1) / `<a>` (Solid 2) com `localize`: as props e os tipos são mantidos, e as URLs internas são localizadas para o idioma atual. Um usuário francófono que clica em `/about` chega a `/fr/about`.

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

```tsx fileName="src/components/Link.tsx" codeFormat="typescript"
import type { JSX } from "@solidjs/web";
import { localize } from "solid-intlayer/navigation";

const Anchor = (props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a {...props} />
);

export const Link = localize(Anchor);
```

> O Solid Router 2 não tem componente `<A>`: ele intercepta os cliques em elementos `<a>` comuns e define `aria-current` no link da página atual.

</Tab>
<Tab label="Solid 1" value="solid-1">

```tsx fileName="src/components/Link.tsx" codeFormat="typescript"
import { A } from "@solidjs/router";
import { localize } from "solid-intlayer/navigation";

export const Link = localize(A);
```

</Tab>
</Tabs>

- Links externos, caminhos relativos (`#faq`, `../`) e arquivos (`/logo.png`) permanecem inalterados.
- Passe `locale` para apontar para outro idioma: `<Link href="/about" locale="es">` aponta para `/es/about`.

`localize` também envolve os hooks de navegação. Com o hook abaixo, `navigate("/about")` leva a `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts" codeFormat="typescript"
import { useNavigate } from "@solidjs/router";
import { localize } from "solid-intlayer/navigation";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

A opção `navigation` localiza `A`, `Navigate` (Solid 1), `useNavigate` (`@solidjs/router`) no build, apenas no seu código: os imports não mudam e `navigate("/about")` leva a `/fr/about`.

```ts fileName="vite.config.ts"
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { solidRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    solid(),
    // Solid 1: solidRouterNavigation()
    intlayer({ navigation: solidRouterNavigation({ version: 2 }) }),
  ],
});
```

Com o plugin, `useNavigate` segue o idioma atual, assim como `A` e `Navigate` no Solid 1. Os elementos `<a>` simples, os links do Solid 2, não são reescritos: envolva-os com `localize()` (aba anterior). A prop `locale` também permite apontar para outro idioma, como num seletor de idioma.

  </Tab>
</Tabs>

O `intlayerProxy` adiciona roteamento no servidor: detecta o locale pela URL e define o cookie de locale. Sem locale na URL, escolhe um pelas preferências de idioma do navegador e, caso contrário, redireciona para o locale padrão.

> Observe que, para usar o `intlayerProxy` em produção, você precisa mover o pacote `vite-intlayer` de `devDependencies` para `dependencies`.

> Desde o Intlayer v9, o `intlayer()` inclui o `intlayerProxy()`, controlado por `routing.enableProxy`. Sem valor definido (padrão), ele roda em modo auto: nos servidores de dev e preview o roteamento segue a URL, e em produção age como `true`. Use `false` para desativar. Registrar o proxy separadamente é opcional, para retrocompatibilidade e ordem dos plugins. O exemplo abaixo apenas passa opções a ele, para ignorar as rotas `/api`. Veja as [notas de versão da v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/releases/v9.md).

- [notas de lançamento da v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/releases/v9.md)

```typescript {3,9} fileName="vite.config.ts"
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin"; // Solid 1: vite-plugin-solid
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    solid(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={12} title="Extrair o conteúdo dos seus componentes" isOptional={true}>

Se você tiver uma base de código existente, transformar milhares de arquivos pode ser demorado.

Para facilitar esse processo, o Intlayer propõe um [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) / [extrator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md) para transformar seus componentes e extrair o conteúdo.

- [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)
- [extrator](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md)

Para configurá-lo, você pode adicionar uma seção `compiler` no seu arquivo `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Resto da sua configuração
  compiler: {
    /**
     * Indica se o compilador deve ser ativado.
     */
    enabled: true,

    /**
     * Indica se os componentes devem ser salvos após serem transformados. Dessa forma, o compilador pode ser executado apenas uma vez para transformar o aplicativo e depois removido.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Comando de extração'>

Execute o extrator para transformar seus componentes e extrair o conteúdo

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value='Compilador Babel'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> A partir da v9, o `intlayerCompiler` está incluído no plugin `intlayer`. Portanto, você não precisa adicioná-lo manualmente.

 </Tab>
 <Tab value='intlayer < 9'>

Atualize seu `vite.config.ts` para incluir o plugin `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

Compile sua aplicação para transformar seus componentes e extrair o conteúdo

```bash packageManager="npm"
npm run build # Ou npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Or pnpm run dev
```

```bash packageManager="yarn"
yarn build # Or yarn dev
```

```bash packageManager="bun"
bun run build # Or bun run dev
```

 </Tab>
</Tabs>
</Step>

</Steps>

### (Opcional) Sitemap e robots.txt (geração no build)

A Intlayer expõe utilitários - `generateSitemap` e `getMultilingualUrls` - para formatar um `sitemap.xml` multilíngue e um `robots.txt` prontos para crawlers e os gravar automaticamente em `public/`. Normalmente corre um pequeno script Node **antes** do Vite (por exemplo hooks npm `predev` / `prebuild`) para que os ficheiros existam no build ou no servidor de desenvolvimento.

#### Sitemap

O gerador de sitemaps da Intlayer respeita as suas línguas e inclui os metadados habituais.

> O sitemap suporta o espaço de nomes `xhtml:link` (hreflang). Em vez de listar apenas URLs soltas, a Intlayer liga de forma bidireccional todas as versões localizadas de cada página (por exemplo `/about`, `/fr/about` ou `/about?locale=fr` consoante o modo de rotas).

#### Robots.txt

Use `getMultilingualUrls` para que as regras `Disallow` cubram todas as variantes localizadas de caminhos sensíveis.

#### 1. Criar `generate-seo.mjs` na raiz do projeto

```javascript fileName="generate-seo.mjs"
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { generateSitemap, getMultilingualUrls } from "intlayer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SITE_URL = (process.env.SITE_URL || "http://localhost:5173").replace(
  /\/$/,
  ""
);

const pathList = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.7 },
];

const sitemapXml = generateSitemap(pathList, {
  siteUrl: SITE_URL,
});
fs.writeFileSync(path.join(__dirname, "public", "sitemap.xml"), sitemapXml);

const getAllMultilingualUrls = (urls) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)));

const disallowedPaths = getAllMultilingualUrls(["/admin", "/private"]);

const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  ...disallowedPaths.map((path) => `Disallow: ${path}`),
  "",
  `Sitemap: ${SITE_URL}/sitemap.xml`,
].join("\n");

fs.writeFileSync(path.join(__dirname, "public", "robots.txt"), robotsTxt);

console.log("SEO files generated successfully.");
```

O pacote `intlayer` tem de estar instalado. Defina `SITE_URL` no ambiente em produção (por exemplo na CI).

> Prefira `generate-seo.mjs` para ESM no Node. Se usar `generate-seo.js`, garanta `"type": "module"` no `package.json` ou execute o Node com ESM.

#### 2. Executar o script antes do Vite

```json fileName="package.json"
{
  "scripts": {
    "dev": "vite",
    "prebuild": "node generate-seo.mjs",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

Ajuste os comandos se usar pnpm ou yarn. Também pode invocar o script a partir da CI ou de outro passo do pipeline.

### Configurar TypeScript

Certifique-se de que a sua configuração TypeScript inclui os tipos autogerados.

<Columns>
  <Column>

![texto alternativo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg)

  </Column>
  <Column>

![texto alternativo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg)

  </Column>
</Columns>

```json5 fileName="tsconfig.json"
{
  "compilerOptions": {
    // ...
    "jsx": "preserve",
    "jsxImportSource": "@solidjs/web", // Solid 1: solid-js
  },
  "include": ["src", ".intlayer/**/*.ts"],
}
```

### Configuração do Git

É recomendado ignorar os ficheiros gerados pelo Intlayer. Isto permite evitar que sejam cometidos no seu repositório Git.

Para isso, pode adicionar as seguintes instruções ao seu ficheiro `.gitignore`:

```bash
#  Ignorar os ficheiros gerados pelo Intlayer
.intlayer
```

### Extensão para VS Code

Para melhorar a sua experiência de desenvolvimento com o Intlayer, pode instalar a extensão oficial **Intlayer VS Code Extension**.

- [Instalar a partir do VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Esta extensão oferece:

- **Autocompletar** para chaves de tradução.
- **Detecção de erros em tempo real** para traduções ausentes.
- **Visualizações inline** do conteúdo traduzido.
- **Ações rápidas** para criar e atualizar traduções facilmente.

Para mais detalhes sobre como usar a extensão, consulte a [documentação da Extensão Intlayer para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md).

- [documentação da Extensão Intlayer para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)

![F12 em useIntlayer no Home.tsx abre o arquivo de conteúdo home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

### Ir Mais Longe

Para ir mais longe, pode implementar o [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) ou externalizar o seu conteúdo usando o [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md).

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

![Editor visual: um texto selecionado na aplicação, com seus valores em inglês, francês e espanhol em um painel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

## Perguntas Frequentes

<FAQ>

<Question title="O Intlayer suporta Solid 2?">

Sim. `solid-intlayer` funciona com Solid 1.9 e Solid 2 a partir do mesmo pacote, com a mesma API (`IntlayerProvider`, `useIntlayer`, `useLocale`, etc.). Ele detecta a versão do `solid-js` instalada em tempo de execução e usa as primitivas correspondentes, por exemplo `<Suspense>` no Solid 1 e `<Loading>` no Solid 2 para dicionários dinâmicos. Seu framework decide qual versão do Solid você usa, e o Intlayer acompanha. Uma configuração completa com Solid 2 está disponível no [exemplo Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app).

- [exemplo Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)

</Question>
<Question title="Quais são as diferentes soluções disponíveis para internacionalizar um aplicativo Vite e Solid?">

O Vite não impõe nenhuma solução de i18n, portanto a escolha vem do ecossistema Solid:

- **`@solid-primitives/i18n`**: a primitiva da comunidade, um dicionário simples que você mesmo monta e carrega.
- **`i18next`** com wrapper para Solid: catálogos maduros, mas sem reatividade nativa do Solid.
- **`Intlayer`**: a solução mais avançada. O conteúdo pode ser declarado em qualquer lugar da sua base de código ([ao lado de cada componente ou centralizado](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/per-component_vs_centralized_i18n.md)) e compilado pelo plugin Vite em tempo de build, totalmente tipado, com tradução por IA, editor visual e Intlayer Studio.

O ganho específico no Vite é que as traduções são resolvidas e submetidas a tree-shaking em tempo de compilação em vez de serem buscadas como JSON em tempo de execução, de modo que uma página envia apenas as entradas que renderiza. Consulte [por que Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/interest_of_intlayer.md) e o [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md).

- [por que Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md)

</Question>
<Question title="Quanto a i18n adiciona ao tamanho do bundle do meu app Solid?">

Muito menos do que uma configuração baseada em namespaces, porque uma página nunca baixa um catálogo que não renderiza. O compilador em tempo de build substitui as chamadas `useIntlayer` pelas entradas exatas do dicionário usadas pelo componente, descartando chaves e idiomas não utilizados, enquanto os [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md) dividem o restante por locale. Nas configurações estáticas do [benchmark de Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/solid.md), o bundle de uma página tem em média ~35,4 KB com o Intlayer, contra ~91,8 KB com o Tolgee. Consulte [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md) e o [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/solid.md).

- [dicionários dinâmicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/index.md)
- [otimização de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/solid.md)

</Question>
<Question title="Posso migrar do @solid-primitives/i18n ou i18next sem reescrever meus componentes?">

Em grande parte, sim. Siga o [guia de migração do i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md) para migrar o conteúdo. Você também pode migrar gradualmente: o [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md) mantém seus catálogos JSON existentes como fonte de verdade e gera dicionários Intlayer a partir deles, mantendo ambas as camadas sincronizadas enquanto você migra os componentes um a um.

- [guia de migração do i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md)

</Question>
<Question title="Posso manter meus arquivos de tradução JSON existentes?">

Sim. O [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md) mantém seus arquivos `/messages/{locale}/{namespace}.json` como fonte de verdade e gera dicionários Intlayer a partir deles, em ambas as direções. O [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-po.md) faz o mesmo para catálogos gettext, e os [arquivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md) permitem dividir o conteúdo por idioma em vez de agrupar todos os locales em um único arquivo.

- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md)
- [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-po.md)
- [arquivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/per_locale_file.md)

</Question>
<Question title="Preciso mover meu conteúdo chave por chave?">

Não. Execute `npx intlayer extract` e o Intlayer lê seus componentes, extrai as strings voltadas para o usuário e escreve um arquivo `.content` ao lado de cada um, para que você revise um diff em vez de copiar strings para um catálogo uma a uma. O passo 12 deste guia detalha esse processo.

Para um fluxo de trabalho totalmente automatizado, o [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md) faz o mesmo em tempo de build: ele analisa seu código JSX, TSX, Vue e Svelte a cada alteração, gera os dicionários e os mantém sincronizados via hot module replacement, dispensando completamente a manutenção manual de chaves.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)

Dois limites são importantes considerar: o compilador opera por análise estática, de modo que strings criadas apenas em tempo de execução (como códigos de erro de API ou campos dinâmicos de CMS) ficam fora de alcance. Além disso, ele precisa distinguir texto visível de lógicas de aplicação como `className="active"` ou status codes, exigindo algumas anotações em bases de código extensas. O [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md) evita ambos mantendo você no controle.

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md)

</Question>
<Question title="Quais ferramentas de editor e agentes de IA estão disponíveis?">

Cinco ferramentas, todas opcionais:

- **[Extensão VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)**: navegue de uma chave `useIntlayer` diretamente para o arquivo de conteúdo que a declara, extraia conteúdo de um componente e execute build, fill, test, push e pull pela paleta de comandos ou pela aba dedicada do Intlayer.
- **[Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)**: a mesma inteligência em qualquer editor compatível com LSP, com ir para definição, localizar referências, pré-visualizações de valores traduzidos ao passar o mouse, autocompletar e alertas para chaves não declaradas. Também resolve chamadas de `i18next`, `react-i18next`, `next-intl` e `use-intl`, facilitando a migração.
- **[Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)**: expõe a documentação e a CLI do Intlayer para Cursor, VS Code, Claude Desktop, Claude Code e ChatGPT, permitindo que os assistentes respondam com base na documentação atualizada e executem comandos como `intlayer fill`.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)**: habilidades focadas como `intlayer-config`, `intlayer-cli` e `intlayer-content`, além de uma por framework, ensinando ao agente suas regras de roteamento e tipos de nós.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/eslint.md)**: a regra `no-raw-text` identifica strings hardcoded, com regras adicionais para chaves estáticas e conteúdo não utilizado.

</Question>
<Question title="Como uso conteúdo traduzido em um componente Solid?">

Chame `useIntlayer` em seu componente e acesse os valores diretamente. O conteúdo é suportado por um signal do Solid, de modo que mudar o locale atualiza apenas as partes do DOM que o leem, sem recriar ou re-renderizar o componente inteiro. O passo 6 mostra o uso.

</Question>
<Question title="O Intlayer funciona com o servidor de desenvolvimento do Vite e hot reload?">

Sim. O plugin Vite `intlayer()` observa seus arquivos `.content.ts` e recompila os dicionários afetados ao salvar, permitindo que as edições apareçam sem reiniciar o servidor de desenvolvimento. Além disso, as definições de tipo são atualizadas no mesmo instante para manter o autocompletar sincronizado.

</Question>
<Question title="Como configuro o roteamento localizado?">

Os passos 8 e 9 cobrem as rotas localizadas e a reescrita da URL na mudança de locale, e o passo 11 adiciona um componente de link localizado. O `routing.mode` define o formato da URL: `"prefix-no-default"` (o padrão, `/about` e `/pt/about`), `"prefix-all"`, `"no-prefix"` (resolvido por cookie, cabeçalho ou domínio) ou `"search-params"` (`/about?locale=pt`). Consulte a [referência de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md).

- [referência de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)

</Question>
<Question title="Como suporto idiomas da direita para a esquerda como árabe ou hebraico?">

O passo 10 aborda isso. A função `getHTMLTextDir` retorna `ltr`, `rtl` ou `auto` para um determinado locale, permitindo que você vincule `lang` e `dir` no elemento raiz a partir do locale ativo e deixe as propriedades CSS lógicas cuidarem do restante do layout.

</Question>
<Question title="Como gerencio metadados de SEO em um app Vite renderizado no cliente?">

Defina os atributos `lang` e `dir` no elemento `html` a partir do locale ativo e emita tags `hreflang` alternativas para cada locale declarado usando `getMultilingualUrls`, incluindo a entrada `x-default`. Para páginas com alta necessidade de indexação rápida por buscadores, prefira uma solução pré-renderizada ou renderizada no servidor.

</Question>
<Question title="Como traduzo o app automaticamente com IA?">

Execute `npx intlayer fill`. Ele preenche traduções pendentes com o LLM de sua preferência, usando seu provedor e chave de API próprios, e a opção `--git-diff` limita o processo ao conteúdo modificado na branch atual. Consulte o [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md) e a [integração CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/CI_CD.md).

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md)
- [integração CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/CI_CD.md)

</Question>
<Question title="O Intlayer suporta plurais, gênero e rich text?">

Sim: [formas plurais](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/plurial.md), [conteúdo baseado em gênero](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/gender.md), condições, [inserções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/markdown.md) e [formatadores](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/formatters.md) para números, datas e moedas.

- [formas plurais](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/plurial.md)
- [conteúdo baseado em gênero](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/gender.md)
- [inserções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/markdown.md)
- [formatadores](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/formatters.md)

</Question>
<Question title="Como tradutores podem editar o conteúdo sem tocar no código?">

Por meio do [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md), que roda em sua própria infraestrutura e permite editar textos diretamente no app em execução, ou pelo [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md), que externaliza o conteúdo para que ele possa ser alterado sem novos deploys.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Question>
<Question title="Qual é o custo do editor visual? É excessivo se eu não precisar dele?">

O [editor visual do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) tem **custo zero** na sua aplicação se não estiver configurado. A lógica extra só é carregada se explicitamente ativada e necessária.

- [editor visual do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)

Mesmo quando ativado, o impacto é extremamente leve (+5 KB, carregado dinamicamente apenas quando ativado), pois a maior parte da lógica é tratada pelo editor do servidor em [studio.intlayer.org](https://studio.intlayer.org) ou através do pacote `intlayer-editor`. Se você precisa apenas de uma solução simples de tradução sem edição visual, o Intlayer não adiciona nenhuma sobrecarga à sua aplicação.

</Question>
<Question title="O Intlayer é gratuito e de código aberto?">

Sim, sob a licença Apache 2.0, uso comercial incluído. O Studio hospedado é um serviço opcional pago que também pode ser [auto hospedado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md).

- [auto hospedado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)

</Question>

</FAQ>
