---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: adaptador de compatibilidade para react-i18next"
description: "Mantenha seu código react-i18next e sirva-o com o Intlayer: instale @intlayer/react-i18next, crie aliases para os imports e veja o que o adaptador muda internamente."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renomeado para `reactI18next()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/react-i18next: adaptador de compatibilidade para react-i18next

Para um tutorial completo e detalhado passo a passo, consulte nosso completo [Guia de Migração react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_react-i18next_to_intlayer.md).

- [Guia de Migração react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_react-i18next_to_intlayer.md)

Usar o adaptador de compatibilidade do Intlayer permite que você migre de `react-i18next` sem qualquer alteração nos seus imports de código-fonte.

## O que fazer

Para inicializar o projeto, execute:

```bash
npx intlayer init --interactive
```

Durante a inicialização, o Intlayer instalará `@intlayer/react-i18next` e criará `intlayer.config.ts`. No seu bundler (como Vite), aplique o plugin do Intlayer:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

Com Astro, use a integração de `astro-intlayer/compat`. Ela substitui o `intlayer()` e o plugin Vite, e os seus imports de `react-i18next` continuam iguais:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## O que faz sob o capô

O `reactI18next()` envolve o plugin central `vite-intlayer` e injeta aliases de resolução para `react-i18next` e `i18next`, redirecionando-os para `@intlayer/react-i18next` e `@intlayer/i18next`.

- **`useTranslation` & `withTranslation`:** Reescritos sobre os hooks nativos do Intlayer, com preenchimento automático de TypeScript para as suas chaves de dicionário. Suportam namespaces (por exemplo, `t('namespace:key')`) e o `fallbackNS` definido na instância i18next registada com `initReactI18next`. As chaves dos namespaces declarados em `CustomTypeOptions['fallbackNS']` do i18next também passam na verificação de tipos. Os valores interpolados não são escapados para HTML, pois o React já escapa o texto renderizado.
- **Plurais & Contexto:** Manipula a pluralização baseada em sufixo do i18next (`key_one`, `key_other`) usando `Intl.PluralRules` nativo e sufixos de contexto (`key_male`).
- **Componente `<Trans>`:** re-implementado para suportar a prop `components`, as formas de objeto e array, e tags numeradas `<1>...</1>` mapeadas diretamente para os seus nós React, incluindo tags aninhadas (`<1>a <1>b</1></1>`). Sem `defaults`, os children servem de mensagem padrão e, quando não há `i18nKey`, de chave. Os valores passados em `values` são renderizados como texto: a marcação num valor nunca se torna um elemento, tal como no react-i18next.
- **Instância `i18n`:** resolve chaves diretamente do Intlayer sem buscar grandes arquivos JSON, resultando em bundles significativamente menores. O idioma da instância registada com `initReactI18next` ou passada ao `I18nextProvider` comanda os componentes: `init({ lng })` e `i18n.changeLanguage()` mudam a locale, e a locale do provider Intlayer (roteamento, armazenamento) é mantida em sincronia com ela.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## Perguntas Frequentes

<FAQ>

<Question title="Posso manter `initReactI18next` e `I18nextProvider` com o Intlayer?">

Sim. O idioma da instância registrada com `initReactI18next`, ou passada para `I18nextProvider`, comanda seus componentes, e `i18n.changeLanguage()` troca o locale. O provider do Intlayer é mantido sincronizado com ela. Remova a opção `resources` e os imports de JSON: o adaptador os ignora e lê os dicionários compilados.

</Question>

<Question title="Por que meu valor traduzido não tem escape de HTML com `useTranslation`?">

`useTranslation` e `<Trans>` não fazem escape dos valores interpolados porque o React já escapa o texto que renderiza, então escapar duas vezes mostraria entidades como `&amp;` na tela. Valores passados para `<Trans>` por meio de `values` também são renderizados como texto, então marcação dentro de um valor fornecido pelo usuário nunca vira um elemento.

</Question>

<Question title="Preciso de um alias personalizado no Vite para `react-i18next` e `i18next`?">

Não. `reactI18next()` de `@intlayer/react-i18next/plugin` adiciona os dois aliases e executa o build do Intlayer, então seus imports continuam como estão. O TypeScript não segue um alias do bundler: importe de `@intlayer/react-i18next` onde quiser chaves verificadas contra os seus dicionários.

</Question>

</FAQ>
