---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Svelte I18nからIntlayerへの移行"
description: "compat アダプターを使用して、Svelte アプリケーションを svelte-i18n から Intlayer に移行する方法を学びます。"
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Svelte I18n から Intlayer への移行

`svelte-i18n` から Intlayer への Svelte アプリケーションの移行は、compat adapter を使用することで、わずかな時間で完了します。

## やることリスト

プロジェクトで init コマンドを実行します。

```bash
npx intlayer init --interactive
```

これにより `intlayer.config.ts` が生成されます。次に、`@intlayer/svelte-i18n/plugin` の `svelteI18nVitePlugin()` をSvelteKit / Viteのプラグインに追加します。これは `svelte-i18n` を `@intlayer/svelte-i18n` にエイリアスします。コンテンツルールでは `format: "icu"` を設定してください。`init` は現在 `i18next` を書き込むため、`{name}` がプレーンテキストとして出力されます。

## 内部動作

svelte-i18n は stores（`$_`、`$t`、`$format` など）と ICU MessageFormat を基盤としています。

内部動作：

- **Stores:** `@intlayer/svelte-i18n` はこれらを再実装しています。`$_` は現在のロケールから派生したストアで、Intlayerのリゾルバーを返します。
- **Keys:** `$_('home.title')` のようなフラットキーでは、最初のセグメントがIntlayerディクショナリ名です。
- **ICU Syntax:** 共有のICUリゾルバーが `intl-messageformat` と同様に解析します。
- **Formatters:** `$date`、`$time`、`$number` はキャッシュされた `Intl.DateTimeFormat` / `Intl.NumberFormat` インスタンスを使い、名前付きフォーマットに対応します。
- **Babel/SWC Analysis:** Intlayerアナライザーはビルド時に `.svelte` ファイル内のストア呼び出し（`$_`）を読み取り、使用しているディクショナリとフィールドを把握します。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

ステップごとのセットアップは [svelte-i18n 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_svelte-i18n_to_intlayer.md) を参照してください。
