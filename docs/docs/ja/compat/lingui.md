---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Linguiからintlayerへの移行"
description: "compat adapterを使用してLinguiアプリケーションからIntlayerへ移行する方法を学びます。"
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Linguiからの移行 Intlayer

LinguiからIntlayerに移行しても、マクロのワークフローは維持されます。マクロはそのまま残り、メッセージはIntlayerのJSONコンパイルが提供します。

## 実施方法

まず、プロジェクトで Intlayer を初期化します:

```bash
npx intlayer init --interactive
```

これにより `intlayer.config.ts` が作成されます。`@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` はビルドに残し、Intlayer compiler の _前に_ 実行してください。次に、`@intlayer/lingui/plugin` の `lingui()` をViteの設定に追加します。これは `@lingui/core` と `@lingui/react` を `@intlayer/lingui` にエイリアスします。

## 内部動作

Linguiは、マクロ（`` t`Hello ${name}` ``および`<Trans>`など）を使用しており、これらは`i18n._(id, values)`のようなランタイム呼び出しにコンパイルされます。

内部動作:

- **マクロ:** これまで通りコンパイルされるため、ソースコードは変わりません。
- **ランタイム翻訳:** エイリアスされた `i18n._()` は、[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)がカタログから構築したIntlayerディクショナリを読み込みます。明示的なメッセージidを使ってください。ソーステキストから生成されたidはカタログで解決されません。
- **ICU機能:** IntlayerのICUパーサーが plural、select、その他のICUバリアントを処理し、レンダリング結果は同じです。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

ステップごとのセットアップは [Lingui 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_lingui_to_intlayer.md) を参照してください。
