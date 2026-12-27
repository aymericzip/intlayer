---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrar do react-intl (FormatJS) para o Intlayer"
description: "Migre uma aplicação React do react-intl para o Intlayer passo a passo. Mantenha useIntl, FormattedMessage e todos os componentes Formatted* funcionando com o compat adapter @intlayer/react-intl."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Ler os arquivos de mensagens com uma regra de conteúdo em vez do plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrar do react-intl (FormatJS) para o Intlayer

## Por que migrar do react-intl para o Intlayer?

<AccordionGroup>
<Accordion header="Tamanho do bundle">

Com o react-intl, todas as mensagens da locale são passadas para o `IntlProvider`, então cada página carrega o catálogo inteiro. O Intlayer carrega apenas o conteúdo que cada página precisa. Em um app TanStack Start (React) com 10 páginas e 10 idiomas, no modo estático, uma página baixa **135,0 KB** de JavaScript (gzip) com `react-intlayer`, contra 196,7 KB com `react-intl` e 117,3 KB sem biblioteca i18n. Com o conteúdo dividido por página e idioma, a diferença cai para 127,8 contra 132,9 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md)). Esses números são da API nativa `react-intlayer` (passo 7). O adaptador `@intlayer/react-intl` não foi medido, e os adaptadores medidos de outras bibliotecas (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) não os alcançam.

![JavaScript baixado por página com 13 setups i18n para TanStack Start, em static e scoped dynamic: de 120.8 KB com lingo.dev a 199.3 KB com @intlayer/use-intl, contra 117.3 KB sem i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Manutenibilidade">

Os ids de mensagem são **tipados** conforme seus dicionários quando você importa de `@intlayer/react-intl` (passo 6): um id inválido falha na verificação de tipos. O conteúdo pode ficar junto aos componentes que o usam.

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

1. **Compat adapter (recomendado para aplicações existentes)**: instale `@intlayer/react-intl`. Ele expõe a mesma API de `react-intl` (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) e serve as mensagens a partir dos dicionários do Intlayer. ICU MessageFormat, plurais, selects e tags de rich text funcionam como antes.
2. **Migração completa**: substitua gradualmente as chamadas do react-intl por `useIntlayer` e arquivos `.content.ts` ao lado dos seus componentes.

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

Ele detecta `react-intl` e conecta o Intlayer por trás, sem alterar seus componentes:

- instala o Intlayer e o adaptador `@intlayer/react-intl`
- move `react-intl` para as `devDependencies`, já que o adaptador ocupa o lugar dela no bundle
- cria o `intlayer.config.ts` com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) apontando para os seus arquivos de mensagens existentes
- adiciona `reactIntl()` ao `vite.config.ts`
- mantém intactos suas rotas, providers e layouts

Com `--interactive`, você também pode adicionar ferramentas opcionais: tradução com IA, workflows do GitHub Actions, skills para agentes, servidor MCP, extensão do VS Code e Studio.

> Agentes de IA e jobs de CI não conseguem responder a prompts: execute `npx intlayer init` sem `--interactive`.

O comando pula o que já está configurado, então você pode executá-lo novamente sem risco. Veja a [referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md) para todas as opções e subcomandos.

- [Referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md)

Se você executou o `init`, os passos 2 a 4 já estão feitos: revise os arquivos gerados e continue com o passo 5.

</Step>
<Step number={2} title="Instalar os pacotes do Intlayer">

Instale os pacotes do Intlayer e o adaptador de compatibilidade:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> Mantenha o `react-intl` instalado: o adaptador o declara como peer dependency e usa seus tipos (`devDependencies` é suficiente).

</Step>
<Step number={3} title="Configurar o Intlayer">

