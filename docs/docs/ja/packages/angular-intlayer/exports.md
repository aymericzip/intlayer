---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: angular-intlayer パッケージのドキュメント
description: Angular アプリケーション向けに Intlayer を統合するための、プロバイダーとサービスを提供する Angular 専用の統合パッケージ。
keywords:
  - angular-intlayer
  - angular
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents。usePathname ユーティリティの追加"
  - version: 8.0.0
    date: 2026-01-21
    changes: "すべてのエクスポートに対するドキュメントを統一"
author: aymericzip
---

# angular-intlayer パッケージ

`angular-intlayer` パッケージは、Intlayer を Angular アプリケーションに統合するために必要なツールを提供します。多言語コンテンツを扱うためのプロバイダーとサービスが含まれます。

## インストール

```bash
npm install angular-intlayer
```

## エクスポート

Import:

```tsx
import "angular-intlayer";
```

### セットアップ

| 関数              | 説明                                                   |
| ----------------- | ------------------------------------------------------ |
| `provideIntlayer` | Angular アプリケーション内で Intlayer を提供する関数。 |

### フック

| フック                 | 説明                                                                                                                        | 関連ドキュメント                                                                                                      |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | `useDictionary` に基づいていますが、生成された宣言から辞書の最適化されたバージョンを注入します。                            | -                                                                                                                     |
| `useDictionary`        | 辞書（key、content）のようなオブジェクトを処理します。`t()` の翻訳や列挙、その他を処理します。                              | -                                                                                                                     |
| `useDictionaryAsync`   | `useDictionary` と同様ですが、非同期の辞書を扱います。                                                                      | -                                                                                                                     |
| `useDictionaryDynamic` | `useDictionary` と同様ですが、動的な辞書を扱います。                                                                        | -                                                                                                                     |
| `useLocale`            | 現在のロケールとそれを設定する関数を返します。                                                                              | -                                                                                                                     |
| `usePathname`          | ロケールセグメントが削除された現在のパス名を `Signal<string>` として返します。`DestroyRef` 経由で `popstate` に反応します。 | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | 現在のロケールに対応する Intl オブジェクトを返します（`angular-intlayer/format`）。                                         | -                                                                                                                     |
| `useLoadDynamic`       | 動的辞書を読み込むためのフック。                                                                                            | -                                                                                                                     |

### HTML と Markdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| 関数                                | 説明                                                                                                                   | 関連ドキュメント                                                                                                            |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML`                    | `html()` または `md()` ノードを `[innerHTML]` 用にレンダリングする関数を返します。それ以外の値は文字列として返ります。 | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | `html()` ノードのカスタムタグのコンポーネントを登録します。                                                            | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | `md()` ノードのカスタムタグのコンポーネントを登録します。                                                              | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/angular-intlayer/useTrustedHTML.md) |

### コンポーネント

| コンポーネント                              | 説明                                                                                                |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `IntlayerNodeComponent` (`<intlayer-node>`) | content ノードをレンダリングします。`html()` と `md()` のノードは HTML としてレンダリングされます。 |
