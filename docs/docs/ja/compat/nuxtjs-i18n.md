---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/nuxtjs-i18n：@nuxtjs/i18n 互換アダプター"
description: "@nuxtjs/i18n のコードはそのままで Intlayer から配信：@intlayer/nuxtjs-i18n をインストールし、インポートにエイリアスを設定して、アダプターが内部で何を変えるかを確認します。"
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/nuxtjs-i18n：@nuxtjs/i18n 互換アダプター

`@intlayer/nuxtjs-i18n`は、アプリをIntlayerへ移行するために`@nuxtjs/i18n`を置き換えるNuxtモジュールです。

## やるべきこと

プロジェクトを初期化するには、以下を実行します:

```bash
npx intlayer init --interactive
```

これで`intlayer.config.ts`が作成されます。次に`nuxt.config.ts`の`modules`配列で`@nuxtjs/i18n`を`@intlayer/nuxtjs-i18n`に置き換えます。

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## 内部的な動作

`@nuxtjs/i18n` は `vue-i18n` をラップしながら、Nuxt固有のルーティングコンポーザブル (`useLocalePath`、`useSwitchLocalePath`、`<NuxtLinkLocale>`) を提供します。

- **翻訳:** `@intlayer/vue-i18n`のcomposerが処理します（`vue-i18n`のフォーマット、パイプ複数形、リアクティビティ）。モジュールは`useI18n()`を自動インポートし`#i18n`をエイリアスしますが、`vue-i18n`はエイリアスしません。該当するインポートは`@intlayer/vue-i18n`に書き換えてください。
- **ルーティング:** IntlayerのローカライズされたURL ヘルパーを使用してルーティングコンポーザブルをミラーリングします。
- **設定:** ロケール、デフォルトロケール、ルーティングは`intlayer.config.ts`から取得します。`nuxt.config.ts`に残った`i18n`キーは無視されます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## よくある質問

<FAQ>

<Question title="`@nuxtjs/i18n` の strategy は Intlayer のルーティングモードとどう対応しますか？">

`strategy` の代わりに、`intlayer.config.ts` で `routing.mode` を設定します：

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer には `search-params` モードもあり、アダプターはこれを `no_prefix` として報告します。

</Question>

<Question title="ローカライズされたページパスに `defineI18nRoute` は引き続き使えますか？">

呼び出しはコンパイルされますが何もしないため、既存のページは壊れません。ローカライズされたパスは `intlayer.config.ts` の `routing.rewrite` 設定で宣言します。詳しくは[カスタム URL rewrite](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/custom_url_rewrites.md)を参照してください。`useSetI18nParams()` も no-op で、`i18n.config.ts` で定義したメッセージカタログは読み込まれません。

</Question>

<Question title="Nuxt の `locales/*.json` ファイルを Intlayer でそのまま使えますか？">

はい。`format: "vue-i18n"` と `./locales/${locale}.json` のようなパスを指定した [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md) を宣言してください。Intlayer はビルド時にファイルを辞書にコンパイルし、開発中は監視します。`nuxt.config.ts` の `i18n` キーにある lazy loading のエントリは読み込まれなくなるので、このルールが置き換えます。

</Question>

</FAQ>
