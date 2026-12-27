---
createdAt: 2024-03-07
updatedAt: 2026-12-26
priority: 8
title: "React や Next.js のコンポーネントを多言語化する"
description: Intlayer を使って多言語対応の React または Next.js コンポーネントを作成するために、ローカライズされたコンテンツの宣言と取得方法を学びます。
keywords:
  - i18n
  - コンポーネント
  - react
  - 多言語対応
  - next.js
  - intlayer
slugs:
  - doc
  - component
  - i18n
applicationTemplate: https://github.com/aymericzip/intlayer-vite-react-template
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
author: aymericzip
---

# Intlayer でコンポーネントを多言語対応（i18n）にする方法

このガイドでは、2つの一般的なセットアップで UI コンポーネントを多言語対応にするための最小限の手順を示します：

- React (Vite/SPA)
- Next.js (App Router)

## 1) コンテンツを宣言する（React と Next.js 共通）

コンポーネントの近くにコンテンツ宣言ファイルを作成します。これにより、翻訳が使用される場所に近くなり、型安全性も確保されます。

```ts fileName="component.content.ts"
import { t, type Dictionary } from "intlayer";

const componentContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    description: t({
      en: "A multilingual React component",
      fr: "Un composant React multilingue",
      es: "Un componente React multilingüe",
    }),
  },
} satisfies Dictionary;

export default componentContent;
```

設定ファイルとして JSON を使いたい場合もサポートされています。

```json fileName="component.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "component-example",
  "content": {
    "title": {
      "$t": { "en": "Hello", "fr": "Bonjour", "es": "Hola" }
    },
    "description": {
      "$t": {
        "en": "多言語対応のReactコンポーネント",
        "fr": "Un composant React multilingue",
        "es": "Un componente React multilingüe"
      }
    }
  }
}
```

## 2) コンテンツの取得

### ケースA. Reactアプリ（Vite/SPA）

デフォルトの方法：キーで取得するために `useIntlayer` を使用します。

```tsx fileName="ComponentExample.tsx"
import { useIntlayer } from "react-intlayer";

export function ComponentExample() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

サーバーサイドレンダリングやプロバイダー外での使用：`react-intlayer/server` を使用し、必要に応じて明示的に `locale` を渡します。

```tsx fileName="ServerRenderedExample.tsx"
import { useIntlayer } from "react-intlayer/server";

export function ServerRenderedExample({ locale }: { locale: string }) {
  const content = useIntlayer("component-example", locale);
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

代替案：呼び出し元で構造をまとめておきたい場合は、`useDictionary` を使って宣言済みのオブジェクト全体を読み取ることができます。

```tsx fileName="ComponentWithDictionary.tsx"
import { useDictionary } from "react-intlayer";
import componentContent from "./component.content";

export function ComponentWithDictionary() {
  const { title, description } = useDictionary(componentContent);
  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
```

### ケースB. Next.js（App Router）

データの安全性とパフォーマンスのためにサーバーコンポーネントを優先してください。サーバーファイルでは `next-intlayer/server` から `useIntlayer` を使用し、クライアントコンポーネントでは `next-intlayer` から `useIntlayer` を使用します。

```tsx fileName="app/[locale]/example/ServerComponent.tsx"
import { useIntlayer } from "next-intlayer/server";

export default function ServerComponent() {
  const content = useIntlayer("component-example");
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

```tsx fileName="app/[locale]/example/ClientComponent.tsx"
"use client";

import { useIntlayer } from "next-intlayer";

export function ClientComponent() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

ヒント: ページのメタデータやSEOのために、`getIntlayer` を使用してコンテンツを取得し、`getMultilingualUrls` を使って多言語URLを生成することもできます。

## なぜIntlayerのコンポーネントアプローチが最適なのか

- **コロケーション**: コンテンツの宣言がコンポーネントの近くに存在するため、ズレが減り、デザインシステム全体での再利用が向上します。
- **型安全性**: キーや構造が強く型付けされており、翻訳の欠落は実行時ではなくビルド時に検出されます。
- **サーバーファースト**: サーバーコンポーネントでネイティブに動作し、セキュリティとパフォーマンスを向上させます。
- **ツリーシェイキング**: コンポーネントで使用されるコンテンツのみがバンドルされるため、大規模アプリでもペイロードを小さく保てます。
- **DX（開発者体験）＆ツール**: 組み込みのミドルウェア、SEOヘルパー、オプションのビジュアルエディター／AI翻訳が日々の作業を効率化します。

Next.jsに特化した比較とパターンのまとめはこちらをご覧ください: https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md

## よくある質問

<FAQ>

<Question title="React で alt、placeholder、aria-label 属性を翻訳するにはどうすればよいですか？">

コンテンツフィールドの `.value` を読み取ってください。HTML 属性が必要とするプレーンな文字列です：

```tsx
const content = useIntlayer("component-example");

return (
  <input
    placeholder={content.title.value}
    aria-label={content.description.value}
  />
);
```

子要素としてレンダリングする場合は、ビジュアルエディタが対象にできるように `.value` を付けずに使用してください。

</Question>

<Question title="React で翻訳した文字列に変数を追加するにはどうすればよいですか？">

各翻訳に `{{name}}` プレースホルダーを書き、`insert` で包みます。例：`insert(t({ en: "Hello {{name}}", fr: "Bonjour {{name}}" }))`。するとフィールドは関数になるので、コンポーネントで `content.greeting({ name: "Alice" })` を呼び出します。各言語は文法に合わせて変数の位置を決められます。[insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md)を参照してください。

</Question>

<Question title="多言語の React や Next.js コンポーネントで複数形を扱うにはどうすればよいですか？">

`t` の各言語の中に `plural` ノードを宣言し、その言語で使うカテゴリ（`one`、`few`、`many`、`other`）を指定します。コンポーネントでは `content.openings({ count: 3 })` のように count を渡してフィールドを呼び出します。Intlayer は現在のロケールのルールでカテゴリを選び、`{{count}}` を置き換えます。[複数形](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md)を参照してください。

</Question>

</FAQ>

## 関連ガイドと参考資料

- Reactセットアップ（Vite）: https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md
- React Router v7: https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_react_router_v7.md
- TanStackスタート: https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_tanstack.md
- Next.js セットアップ: https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md
- なぜ Intlayer を選ぶのか vs. next-intl vs. next-i18next - https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md

これらのページには、エンドツーエンドのセットアップ、プロバイダー、ルーティング、および SEO ヘルパーが含まれています。
