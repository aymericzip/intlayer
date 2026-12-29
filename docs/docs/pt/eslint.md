---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: Plugin ESLint | Regras de lint para o Intlayer
description: "Encontre textos fixos, chamadas dinâmicas que o compilador do Intlayer não consegue otimizar e conteúdo não usado com o eslint-plugin-intlayer, para ESLint e oxlint."
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - Linting
  - i18n
  - Internacionalização
  - no-raw-text
  - Strings codificadas diretamente
  - Traduções não utilizadas
  - Conteúdo morto
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access reporta campos aninhados e sugere select(). Adicionada a regra no-direct-database-import"
  - version: 9.8.5
    date: 2026-11-22
    changes: "Adicionada a regra no-node-as-string"
  - version: 9.3.1
    date: 2026-08-12
    changes: "Histórico inicial"
author: aymericzip
---

# Plugin ESLint x OXLint

O `eslint-plugin-intlayer` detecta os tipos de erros de i18n que o TypeScript não consegue identificar:

1. **Texto codificado diretamente (hardcoded)** que nunca chegou a um dicionário.
2. **Chamadas dinâmicas** que passam na verificação de tipos e são executadas, mas que o compilador do Intlayer não consegue otimizar.
3. **Conteúdo usado como string** sem `.value`, o que quebra os tipos quando o editor visual é ativado.
4. **Conteúdo morto**: dicionários e campos que nada no projeto lê (ativação opcional).

Chaves de dicionário desconhecidas, caminhos de campos desconhecidos e idiomas ausentes já são erros de compilação, portanto o plugin não os repete.

## Instalação

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

Requer o ESLint 9 ou superior (flat config). O ESLint 10 é compatível. O `bun lint` requer o Bun 1.5 ou superior.

## Utilização

O plugin funciona no ESLint, no [oxlint](https://oxc.rs) e no [`bun lint`](https://bun.com/docs/lint), com as mesmas regras e as mesmas opções.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Ou espalhe uma configuração e defina você mesmo as severidades:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

Duas ressalvas: o suporte a plugins JS no oxlint ainda está em versão alfa e o oxlint não suporta parsers customizados, portanto, arquivos `.vue`, `.svelte`, `.astro` e templates do Angular não são verificados lá. Execute o oxlint nos seus arquivos JS/TS/JSX e mantenha o ESLint para o restante.

O `no-unused-content` foi omitido acima de propósito: ele precisa do diretório de trabalho e do caminho do arquivo analisado a partir do contexto da regra, o que a ponte alfa de plugins JS não garante. Execute-o no ESLint ou `bun lint`.

  </Tab>
  <Tab label="bun lint" value="bun">

O `bun lint` lê o mesmo `.oxlintrc.json` do oxlint. Todas as regras rodam nele, inclusive `no-unused-content`:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

Se o seu projeto já tem um `eslint.config.mjs`, o `bun lint` o executa como está, parsers incluídos, então os arquivos lidos por um parser personalizado (`.vue` com `vue-eslint-parser`, …) também são analisados. Veja [Frameworks](#frameworks). Quando os dois arquivos existem, escolha um com `--flavor=eslint` ou `--flavor=oxlint`.

Se o `package.json` tem um script `lint`, o `bun lint` executa esse script no lugar. Troque o script por `bun lint` ou passe `--no-script`.

  </Tab>
</Tabs>

### Configurações

| Configuração    | `no-raw-text`                  | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | ------------------------------ | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                           | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ literais fora de JSX) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                            | error                   | error                     | error                       | off                 | off                      | off                 |

A configuração `recommended` mantém deliberadamente `no-raw-text` como `warn`: apontá-la para uma base de código existente traz à tona todas as strings não traduzidas de uma só vez, o que não deve quebrar a sua compilação logo no primeiro dia.

O `enforce-adapter-import` fica desativado por padrão, ative-o explicitamente se desejar.

O `no-unused-content` fica desativado em todas as configurações, inclusive na `strict`. É a única regra que lê sua configuração do Intlayer e percorre seus arquivos de código no disco; portanto, ativá-la deve ser uma escolha consciente e não algo imposto por uma predefinição.

## Regras

### `no-raw-text`

Reporta texto voltado ao usuário que não esteja declarado em um dicionário. Ele usa a mesma detecção do `intlayer extract`, portanto nomes de marcas, classes CSS e identificadores técnicos são ignorados.

```jsx
// ✗ Reportado
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ Correto
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

Arquivos de declaração de conteúdo (`*.content.ts`, …) são ignorados.

Para corrigir um arquivo inteiro de uma só vez, execute `npx intlayer extract` e deixe o compilador mover as strings para um dicionário para você.

**Opções**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // Atributos cujo valor é texto voltado ao usuário.
      // Padrão: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // Elementos cujo conteúdo nunca é texto voltado ao usuário.
      // Padrão: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // Expressões regulares para textos que nunca devem ser reportados.
      ignorePatterns: ["^Powered by"],

      // Também reportar literais de string fora do markup. Padrão: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

Exige que a chave do dicionário seja uma string literal.

O compilador só consegue pré-carregar um dicionário quando pode ler a chave diretamente no local da chamada. Com uma chave calculada, ele pula silenciosamente a otimização e inclui todos os dicionários no bundle.

```typescript
// ✗ Reportado
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ Uma variável ainda não é um literal
const key = "home";
useIntlayer(key);

// ✓ Correto
useIntlayer("home");
getTranslations({ namespace: "home" });
```

Isso se aplica ao `useIntlayer`, `getIntlayer` e a todos os adaptadores de compatibilidade (`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …).

