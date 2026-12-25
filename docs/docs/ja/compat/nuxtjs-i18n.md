---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

## 内部的な動作

`@nuxtjs/i18n` は `vue-i18n` をラップしながら、Nuxt固有のルーティングコンポーザブル (`useLocalePath`、`useSwitchLocalePath`、`<NuxtLinkLocale>`) を提供します。

- **翻訳:** `@intlayer/vue-i18n`のcomposerが処理します（`vue-i18n`のフォーマット、パイプ複数形、リアクティビティ）。モジュールは`useI18n()`を自動インポートし`#i18n`をエイリアスしますが、`vue-i18n`はエイリアスしません。該当するインポートは`@intlayer/vue-i18n`に書き換えてください。
- **ルーティング:** IntlayerのローカライズされたURL ヘルパーを使用してルーティングコンポーザブルをミラーリングします。
- **設定:** ロケール、デフォルトロケール、ルーティングは`intlayer.config.ts`から取得します。`nuxt.config.ts`に残った`i18n`キーは無視されます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)
