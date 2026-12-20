---
createdAt: 2024-08-11
updatedAt: 2026-12-08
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

Intlayerでは、コンテンツモジュール内で同期または非同期の関数を宣言できます。アプリケーションのビルド時に、Intlayerはこれらの関数を実行して関数の結果を取得します。返り値はJSONオブジェクトか、文字列や数値のような単純な値でなければなりません。

> 警告: 関数フェッチングは現在、JSONコンテンツ宣言およびリモートコンテンツ宣言ファイルでは利用できません。

## 関数の宣言

以下は、単純な同期関数でコンテンツをフェッチする例です。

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

この例では、`text`キーに文字列を返す関数が含まれています。このコンテンツは、`react-intlayer`のようなIntlayerのインタープリターパッケージを使用して、Reactコンポーネント内でレンダリングできます。

## 非同期関数のフェッチ

同期関数に加えて、Intlayerは非同期関数もサポートしており、外部ソースからデータを取得したり、モックデータでデータ取得をシミュレートしたりすることが可能です。

以下は、サーバーフェッチをシミュレートする非同期関数の例です：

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

この場合、`fakeFetch` 関数はサーバーの応答時間をシミュレートするために遅延を模倣しています。Intlayer は非同期関数を実行し、その結果を `text` キーのコンテンツとして使用します。

## リモートコンテンツの取得

コンテンツのフィールドに Promise を直接指定することもできます。Intlayer は辞書のビルド時にその Promise を待機し、解決された値を埋め込みます：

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

Reactコンポーネントで関数ベースのコンテンツを使用するには、`react-intlayer`から`useIntlayer`をインポートし、コンテンツIDを渡してコンテンツを取得します。以下は例です：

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
