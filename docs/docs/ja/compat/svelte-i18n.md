---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "プラグイン名を `svelteI18n()` に変更"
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

これにより `intlayer.config.ts` が生成されます。次に、`@intlayer/svelte-i18n/plugin` の `svelteI18n()` をSvelteKit / Viteのプラグインに追加します。これは `svelte-i18n` を `@intlayer/svelte-i18n` にエイリアスします。コンテンツルールでは `format: "icu"` を設定してください。`init` は現在 `i18next` を書き込むため、`{name}` がプレーンテキストとして出力されます。

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

Astro では `astro-intlayer/compat` のインテグレーションを使用します。`intlayer()` と Vite プラグインの代わりになり、`svelte-i18n` のインポートはそのまま使えます:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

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

## よくある質問

<FAQ>

<Question title="svelte-i18n の JSON ファイルを Intlayer でそのまま使えますか？">

はい。svelte-i18n は ICU MessageFormat を使うので、`format: "icu"` を指定した [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md) を宣言してください。Intlayer はビルド時にファイルを読み込みます。namespace ごとに 1 ファイルの場合、`$_('home.title')` は `home.json` の `title` を読み取ります。

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="`addMessages`、`register`、`waitLocale` は Intlayer でも動作しますか？">

はい、実行時に取得するカタログなど、Intlayer の外で管理するメッセージに対して動作します。`addMessages()` は ICU 構文をコンパイルし、`register()` は非同期で読み込み、`waitLocale()` はローダーの完了後に resolve します。Intlayer の辞書ではこれらの呼び出しは不要で、`$isLoading` は常に `false` です。

</Question>

<Question title="翻訳がない場合、`$_` は何を表示しますか？">

svelte-i18n と同じ順序に従います。要求されたロケール、次に `init()` に渡した `fallbackLocale`、次に `handleMissingMessage` コールバック、次に呼び出しの `default` 値、最後に id そのものです。画面に `home.title` が表示される場合は、通常、`title` フィールドを持つ `home` 辞書がありません。

</Question>

</FAQ>
