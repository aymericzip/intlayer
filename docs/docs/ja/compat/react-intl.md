---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "React Intl から Intlayer への移行"
description: "compat アダプターを使用して、React アプリケーションを react-intl から Intlayer に移行する方法を学びます。"
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# React IntlからIntlayerへの移行

互換アダプターはICU MessageFormatと`react-intl`（FormatJS）の既存の`Formatted*`コンポーネントすべてに対応するため、ReactアプリをIntlayerへ移行できます。

## やること

まずプロジェクトで初期化コマンドを実行します：

```bash
npx intlayer init --interactive
```

Viteでは`reactIntlVitePlugin()`を追加します。ビルド時に`react-intl`を`@intlayer/react-intl`へエイリアスします。Next.jsなど別のバンドラーでは、インポートを自分で書き換え、そのバンドラー向けのIntlayerプラグイン（`next-intlayer/server`の`withIntlayer`）を追加してください。

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactIntlVitePlugin from "@intlayer/react-intl/plugin";

export default defineConfig({
  plugins: [react(), reactIntlVitePlugin()],
});
```

## 内部的な動作

`IntlProvider`は`messages`プロパティを外してそのまま使います。ビルドがキーを抽出し、メッセージは実行時にIntlayer辞書から取得されます。`react-intl`のままのインポートは元の型を保ちます。メッセージIDを型付けするには`@intlayer/react-intl`からインポートしてください。

- **ICU MessageFormat:** Intlayer は `resolveMessage(..., 'icu')` リゾルバを使用しており、ICU の複数形化、選択、日付/数値フォーマット、リッチテキストタグをネイティブに完全にサポートしています。
- **Method & JSX callers:** `intl.formatMessage({ id: 'a.b' })` と `<FormattedMessage id="a.b">` は Intlayer コンパイラプラグイン (`@intlayer/babel` / `@intlayer/swc`) によって識別され、フラットなドット記号キーを変換して最初のセグメントが Intlayer ディクショナリキーに正しく解決されるようにします。
- **Formatters:** `<FormattedNumber>`、`<FormattedDate>` など、ネイティブな `core/formatters` を `Intl` を使用してブリッジします。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

ステップごとのセットアップは [react-intl 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_react-intl_to_intlayer.md) を参照してください。
