---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrar do Lingui para o Intlayer"
description: "Migre uma aplicação React do Lingui para o Intlayer passo a passo. Mantenha suas macros do Lingui, useLingui e <Trans> funcionando com o compat adapter @intlayer/lingui."
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Configuração das macros com `@rolldown/plugin-babel` para `@vitejs/plugin-react` 6. Ler os arquivos de mensagens com uma regra de conteúdo em vez do plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrar do Lingui para o Intlayer

## Por que migrar do Lingui para o Intlayer?

<AccordionGroup>
<Accordion header="Tamanho do bundle">

O Lingui carrega um catálogo compilado por locale, com todas as mensagens da aplicação. O Intlayer divide o conteúdo por dicionário e envia apenas o que cada página usa.

Em um build estático do TanStack Start (React), uma página baixa **135,0 KB** de JavaScript com gzip usando `react-intlayer`, contra 181,6 KB com o Lingui. Com o conteúdo dividido por página e locale, a página com Lingui é mais leve: 121,8 KB contra 127,8 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md)).

</Accordion>
<Accordion header="Manutenibilidade">

Os dicionários do Intlayer são **totalmente tipados** e podem ficar ao lado dos componentes que os usam. Sem etapa `compile` para lembrar: o plugin do bundler gera os dicionários, e os arquivos `.content.ts` também não precisam de `extract`.

</Accordion>
<Accordion header="Agente de IA">

O conteúdo co-localizado **reduz o contexto necessário** para os LLMs. O Intlayer inclui uma **CLI** para testar traduções em falta, um **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)**, um **[servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)** e **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)**.

</Accordion>
<Accordion header="Automação">

Traduza as mensagens em falta no seu pipeline de CI/CD com o LLM da sua escolha, ou em segundo plano com [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md).

</Accordion>
<Accordion header="Escalar com não desenvolvedores">

O Intlayer oferece um **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)** self-hosted e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)** para que tradutores e redatores editem o conteúdo em tempo real.

</Accordion>
</AccordionGroup>

> Para entender de onde vêm essas bibliotecas, leia [a história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md).

## Estratégias de migração

