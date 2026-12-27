---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "既存の i18n ライブラリ向け Intlayer 互換アダプター"
description: "既存の i18n ソリューションを、compat アダプターを使用して、ゼロの摩擦で Intlayer に移行してください。"
keywords:
  - compat
  - migration
  - internationalization
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Intlayer Compat Adapters

Intlayerは主要なi18nライブラリ向けの**互換アダプター**を提供するため、大規模なアプリケーションを書き直さずに移行できます。

これらのアダプターパッケージは、既存の i18n ライブラリと **まったく同じパブリック API** を公開していますが、すべての翻訳作業を実行時に Intlayer に委譲しています。

## 仕組み

compat アダプターを使用する場合、アプリケーションのインポートを書き直したり、翻訳フックとコンポーネントの使用方法を変更したりする必要はありません。代わりに、Intlayer のバンドラープラグインが既存のインポートを自動的に Intlayer compat パッケージにエイリアスします。

例えば、開発者は `import { useTranslation } from 'react-i18next'` を `import { useTranslation } from '@intlayer/react-i18next'` に置き換えます (バンドラープラグインが自動的に行います)。すると、アプリケーションは Intlayer 辞書から提供される翻訳で動作し続けます。`@intlayer/*`パッケージからインポートすると、キーはIntlayer辞書に基づいて型付けもされます。TypeScriptはバンドラーのエイリアスを追いません。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## 利用可能な互換性アダプター

以下から既存のライブラリを選択して、シームレスに移行する方法を確認してください：

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/lingui.md)

ステップごとのガイドは [移行の概要](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration.md) に一覧があります。

## よくある質問

<FAQ>

<Question title="Intlayer の互換アダプターは Vite でしか動作しないのですか？">

いいえ。`next-intl` と `next-i18next` には Next.js プラグインがあり、`@nuxtjs/i18n` は Nuxt モジュールに置き換えられ、`ngx-translate` には Vite プラグインに加えて Angular CLI 向けの esbuild プラグインがあります。それ以外の環境では、import を `@intlayer/*` パッケージに書き換え、使用する bundler の Intlayer プラグインを追加してください。[移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration.md)で説明しています。 Astro では、`astro-intlayer/compat` がアダプターごとに1つのインテグレーションをエクスポートします。

</Question>

<Question title="互換アダプターと Intlayer への完全移行の違いは何ですか？">

互換アダプターは `t()` や `<FormattedMessage>` などの現在の呼び出しを維持し、Intlayer の辞書から値を返します。完全移行では、これらの呼び出しを `useIntlayer` に置き換え、コンテンツをコンポーネントの隣の `.content.ts` ファイルに移します。アダプターから始めて、コンポーネントを 1 つずつ変換することもできます。

</Question>

<Question title="互換アダプターを使うには JSON 翻訳ファイルを変換する必要がありますか？">

いいえ。[content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md) で既存のメッセージファイルを指定し、`format` を宣言します。`i18next`、`icu`、`vue-i18n`、`next-intl`、`react-intl`、`lingui`、`po` が使えます。Intlayer はビルド時にそれらを辞書にコンパイルするので、翻訳者は同じファイルで作業を続けられます。

</Question>

</FAQ>
