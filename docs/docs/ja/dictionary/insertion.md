---
createdAt: 2025-03-13
updatedAt: 2026-12-26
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

`insert` 関数は、`{{name}}` や `{{age}}` のような文字列内のプレースホルダーを示します。値はアプリケーションが実行時に埋めます。

React Intlayer や Next Intlayer では、各プレースホルダーの値を持つオブジェクトを渡すと、置き換え後の文字列がレンダリングされます。

## 挿入コンテンツの設定

挿入はコンテンツモジュールで宣言します。

<Tabs>
  <Tab label="手動ラッピング" value="manual-wrapping">
    `insert` 関数で挿入を宣言します。

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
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
    `{{name}}` のような挿入マーカーを含む文字列は、Intlayer が自動的に変換します。

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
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

React コンポーネントでは、`react-intlayer` の `useIntlayer` でキーを読み、各プレースホルダーと値を対応させたオブジェクトで挿入を呼び出します。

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

## よくある質問

<FAQ>

<Question title="Intlayer で翻訳した文字列に変数を追加するにはどうすればよいですか？">

`t()` を `insert()` で包みます。各言語は文法に合わせてプレースホルダーを配置できます：

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

コンポーネントでは `greeting({ name: "Alice" })` を呼び出します。TypeScript はノードが期待するプレースホルダー名を認識します。

</Question>

<Question title="プレースホルダーの値がない場合はどうなりますか？">

Intlayer はプレースホルダーを空文字列に置き換えるため、画面に波括弧は表示されませんが、文が不自然になることがあります。TypeScript を使う場合、生成される型は期待されるプレースホルダー名を列挙し、指定漏れのある呼び出しを報告します。API から来る値は実行時に `undefined` になる可能性があるので、渡す前にデフォルト値を設定してください。

</Question>

</FAQ>

## 追加リソース

関連ドキュメント:

- [Intlayer CLI ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [React Intlayer ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_create_react_app.md)
- [Next Intlayer ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_15.md)
