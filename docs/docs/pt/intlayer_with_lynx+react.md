---
createdAt: 2025-03-09
updatedAt: 2026-12-26
priority: 3
title: "Lynx + React i18n - Guia completo para traduzir seu aplicativo"
description: "Configure o Intlayer em um app móvel Lynx e React: conteúdo tipado por componente, detecção do idioma do dispositivo e seletor de idioma."
keywords:
  - Internacionalização
  - Documentação
  - Intlayer
  - Vite
  - React
  - Lynx
  - JavaScript
slugs:
  - doc
  - environment
  - lynx-and-react
applicationTemplate: https://github.com/aymericzip/intlayer-lynx-template
history:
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

# Traduza seu Lynx and React mobile app com Intlayer

Veja o [Modelo de Aplicação](https://github.com/aymericzip/intlayer-lynx-template) no GitHub.

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-lynx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Como internacionalizar sua aplicação usando Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

## Por que Intlayer em vez de alternativas?

O que o Intlayer faz de diferente de `react-native-localize` e `i18next`:

<AccordionGroup>
<Accordion header="Cobertura completa do Lynx">

**Conteúdo declarado por componente**, **suporte a TypeScript** e tudo o que é necessário para escalar a internacionalização (i18n) em apps Lynx e React.

</Accordion>
<Accordion header="Tamanho do bundle">

No momento do build, o plugin do Lynx remove do seu bundle o código do Intlayer que o seu conteúdo e a sua configuração não usam.

</Accordion>
<Accordion header="Manutenção">

Cada funcionalidade guarda o conteúdo na própria pasta. Duplique ou exclua a pasta, e as traduções vão junto. O conteúdo é tipado: uma chave errada aparece como erro de tipo.

</Accordion>
<Accordion header="Agente de IA">

Seu agente encontra um componente e o texto dele lado a lado, então precisa de menos contexto. A CLI detecta traduções ausentes, e estas ferramentas dão ao agente a documentação e os comandos:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)

</Accordion>
<Accordion header="Automação">

`intlayer fill` traduz o conteúdo ausente, inclusive no seu CI/CD, com o LLM que você escolher: você paga apenas o seu provedor de IA. O Intlayer também oferece um **compilador** para automatizar a extração de conteúdo, e o Intlayer Studio traduz em segundo plano:

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Accordion>
<Accordion header="Desempenho">

Arquivos JSON grandes ligados aos componentes podem deixar o carregamento e os re-renders mais lentos. O Intlayer prepara o conteúdo no build.

</Accordion>
<Accordion header="Escalonamento sem nenhum desenvolvedor">

Tradutores e redatores editam o texto no editor visual, que você pode hospedar, ou no Intlayer Studio. O conteúdo pode ficar no seu repositório, remotamente ou nos dois. Eles podem colaborar em tempo real com os outros membros da equipe.

