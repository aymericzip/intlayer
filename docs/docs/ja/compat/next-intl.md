---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl：next-intl 互換アダプター"
description: "next-intl のコードはそのままで Intlayer から配信：@intlayer/next-intl をインストールし、インポートにエイリアスを設定して、アダプターが内部で何を変えるかを確認します。"
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "プラグイン名を `createNextIntl()` に変更"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl：next-intl 互換アダプター

完全で詳細なステップバイステップチュートリアルについては、[next-intl 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-intl_to_intlayer.md)を参照してください。

- [next-intl 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-intl_to_intlayer.md)

`next-intl`からIntlayerへ移行しても、アプリケーションのルーティングと構文はそのままです。

## やること

リポジトリで次のコマンドを実行します:

```bash
npx intlayer init --interactive
```

これにより `intlayer.config.ts` が作成されます。`next.config.ts` で、プラグインラッパーを使用して `next-intl` のエイリアスを `@intlayer/next-intl` にシームレスに注入します。

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## 内部的な動作

bundlerラッパーは`next-intl`、`/server`, `/routing`, `/navigation`、`/middleware`を`@intlayer/next-intl`にエイリアスするため、`Link`, `redirect`、`usePathname`もアダプターから提供されます。`next-intl`のままのインポートは元の型を保ちます。辞書に基づいてキーを型付けするには`@intlayer/next-intl`に書き換えてください。

- **ICU runtime:** 複数形（`=0`、`one`、`other`）、select/selectordinal、`#`、書式付き引数（`{ts, date, long}`）は動作します。コンテンツルールがビルド時に変換し、アダプターが評価します。
- **`useTranslations()` & `getTranslations()`:** namespaceがない場合は、キーの最初のセグメントが辞書名になります。ネストしたnamespace（`about.counter`）は辞書とキーの接頭辞に分割されます。
- **Rich formatting:** `t.rich()`はReactノードを、`t.markup()`は文字列を返します。どちらも`<tag>chunks</tag>`マークアップから生成します。
- **`useFormatter`:** `relativeTime`、`list`、`dateTimeRange`などのフォーマッターはネイティブの`Intl`を使います。名前付きフォーマットはnext-intlの設定ではなく、`createFormatter`に渡す`formats`から読み込まれます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## よくある質問

<FAQ>

<Question title="next-intl の middleware は Intlayer でも動作しますか？">

はい。アダプターの `createMiddleware` は Intlayer の proxy を実行し、`NEXT_LOCALE` cookie も書き込みます。`routing` 引数は受け付けられますが無視されます。ロケール、デフォルトロケール、URL モードは `intlayer.config.ts` から取得されるため、そこで宣言してください。独自の `routing.storage` を設定すると、プラグインのデフォルトである `NEXT_LOCALE` が置き換えられます。

</Question>

<Question title="next-intl の `messages/en.json` ファイルをそのまま使えますか？">

はい。`format: "next-intl"` を指定した [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md) を宣言してください。`{count, plural, one {# item} other {# items}}` のような ICU プレースホルダーが解析されます。ロケールごとに 1 ファイルの場合、各トップレベルキーが namespace になります。

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="next-intl から移行した後、`useTranslations` のキーが型チェックされないのはなぜですか？">

プラグインはビルド時にのみ `next-intl` を `@intlayer/next-intl` に alias しますが、TypeScript は bundler の alias を追跡しません。`next-intl` から import し続けているファイルは元の型のままです。import を `@intlayer/next-intl`（または `@intlayer/next-intl/server`）に変更すると、namespace とキーが Intlayer の辞書に対してチェックされます。

</Question>

</FAQ>
