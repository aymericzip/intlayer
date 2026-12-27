---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrar do next-intl para o Intlayer"
description: "Migre um app Next.js do next-intl para o Intlayer passo a passo, começando pelo adaptador @intlayer/next-intl para não quebrar nada."
keywords:
  - next-intl
  - intlayer
  - migração
  - internacionalização
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Ler os arquivos de mensagens com uma regra de conteúdo em vez do plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrando do next-intl para Intlayer

## Por que migrar do next-intl para Intlayer?

<AccordionGroup>
<Accordion header="Tamanho do pacote (Bundle size)">

Carregue apenas o conteúdo que cada página precisa, não arquivos JSON inteiros. Em um build estático do Next.js, a biblioteca `next-intlayer` pesa **5,2 KiB** com gzip, contra 13,2 KiB do `next-intl` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/nextjs.md)).

![Tamanho gzip das bibliotecas em um build estático do Next.js: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Manutenibilidade">

O conteúdo com escopo **facilita a manutenção** em apps grandes: duplique ou exclua a pasta de uma funcionalidade sem revisar toda a sua codebase de conteúdo. O Intlayer também é **totalmente tipado**, para manter seu conteúdo correto.

O Intlayer também tem o **desenvolvimento mais ativo** do ecossistema i18n: correções rápidas, novos adaptadores de framework com frequência e uma API principal refinada com feedback de produção.

</Accordion>
<Accordion header="Agentes de IA">

Conteúdo co-localizado **reduz o contexto** de que os LLMs precisam. Uma **CLI** para testar traduções ausentes, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)** e **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)** também melhoram a experiência do desenvolvedor com agentes de IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/agent_skills.md)

</Accordion>
<Accordion header="Automação">

Automatize as traduções em seu pipeline de CI/CD usando o LLM de sua preferência pelo custo do seu provedor de IA. O Intlayer também oferece um **compilador** para automatizar a extração de conteúdo, bem como um[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md) para auxiliar com **tradução em segundo plano**.

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Accordion>
<Accordion header="Desempenho">

Conectar enormes arquivos JSON aos componentes pode levar a problemas de desempenho e reatividade. O Intlayer otimiza o carregamento do conteúdo no momento do build (build time).

</Accordion>
<Accordion header="Escalabilidade com não desenvolvedores">

Um **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) auto-hospedado** e o **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)** permitem que tradutores, redatores e colegas gerenciem o conteúdo multilíngue em **tempo real**. O conteúdo pode ser armazenado localmente, remotamente ou ambos.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## Estratégia de Migração

Para um app existente, use o **adaptador de compatibilidade**. O `@intlayer/next-intl` expõe **exatamente a mesma API** que o `next-intl`, e o Intlayer faz o trabalho de tradução por baixo.

Mantenha `useTranslations`, `getTranslations`, `NextIntlClientProvider` e o resto: **só o caminho de importação muda**, não as assinaturas de chamada, as props ou a estrutura dos componentes.

Depois, você pode migrar os arquivos um a um para o formato `.content.ts`, mais rico, para ter o editor visual, o Intlayer Studio e conteúdo por componente. É opcional.

## Índice

<TOC/>

## Migração Rápida

As etapas a seguir são o mínimo necessário para executar seu aplicativo `next-intl` existente no Intlayer, sem fazer alterações na sua base de código.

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

Ele detecta `next-intl` e conecta o Intlayer por trás, sem alterar seus componentes:

- instala o Intlayer e o adaptador `@intlayer/next-intl`
- move `next-intl` para as `devDependencies`, já que o adaptador ocupa o lugar dela no bundle
- cria o `intlayer.config.ts` com uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) apontando para os seus arquivos de mensagens existentes
- envolve o `next.config.ts` com o plugin do adaptador
- mantém intactos suas rotas, providers e layouts

Com `--interactive`, você também pode adicionar ferramentas opcionais: tradução com IA, workflows do GitHub Actions, skills para agentes, servidor MCP, extensão do VS Code e Studio.

> Agentes de IA e jobs de CI não conseguem responder a prompts: execute `npx intlayer init` sem `--interactive`.

O comando pula o que já está configurado, então você pode executá-lo novamente sem risco. Veja a [referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md) para todas as opções e subcomandos.

- [Referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md)

Se você executou o `init`, os passos 2 a 4 já estão feitos: revise os arquivos gerados para concluir a migração rápida.

</Step>
<Step number={2} title="Instalar os pacotes do Intlayer">

Instale os pacotes principais do Intlayer e o adaptador de compatibilidade `@intlayer/next-intl`:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> Mantenha o `next-intl` instalado: o adaptador o declara como peer dependency e usa seus tipos (`devDependencies` basta). O adaptador também cuida do **roteamento de URL** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