- [Editor visual do Intlayer: edite o conteúdo em contexto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

![Editor visual: um texto selecionado na aplicação, com seus valores em inglês, francês e espanhol em um painel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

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

- instala o pacote principal `intlayer`
- cria o arquivo de configuração `intlayer.config.ts`
- adiciona os tipos do Intlayer ao `tsconfig.json` e `.intlayer` ao `.gitignore`
- registra os plugins de lint e Prettier do Intlayer se o seu projeto usa ESLint, oxlint ou Prettier

Com `--interactive`, ele também pergunta como o locale aparece nas suas URLs e como você declara seu conteúdo, e depois permite adicionar ferramentas opcionais: tradução com IA, workflows do GitHub Actions, skills para agentes, servidor MCP, extensão do VS Code e Studio.

> Agentes de IA e jobs de CI não conseguem responder a prompts: execute `npx intlayer init` sem `--interactive`.

O comando pula o que já está configurado, então você pode executá-lo novamente sem risco. Veja a [referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md) para todas as opções e subcomandos.

- [Referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md)

Se você executou o `init`, o passo 3 já está feito: revise os arquivos gerados e adicione seus locales em `intlayer.config.ts`. O `init` não instala `react-intlayer` nem `lynx-intlayer`, então continue com o passo 2.

</Step>
<Step number={2} title="Instalar os pacotes do Intlayer">

Instale os pacotes com o seu gerenciador de pacotes:

```bash packageManager="npm"
npm install intlayer react-intlayer lynx-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="bun"
bun add intlayer react-intlayer lynx-intlayer
```

### Pacotes

- **intlayer**  
  A ferramenta principal de i18n para configuração, conteúdo de dicionários, geração de tipos e comandos de CLI.

- **react-intlayer**  
  Integração com React que fornece os context providers e hooks React que você usará no Lynx para obter e trocar localidade.

- **lynx-intlayer**  
  Integração com Lynx que fornece o plugin para integrar o Intlayer com o bundler do Lynx.

</Step>
<Step number={3} title="Crie um arquivo de configuração do Intlayer">

Crie um arquivo de **configuração do Intlayer** na raiz do projeto (ou onde for mais conveniente):

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... Adicione quaisquer outros locales necessários
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

Dentro desta configuração, você pode:

- Configurar sua **lista de locais (locales) suportados**.
- Definir uma localidade **padrão**.
- Posteriormente, pode adicionar opções mais avançadas (por exemplo, logs, diretórios de conteúdo personalizados, etc.).
- Consulte a [documentação de configuração do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md) para mais detalhes.

</Step>
<Step number={4} title="Adicione o plugin do Intlayer ao bundler do Lynx">

Para usar o Intlayer com Lynx, você precisa adicionar o plugin ao seu arquivo `lynx.config.ts`:

```ts fileName="lynx.config.ts"
import { defineConfig } from "@lynx-js/rspeedy";
import { pluginIntlayerLynx } from "lynx-intlayer/plugin";

export default defineConfig({
  plugins: [
    // ... outros plugins
    pluginIntlayerLynx(),
  ],
});
```

</Step>
<Step number={5} title="Adicione o provider do Intlayer">

Envolva o seu componente raiz com o `IntlayerProvider` de `react-intlayer` para manter o idioma sincronizado em todo o app, e chame `intlayerPolyfill()` para que o Intlayer funcione no Lynx:

```tsx fileName="src/index.tsx"
import { root } from "@lynx-js/react";

import { App } from "./App.js";
import { IntlayerProvider } from "react-intlayer";
import { intlayerPolyfill } from "lynx-intlayer";

intlayerPolyfill();

root.render(
  <IntlayerProvider>
    <App />
  </IntlayerProvider>
);

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept();
}
```

</Step>
<Step number={6} title="Declare o seu conteúdo">

Crie arquivos de **declaração de conteúdo** em qualquer lugar do seu projeto (normalmente dentro de `src/`), usando qualquer um dos formatos de extensão que o Intlayer suporta:

- `.content.json`
- `.content.jsonc`
- `.content.json5`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`
- etc.

Exemplo:

```tsx fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "React",
    subtitle: t({
      en: "on Lynx",
      fr: "sur Lynx",
      es: "en Lynx",
      pt: "no Lynx",
    }),
    description: t({
      en: "Tap the logo and have fun!",
      fr: "Appuyez sur le logo et amusez-vous!",
      es: "¡Toca el logo y diviértete!",
      pt: "Toque o logo e divirta-se!",
    }),
    hint: [
      t({
        en: "Edit",
        fr: "Modifier",
        es: "Editar",
        pt: "Editar",
      }),
      " src/App.tsx ",
      t({
        en: "to see updates!",
        fr: "pour voir les mises à jour!",
        es: "para ver actualizaciones!",
        pt: "para ver atualizações!",
      }),
    ],
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "React",
    "subtitle": {
      "$t": {
        "en": "on Lynx",
        "fr": "sur Lynx",
        "es": "en Lynx",
        "pt": "no Lynx"
      }
    },
    "description": {
      "$t": {
        "en": "Tap the logo and have fun!",
        "fr": "Appuyez sur le logo et amusez-vous!",
        "es": "¡Toca el logo y diviértete!",
        "pt": "Toque o logo e divirta-se!"
      }
    },
    "hint": [
      {
        "$t": {
          "en": "Edit",
          "fr": "Modifier",
          "es": "Editar",
          "pt": "Editar"
        }
      },
      " src/App.tsx ",
      {
        "$t": {
          "en": "to see updates!",
          "fr": "pour voir les mises à jour!",
          "es": "para ver actualizaciones!",
          "pt": "para ver atualizações!"
        }
      }
    ]
  }
}
```

> Para mais detalhes sobre declarações de conteúdo, consulte a [documentação de conteúdo do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md).

- [documentação de conteúdo do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md)

</Step>
<Step number={7} title="Use o Intlayer em seus componentes">

Use o hook `useIntlayer` nos componentes filhos para obter o conteúdo localizado.

```tsx fileName="src/App.tsx"
import { useCallback, useState } from "@lynx-js/react";
import { useIntlayer } from "react-intlayer";

import "./App.css";
import arrow from "./assets/arrow.png";
import lynxLogo from "./assets/lynx-logo.png";
import reactLynxLogo from "./assets/react-logo.png";
import { LocaleSwitcher } from "./components/LocaleSwitcher.jsx";

