---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 8
title: "Function fetching：関数からコンテンツを読み込む"
description: "同期または非同期の関数から Intlayer のコンテンツを宣言します。たとえばビルド時に API から翻訳を取得できます。"
keywords:
  - 関数フェッチング
  - 国際化
  - ドキュメント
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴初期化"
author: aymericzip
---

# 関数フェッチング

コンテンツのフィールドには、同期関数または非同期関数を指定できます。Intlayer はビルド時に実行して結果を保存します。結果は JSON オブジェクトか、文字列や数値などの単純な値である必要があります。

> 警告: 関数フェッチングは現在、JSONコンテンツ宣言およびリモートコンテンツ宣言ファイルでは利用できません。

## 関数の宣言

同期関数の例:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "これは関数によってレンダリングされたコンテンツです",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "これは関数によってレンダリングされたコンテンツです"
  }
}
```

`text` 関数は文字列を返します。React では `react-intlayer` などのインタープリターパッケージでレンダリングします。

## 非同期関数のフェッチ

非同期関数では、外部ソースからデータを取得したり、モックデータを返したりできます。

次の例はサーバーからの取得をシミュレートします:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // サーバーからのフェッチをシミュレートするために200ms待機
  return await setTimeout(200).then(
    () => "これはサーバーから取得したコンテンツです"
  );
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
JSONファイルからコンテンツを取得する方法はありません。代わりに.tsまたは.jsファイルを使用してください
```

`fakeFetch` はサーバーの応答時間を模して待機します。Intlayer はこれを実行し、結果を `text` のコンテンツにします。

## リモートコンテンツの取得

コンテンツのフィールドに Promise を直接代入することもできます。Intlayer は辞書のビルド中に解決を待ち、その値を埋め込みます:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
JSONファイルからコンテンツを取得する方法はありません。代わりに.tsまたは.jsファイルを使用してください
```

> リクエストはビルド時に実行されるため、取得したデータは辞書に埋め込まれたスナップショットです。更新するには辞書を再ビルドしてください。

## Reactコンポーネントで関数ベースのコンテンツを使用する

React コンポーネントでは、`react-intlayer` の `useIntlayer` をコンテンツ ID で呼び出します:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* 出力: これは関数によってレンダリングされたコンテンツです */}
      <p>{asyncFunctionContent.text}</p>
      {/* 出力: これはサーバーから取得されたコンテンツです */}
    </div>
  );
};

export default MyComponent;
```
