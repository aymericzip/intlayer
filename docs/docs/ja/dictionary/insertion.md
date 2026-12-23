---
createdAt: 2025-03-13
updatedAt: 2026-12-22
priority: 8
title: "挿入：翻訳コンテンツ内の変数"
description: "Intlayer の insert() ノードと {{プレースホルダー}} で翻訳済みの文字列に動的な値を挿入。コンテンツ宣言から型付けされます。"
keywords:
  - 挿入
  - 動的コンテンツ
  - プレースホルダー
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON の例で `nodeType` に代わる `$insert` キーを使用"
  - version: 8.0.0
    date: 2026-01-18
    changes: "挿入コンテンツの自動装飾"
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴の初期化"
author: aymericzip
---

# 挿入コンテンツ / Intlayerにおける挿入

## 挿入の仕組み

Intlayerでは、挿入コンテンツは`insertion`関数を通じて実現されます。この関数は文字列内のプレースホルダー（例えば`{{name}}`や`{{age}}`）を識別し、実行時に動的に置き換えることができます。この方法により、アプリケーションから渡されたデータによって特定の部分が決定される、柔軟でテンプレートのような文字列を作成できます。

React IntlayerやNext Intlayerと統合すると、各プレースホルダーの値を含むデータオブジェクトを単に提供するだけで、Intlayerが自動的にプレースホルダーを置き換えたコンテンツをレンダリングします。

## 挿入コンテンツの設定

Intlayerプロジェクトで挿入コンテンツを設定するには、挿入定義を含むコンテンツモジュールを作成します。

<Tabs>
  <Tab label="手動ラッピング" value="manual-wrapping">
    挿入コンテンツを明示的に宣言するには、`insert` 関数を使用します。

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert(
          "こんにちは、私の名前は{{name}}で、年齢は{{age}}歳です！"
        ),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "こんにちは、私の名前は{{name}}で、年齢は{{age}}歳です！",
        },
      },
    }
    ```

  </Tab>
  <Tab label="自動検出" value="automatic-detection">
    文字列に一般的な挿入インジケーター（`{{name}}` など）が含まれている場合、Intlayer はそれを自動的に変換します。

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "こんにちは、私の名前は{{name}}で、年齢は{{age}}歳です！",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "こんにちは、私の名前は{{name}}で、年齢は{{age}}歳です！",
      },
    }
    ```

  </Tab>
</Tabs>

> `.content.json` および `.content.yaml` ファイルでは、TypeScript の `insert()` と同じように、`$insert` キーで挿入を宣言します。その値は文字列、または `{ "$insert": { "$t": { … } } }` のように文字列を生成するノードです。[JSON と YAML のコンテンツノード](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md#json-と-yaml-のコンテンツノード)を参照してください。

## React Intlayerでの挿入コンテンツの使用

Reactコンポーネント内で挿入コンテンツを利用するには、`react-intlayer`パッケージから`useIntlayer`フックをインポートして使用します。このフックは指定したキーのコンテンツを取得し、コンテンツ内の各プレースホルダーに対応する値をマッピングしたオブジェクトを渡すことができます。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* 出力例: "Hello, my name is John and I am 30 years old!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* 同じ挿入を異なる値で再利用できます */
          `myInsertion({ name: "Alice", age: "25" })`
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## 追加リソース

設定および使用方法の詳細については、以下のリソースを参照してください。

- [Intlayer CLI ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [React Intlayer ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_create_react_app.md)
- [Next Intlayer ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_15.md)

これらのリソースは、さまざまな環境やフレームワークにおける Intlayer のセットアップと使用方法について、さらに詳しい情報を提供します。
