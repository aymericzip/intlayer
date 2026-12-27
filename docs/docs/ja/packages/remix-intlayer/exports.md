---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: remix-intlayer パッケージのドキュメント
description: Remix 3 アプリケーションに国際化（i18n）を提供する remix-intlayer パッケージのエクスポートドキュメント。
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - intlayer
  - 国際化
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "`setVariant`、`serializeLocaleCookies`、サブパス `remix-intlayer/flags` と `remix-intlayer/analytics` を追加し、`useIntl` の戻り値を記載"
  - version: 9.12.0
    date: 2026-12-12
    changes: "`remix-intlayer/navigation` と `remix-intlayer/jsx-runtime` サブパスを追加"
  - version: 9.5.5
    date: 2026-09-19
    changes: "remix-intlayer エクスポートの初期ドキュメント"
author: aymericzip
---

# remix-intlayer パッケージ

`remix-intlayer` パッケージは、Intlayer を Remix 3 アプリケーションに統合するためのツールを提供します。リクエストのロケール検出用ミドルウェア、リクエストコンテキストへのアクセス、辞書の取得やロケール管理を行うフックが含まれています。

## インストール

```bash
npm install remix-intlayer
```

## パッケージのエクスポート

### ミドルウェア

インポート:

```tsx
import { intlayer } from "remix-intlayer";
```

| エクスポート | タイプ           | 説明                                                                                                          | 関連ドキュメント                                                                                                                     |
| ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `intlayer`   | ミドルウェア関数 | リクエストのロケールを検出し、リダイレクトを処理し、リクエストコンテキストを設定する Remix 3 用ミドルウェア。 | [intlayer ミドルウェア](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/remix-intlayer/intlayerMiddleware.md) |

### コンテキストストレージ