Aponte uma regra de conteúdo para os seus arquivos de mensagens existentes. Os catálogos do react-intl são mapas planos de ids com pontos:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → dicionário `home`, chave `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> O primeiro segmento de cada id (`home`) torna-se um dicionário do Intlayer, então cada página carrega apenas os dicionários que usa. Quando o Intlayer escreve as traduções de volta, o arquivo mantém o formato plano.

</Step>
<Step number={4} title="Adicionar o plugin Vite">

`reactIntl()` executa o build do Intlayer e cria um alias de `react-intl` para `@intlayer/react-intl`, sem alterações nos seus arquivos fonte.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> Usa outro bundler? Renomeie os imports para `@intlayer/react-intl` (veja o passo 6) e use o plugin do Intlayer para o seu bundler, por exemplo `withIntlayer` de `next-intlayer/server` para Next.js.

</Step>
<Step number={5} title="Parar de passar mensagens ao IntlProvider">

O `IntlProvider` continua funcionando, mas as mensagens agora são carregadas pelo Intlayer. Remova a prop `messages` e o import do catálogo:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> Se `messages` ainda for passado, ele é ignorado e um aviso é exibido em desenvolvimento.

</Step>
</Steps>

Seus componentes continuam funcionando sem alterações (para os ids tipados, veja o passo 6):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## Migração completa

<Steps>
<Step number={6} title="Renomeação explícita dos imports (opcional)" isOptional={true}>

O plugin do Vite já cuida dos aliases. Renomeie os imports para deixar a dependência explícita e tipar os ids de mensagem conforme seus dicionários:

| Antes                                           | Depois                                                    |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="Mover o conteúdo para arquivos .content.ts" isOptional={true}>

Novos componentes podem usar conteúdo nativo do Intlayer, ao lado das chamadas do react-intl existentes:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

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

As traduções preenchidas são escritas de volta nos seus arquivos JSON. Consulte a [documentação da CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md) para configurar a IA.

</Step>
</Steps>

## O que você pode excluir após a migração

| Arquivo / padrão                            | Por que não é mais necessário                                               |
| ------------------------------------------- | --------------------------------------------------------------------------- |
| Prop `messages` e carregamento do catálogo  | Os dicionários são compilados e carregados pelo Intlayer.                   |
| Etapa `formatjs compile`                    | O Intlayer interpreta as mensagens ICU diretamente dos arquivos JSON.       |
| Geração de ids pelo `babel-plugin-formatjs` | Use ids explícitos com pontos para que cada id corresponda a um dicionário. |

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

<Question title="Por que minhas mensagens do react-intl estão faltando após migrar para o Intlayer?">

Confira os ids das mensagens. O primeiro segmento separado por ponto de um id nomeia o dicionário, então `home.title` lê `title` em `home`. Ids gerados pelo `babel-plugin-formatjs` são hashes que não correspondem a nenhuma entrada nos seus catálogos. Dê a cada mensagem um id explícito com pontos. Uma mensagem ausente recorre ao `defaultMessage` e depois ao id.

</Question>

<Question title="Posso migrar do react-intl em um projeto Next.js ou Webpack?">

Sim, com um passo extra. `reactIntl()` cobre apenas o Vite, então nos demais casos renomeie os imports de `react-intl` para `@intlayer/react-intl` e adicione o plugin Intlayer do seu bundler para gerar os dicionários, como `withIntlayer` de `next-intlayer/server` para o Next.js.

</Question>

<Question title="Devo manter o IntlProvider após migrar do react-intl?">

Sim. O `IntlProvider` ainda fornece aos componentes o locale e as configurações de formatação, então continue passando `locale` e `defaultLocale`. Só a prop `messages` sai: o Intlayer carrega as mensagens dos seus dicionários, ignora a prop e avisa em desenvolvimento. Depois você pode excluir o código que importava um catálogo por locale.

</Question>

</FAQ>

## Go Further

- [Compat adapter do react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/react-intl.md)
- [Regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md)
- [Intlayer com Vite e React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md)
- [Migrar do react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_react-i18next_to_intlayer.md)
- [Editor visual do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
