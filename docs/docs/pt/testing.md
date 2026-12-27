---
createdAt: 2025-03-01
updatedAt: 2026-12-26
priority: 8
title: "Testar suas traduções com o Intlayer"
description: "Teste seu conteúdo do Intlayer: detecte traduções ausentes, valide os dicionários em CI e renderize componentes por locale nos testes."
keywords:
  - Testes
  - Intlayer
  - Internacionalização
  - Studio
  - Sistema de Gestão de Conteúdo
  - Editor Visual
slugs:
  - doc
  - testing
history:
  - version: 6.1.0
    date: 2026-10-27
    changes: "Esclarecer que o content test termina com código não zero quando faltam idiomas obrigatórios"
  - version: 6.0.1
    date: 2025-10-05
    changes: "Teste assíncrono e nova opção de build"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Introdução dos testes"
author: aymericzip
---

# Testando seu conteúdo

Este guia mostra como verificar automaticamente se seus dicionários estão completos, detectar traduções faltantes antes do lançamento e testar a interface localizada em seu aplicativo.

## O que você pode testar

- **Traduções faltantes**: falhar no CI se algum idioma obrigatório estiver faltando em qualquer dicionário.
- **Renderização da interface localizada**: renderizar componentes com um provedor de idioma específico e verificar textos/atributos visíveis.
- **Auditorias em tempo de build**: executar `npx intlayer content test` localmente ou no CI; ele termina com um código não zero quando faltam traduções obrigatórias.

## Início rápido: auditoria via CLI

Execute a auditoria a partir da raiz do seu projeto:

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

Flags úteis:

- `--env-file [caminho]`: carrega variáveis de ambiente a partir de um arquivo.
- `-e, --env [nome]`: seleciona um perfil de ambiente.
- `--base-dir [caminho]`: define o diretório base do app para resolução.
- `--verbose`: exibe logs detalhados.
- `--prefix [rótulo]`: prefixa as linhas de log.
- `--build [build]`: compila os dicionários antes do teste para que o conteúdo esteja atualizado. `true` força o build, `false` o ignora e, sem valor, o cache do build é reutilizado.

O comando termina com o código `1` quando falta qualquer idioma obrigatório (veja `requiredLocales` na sua configuração) e com `0` caso contrário. Você pode usá-lo diretamente para falhar jobs de CI ou hooks de commit. O teste programático abaixo é uma alternativa opcional.

## Teste programático (Vitest/Jest)

Use a API do CLI do Intlayer para garantir que não há traduções faltando para os locais obrigatórios.

```ts fileName=i18n.test.ts
/* @vitest-environment node */
import { listMissingTranslations } from "intlayer/cli";
import { describe, expect, it } from "vitest";

describe("traduções", () => {
  it("não possui locais obrigatórios faltando", () => {
    const result = listMissingTranslations();

    if (result.missingRequiredLocales.length > 0) {
      // Útil quando o teste falha localmente ou no CI
      console.log(result.missingTranslations);
    }

    expect(result.missingRequiredLocales).toHaveLength(0);
  });
});
```

Equivalente em Jest:

```ts fileName=i18n.test.ts
import { listMissingTranslations } from "intlayer/cli";

test("não possui locais obrigatórios faltando", () => {
  const result = listMissingTranslations();

  if (result.missingRequiredLocales.length > 0) {
    console.log(result.missingTranslations);
  }

  expect(result.missingRequiredLocales).toHaveLength(0);
});
```

Como funciona:

- O Intlayer lê sua configuração (locales, requiredLocales) e os dicionários declarados, então reporta:
  - `missingTranslations`: por chave, quais locais estão faltando e de qual arquivo.
  - `missingLocales`: união de todos os locais faltantes.
  - `missingRequiredLocales`: subconjunto limitado a `requiredLocales` (ou todos os locais se `requiredLocales` não estiver definido).

## Testando UI localizada (React / Next.js)

Renderize componentes dentro de um provedor Intlayer e faça asserções no conteúdo visível.

Exemplo React (Testing Library):

```tsx
import { IntlayerProvider } from "react-intlayer";
import { render, screen } from "@testing-library/react";
import { MyComponent } from "./MyComponent";

test("renders localized title in English", () => {
  render(
    <IntlayerProvider locale="en-US">
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText("Título esperado em inglês")).toBeInTheDocument();
});
```

Exemplo Next.js (App Router): use o wrapper do framework:

```tsx
import { IntlayerClientProvider } from "next-intlayer/client";
import { render, screen } from "@testing-library/react";
import { MyPage } from "./MyPage";

test("renderiza título localizado em francês", () => {
  render(
    <IntlayerClientProvider locale="fr-FR">
      <MyPage />
    </IntlayerClientProvider>
  );
  expect(
    screen.getByRole("heading", { name: "Titre attendu" })
  ).toBeInTheDocument();
});
```

Dicas:

- Quando precisar dos valores brutos das strings para atributos (ex.: `aria-label`), acesse o campo `.value` retornado por `useIntlayer` no React.
- Mantenha os dicionários localizados junto com os componentes para facilitar os testes unitários e a limpeza.

## Integração Contínua

Execute a auditoria CLI no CI. Ela falha o job quando faltam traduções obrigatórias.

`package.json`:

```json
{
  "scripts": {
    "test:i18n": "npx intlayer content test"
  }
}
```

Alternativa: Vitest

```json
{
  "scripts": {
    "test:i18n": "vitest run"
  }
}
```

Exemplo GitHub Actions:

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx intlayer content test
```

Opcional: execute a auditoria CLI para um resumo legível por humanos junto com os testes:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```

## Solução de Problemas

- Certifique-se de que sua configuração do Intlayer define `locales` e (opcionalmente) `requiredLocales`.
- Se seu aplicativo usa dicionários dinâmicos ou remotos, execute os testes em um ambiente onde os dicionários estejam disponíveis.
- Para monorepos mistos, use `--base-dir` para apontar o CLI para a raiz correta da aplicação.

## Perguntas Frequentes

<FAQ>

<Question title="Por que `intlayer content test` passa mesmo com traduções faltando?">

O comando só falha nos locales listados em `requiredLocales`. Uma tradução ausente em um locale opcional não muda o código de saída. Se você deixar `requiredLocales` sem definir, o Intlayer exige todos os locales de `locales`. Adicione um idioma a `requiredLocales` na sua [configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md) quando ele precisar estar completo.

</Question>

<Question title="Como testar um componente React em vários idiomas com Vitest ou Jest?">

Parametrize o teste com `test.each` e passe cada locale para o `IntlayerProvider`, junto com o texto esperado:

```tsx
test.each([
  ["en", "Welcome"],
  ["fr", "Bienvenue"],
])("renders the title in %s", (locale, title) => {
  render(
    <IntlayerProvider locale={locale}>
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText(title)).toBeInTheDocument();
});
```

</Question>

<Question title="Preciso gerar os dicionários do Intlayer antes de rodar testes no CI?">

Sim, para testes de componente: seus componentes leem os dicionários gerados, e um checkout novo no CI pode não tê-los. Execute `npx intlayer build` antes do test runner. Apenas para a auditoria, `npx intlayer content test --build` gera os dicionários antes, então verifica o conteúdo atual. Consulte o [comando build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/build.md).

</Question>

</FAQ>
