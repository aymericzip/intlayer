---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

## 内部的な動作

bundlerラッパーは`next-intl`、`/server`, `/routing`, `/navigation`、`/middleware`を`@intlayer/next-intl`にエイリアスするため、`Link`, `redirect`、`usePathname`もアダプターから提供されます。`next-intl`のままのインポートは元の型を保ちます。辞書に基づいてキーを型付けするには`@intlayer/next-intl`に書き換えてください。

- **ICU runtime:** 複数形（`=0`、`one`、`other`）、select/selectordinal、`#`、書式付き引数（`{ts, date, long}`）は動作します。コンテンツルールがビルド時に変換し、アダプターが評価します。
- **`useTranslations()` & `getTranslations()`:** namespaceがない場合は、キーの最初のセグメントが辞書名になります。ネストしたnamespace（`about.counter`）は辞書とキーの接頭辞に分割されます。
- **Rich formatting:** `t.rich()`はReactノードを、`t.markup()`は文字列を返します。どちらも`<tag>chunks</tag>`マークアップから生成します。
- **`useFormatter`:** `relativeTime`、`list`、`dateTimeRange`などのフォーマッターはネイティブの`Intl`を使います。名前付きフォーマットはnext-intlの設定ではなく、`createFormatter`に渡す`formats`から読み込まれます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)