### `no-dynamic-field-access`

Exige que o campo lido de um dicionário seja conhecido estaticamente.

O compilador não consegue saber qual chave um acesso computado lê, portanto mantém todo o ramo no bundle e não minifica suas chaves. O acesso é reportado em qualquer profundidade.

```typescript
// ✗ Reportado
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ Correto
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` declarado com select()
t("hero.title");
```

Para ler conteúdo a partir de um valor de runtime, declare o campo com [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/select.md) e chame-o:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

Exige `.value` quando o conteúdo é usado como string. Corrigível automaticamente.

Com `editor.enabled: true`, cada campo retornado por `useIntlayer` / `getIntlayer` é um nó renderizável (`ReactNode`, `JSX.Element`, `VNode`…), não uma string, então as formas abaixo deixam de compilar. `.value` contém a string nos dois modos.

```tsx
const content = useIntlayer("home");

// ✗ Reportado
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ Correto
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // renderizado como nó
<Card title={content.title} />; // props de componente podem aceitar um nó
html`<h1>${content.title}</h1>`; // tagged templates (Lit) recebem o nó
```

Também remove `.value` de um filho JSX: `<h1>{content.title.value}</h1>` vira `<h1>{content.title}</h1>`, para que o editor visual possa selecionar o texto. Aplica-se a React, Next.js, Preact, Solid e React Native.

Cobre React, Next.js, Preact, Solid, React Native, Vue (script e bindings `:attr`), Svelte (script e leituras `$content` no markup), Angular (`content().title`), Lit, vanilla e Astro. `getIntlayer` de `intlayer` e os adaptadores de servidor retornam strings simples e não são verificados.

### `no-direct-database-import`

Aponta a importação de uma query ou mutation a partir do seu arquivo `.db`. Em um bundle do cliente, essa importação falha com `SERVER_ONLY` e pode incluir código do servidor. Chame a função por meio de sua `key`, importada de `@intlayer/db`, inclusive no servidor. Importações de tipos são permitidas.

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

Prefere o adaptador de compatibilidade `@intlayer/*` ao pacote original. O original só é resolvido para o Intlayer quando o alias do empacotador está configurado; o adaptador sempre funciona. Corrigível automaticamente com `--fix`.

```typescript
// ✗ Reportado
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ Correto
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**Desativada por padrão.** Reporta conteúdo que nada em seu projeto lê, além de chaves de dicionário declaradas em mais de um local.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ Reportado se nenhum chamador no projeto solicitar "home"
  content: {
    title: t({ pt: "Título", en: "Title" }),

    // ✗ Reportado se nada ler `hero`
    hero: {
      subtitle: t({ pt: "Subtítulo", en: "Subtitle" }),
    },
  },
};
```

Diferente das outras regras, esta não consegue responder a partir do arquivo à sua frente: um campo só é não utilizado em relação ao projeto inteiro. Na primeira declaração de conteúdo de uma execução do lint, ela carrega sua configuração do Intlayer, percorre os arquivos-fonte que essa configuração declara (`build.traversePattern`, os globs `code` das regras de conteúdo) e executa o mesmo analisador de uso que alimenta o `@intlayer/lsp` e o tachado "unused" na extensão do VS Code. O resultado fica em cache por `cacheTtl` milissegundos, então a varredura acontece uma vez por execução, e não uma vez por arquivo.

**Opções**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // Reportar chaves de dicionário que nada referencia. Padrão: true
      reportUnusedDictionaries: true,

      // Reportar campos de conteúdo que nada lê. Padrão: true
      reportUnusedFields: true,

      // Reportar chaves declaradas em mais de um lugar. Padrão: true
      reportDuplicateKeys: true,

      // Expressões regulares para caminhos de campos que nunca devem ser reportados.
      ignoreFields: ["^meta"],

      // Raiz do projeto a partir de onde a verificação começa. Padrão: diretório de trabalho do ESLint
      baseDir: process.cwd(),

      // Tempo de reutilização de uma varredura de projeto, em ms. Padrão: 30000
      cacheTtl: 30000,
    },
  ],
}
```

Diminua `cacheTtl` ao executar o lint a partir de um servidor de editor de longa duração e quiser que as alterações apareçam mais rápido; defina `baseDir` quando uma única execução de lint cobrir vários projetos Intlayer em um monorepo.

> **Tende ao silêncio.** Um falso positivo aqui apagaria uma tradução; portanto, nada é reportado quando o dicionário é consumido de uma forma que a análise não consiga rastrear: o objeto de conteúdo passado por completo, uma função de tradução vinculada a partir dele (`const t = useTranslations("home")`), uma declaração acessada por importação direta (`useDictionary(myDictionary)`), um `nest()` de outro dicionário ou uma lista de campos tornada não exaustiva por um spread. Componentes de arquivo único (`.vue`, `.svelte`, `.astro`) são considerados como usuários de todos os campos dos dicionários mencionados, pois seus blocos de script não são analisados aqui.

O `reportDuplicateKeys` lê os dicionários não mesclados que o build grava em `.intlayer/`, portanto permanece em silêncio até que o projeto tenha sido construído pelo menos uma vez. Duas declarações compartilhando uma chave são mescladas, o que é um padrão válido, o aviso existe porque um campo definido em ambos os lados mantém silenciosamente apenas um dos dois valores.

O analisador é carregado a partir do `@intlayer/lsp`, distribuído como ESM. A regra requer, portanto, uma versão do Node compatível com `require()` em módulos ES, Node 20.19+ ou 22.12+. Em versões anteriores, ela não reporta nada em vez de falhar a execução do lint.

## Frameworks

Todas as regras funcionam em todas as integrações do Intlayer, inclusive dentro de templates Vue, Svelte e Angular. Você só precisa informar ao ESLint qual parser lê cada tipo de arquivo.

| Framework                 | Arquivos          | Parser                            |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Templates do Angular      | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

Instale apenas os parsers de que seu projeto precisa.

> **Limitação conhecida.** Em templates do Vue e Angular, uma expressão como `{{ content[key] }}` não é verificada pelo `no-dynamic-field-access`. Leituras dinâmicas escritas no bloco script são identificadas normalmente.

## Perguntas Frequentes

<FAQ>

<Question title="Como detectar strings hardcoded em React ou Vue com o ESLint?">

Instale `eslint-plugin-intlayer` e espalhe a flat config recomendada dele. A regra `intlayer/no-raw-text` passa a apontar textos escritos diretamente na marcação e em atributos como `placeholder` ou `alt`:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Para arquivos `.vue`, configure também o `vue-eslint-parser`, como mostrado em [Frameworks](#frameworks).

</Question>

<Question title="Como encontrar chaves de tradução não utilizadas com o ESLint?">

Ative `intlayer/no-unused-content`, que nenhum preset habilita:

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

Ela aponta dicionários e campos que nenhum arquivo do seu projeto lê. Verifique cada apontamento antes de excluir qualquer coisa, sobretudo se o seu código monta chaves ou lê conteúdo de formas que uma análise estática não consegue acompanhar.

</Question>

<Question title="Por que `intlayer/no-unused-content` não aponta nada?">

Confira primeiro sua versão do Node.js: a regra precisa do 20.19+ ou 22.12+ e fica em silêncio nas mais antigas. Ela também ignora um dicionário cujo uso não consegue acompanhar, por exemplo quando você passa o objeto de conteúdo inteiro para outra função. Chaves duplicadas só aparecem depois que o projeto foi compilado uma vez.

</Question>

</FAQ>