インポート:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| エクスポート                | タイプ                           | 説明                                                                                                                                             | 関連ドキュメント                                                                                                           |
| --------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | RequestContext キー / ストレージ | Remix 3 のリクエストコンテキスト（`context.get(Intlayer)`）から Intlayer の状態を取得するために使用するリクエストコンテキストキー。              | [Intlayer コンテキスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`                         | リクエストコンテキストに直接設定されるプロパティ名（`'intlayer'`）。`context.intlayer` および `context.get(Intlayer)` を介してアクセス可能です。 | -                                                                                                                          |

### フック

インポート:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| エクスポート    | タイプ | 説明                                                                                                 | 関連ドキュメント                                                                                                               |
| --------------- | ------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `useIntlayer`   | フック | 現在のリクエストロケールに基づいて、キーで指定された辞書コンテンツを取得・解決します。               | [useIntlayer フック](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | フック | インポート済みの辞書オブジェクトから、現在のロケールに対応するコンテンツを返します。                 | [useDictionary フック](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | フック | 現在のリクエストロケール、デフォルトロケール、および利用可能なロケール一覧へのアクセスを提供します。 | [useLocale フック](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/remix-intlayer/useLocale.md)         |

### ユーティリティ

インポート:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| 関数                     | 説明                                                                                                                                                                                               | 関連ドキュメント |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `createLocaleRouting`    | リクエスト、設定、およびオプションに基づいてロケールルーティングの決定（`redirect`、`rewrite`、または `pass`）を計算する純粋関数。                                                                 | -                |
| `getIntlayerState`       | React コンポーネントの外部で `AsyncLocalStorage` リクエストスコープから現在の `IntlayerState`（`locale`、`defaultLocale`、`availableLocales`）を取得します。                                       | -                |
| `setVariant`             | 処理中のリクエストの ambient variant を設定します。そのリクエストで以降に呼ぶ `useIntlayer` / `useDictionary` はすべてこれを読み取ります（React の `IntlayerProvider` の `variant` prop と同様）。 | -                |
| `serializeLocaleCookies` | locale を保存する `document.cookie` 文字列を返します。言語切り替えの client entry に渡すと、遷移前に書き込まれます。                                                                               | -                |
| `getAnalyticsProps`      | 処理中のリクエスト向けの `IntlayerAnalytics` client entry の props：`intlayer.config.ts` のクライアント設定、locale、訪問者、実験。                                                                | -                |

### フォーマッター (remix-intlayer/format)

インポート:

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| フック            | 説明                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `useIntl`         | `{ intl, subscribe }` を返します。`intl` はリクエストの locale に紐づくキャッシュ済みの Intl です。下の注記を参照してください。 |
| `useDate`         | 現在のロケールにバインドされた日付フォーマット関数を返します (`Intl.DateTimeFormat`)。                                          |
| `useNumber`       | 現在のロケールにバインドされた数値フォーマット関数を返します (`Intl.NumberFormat`)。                                            |
| `useCurrency`     | 現在のロケールにバインドされた通貨フォーマット関数を返します。                                                                  |
| `usePercentage`   | 現在のロケールにバインドされたパーセンテージフォーマット関数を返します。                                                        |
| `useRelativeTime` | 現在のロケールにバインドされた相対時間フォーマット関数を返します (`Intl.RelativeTimeFormat`)。                                  |
| `useList`         | 現在のロケールにバインドされたリストフォーマット関数を返します (`Intl.ListFormat`)。                                            |
| `useUnit`         | 現在のロケールにバインドされた単位フォーマット関数を返します。                                                                  |
| `useCompact`      | 現在のロケールにバインドされたコンパクト数値フォーマット関数を返します（例: `1.5K`）。                                          |

`react-intlayer` は Intl オブジェクトそのものを返しますが、`useIntl()` は `{ intl, subscribe }` を返します。分割代入してください：`const { intl } = useIntl();`。ブラウザで locale が変わると、`subscribe` は新しい `intl` でコールバックします。サーバーコンポーネントはリクエストごとに一度だけレンダリングされるため、`intl` を直接読み取ります。

### HTML ユーティリティ (remix-intlayer/html)

インポート:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| エクスポート      | タイプ     | 説明                                                            |
| ----------------- | ---------- | --------------------------------------------------------------- |
| `renderHTML`      | `Function` | HTML ノードをレンダリングするスタンドアロンユーティリティ関数。 |
| `useHTML`         | `Hook`     | HTML プロバイダーコンテキストと設定を取得するフック。           |
| `useHTMLRenderer` | `Hook`     | 事前設定された HTML レンダラー関数を取得するフック。            |

### Markdown ユーティリティ (remix-intlayer/markdown)

インポート:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| エクスポート          | タイプ     | 説明                                                     |
| --------------------- | ---------- | -------------------------------------------------------- |
| `compileMarkdown`     | `Function` | Markdown 文字列を構造化表現にコンパイルします。          |
| `renderMarkdown`      | `Function` | Markdown コンテンツを出力ノードにレンダリングします。    |
| `parseMarkdown`       | `Function` | 生の Markdown コンテンツを AST に解析します。            |
| `useMarkdown`         | `Hook`     | Markdown プロバイダーコンテキストを取得するフック。      |
| `useMarkdownRenderer` | `Hook`     | 事前設定された Markdown レンダラー関数を取得するフック。 |

### ローカライズされたナビゲーション

リクエストのロケールに合わせてリンクとリダイレクトをローカライズします。`/about` は `/fr/about` に移動します。[国際化されたリンク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_remix_3.md) を参照してください。

| エクスポート (`remix-intlayer/navigation`) | 説明                                                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `localize`                                 | `redirect`（`remix/response/redirect`）などの関数をラップし、遷移先をリクエストのロケールに従わせます。 |

```tsx
import { localize } from "remix-intlayer/navigation";
```

`tsconfig.json` に `"jsxImportSource": "remix-intlayer"`（`remix-intlayer/jsx-runtime`）を設定すると、`<a>` 要素の `href` がレンダリング時にローカライズされます。

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| エクスポート            | 説明                                                                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `useFlag` / `getFlag`   | リクエストの訪問者に対する `intlayer.config.ts` の flag の値：`INTLAYER_VISITOR` cookie、locale、パス、国、デバイス、`?intlayer_force=` で強制した値に基づきます。 |
| `useFlags` / `getFlags` | リクエストの訪問者に対するすべての flag の値（key ごと）。                                                                                                         |

`intlayer()` middleware が各リクエストの訪問者を設定します。`INTLAYER_VISITOR` cookie は、flag または実験が訪問者 ID を読み取る場合にのみ書き込まれます。

### Analytics (remix-intlayer/analytics)

`@intlayer/analytics` をインストールし、サーバーで読み取った props を渡してドキュメント内に client entry をレンダリングします：

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| エクスポート        | 説明                                                                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | ブラウザで analytics クライアントを起動する client entry：ページビュー、locale の変更、コンテンツの表示を記録します。                           |
| `useTracker`        | client entry からゴールを記録する `{ track }` を返します：`track('signup', { value: 49 })`。サーバー上や analytics が無効な場合は何もしません。 |

設定は props としてサーバーから渡されるため、ブラウザが設定ファイルを読むことはありません。`remix-intlayer` は asset server で配信してください（`allowPackages`）。

### ビジュアルエディター (remix-intlayer/editor)

`@intlayer/editor` をインストールし、サーバーで読み取った props を渡してドキュメント内に client entry をレンダリングします：

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| エクスポート     | 説明                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `IntlayerEditor` | ページをビジュアルエディターと Intlayer Studio に接続する client entry です。ページが frame 内にない場合は何も読み込みません。 |

`getEditorProps` は `remix-intlayer` から提供されます。`remix-intlayer` は asset server で配信してください（`allowPackages`）。

### タイプ

インポート:

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| タイプ                      | 説明                                                                                                                        |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | Remix リクエストコンテキストに保存される、`locale`、`defaultLocale`、および `availableLocales` を保持する状態オブジェクト。 |
| `IntlayerMiddlewareOptions` | `intlayer()` ミドルウェアに渡される設定オプション。                                                                         |
| `LocaleRoutingOptions`      | ロケールプレフィックス、検出、およびリダイレクトをカスタマイズするオプション。                                              |
| `LocaleRoutingAction`       | ルーティングの決定を表す判別共用体：`redirect`、`rewrite`、または `pass`。                                                  |
| `LocaleRoutingRequest`      | `createLocaleRouting` に必要な最小限のリクエスト表現。                                                                      |
| `UseLocaleResult`           | `locale`、`defaultLocale`、および `availableLocales` を含む `useLocale()` の戻り値の型。                                    |