</Step>
<Step number={3} title="Configure o Intlayer">

O comando `intlayer init` cria um arquivo inicial `intlayer.config.ts`. Atualize-o para corresponder aos seus locales existentes e aponte uma regra de conteúdo para os seus arquivos de mensagens:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Adicione todos os seus locales existentes aqui
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // 'icu' corresponde à sintaxe de espaço reservado ICU do next-intl: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** associa um locale ao seu arquivo JSON, a partir da raiz do projeto. O Intlayer observa esses arquivos em desenvolvimento. `format: 'next-intl'` interpreta placeholders ICU como `{name}` e `{count, plural, one {# item} other {# items}}`.

> Veja a [Documentação de Configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md) para a lista completa das opções disponíveis.

- [Documentação de Configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)

</Step>
<Step number={4} title="Integre o plugin do Intlayer ao Next.js">

Envolva a sua configuração existente do Next.js com `createNextIntlPlugin` proveniente de `@intlayer/next-intl/plugin`. Este pacote aplica o `withIntlayer` **e simultaneamente** registra o alias de `next-intl` → `@intlayer/next-intl`:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* Suas opções de configuração existentes */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` envolve o `withIntlayer`: detecta **Webpack** ou **Turbopack**, observa o conteúdo, compila os dicionários e **injeta aliases** que redirecionam no build os seus `import … from 'next-intl'`, incluindo `/server`, `/routing`, `/navigation` e `/middleware`, para `@intlayer/next-intl`. Nenhuma mudança no código-fonte.
>
> Com o `withIntlayer` simples de `next-intlayer/server`, os dicionários são compilados, mas os aliases de `next-intl` **não** são adicionados: renomeie os imports você mesmo (passo 5).

> **Você não precisa mais de `getRequestConfig` nem de `loadMessages`.** O Intlayer compila todos os dicionários em **tempo de build**, então você pode excluir o `src/i18n.ts` que carregava os bundles JSON a cada requisição (mantenha só as partes de roteamento se ainda usar `createNavigation`).

</Step>

</Steps>

Isso é tudo para a migração rápida. Seu aplicativo agora está sendo executado no Intlayer, mantendo intatas as importações de `next-intl` e a API.

> **Chaves de tradução tipadas.** Depois que os dicionários são compilados, importe `useTranslations` de `@intlayer/next-intl` e `getTranslations` de `@intlayer/next-intl/server` (veja o passo 5) para tipá-los a partir do seu conteúdo: sua IDE autocompleta as chaves e caminhos inválidos são erros de TypeScript no build. Os imports de `next-intl` inalterados mantêm os tipos da biblioteca original. Nenhuma outra configuração é necessária.
>
> ```tsx
> // Componente no lado cliente (Client component), 'about' é uma chave configurada no dicionário
> const t = useTranslations("about");
> t("counter.label"); // ✓ autocompletar
> t("does.not.exist"); // ✗ erro do TypeScript
>
> // Componente no lado servidor (Server component)
> const t = await getTranslations("about");
> t("counter.label"); // ✓ tipado
> ```

## Migração Completa

As etapas a seguir são opcionais e podem ser feitas gradativamente. Elas desbloqueiam o conjunto completo das funcionalidades do Intlayer: editor visual, Intlayer Studio, arquivos de conteúdo tipados, automação de tradução por IA e muito mais.

<Steps>
<Step number={5} title="Renomeie Explícitamente as Importações (Opcional)" isOptional={true}>

O `createNextIntlPlugin()` já cria o alias `next-intl` → `@intlayer/next-intl` no bundler. Para deixar a dependência explícita no código-fonte (e usar o plugin `withIntlayer` simples), renomeie os imports:

| Antes                                                 | Depois                                                          |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> Os imports de roteamento também têm versão no adaptador, renomeie-os da mesma forma. `createMiddleware` lê os locales do `intlayer.config.ts` e ignora seu argumento:
>
> ```ts
> // Versões do adaptador para os imports de roteamento do next-intl
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `defineRouting` de `@intlayer/next-intl/routing` mescla automaticamente a configuração de locales do seu `intlayer.config.ts`.

</Step>
<Step number={6} title="Habilite a Automação de Tradução por IA" isOptional={true}>

Logo que o sistema do Intlayer tiver sido devidamente ajustado, utilize a sua CLI (Interface de Linha de Comando) no intuito de inserir automaticamente os espaços em falta providenciados com o seu LLM (Large Language Model) predileto:

