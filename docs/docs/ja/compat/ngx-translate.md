---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "NGX-Translateからのへの移行"
description: "compat adapterを使用してあなたのAngularアプリケーションをngx-translateからIntlayerに移行する方法を学びます。"
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# NGX-Translate から Intlayer への移行

互換アダプターを使うと、テンプレートを書き直さずにAngularアプリを `ngx-translate` からIntlayerへ移行できます。

## やることリスト

以下のコマンドを実行します:

```bash
npx intlayer init --interactive
```

これにより `intlayer.config.ts` が作成されます。次に、`@intlayer/ngx-translate/plugin` の `ngxTranslateVitePlugin`（Vite、Analog）または `@intlayer/ngx-translate/esbuild`（Angular CLI）で、`@ngx-translate/core` を `@intlayer/ngx-translate` にエイリアスします。`TranslateModule.forRoot()` は `provideTranslateService()` に置き換えてください。アダプターに `TranslateModule` はありません。

## 内部的な動作

`ngx-translate` は `TranslateService` (`instant`、`get`、`stream`) を `{{ 'KEY' | translate:params }}` パイプと `[translate]` ディレクティブと共に使用します。

内部的には:

- **Services:** `TranslateService` は `getIntlayer` とロケールの observable をラップし、同じメソッドを提供します。
- **Pipes & Directives:** Intlayerディクショナリを読み込むように書き直されています。
- **Loaders:** Intlayerはビルド時にディクショナリをコンパイルする（または dynamic imports で読み込む）ため、HTTP loader は不要です。`loader` オプションと `TranslateHttpLoader` を削除してください。残した loader は引き続き実行され、その翻訳はディクショナリより優先されます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

ステップごとのセットアップは [ngx-translate 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_ngx-translate_to_intlayer.md) を参照してください。