1. **Compat adapter (recomendado para aplicações existentes)**: instale `@intlayer/lingui`. Ele expõe a mesma API de `@lingui/core` e `@lingui/react` (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`) e serve as mensagens a partir dos dicionários do Intlayer. As suas macros (`` t`…` ``, `<Trans>`, `msg`, `plural`) continuam compilando exatamente como antes.
2. **Migração completa**: substitua gradualmente as chamadas do Lingui por `useIntlayer` e arquivos `.content.ts` ao lado dos seus componentes.

## Índice

<TOC/>

## Migração rápida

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

Ele detecta Lingui e conecta o Intlayer por trás, sem alterar seus componentes:

- instala o Intlayer e o adaptador `@intlayer/lingui`
- move Lingui para as `devDependencies`, já que o adaptador ocupa o lugar dela no bundle
- cria o `intlayer.config.ts` com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) apontando para os seus arquivos de mensagens existentes
- faz o import do plugin Vite do Lingui apontar para `@intlayer/lingui/plugin`
- mantém intactos suas rotas, providers e layouts

Com `--interactive`, você também pode adicionar ferramentas opcionais: tradução com IA, workflows do GitHub Actions, skills para agentes, servidor MCP, extensão do VS Code e Studio.

> Agentes de IA e jobs de CI não conseguem responder a prompts: execute `npx intlayer init` sem `--interactive`.

O comando pula o que já está configurado, então você pode executá-lo novamente sem risco. Veja a [referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md) para todas as opções e subcomandos.

- [Referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md)

Se você executou o `init`, os passos 2 a 4 já estão feitos: revise os arquivos gerados para concluir a migração rápida.

</Step>
<Step number={2} title="Instalar os pacotes do Intlayer">

Instale os pacotes do Intlayer e o adaptador de compatibilidade:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> Mantenha instalados `@lingui/core`, `@lingui/react` (≥ 6.3) e o seu plugin de macros (`@lingui/babel-plugin-lingui-macro` ou `@lingui/swc-plugin`). As macros continuam sendo executadas, e os packages do Lingui fornecem os tipos TypeScript.

</Step>
<Step number={3} title="Configurar o Intlayer">

O Intlayer lê seus catálogos do Lingui como fonte da verdade. Com a organização padrão do Lingui (`src/locales/{locale}/messages.po`), aponte uma regra de conteúdo para eles:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="Usar catálogos JSON">

Com `@lingui/format-json`, aponte a regra para os arquivos JSON:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> Use ids de mensagem explícitos (`t({ id: "hero.title", message: "Welcome" })` ou `<Trans id="hero.title">`). Ids gerados a partir do texto fonte não são resolvidos nos catálogos.

</Step>
<Step number={4} title="Substituir o plugin Vite do Lingui">

Troque `@lingui/vite-plugin` por `@intlayer/lingui/plugin`. O binding continua sendo `lingui()`: ele executa o build do Intlayer e cria aliases de `@lingui/core` e `@lingui/react` para `@intlayer/lingui`, sem alterações nos seus arquivos fonte.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> Mantenha o plugin de macros no plugin React (Babel ou `@lingui/swc-plugin`), para que as macros sejam compiladas em chamadas `i18n._()` antes de o Intlayer resolvê-las.

`@vitejs/plugin-react` 6 (Vite 8) não tem a opção `babel`. Execute o plugin de macros por meio do `@rolldown/plugin-babel`:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> O plugin de macros lê `lingui.config.js` e falha sem ele: mantenha esse arquivo, mesmo que `lingui compile` não seja mais necessário.

</Step>
</Steps>

Os seus componentes continuam funcionando sem alterações:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

A troca de locale continua passando por `i18n.activate(locale)`, que atualiza cada consumidor de `useLingui()`.

## Migração completa

<Steps>
<Step number={5} title="Remover o carregamento de catálogos em runtime" isOptional={true}>

As mensagens agora vêm dos dicionários do Intlayer compilados no build. As chamadas a `i18n.load()` / `i18n.loadAndActivate()` servem apenas como fallback, e `i18n.load()` exibe um aviso em desenvolvimento. Substitua-as por `i18n.activate(locale)` e remova a etapa `lingui compile`. Mantenha `lingui extract` para coletar novos ids de mensagem.

</Step>
<Step number={6} title="Renomeação explícita dos imports (opcional)" isOptional={true}>

O plugin Vite já cuida dos aliases. Para tornar a dependência explícita:

| Antes                                              | Depois                                                |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="Mover o conteúdo para arquivos .content.ts" isOptional={true}>

Novos componentes podem usar conteúdo nativo do Intlayer, ao lado das chamadas do Lingui existentes:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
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

</Step>
<Step number={8} title="Ativar a tradução com IA" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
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

As traduções preenchidas são escritas de volta nos seus catálogos do Lingui. Consulte a [documentação da CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md) para configurar a IA.

</Step>
</Steps>

## O que você pode excluir após a migração

| Arquivo / padrão                               | Por que não é mais necessário                                           |
| ---------------------------------------------- | ----------------------------------------------------------------------- |
| `i18n.load()` / imports dinâmicos de catálogos | Os dicionários são compilados e carregados pelo Intlayer.               |
| `lingui compile` e catálogos `.js` compilados  | O Intlayer gera os dicionários diretamente a partir dos seus catálogos. |
| `@lingui/vite-plugin`                          | Substituído por `lingui()` de `@intlayer/lingui/plugin`.                |

## Configurar o TypeScript

Inclua os tipos gerados no seu `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Configuração do Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Perguntas Frequentes

<FAQ>

<Question title="Por que minhas mensagens do Lingui mostram o texto de origem após migrar para o Intlayer?">

Na maioria das vezes, a mensagem não tem um id explícito. Os ids que o Lingui gera a partir do texto de origem não são resolvidos contra os catálogos, então o adaptador recorre à mensagem de origem. Escreva `t({ id: "hero.title", message: "Welcome" })` ou `<Trans id="hero.title">` e depois execute `lingui extract` para atualizar os catálogos.

</Question>

<Question title="Ainda preciso de lingui extract e lingui compile após a migração?">

Mantenha o `lingui extract`: ele continua coletando ids de mensagens novas nos seus catálogos. Remova o `lingui compile`, já que o Intlayer gera os dicionários diretamente dos catálogos PO ou JSON. Mantenha também o `lingui.config.js` e o plugin de macros, porque as macros ainda precisam ser compiladas para chamadas `i18n._()`.

</Question>

<Question title="Como usar o @intlayer/lingui com Vite 8 e @vitejs/plugin-react 6?">

A versão 6 do `@vitejs/plugin-react` removeu a opção `babel`, então execute o plugin de macros do Lingui por meio do `@rolldown/plugin-babel` e adicione o `lingui()` de `@intlayer/lingui/plugin` depois dele:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Compat adapter do Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/lingui.md)
- [Regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md)
- [Intlayer com Vite e React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md)
- [Editor visual do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
