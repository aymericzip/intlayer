---
createdAt: 2026-06-13
updatedAt: 2026-12-26
priority: 7
title: "@intlayer/i18next：i18next 互換アダプター"
description: "i18next のコードはそのままで Intlayer から配信：@intlayer/i18next をインストールし、インポートにエイリアスを設定して、アダプターが内部で何を変えるかを確認します。"
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Astro のセットアップを追加"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/i18next：i18next 互換アダプター

詳細なステップバイステップのチュートリアルについては、[i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)をご覧ください。

- [i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next` は `i18next` の中核となるランタイム動作を再現します。vanilla アプリケーションや内部モジュールは同じ構文をそのまま使えます。

## やることリスト

まず、プロジェクトで Intlayer を初期化します：

```bash
npx intlayer init --interactive
```

Vite を使用している場合、Intlayer プラグインを含めて `@intlayer/i18next` へのインポートをルーティングしてください：

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` はすでに Intlayer の Vite プラグインを追加しており、インストール済みの `@intlayer/i18next` も検出します。`i18nextVitePlugin()` は追加しないでください。エイリアスにより、コード内の `i18next` のインポートはそのまま使えます:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## 内部動作

`i18nextVitePlugin` は `i18next` インポートを `@intlayer/i18next` にエイリアスし、JSON ファイル含有によるバンドル肥大化を回避します。

- **インスタンス設定:** `createInstance` は名前空間フォールバックを正しく解析・適用し、Intlayer のコンパイルパイプラインを活用して辞書取得を行います。
- **補間:** `{{name}}` 置換と `$t(key)` ネストの再帰的なネイティブサポート。
- **コンテキスト & 複数形:** `key_male` や `key_one`/`key_other` のようなサフィックス形式を識別・解決し、標準 `Intl.PluralRules` に対して評価します。
- **オブジェクト返却:** `returnObjects: true` モードは Intlayer 辞書からツリーを安全に抽出します。
- **型付け:** `getFixedT` のキーと戻り値の型は Intlayer の辞書から生成されます。i18next の `CustomTypeOptions['fallbackNS']` で宣言した namespace のキーも型チェックを通ります。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## よくある質問

<FAQ>

<Question title="`@intlayer/i18next` に切り替えた後、`t()` がキーを返すのはなぜですか？">

コンパイル済みの辞書に一致するエントリが見つからなかったためです。i18next の各 namespace は辞書キーになるので、その名前の辞書が存在し、キーが含まれていることを確認してください。デフォルトの `translation` namespace の場合、アダプターはロケールごとに 1 つのファイルから作られる `index` 辞書にフォールバックします。`resources` オプションは無視されるため、`init()` に渡したメッセージは読み込まれません。

</Question>

<Question title="i18next の backend や language detector プラグインは Intlayer で動作しますか？">

アダプターはこれらを読み込みや検出には使いません。メッセージはビルド時にコンパイルされた辞書から取得されるため、`i18next-http-backend` が取得するものはなく、削除できます。language detector の `detect()` は呼び出されないので、言語は `lng` オプションまたは `i18next.changeLanguage()` で設定してください。`use()` で登録した logger プラグインは引き続き適用されます。

</Question>

<Question title="i18next の JSON 翻訳ファイルを Intlayer でそのまま使えますか？">

はい。[content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md) に `format: "i18next"` を指定してファイルを参照させると、`{{name}}` プレースホルダーが解析されます。Intlayer はビルド時にファイルを読み込み、開発中は監視します。

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale, key }) => `./locales/${locale}/${key}.json`,
  },
],
```

</Question>

</FAQ>