export const App = () => {
  const [alterLogo, setAlterLogo] = useState(false);
  const { title, subtitle, description, hint } = useIntlayer("app");
  const onTap = useCallback(() => {
    "background only";
    setAlterLogo(!alterLogo);
  }, [alterLogo]);

  return (
    <view>
      <view className="Background" />
      <view className="App">
        <view className="Banner">
          <view className="Logo" bindtap={onTap}>
            {alterLogo ? (
              <image src={reactLynxLogo} className="Logo--react" />
            ) : (
              <image src={lynxLogo} className="Logo--lynx" />
            )}
          </view>
          <text className="Title">{title}</text>
          <text className="Subtitle">{subtitle}</text>
        </view>
        <view className="Content">
          <image src={arrow} className="Arrow" />
          <text className="Description">{description}</text>
          <text className="Hint">
            {hint[0]}
            <text style={{ fontStyle: "italic" }}>{hint[1]}</text>
            {hint[2]}
          </text>
        </view>
        <LocaleSwitcher />
        <view style={{ flex: 1 }}></view>
      </view>
    </view>
  );
};
```

> `<text>` renderiza o conteúdo como está. Props que só aceitam uma string, como `accessibility-label`, precisam de `.value`, por exemplo `accessibility-label={title.value}`.

</Step>
<Step number={8} title="Alterar o locale do aplicativo" isOptional={true}>

Para trocar o locale dentro dos seus componentes, você pode usar o método `setLocale` do hook `useLocale`:

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { type FC } from "react";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales, locale } = useLocale();

  return (
    <view
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
      }}
    >
      {availableLocales.map((localeEl) => (
        <text
          key={localeEl}
          style={{
            color: localeEl === locale ? "#fff" : "#888",
            fontSize: "12px",
          }}
          bindtap={() => setLocale(localeEl)}
        >
          {getLocaleName(localeEl)}
        </text>
      ))}
    </view>
  );
};
```

Isso dispara uma nova renderização de todos os componentes que usam conteúdo do Intlayer, mostrando agora as traduções para o novo locale.

> Consulte a [documentação do `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/react-intlayer/useLocale.md) para mais detalhes.

- [documentação do `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/react-intlayer/useLocale.md)

</Step>

</Steps>

## Configure o TypeScript (se você usa TypeScript)

O Intlayer gera definições de tipos em uma pasta oculta (por padrão `.intlayer`) para melhorar a auto-completação e detectar erros de tradução:

```json5 fileName="tsconfig.json"
{
  // ... sua configuração TS existente
  "include": [
    "src", // seu código fonte
    ".intlayer/types/**/*.ts", // <-- garanta que os tipos auto-gerados estejam incluídos
    // ... qualquer outra coisa que você já inclua
  ],
}
```

Isso possibilita recursos como:

- **Auto-completação** para as chaves do seu dicionário.
- **Verificação de tipos** que avisa se você acessar uma chave inexistente ou incompatível com o tipo.

![Erro de TypeScript em home.content.ts: falta a tradução en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

## Configuração do Git

A pasta `.intlayer` é gerada pelo Intlayer: deixe-a fora do Git. Adicione-a ao seu `.gitignore`:

```bash
# Ignorar os arquivos gerados pelo Intlayer
.intlayer
```

### Extensão para VS Code

Instale a extensão do Intlayer para VS Code:

- [Instale a partir do Marketplace do VS Code](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Esta extensão oferece:

- **Autocompletar** para chaves de tradução.
- **Detecção de erros em tempo real** para traduções ausentes.
- **Visualizações inline** do conteúdo traduzido.
- **Ações rápidas** para criar e atualizar traduções facilmente.

![F12 em useIntlayer no Home.tsx abre o arquivo de conteúdo home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Para mais detalhes sobre como usar a extensão, consulte a [documentação da Extensão Intlayer para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md).

- [documentação da Extensão Intlayer para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)

## Perguntas Frequentes

<FAQ>

<Question title="Posso usar os hooks do react-intlayer em um app ReactLynx?">

Sim. Instale `intlayer`, `react-intlayer` e `lynx-intlayer`, adicione `pluginIntlayerLynx()` em `lynx.config.ts` e envolva o componente raiz em `IntlayerProvider`. Os componentes passam a chamar `useIntlayer` e `useLocale` como em um app web React. Renderize os valores dentro de elementos `<text>` e use `.value` em props que só aceitam string, como `accessibility-label`.

</Question>

<Question title="Por que preciso de intlayerPolyfill() em um app Lynx?">

O runtime do Lynx pode não ter APIs que o Intlayer e suas dependências esperam de um navegador. O `intlayerPolyfill()` de `lynx-intlayer` adiciona `structuredClone` quando ele falta, além de versões no-op de `window.addEventListener`, `removeEventListener` e `postMessage` quando `window` existe sem elas. Chame-o uma vez no seu arquivo de entrada, antes de `root.render()`.

</Question>

<Question title="Como definir o idioma padrão de um app Lynx?">

Defina `internationalization.defaultLocale` em `intlayer.config.ts`. Para escolhê-lo na inicialização, por exemplo a partir de um valor que seu host nativo passa ao app, entregue-o ao provider:

```tsx fileName="src/index.tsx"
<IntlayerProvider defaultLocale="fr">
  <App />
</IntlayerProvider>
```

Os usuários podem depois mudar o idioma com `setLocale` de `useLocale`.

</Question>

</FAQ>

## Vá Além

- [Editor Visual do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
- [CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
