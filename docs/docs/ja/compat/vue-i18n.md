---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n：vue-i18n 互換アダプター"
description: "vue-i18n のコードはそのままで Intlayer から配信：@intlayer/vue-i18n をインストールし、インポートにエイリアスを設定して、アダプターが内部で何を変えるかを確認します。"
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "プラグイン名を `vueI18n()` に変更"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/vue-i18n：vue-i18n 互換アダプター

アプリが`vue-i18n`を使っている場合、互換アダプターが同じAPIを再現するため、コンポーネントや翻訳フックを書き直さずにIntlayerへ移行できます。

## 実施すべきこと

まず、プロジェクトで初期化コマンドを実行してください：

```bash
npx intlayer init --interactive
```

これで`intlayer.config.ts`が作成されます。次にVite設定へIntlayerプラグインを追加して`vue-i18n`のインポートをエイリアスし、`createI18n()`と`app.use(i18n)`は残してください。これらが`$t`、`<i18n-t>`、`v-t`を登録します。

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

Astro では `astro-intlayer/compat` のインテグレーションを使用します。`intlayer()` と Vite プラグインの代わりになり、`vue-i18n` のインポートはそのまま使えます:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## 内部的な動作

`vueI18n()` はバンドラーにモジュールエイリアスを注入します。コードベース内の `vue-i18n` のあらゆるインポートは、透過的に `@intlayer/vue-i18n` にリダイレクトされます。

**内部的には、アダプターは複雑な `vue-i18n` 構文をネイティブに処理します：**

- **補間とプルーラル：** `{name}` とリスト `{0}` の補間を解決します。パイププルーラル（`"car | cars"`）は位置セマンティクスに基づいて Intlayer の列挙型/プルーラルノードに変換されます。
- **フォーマット：** `d()` や `n()` などの関数は内部的に `Intl` をラップし、オプションで定義された `datetimeFormats` と `numberFormats` を尊重します。
- **グローバルおよびローカルの状態：** `global.locale` は Intlayer クライアントによって支援される `WritableComputedRef` にマップされるため、リアクティビティはまさに期待通りに機能します（例：`locale.value = 'fr'`）。
- **ディレクティブ：** `v-t` ディレクティブが登録され、正常に機能します。

アプリはこれまでどおりレンダリングされ、コンテンツはIntlayer辞書から提供され、バンドル最適化とStudio連携が加わります。`@intlayer/vue-i18n`から`useI18n`をインポートして`namespace`を渡すと、キーが型チェックされます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## よくある質問

<FAQ>

<Question title="vue-i18n の JSON ロケールファイルを Intlayer でそのまま使えますか？">

はい。`format: "vue-i18n"` を指定した [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md) を宣言してください。`{name}` プレースホルダーとパイプ形式の複数形が解析されます。Intlayer はビルド時にファイルを読み込み、開発中は監視します。

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="`createI18n()` の `messages` オプションはどうなりますか？">

アダプターは引き続き検索のフォールバックとして読み込むため、一部だけ移行したアプリも表示され続けます。これらの JSON の import はバンドルに残るので、辞書が同じキーをカバーしたら削除してください。`setLocaleMessage()` や `mergeLocaleMessage()` などの実行時の setter は、辞書がビルド時にコンパイルされるため、警告を出すだけです。

</Question>

<Question title="Legacy API（`$t`、`this.$i18n`）は `@intlayer/vue-i18n` で動作しますか？">

はい。`app.use(i18n)` は `$t`、`$tc`、`$te`、`$tm`、`$rt`、`$d`、`$n`、`$i18n` をアプリに登録し、`<i18n-t>`、`<i18n-n>`、`<i18n-d>` コンポーネントと `v-t` directive も追加します。`this.$i18n.locale` を設定すると Intlayer クライアント経由でロケールが切り替わるため、両方の API が 1 つのアクティブな言語を共有します。

</Question>

</FAQ>
