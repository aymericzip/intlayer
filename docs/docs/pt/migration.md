---
createdAt: 2026-11-23
updatedAt: 2026-12-26
priority: 7
title: "Migrar para o Intlayer a partir de i18next, next-intl, react-intl, Lingui, vue-i18n e outros"
description: "Migre uma aplicação existente para o Intlayer sem reescrever as chamadas de tradução. Os compat adapters mantêm a API de i18next, react-i18next, next-intl, react-intl, Lingui, vue-i18n, svelte-i18n e ngx-translate."
keywords:
  - migration
  - compat adapter
  - i18next
  - next-intl
  - react-intl
  - lingui
  - vue-i18n
  - ngx-translate
  - intlayer
  - i18n
slugs:
  - doc
  - migration
history:
  - version: 9.11.0
    date: 2026-12-09
    changes: "Descrição do que o `intlayer init` configura"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrar para o Intlayer a partir da sua biblioteca i18n atual

O Intlayer oferece **compat adapters**: packages que expõem a **mesma API** da sua biblioteca i18n atual, mas servem as mensagens a partir dos dicionários do Intlayer.

## Como funciona

1. **Mantenha o seu código.** As suas chamadas `useTranslation`, `useTranslations`, `useIntl`, `useLingui`, `$_` ou `| translate` continuam como estão.
2. **Mantenha os seus arquivos de mensagens.** O [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md) (ou o [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-po.md)) lê os seus arquivos existentes e escreve as traduções de volta neles.
3. **Troque o plugin do bundler.** Cada adapter inclui um plugin que faz o build dos seus dicionários e redireciona os imports da biblioteca original para o adapter. Nenhum import precisa ser alterado.

Você ganha chaves tipadas, carregamento de dicionários por página, tradução com IA pela [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md), o [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md) e o [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md). Depois, pode passar para arquivos `.content.ts` nativos, um componente de cada vez.

> Para entender de onde vêm essas bibliotecas, leia [a história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md).

## Compat adapters disponíveis

| Biblioteca                                               | Framework  | Adapter                   | Guia de migração                                                                                                                     |
| -------------------------------------------------------- | ---------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [i18next](https://www.i18next.com)                       | JavaScript | `@intlayer/i18next`       | [Migrar de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md)             |
| [react-i18next](https://react.i18next.com)               | React      | `@intlayer/react-i18next` | [Migrar de react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_react-i18next_to_intlayer.md) |
| [next-i18next](https://github.com/i18next/next-i18next)  | Next.js    | `@intlayer/next-i18next`  | [Migrar de next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-i18next_to_intlayer.md)   |
| [next-intl](https://next-intl.dev)                       | Next.js    | `@intlayer/next-intl`     | [Migrar de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-intl_to_intlayer.md)         |
| [react-intl](https://formatjs.github.io/docs/react-intl) | React      | `@intlayer/react-intl`    | [Migrar de react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_react-intl_to_intlayer.md)       |
| [Lingui](https://lingui.dev)                             | React      | `@intlayer/lingui`        | [Migrar de Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_lingui_to_intlayer.md)               |
| [vue-i18n](https://vue-i18n.intlify.dev)                 | Vue        | `@intlayer/vue-i18n`      | [Migrar de vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_vue-i18n_to_intlayer.md)           |
| [@nuxtjs/i18n](https://i18n.nuxtjs.org)                  | Nuxt       | `@intlayer/nuxtjs-i18n`   | [Migrar de @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_nuxtjs_i18n_to_intlayer.md)    |
| [svelte-i18n](https://github.com/kaisermann/svelte-i18n) | Svelte     | `@intlayer/svelte-i18n`   | [Migrar de svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_svelte-i18n_to_intlayer.md)     |
| [ngx-translate](https://ngx-translate.org)               | Angular    | `@intlayer/ngx-translate` | [Migrar de ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_ngx-translate_to_intlayer.md) |

## Início rápido

Qualquer que seja a sua biblioteca, o primeiro passo é o mesmo. O `intlayer init` detecta sua biblioteca de i18n atual, instala o adapter e o plugin de sincronização correspondentes, cria o `intlayer.config.ts` apontando para os seus arquivos de mensagens existentes e adiciona o plugin do adapter à configuração do seu bundler. Seus componentes, rotas e providers continuam como estão:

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

> Agentes de IA e jobs de CI não conseguem responder a prompts: execute `npx intlayer init` sem `--interactive`.

Depois, siga o guia de migração da sua biblioteca acima para revisar o resultado.

- [Referência do comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md)

## Perguntas Frequentes

<FAQ>

<Question title="Posso desfazer uma migração para o Intlayer e voltar à minha biblioteca de i18n anterior?">

Sim, desde que seu código e seus arquivos de mensagens continuem na forma original. O adaptador troca os imports no tempo de build, e as regras de conteúdo gravam as mensagens na sintaxe própria da sua biblioteca. Remova o plugin do adaptador, mova a biblioteca de `devDependencies` de volta para `dependencies` e faça o build novamente. Imports que você renomeou e conteúdo movido para arquivos `.content.ts` precisam ser revertidos manualmente.

</Question>

<Question title="Posso migrar para o Intlayer se minhas traduções estão em arquivos TypeScript ou JavaScript?">

Sim, com um limite. Uma regra de conteúdo lê arquivos de mensagens JSON e PO, mas não `.ts` ou `.js`. Use o [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md) para lê-los. Ele nunca grava neles, então o AI fill não consegue salvar traduções de volta nos seus arquivos de origem. Converta-os para JSON se quiser um fluxo bidirecional.

</Question>

<Question title="Como verificar que nenhuma tradução se perdeu após uma migração de i18n?">

Execute `npx intlayer test`. Ele informa o conteúdo ausente em qualquer um dos locales declarados em `intlayer.config.ts`, então liste todos os locales que sua configuração antiga entregava antes de executá-lo. Ele compara os locales entre si, então abra também suas principais páginas para pegar uma chave que um componente solicita mas nenhum arquivo declara. Consulte o [comando `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/test.md).

</Question>

</FAQ>

## Começando do zero?

Se a sua aplicação ainda não tem uma biblioteca i18n, ignore os adapters e comece com a API nativa:

- [Intlayer com Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md)
- [Intlayer com Vite e React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md)
- [Intlayer com Vite e Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+vue.md)
- [Intlayer com Vite e Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+svelte.md)
- [Intlayer com Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_angular_21.md)
