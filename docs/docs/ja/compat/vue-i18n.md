---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueI18nVitePlugin from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

## 内部的な動作

`vueI18nVitePlugin` はバンドラーにモジュールエイリアスを注入します。コードベース内の `vue-i18n` のあらゆるインポートは、透過的に `@intlayer/vue-i18n` にリダイレクトされます。

**内部的には、アダプターは複雑な `vue-i18n` 構文をネイティブに処理します：**

- **補間とプルーラル：** `{name}` とリスト `{0}` の補間を解決します。パイププルーラル（`"car | cars"`）は位置セマンティクスに基づいて Intlayer の列挙型/プルーラルノードに変換されます。
- **フォーマット：** `d()` や `n()` などの関数は内部的に `Intl` をラップし、オプションで定義された `datetimeFormats` と `numberFormats` を尊重します。
- **グローバルおよびローカルの状態：** `global.locale` は Intlayer クライアントによって支援される `WritableComputedRef` にマップされるため、リアクティビティはまさに期待通りに機能します（例：`locale.value = 'fr'`）。
- **ディレクティブ：** `v-t` ディレクティブが登録され、正常に機能します。

アプリはこれまでどおりレンダリングされ、コンテンツはIntlayer辞書から提供され、バンドル最適化とStudio連携が加わります。`@intlayer/vue-i18n`から`useI18n`をインポートして`namespace`を渡すと、キーが型チェックされます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)