```bash packageManager="npm"
# Testar traduções ausentes (adicionar ao CI)
npx intlayer test

# Preencher traduções ausentes usando IA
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

Acrescente o `OPENAI_API_KEY` (ou de quem você preferir) em seu registro `.env` local e prolongue/estenda também a base do seu arquivo `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> Dê uma lida atenta nos conteúdos incluídos na [Documentação da CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md) no propósito de verificar o leque inteiro em torno destas aberturas em seu dispor.

- [Documentação da CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)

</Step>

</Steps>

## O que pode ser excluído pós-migração

Logo que o `@intlayer/next-intl` estiver configurado, as estruturas do tipo boilerplate que dizem respeito ao seu app rodando `next-intl` podem então seguir rumo a exclusão:

| Arquivo / Padrão                                                                                  | Por que não é mais necessário                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sua exportação contendo `getRequestConfig` dentro do `src/i18n.ts`                                | O Intlayer finaliza a compilação dos seus conteúdos através da técnica de "Build-Time". O per-request das interações é cortado de modo eficiente por via dessas definições. Deixe tudo como está se unicamente houver as utilidades associadas aos comandos do tipo `createNavigation` por lá. |
| Fazendo o Call em `loadMessages()` / `getMessages()` que são embutidos pelos seus layout's        | O Provider batizado de `NextIntlClientProvider` o qual adentra originário provido através do `@intlayer/next-intl` lerá este output com dados de saídas compiladas; resultando em uma desnecessária dependência pelas "Props" denominadas `messages`.                                          |
| Qualquer carregamento das fontes localizadas do `locales/{locale}/*.json` dentro desse seu design | Os bundles JSON só são necessários enquanto uma regra de conteúdo os lê. Depois de migrar para arquivos `.content.ts`, você pode excluir a pasta JSON.                                                                                                                                         |

Além disso, o Intlayer **descobre todos os arquivos `.content.ts` e `.content.json`** da sua codebase (em qualquer lugar do projeto, exceto `node_modules` e as saídas de build). Coloque `about.content.ts` ao lado de `about/page.tsx` e ele é detectado no build: sem configuração, import, registro ou índice central.

## Configuração do TypeScript

O Intlayer usa aumento de módulo (module augmentation) para fornecer IntelliSense completo no TypeScript (autocompletar) para as chaves de tradução. Certifique-se de que o seu arquivo `tsconfig.json` inclua os tipos gerados automaticamente:

```json5 fileName="tsconfig.json"
{
  // ... Suas configurações existentes de TypeScript
  "include": [
    // ... Suas configurações existentes de TypeScript
    ".intlayer/**/*.ts", // Inclui os tipos gerados automaticamente
  ],
}
```

## Configuração do Git

Adicione o diretório gerado pelo Intlayer ao seu `.gitignore`:

```plaintext fileName=".gitignore"
# Ignora arquivos gerados pelo Intlayer
.intlayer
```

## Perguntas Frequentes

<FAQ>

<Question title="Minhas URLs vão mudar quando eu migrar do next-intl para o Intlayer?">

Podem mudar. O middleware e as APIs de navegação do adaptador seguem o `routing.mode` de `intlayer.config.ts`. O padrão, `'prefix-no-default'`, corresponde a `localePrefix: 'as-needed'`. O next-intl usa `'always'` por padrão, então defina `mode: 'prefix-all'` para manter `/en/about`. Use `'no-prefix'` para `'never'`.

</Question>

<Question title="Por que os redirecionamentos de locale do next-intl pararam de funcionar após executar intlayer init?">

Em uma configuração nova para um app que já tem uma biblioteca de i18n, o `intlayer init` grava `routing.enableProxy: false`. O `createMiddleware` do adaptador usa o proxy do Intlayer, que então deixa todas as requisições passarem. Remova a linha ou defina-a como `true`:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="Como migrar pathnames localizados do next-intl?">

Mova-os para `routing.rewrite`. O adaptador aceita `pathnames` por compatibilidade de API, mas não o aplica. Declare cada caminho traduzido com `nextjsRewrite` de `intlayer/routing`, usando o segmento `[locale]` nos seus padrões. Consulte [reescritas de URL personalizadas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/custom_url_rewrites.md).

</Question>

<Question title="Os visitantes mantêm o idioma salvo após uma migração do next-intl?">

Não por padrão. O next-intl armazena a escolha no cookie `NEXT_LOCALE`, enquanto o Intlayer lê `INTLAYER_LOCALE`. O middleware do adaptador continua gravando `NEXT_LOCALE`, mas para ler cookies existentes, informe o nome dele na configuração de storage: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## Explore Além

- [Editor Visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
- [Extensão do VS Code para o Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/vs_code_extension.md)
- [CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
- [Intlayer com Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)
